// src/services/ai/extractors.ts
import { z } from "zod";

const baseExtractionSchema = z.object({
  type: z.enum(["experiencia", "projeto", "skill", "curso", "learning"]),
  data: z.record(z.string(), z.unknown()),
  confidence: z.number().min(0).max(1),
  clarificationQuestion: z.string().optional(),
});

export type RawExtraction = z.infer<typeof baseExtractionSchema>;

export type PersistedType =
  | "experience"
  | "project"
  | "skill"
  | "course"
  | "learning";

const typeMap: Record<RawExtraction["type"], PersistedType> = {
  experiencia: "experience",
  projeto: "project",
  skill: "skill",
  curso: "course",
  learning: "learning",
};

export function parseExtraction(raw: string): RawExtraction {
  const parsed = JSON.parse(raw);
  return baseExtractionSchema.parse(parsed);
}

export function mapTypeToPersisted(type: RawExtraction["type"]): PersistedType {
  return typeMap[type];
}

export function stripJsonFences(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("```")) {
    const withoutFirst = trimmed.replace(/^```[a-z]*\n?/i, "");
    return withoutFirst.replace(/```$/, "").trim();
  }
  return trimmed;
}

const jobWeightSchema = z.enum(["critical", "important", "desirable"]);

export type JobWeight = z.infer<typeof jobWeightSchema>;

const jobRequirementItemSchema = z.object({
  item: z.string().min(1),
  justification: z.string(),
  weight: jobWeightSchema,
});

export type JobRequirementItem = z.infer<typeof jobRequirementItemSchema>;

const jobExtractionSchema = z.object({
  required: z.array(jobRequirementItemSchema),
  niceToHave: z.array(jobRequirementItemSchema),
  seniority: z.enum(["junior", "pleno", "senior", "especialista"]),
  technologies: z.array(z.string()),
  weightByItem: z.record(z.string(), jobWeightSchema).optional(),
});

export type JobExtraction = z.infer<typeof jobExtractionSchema>;

export function parseJobExtraction(raw: string): JobExtraction {
  const parsed = JSON.parse(stripJsonFences(raw));
  return jobExtractionSchema.parse(parsed);
}

const weightRank: Record<JobWeight, number> = {
  critical: 3,
  important: 2,
  desirable: 1,
};

export function buildWeightByItem(
  extraction: JobExtraction,
): Record<string, JobWeight> {
  const map: Record<string, JobWeight> = {};

  for (const entry of [...extraction.required, ...extraction.niceToHave]) {
    const key = entry.item.trim();
    if (!key) continue;
    const current = map[key];
    if (!current || weightRank[entry.weight] > weightRank[current]) {
      map[key] = entry.weight;
    }
  }

  return map;
}

const gapItemSchema = z.object({
  item: z.string().min(1),
  reason: z.string(),
});

const partialGapSchema = z.object({
  jobItem: z.string().min(1),
  profileItem: z.string().min(1),
  reason: z.string(),
});

const gapAnalysisSchema = z.object({
  critical: z.array(gapItemSchema),
  important: z.array(gapItemSchema),
  desirable: z.array(gapItemSchema),
  partial: z.array(partialGapSchema),
});

export type GapAnalysis = z.infer<typeof gapAnalysisSchema>;

export function parseGapAnalysis(raw: string): GapAnalysis {
  const parsed = JSON.parse(stripJsonFences(raw));
  return gapAnalysisSchema.parse(parsed);
}

const questionTypeSchema = z.enum([
  "yes_no_partial",
  "numeric_range",
  "free_text",
]);

export type QuestionType = z.infer<typeof questionTypeSchema>;

const questionSchema = z.object({
  id: z.string().min(1),
  topic: z.string().min(1),
  type: questionTypeSchema,
  question: z.string().min(1),
  options: z.array(z.string()).optional(),
});

export type Question = z.infer<typeof questionSchema>;

const questionsResponseSchema = z.object({
  questions: z.array(questionSchema),
});

export type QuestionsResponse = z.infer<typeof questionsResponseSchema>;

export function parseQuestions(raw: string): Question[] {
  const parsed = JSON.parse(stripJsonFences(raw));
  return questionsResponseSchema.parse(parsed).questions;
}
