// src/db/schema.ts
import { sql } from "drizzle-orm";
import {
  index,
  integer,
  real,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core";

export const experiences = sqliteTable("experiences", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  company: text("company").notNull(),
  role: text("role").notNull(),
  startDate: text("start_date").notNull(),
  endDate: text("end_date"),
  description: text("description"),
  createdAt: text("created_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});

export const projects = sqliteTable("projects", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  description: text("description").notNull(),
  stack: text("stack", { mode: "json" }).$type<string[]>().notNull(),
  link: text("link"),
  status: text("status").notNull(),
  createdAt: text("created_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});

export const achievements = sqliteTable(
  "achievements",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    experienceId: integer("experience_id").references(() => experiences.id, {
      onDelete: "cascade",
    }),
    projectId: integer("project_id").references(() => projects.id, {
      onDelete: "cascade",
    }),
    description: text("description").notNull(),
    technologies: text("technologies", { mode: "json" })
      .$type<string[]>()
      .notNull(),
    resultMetric: text("result_metric"),
    metricConfirmed: integer("metric_confirmed", { mode: "boolean" })
      .notNull()
      .default(false),
    createdAt: text("created_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => ({
    experienceIdx: index("achievements_experience_id_idx").on(
      table.experienceId,
    ),
    projectIdx: index("achievements_project_id_idx").on(table.projectId),
  }),
);

export const skills = sqliteTable(
  "skills",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    name: text("name").notNull(),
    category: text("category").notNull(),
    level: text("level").notNull(),
    usedIn: text("used_in", { mode: "json" }).$type<string[]>().notNull(),
    createdAt: text("created_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => ({
    nameIdx: index("skills_name_idx").on(table.name),
  }),
);

export const courses = sqliteTable("courses", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  institution: text("institution").notNull(),
  year: text("year").notNull(),
  technologies: text("technologies", { mode: "json" })
    .$type<string[]>()
    .notNull(),
  createdAt: text("created_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});

export const learningItems = sqliteTable("learning_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  status: text("status").notNull(),
  context: text("context"),
  createdAt: text("created_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});

export const chatMessages = sqliteTable("chat_messages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  role: text("role").notNull(),
  content: text("content").notNull(),
  extractedJson: text("extracted_json", { mode: "json" }).$type<
    Record<string, unknown>
  >(),
  createdAt: text("created_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});

export const generatedResumes = sqliteTable(
  "generated_resumes",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    jobTitle: text("job_title").notNull(),
    jobText: text("job_text").notNull(),
    keywordsJson: text("keywords_json", { mode: "json" })
      .$type<Record<string, unknown>>()
      .notNull(),
    gapsJson: text("gaps_json", { mode: "json" })
      .$type<Record<string, unknown>>()
      .notNull(),
    questionsJson: text("questions_json", { mode: "json" }).$type<
      Record<string, unknown>
    >(),
    answersJson: text("answers_json", { mode: "json" }).$type<
      Record<string, unknown>
    >(),
    filePath: text("file_path"),
    status: text("status").notNull(),
    createdAt: text("created_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => ({
    createdAtIdx: index("generated_resumes_created_at_idx").on(table.createdAt),
  }),
);

export const aiCache = sqliteTable(
  "ai_cache",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    promptHash: text("prompt_hash").notNull(),
    model: text("model").notNull(),
    responseJson: text("response_json", { mode: "json" })
      .$type<Record<string, unknown>>()
      .notNull(),
    tokensInput: integer("tokens_input").notNull(),
    tokensOutput: integer("tokens_output").notNull(),
    createdAt: text("created_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => ({
    promptHashIdx: index("ai_cache_prompt_hash_idx").on(table.promptHash),
  }),
);

export const metricSuggestions = sqliteTable("metric_suggestions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  achievementId: integer("achievement_id")
    .notNull()
    .references(() => achievements.id, { onDelete: "cascade" }),
  rangeMin: real("range_min").notNull(),
  rangeMax: real("range_max").notNull(),
  chosenValue: real("chosen_value"),
  createdAt: text("created_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});

export const applications = sqliteTable(
  "applications",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    resumeId: integer("resume_id").references(() => generatedResumes.id, {
      onDelete: "set null",
    }),
    jobTitle: text("job_title").notNull(),
    jobLink: text("job_link"),
    status: text("status").notNull(),
    notes: text("notes"),
    appliedAt: text("applied_at")
      .notNull()
      .default(sql`CURRENT_DATE`),
    createdAt: text("created_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
    updatedAt: text("updated_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => ({
    statusIdx: index("applications_status_idx").on(table.status),
    appliedAtIdx: index("applications_applied_at_idx").on(table.appliedAt),
    resumeIdIdx: index("applications_resume_id_idx").on(table.resumeId),
  }),
);

export type Experience = typeof experiences.$inferSelect;
export type NewExperience = typeof experiences.$inferInsert;

export type Project = typeof projects.$inferSelect;
export type NewProject = typeof projects.$inferInsert;

export type Achievement = typeof achievements.$inferSelect;
export type NewAchievement = typeof achievements.$inferInsert;

export type Skill = typeof skills.$inferSelect;
export type NewSkill = typeof skills.$inferInsert;

export type Course = typeof courses.$inferSelect;
export type NewCourse = typeof courses.$inferInsert;

export type LearningItem = typeof learningItems.$inferSelect;
export type NewLearningItem = typeof learningItems.$inferInsert;

export type ChatMessage = typeof chatMessages.$inferSelect;
export type NewChatMessage = typeof chatMessages.$inferInsert;

export type GeneratedResume = typeof generatedResumes.$inferSelect;
export type NewGeneratedResume = typeof generatedResumes.$inferInsert;

export type AiCacheEntry = typeof aiCache.$inferSelect;
export type NewAiCacheEntry = typeof aiCache.$inferInsert;

export type MetricSuggestion = typeof metricSuggestions.$inferSelect;
export type NewMetricSuggestion = typeof metricSuggestions.$inferInsert;

export type Application = typeof applications.$inferSelect;
export type NewApplication = typeof applications.$inferInsert;
