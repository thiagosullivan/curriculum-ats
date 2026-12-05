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
