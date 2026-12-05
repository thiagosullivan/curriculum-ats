// src/app/api/job/extract/route.ts
import { NextRequest, NextResponse } from "next/server";
import { jobExtractRequestSchema } from "@/lib/validators/job";
import { JOB_EXTRACTION_SYSTEM_PROMPT } from "@/services/ai/prompts";
import {
  buildWeightByItem,
  parseJobExtraction,
  type JobExtraction,
} from "@/services/ai/extractors";
import {
  computePromptHash,
  getCachedResponse,
  setCachedResponse,
} from "@/services/ai/cache";
import { createDeepSeekClient, getModel } from "@/services/ai/client";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = jobExtractRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid_payload", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const model = getModel();
  const promptHash = computePromptHash(
    model,
    JOB_EXTRACTION_SYSTEM_PROMPT,
    parsed.data.text,
  );

  let extraction: JobExtraction;
  let cached = false;
  let tokensInput = 0;
  let tokensOutput = 0;

  const cachedRaw = getCachedResponse<JobExtraction>(promptHash);
  if (cachedRaw) {
    extraction = cachedRaw;
    cached = true;
  } else {
    const client = createDeepSeekClient();
    const completion = await client.chat.completions.create({
      model,
      messages: [
        { role: "system", content: JOB_EXTRACTION_SYSTEM_PROMPT },
        { role: "user", content: parsed.data.text },
      ],
      response_format: { type: "json_object" },
      temperature: 0.1,
    });

    tokensInput = completion.usage?.prompt_tokens ?? 0;
    tokensOutput = completion.usage?.completion_tokens ?? 0;

    const rawContent = completion.choices[0]?.message?.content ?? "";

    try {
      extraction = parseJobExtraction(rawContent);
    } catch {
      return NextResponse.json(
        { error: "invalid_ai_response" },
        { status: 502 },
      );
    }

    setCachedResponse(
      promptHash,
      model,
      extraction as unknown as Record<string, unknown>,
      tokensInput,
      tokensOutput,
    );
  }

  const weightByItem = buildWeightByItem(extraction);

  return NextResponse.json({
    required: extraction.required,
    niceToHave: extraction.niceToHave,
    seniority: extraction.seniority,
    technologies: extraction.technologies,
    weightByItem,
    cached,
  });
}
