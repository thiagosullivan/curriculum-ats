// src/lib/validators/job.ts
import { z } from "zod";

export const jobExtractRequestSchema = z.object({
  text: z.string().min(1),
});

export const jobWeightSchema = z.enum(["critical", "important", "desirable"]);

export const jobRequirementItemSchema = z.object({
  item: z.string().min(1),
  justification: z.string(),
  weight: jobWeightSchema,
});

export const jobExtractResponseSchema = z.object({
  required: z.array(jobRequirementItemSchema),
  niceToHave: z.array(jobRequirementItemSchema),
  seniority: z.enum(["junior", "pleno", "senior", "especialista"]),
  technologies: z.array(z.string()),
  weightByItem: z.record(z.string(), jobWeightSchema),
});

export type JobExtractRequestInput = z.infer<typeof jobExtractRequestSchema>;
export type JobExtractResponse = z.infer<typeof jobExtractResponseSchema>;
