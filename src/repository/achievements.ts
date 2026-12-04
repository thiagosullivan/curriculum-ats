// src/repository/achievements.ts
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { achievements, type NewAchievement } from "@/db/schema";
import type {
  AchievementCreateInput,
  AchievementUpdateInput,
} from "@/lib/validators/profile";

export function listAchievements() {
  return db.select().from(achievements).all();
}

export function getAchievementById(id: number) {
  return db.select().from(achievements).where(eq(achievements.id, id)).get();
}

export function createAchievement(input: AchievementCreateInput) {
  const values: NewAchievement = {
    experienceId: input.experienceId ?? null,
    projectId: input.projectId ?? null,
    description: input.description,
    technologies: input.technologies,
    resultMetric: input.resultMetric ?? null,
    metricConfirmed: input.metricConfirmed,
  };
  return db.insert(achievements).values(values).returning().get();
}

export function updateAchievement(id: number, input: AchievementUpdateInput) {
  return db
    .update(achievements)
    .set(input)
    .where(eq(achievements.id, id))
    .returning()
    .get();
}

export function deleteAchievement(id: number) {
  return db.delete(achievements).where(eq(achievements.id, id)).run();
}
