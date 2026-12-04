// src/lib/validators/profile.ts
import { z } from "zod";

export const experienceCreateSchema = z.object({
  company: z.string().min(1),
  role: z.string().min(1),
  startDate: z.string().min(1),
  endDate: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
});

export const experienceUpdateSchema = experienceCreateSchema.partial();

export const achievementCreateSchema = z.object({
  experienceId: z.number().int().positive().optional().nullable(),
  projectId: z.number().int().positive().optional().nullable(),
  description: z.string().min(1),
  technologies: z.array(z.string()).default([]),
  resultMetric: z.string().optional().nullable(),
  metricConfirmed: z.boolean().default(false),
});

export const achievementUpdateSchema = achievementCreateSchema.partial();

export const projectCreateSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  stack: z.array(z.string()).default([]),
  link: z.string().optional().nullable(),
  status: z.string().min(1),
});

export const projectUpdateSchema = projectCreateSchema.partial();

export const skillCreateSchema = z.object({
  name: z.string().min(1),
  category: z.string().min(1),
  level: z.enum(["junior", "pleno", "senior", "especialista"]),
  usedIn: z.array(z.string()).default([]),
});

export const skillUpdateSchema = skillCreateSchema.partial();

export const courseCreateSchema = z.object({
  name: z.string().min(1),
  institution: z.string().min(1),
  year: z.string().min(1),
  technologies: z.array(z.string()).default([]),
});

export const courseUpdateSchema = courseCreateSchema.partial();

export const learningCreateSchema = z.object({
  name: z.string().min(1),
  status: z.string().min(1),
  context: z.string().optional().nullable(),
});

export const learningUpdateSchema = learningCreateSchema.partial();

export type ExperienceCreateInput = z.infer<typeof experienceCreateSchema>;
export type ExperienceUpdateInput = z.infer<typeof experienceUpdateSchema>;
export type AchievementCreateInput = z.infer<typeof achievementCreateSchema>;
export type AchievementUpdateInput = z.infer<typeof achievementUpdateSchema>;
export type ProjectCreateInput = z.infer<typeof projectCreateSchema>;
export type ProjectUpdateInput = z.infer<typeof projectUpdateSchema>;
export type SkillCreateInput = z.infer<typeof skillCreateSchema>;
export type SkillUpdateInput = z.infer<typeof skillUpdateSchema>;
export type CourseCreateInput = z.infer<typeof courseCreateSchema>;
export type CourseUpdateInput = z.infer<typeof courseUpdateSchema>;
export type LearningCreateInput = z.infer<typeof learningCreateSchema>;
export type LearningUpdateInput = z.infer<typeof learningUpdateSchema>;
