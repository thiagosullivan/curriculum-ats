// src/repository/projects.ts
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { projects, type NewProject } from "@/db/schema";
import type {
  ProjectCreateInput,
  ProjectUpdateInput,
} from "@/lib/validators/profile";

export function listProjects() {
  return db.select().from(projects).all();
}

export function getProjectById(id: number) {
  return db.select().from(projects).where(eq(projects.id, id)).get();
}

export function createProject(input: ProjectCreateInput) {
  const values: NewProject = {
    name: input.name,
    description: input.description,
    stack: input.stack,
    link: input.link ?? null,
    status: input.status,
  };
  return db.insert(projects).values(values).returning().get();
}

export function updateProject(id: number, input: ProjectUpdateInput) {
  return db
    .update(projects)
    .set(input)
    .where(eq(projects.id, id))
    .returning()
    .get();
}

export function deleteProject(id: number) {
  return db.delete(projects).where(eq(projects.id, id)).run();
}
