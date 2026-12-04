// src/repository/skills.ts
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { skills, type NewSkill } from "@/db/schema";
import type {
  SkillCreateInput,
  SkillUpdateInput,
} from "@/lib/validators/profile";

export function listSkills() {
  return db.select().from(skills).all();
}

export function getSkillById(id: number) {
  return db.select().from(skills).where(eq(skills.id, id)).get();
}

export function createSkill(input: SkillCreateInput) {
  const values: NewSkill = {
    name: input.name,
    category: input.category,
    level: input.level,
    usedIn: input.usedIn,
  };
  return db.insert(skills).values(values).returning().get();
}

export function updateSkill(id: number, input: SkillUpdateInput) {
  return db
    .update(skills)
    .set(input)
    .where(eq(skills.id, id))
    .returning()
    .get();
}

export function deleteSkill(id: number) {
  return db.delete(skills).where(eq(skills.id, id)).run();
}
