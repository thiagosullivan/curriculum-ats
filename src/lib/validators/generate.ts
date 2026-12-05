// src/lib/validators/generate.ts
import { z } from "zod";

const jobWeightSchema = z.enum(["critical", "important", "desirable"]);

const jobRequirementItemSchema = z.object({
  item: z.string().min(1),
  justification: z.string(),
  weight: jobWeightSchema,
});

export const jobExtractionInputSchema = z.object({
  required: z.array(jobRequirementItemSchema),
  niceToHave: z.array(jobRequirementItemSchema),
  seniority: z.enum(["junior", "pleno", "senior", "especialista"]),
  technologies: z.array(z.string()),
  weightByItem: z.record(z.string(), jobWeightSchema),
});

export type JobExtractionInput = z.infer<typeof jobExtractionInputSchema>;

export const gapItemSchema = z.object({
  item: z.string().min(1),
  reason: z.string(),
});

export const partialGapSchema = z.object({
  jobItem: z.string().min(1),
  profileItem: z.string().min(1),
  reason: z.string(),
});

export const gapAnalysisSchema = z.object({
  critical: z.array(gapItemSchema),
  important: z.array(gapItemSchema),
  desirable: z.array(gapItemSchema),
  partial: z.array(partialGapSchema),
});

export type GapAnalysisPayload = z.infer<typeof gapAnalysisSchema>;

export const analyzeRequestSchema = z.object({
  job: jobExtractionInputSchema,
  targetTitle: z.string().min(1),
});

export type AnalyzeRequestInput = z.infer<typeof analyzeRequestSchema>;

export const analyzeResponseSchema = z.object({
  resumeId: z.number().int().positive(),
  gaps: gapAnalysisSchema,
});

export type AnalyzeResponsePayload = z.infer<typeof analyzeResponseSchema>;

export const questionTypeSchema = z.enum([
  "yes_no_partial",
  "numeric_range",
  "free_text",
]);

export const questionSchema = z.object({
  id: z.string().min(1),
  topic: z.string().min(1),
  type: questionTypeSchema,
  question: z.string().min(1),
  options: z.array(z.string()).optional(),
});

export type QuestionPayload = z.infer<typeof questionSchema>;

export const questionsRequestSchema = z.object({
  resumeId: z.number().int().positive(),
});

export type QuestionsRequestInput = z.infer<typeof questionsRequestSchema>;

export const questionsResponseSchema = z.object({
  questions: z.array(questionSchema),
});

export type QuestionsResponsePayload = z.infer<typeof questionsResponseSchema>;

export const finalizeAnswerSchema = z.object({
  questionId: z.string().min(1),
  value: z.string(),
});

export const finalizeRequestSchema = z.object({
  resumeId: z.number().int().positive(),
  answers: z.array(finalizeAnswerSchema),
});

export type FinalizeRequestInput = z.infer<typeof finalizeRequestSchema>;

export const resumeBulletSchema = z.object({
  text: z.string().min(1),
  metricEstimated: z.boolean().default(false),
});

export const resumeExperienceSchema = z.object({
  company: z.string().min(1),
  role: z.string().min(1),
  startDate: z.string().min(1),
  endDate: z.string().min(1),
  bullets: z.array(resumeBulletSchema),
});

export const resumeSkillGroupSchema = z.object({
  category: z.string().min(1),
  items: z.array(z.string()),
});

export const resumeEducationSchema = z.object({
  institution: z.string().min(1),
  degree: z.string().min(1),
  startDate: z.string(),
  endDate: z.string(),
});

export const resumeCourseSchema = z.object({
  name: z.string().min(1),
  institution: z.string().min(1),
  year: z.string().min(1),
});

export const resumeLanguageSchema = z.object({
  name: z.string().min(1),
  level: z.string().min(1),
});

export const resumeLinksSchema = z.object({
  linkedin: z.string().optional().default(""),
  github: z.string().optional().default(""),
});

export const finalResumeSchema = z.object({
  targetTitle: z.string().min(1),
  summary: z.string().min(1),
  experiences: z.array(resumeExperienceSchema),
  skills: z.array(resumeSkillGroupSchema),
  education: z.array(resumeEducationSchema),
  courses: z.array(resumeCourseSchema),
  languages: z.array(resumeLanguageSchema),
  links: resumeLinksSchema,
});

export type FinalResumePayload = z.infer<typeof finalResumeSchema>;

export const finalizeResponseSchema = z.object({
  resume: finalResumeSchema,
  updatedGaps: gapAnalysisSchema,
  filePath: z.string(),
});

export type FinalizeResponsePayload = z.infer<typeof finalizeResponseSchema>;
