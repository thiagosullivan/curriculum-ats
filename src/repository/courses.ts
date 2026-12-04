// src/repository/courses.ts
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { courses, type NewCourse } from "@/db/schema";
import type {
  CourseCreateInput,
  CourseUpdateInput,
} from "@/lib/validators/profile";

export function listCourses() {
  return db.select().from(courses).all();
}

export function getCourseById(id: number) {
  return db.select().from(courses).where(eq(courses.id, id)).get();
}

export function createCourse(input: CourseCreateInput) {
  const values: NewCourse = {
    name: input.name,
    institution: input.institution,
    year: input.year,
    technologies: input.technologies,
  };
  return db.insert(courses).values(values).returning().get();
}

export function updateCourse(id: number, input: CourseUpdateInput) {
  return db
    .update(courses)
    .set(input)
    .where(eq(courses.id, id))
    .returning()
    .get();
}

export function deleteCourse(id: number) {
  return db.delete(courses).where(eq(courses.id, id)).run();
}
