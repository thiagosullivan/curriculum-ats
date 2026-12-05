// src/app/api/generate/questions/route.ts
import { NextRequest, NextResponse } from "next/server";
import { questionsRequestSchema } from "@/lib/validators/generate";
import { QUESTION_GENERATION_SYSTEM_PROMPT } from "@/services/ai/prompts";
import {
  computePromptHash,
  getCachedResponse,
  setCachedResponse,
} from "@/services/ai/cache";
import { createDeepSeekClient, getModel } from "@/services/ai/client";
import { parseQuestions, type Question } from "@/services/ai/extractors";
import {
  getGeneratedResumeById,
  updateGeneratedResumeQuestions,
  updateGeneratedResumeStatus,
} from "@/repository/generatedResumes";
import { getEnv } from "@/lib/env";

type GapItem = { item: string; reason: string };

type GapsShape = {
  critical: GapItem[];
  important: GapItem[];
  desirable: GapItem[];
  partial: { jobItem: string; profileItem: string; reason: string }[];
};

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = questionsRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid_payload", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const resume = getGeneratedResumeById(parsed.data.resumeId);
  if (!resume) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  const gaps = resume.gapsJson as unknown as GapsShape;

  if (!gaps.critical || gaps.critical.length === 0) {
    updateGeneratedResumeQuestions(resume.id, null);
    updateGeneratedResumeStatus(resume.id, "completed");
    return NextResponse.json({ questions: [], cached: false });
  }

  const userPrompt = JSON.stringify({ criticalGaps: gaps.critical });

  const model = getModel();
  const promptHash = computePromptHash(
    model,
    QUESTION_GENERATION_SYSTEM_PROMPT,
    userPrompt,
  );

  let questions: Question[];
  let cached = false;
  let tokensInput = 0;
  let tokensOutput = 0;

  const cachedRaw = getCachedResponse<Question[]>(promptHash);
  if (cachedRaw) {
    questions = cachedRaw;
    cached = true;
  } else {
    const client = createDeepSeekClient();
    const completion = await client.chat.completions.create({
      model,
      messages: [
        { role: "system", content: QUESTION_GENERATION_SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
    });

    tokensInput = completion.usage?.prompt_tokens ?? 0;
    tokensOutput = completion.usage?.completion_tokens ?? 0;

    const rawContent = completion.choices[0]?.message?.content ?? "";

    try {
      questions = parseQuestions(rawContent);
    } catch {
      return NextResponse.json(
        { error: "invalid_ai_response" },
        { status: 502 },
      );
    }

    setCachedResponse(
      promptHash,
      model,
      { questions } as unknown as Record<string, unknown>,
      tokensInput,
      tokensOutput,
    );
  }

  const maxQuestions = getEnv().MAX_QUESTIONS;
  if (questions.length > maxQuestions) {
    questions = questions.slice(0, maxQuestions);
  }

  updateGeneratedResumeQuestions(resume.id, { questions } as unknown as Record<
    string,
    unknown
  >);

  return NextResponse.json({ questions, cached });
}
