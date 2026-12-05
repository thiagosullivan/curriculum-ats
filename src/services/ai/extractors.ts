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
