// src/lib/env.ts
import { z } from "zod";

const envSchema = z.object({
  DEEPSEEK_API_KEY: z.string().min(1, "DEEPSEEK_API_KEY is required"),
  DEEPSEEK_MODEL: z.string().min(1).default("deepseek-chat"),
  DATABASE_PATH: z.string().min(1).default("./data/perfil.db"),
  MAX_QUESTIONS: z.coerce.number().int().positive().default(5),
  CACHE_TTL_DAYS: z.coerce.number().int().positive().default(30),
});

export type Env = z.infer<typeof envSchema>;

let cachedEnv: Env | null = null;

export function getEnv(): Env {
  if (cachedEnv) return cachedEnv;

  const parsed = envSchema.safeParse({
    DEEPSEEK_API_KEY: process.env.DEEPSEEK_API_KEY,
    DEEPSEEK_MODEL: process.env.DEEPSEEK_MODEL,
    DATABASE_PATH: process.env.DATABASE_PATH,
    MAX_QUESTIONS: process.env.MAX_QUESTIONS,
    CACHE_TTL_DAYS: process.env.CACHE_TTL_DAYS,
  });

  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid environment variables: ${issues}`);
  }

  cachedEnv = parsed.data;
  return cachedEnv;
}
