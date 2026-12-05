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

const resumeBulletSchema = z.object({
  text: z.string().min(1),
  metricEstimated: z.boolean().default(false),
});

const resumeExperienceSchema = z.object({
  company: z.string().min(1),
  role: z.string().min(1),
  startDate: z.string().min(1),
  endDate: z.string().min(1),
  bullets: z.array(resumeBulletSchema),
});

const resumeSkillGroupSchema = z.object({
  category: z.string().min(1),
  items: z.array(z.string()),
});

const resumeEducationSchema = z.object({
  institution: z.string().min(1),
  degree: z.string().min(1),
  startDate: z.string(),
  endDate: z.string(),
});

const resumeCourseSchema = z.object({
  name: z.string().min(1),
  institution: z.string().min(1),
  year: z.string().min(1),
});

const resumeLanguageSchema = z.object({
  name: z.string().min(1),
  level: z.string().min(1),
});

const resumeLinksSchema = z.object({
  linkedin: z.string().optional().default(""),
  github: z.string().optional().default(""),
});

const resumeSchema = z.object({
  targetTitle: z.string().min(1),
  summary: z.string().min(1),
  experiences: z.array(resumeExperienceSchema),
  skills: z.array(resumeSkillGroupSchema),
  education: z.array(resumeEducationSchema),
  courses: z.array(resumeCourseSchema),
  languages: z.array(resumeLanguageSchema),
  links: resumeLinksSchema,
});

export type ResumeBullet = z.infer<typeof resumeBulletSchema>;
export type ResumeExperience = z.infer<typeof resumeExperienceSchema>;
export type ResumeSkillGroup = z.infer<typeof resumeSkillGroupSchema>;
export type ResumeEducation = z.infer<typeof resumeEducationSchema>;
export type ResumeCourse = z.infer<typeof resumeCourseSchema>;
export type ResumeLanguage = z.infer<typeof resumeLanguageSchema>;
export type ResumeLinks = z.infer<typeof resumeLinksSchema>;
export type FinalResume = z.infer<typeof resumeSchema>;

export function parseFinalResume(raw: string): FinalResume {
  const parsed = JSON.parse(stripJsonFences(raw));
  return resumeSchema.parse(parsed);
}
