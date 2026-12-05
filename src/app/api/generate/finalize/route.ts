// src/app/api/generate/finalize/route.ts
import { NextRequest, NextResponse } from "next/server";
import { finalizeRequestSchema } from "@/lib/validators/generate";
import { RESUME_FINALIZATION_SYSTEM_PROMPT } from "@/services/ai/prompts";
import {
  computePromptHash,
  getCachedResponse,
  setCachedResponse,
} from "@/services/ai/cache";
import { createDeepSeekClient, getModel } from "@/services/ai/client";
import {
  parseFinalResume,
  type FinalResume,
  type GapAnalysis,
} from "@/services/ai/extractors";
import { validateAtsResume } from "@/services/ats/rules";
import { generateResumeDocx } from "@/services/docx/generator";
import { filterProfileForJob } from "@/services/ats/matcher";
import { listExperiences } from "@/repository/experiences";
import { listAchievements } from "@/repository/achievements";
import { listProjects } from "@/repository/projects";
import { listSkills } from "@/repository/skills";
import { listCourses } from "@/repository/courses";
import {
  getGeneratedResumeById,
  updateGeneratedResumeFinalization,
} from "@/repository/generatedResumes";

type JobShape = {
  required: { item: string; justification: string; weight: string }[];
  niceToHave: { item: string; justification: string; weight: string }[];
  seniority: string;
  technologies: string[];
  weightByItem: Record<string, string>;
};

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = finalizeRequestSchema.safeParse(body);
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

  if (resume.status === "completed" && resume.filePath) {
    return NextResponse.json({
      resume: null,
      updatedGaps: resume.gapsJson as unknown as GapAnalysis,
      filePath: resume.filePath,
      idempotent: true,
    });
  }

  const job = JSON.parse(resume.jobText) as JobShape;
  const gaps = resume.gapsJson as unknown as GapAnalysis;

  const profile = filterProfileForJob({
    job: {
      required: job.required as never,
      niceToHave: job.niceToHave as never,
      seniority: job.seniority as never,
      technologies: job.technologies,
      weightByItem: job.weightByItem as never,
    },
    experiences: listExperiences(),
    achievements: listAchievements(),
    projects: listProjects(),
    skills: listSkills(),
  });

  const courses = listCourses();

  const userPrompt = JSON.stringify({
    job,
    profile,
    courses,
    answers: parsed.data.answers,
    targetTitle: resume.jobTitle,
  });

  const model = getModel();
  const promptHash = computePromptHash(
    model,
    RESUME_FINALIZATION_SYSTEM_PROMPT,
    userPrompt,
  );

  let finalResume: FinalResume;
  let cached = false;
  let tokensInput = 0;
  let tokensOutput = 0;

  const cachedRaw = getCachedResponse<FinalResume>(promptHash);
  if (cachedRaw) {
    finalResume = cachedRaw;
    cached = true;
  } else {
    const client = createDeepSeekClient();
    const completion = await client.chat.completions.create({
      model,
      messages: [
        { role: "system", content: RESUME_FINALIZATION_SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
      response_format: { type: "json_object" },
      temperature: 0.2,
    });

    tokensInput = completion.usage?.prompt_tokens ?? 0;
    tokensOutput = completion.usage?.completion_tokens ?? 0;

    const rawContent = completion.choices[0]?.message?.content ?? "";

    try {
      finalResume = parseFinalResume(rawContent);
    } catch {
      return NextResponse.json(
        { error: "invalid_ai_response" },
        { status: 502 },
      );
    }

    setCachedResponse(
      promptHash,
      model,
      finalResume as unknown as Record<string, unknown>,
      tokensInput,
      tokensOutput,
    );
  }

  const atsResult = validateAtsResume(finalResume);
  if (!atsResult.ok) {
    return NextResponse.json(
      { error: "invalid_ats_output", errors: atsResult.errors },
      { status: 502 },
    );
  }

  const filePath = await generateResumeDocx(finalResume, resume.id);

  updateGeneratedResumeFinalization(resume.id, {
    answersJson: {
      answers: parsed.data.answers,
      resume: finalResume,
    } as unknown as Record<string, unknown>,
    filePath,
  });

  return NextResponse.json({
    resume: finalResume,
    updatedGaps: gaps,
    filePath,
    cached,
  });
}
