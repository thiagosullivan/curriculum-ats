// src/lib/validators/chat.ts
import { z } from "zod";

export const chatRequestSchema = z.object({
  message: z.string().min(1),
});

export const extractedTypeSchema = z.enum([
  "experiencia",
  "projeto",
  "skill",
  "curso",
  "learning",
]);

export const chatResponseSchema = z.object({
  type: extractedTypeSchema,
  data: z.record(z.string(), z.unknown()),
  confidence: z.number().min(0).max(1),
  clarificationQuestion: z.string().optional(),
});

export const chatConfirmSchema = z.object({
  type: extractedTypeSchema,
  data: z.record(z.string(), z.unknown()),
});

export type ChatRequestInput = z.infer<typeof chatRequestSchema>;
export type ChatResponsePayload = z.infer<typeof chatResponseSchema>;
export type ChatConfirmInput = z.infer<typeof chatConfirmSchema>;
