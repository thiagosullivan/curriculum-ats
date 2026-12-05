// src/app/api/generate/analyze/route.ts
import { NextRequest, NextResponse } from "next/server";
import { analyzeRequestSchema } from "@/lib/validators/generate";
import { GAP_ANALYSIS_SYSTEM_PROMPT } from "@/services/ai/prompts";
import {
  computePromptHash,
  getCachedResponse,
  setCachedResponse,
} from "@/services/ai/cache";
import { createDeepSeekClient, getModel } from "@/services/ai/client";
import { parseGapAnalysis, type GapAnalysis } from "@/services/ai/extractors";
import { filterProfileForJob } from "@/services/ats/matcher";
import { listExperiences } from "@/repository/experiences";
import { listAchievements } from "@/repository/achievements";
import { listProjects } from "@/repository/projects";
import { listSkills } from "@/repository/skills";
import {
  createGeneratedResume,
  updateGeneratedResumeGaps,
  updateGeneratedResumeStatus,
} from "@/repository/generatedResumes";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = analyzeRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid_payload", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const { job, targetTitle } = parsed.data;

  const filtered = filterProfileForJob({
    job,
    experiences: listExperiences(),
    achievements: listAchievements(),
    projects: listProjects(),
    skills: listSkills(),
  });

  const userPrompt = JSON.stringify({
    job,
    profile: filtered,
  });

  const model = getModel();
  const promptHash = computePromptHash(
    model,
    GAP_ANALYSIS_SYSTEM_PROMPT,
    userPrompt,
  );

  let gaps: GapAnalysis;
  let cached = false;
  let tokensInput = 0;
  let tokensOutput = 0;

  const cachedRaw = getCachedResponse<GapAnalysis>(promptHash);
  if (cachedRaw) {
    gaps = cachedRaw;
    cached = true;
  } else {
    const client = createDeepSeekClient();
    const completion = await client.chat.completions.create({
      model,
      messages: [
        { role: "system", content: GAP_ANALYSIS_SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
      response_format: { type: "json_object" },
      temperature: 0.1,
    });

    tokensInput = completion.usage?.prompt_tokens ?? 0;
    tokensOutput = completion.usage?.completion_tokens ?? 0;

    const rawContent = completion.choices[0]?.message?.content ?? "";

    try {
      gaps = parseGapAnalysis(rawContent);
    } catch {
      return NextResponse.json(
        { error: "invalid_ai_response" },
        { status: 502 },
      );
    }

    setCachedResponse(
      promptHash,
      model,
      gaps as unknown as Record<string, unknown>,
      tokensInput,
      tokensOutput,
    );
  }

  const resume = createGeneratedResume({
    jobTitle: targetTitle,
    jobText: JSON.stringify(job),
    keywordsJson: {
      required: job.required,
      niceToHave: job.niceToHave,
      technologies: job.technologies,
      weightByItem: job.weightByItem,
    },
    gapsJson: gaps as unknown as Record<string, unknown>,
    status: "analyzing",
  });

  const hasCriticalGaps = gaps.critical.length > 0;
  updateGeneratedResumeStatus(
    resume.id,
    hasCriticalGaps ? "awaiting_answers" : "completed",
  );

  updateGeneratedResumeGaps(
    resume.id,
    gaps as unknown as Record<string, unknown>,
  );

  return NextResponse.json({
    resumeId: resume.id,
    gaps,
    cached,
  });
}
