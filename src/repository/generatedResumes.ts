// src/repository/generatedResumes.ts
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { generatedResumes, type NewGeneratedResume } from "@/db/schema";

export function createGeneratedResume(input: NewGeneratedResume) {
  return db.insert(generatedResumes).values(input).returning().get();
}

export function getGeneratedResumeById(id: number) {
  return db
    .select()
    .from(generatedResumes)
    .where(eq(generatedResumes.id, id))
    .get();
}

export function updateGeneratedResumeStatus(
  id: number,
  status: "analyzing" | "awaiting_answers" | "completed",
) {
  return db
    .update(generatedResumes)
    .set({ status })
    .where(eq(generatedResumes.id, id))
    .returning()
    .get();
}

export function updateGeneratedResumeGaps(
  id: number,
  gapsJson: Record<string, unknown>,
) {
  return db
    .update(generatedResumes)
    .set({ gapsJson })
    .where(eq(generatedResumes.id, id))
    .returning()
    .get();
}

export function updateGeneratedResumeQuestions(
  id: number,
  questionsJson: Record<string, unknown> | null,
) {
  return db
    .update(generatedResumes)
    .set({ questionsJson })
    .where(eq(generatedResumes.id, id))
    .returning()
    .get();
}
