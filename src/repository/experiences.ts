// src/repository/experiences.ts
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { experiences, type NewExperience } from "@/db/schema";
import type {
  ExperienceCreateInput,
  ExperienceUpdateInput,
} from "@/lib/validators/profile";

export function listExperiences() {
  return db.select().from(experiences).all();
}

export function getExperienceById(id: number) {
  return db.select().from(experiences).where(eq(experiences.id, id)).get();
}

export function createExperience(input: ExperienceCreateInput) {
  const values: NewExperience = {
    company: input.company,
    role: input.role,
    startDate: input.startDate,
    endDate: input.endDate ?? null,
    description: input.description ?? null,
  };
  return db.insert(experiences).values(values).returning().get();
}

export function updateExperience(id: number, input: ExperienceUpdateInput) {
  return db
    .update(experiences)
    .set(input)
    .where(eq(experiences.id, id))
    .returning()
    .get();
}

export function deleteExperience(id: number) {
  return db.delete(experiences).where(eq(experiences.id, id)).run();
}
