// src/repository/learning.ts
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { learningItems, type NewLearningItem } from "@/db/schema";
import type {
  LearningCreateInput,
  LearningUpdateInput,
} from "@/lib/validators/profile";

export function listLearningItems() {
  return db.select().from(learningItems).all();
}

export function getLearningItemById(id: number) {
  return db.select().from(learningItems).where(eq(learningItems.id, id)).get();
}

export function createLearningItem(input: LearningCreateInput) {
  const values: NewLearningItem = {
    name: input.name,
    status: input.status,
    context: input.context ?? null,
  };
  return db.insert(learningItems).values(values).returning().get();
}

export function updateLearningItem(id: number, input: LearningUpdateInput) {
  return db
    .update(learningItems)
    .set(input)
    .where(eq(learningItems.id, id))
    .returning()
    .get();
}

export function deleteLearningItem(id: number) {
  return db.delete(learningItems).where(eq(learningItems.id, id)).run();
}
