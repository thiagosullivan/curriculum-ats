// src/services/ai/client.ts
import OpenAI from "openai";
import { getEnv } from "@/lib/env";

export function createDeepSeekClient(): OpenAI {
  const env = getEnv();
  return new OpenAI({
    baseURL: "https://api.deepseek.com",
    apiKey: env.DEEPSEEK_API_KEY,
  });
}

export function getModel(): string {
  return getEnv().DEEPSEEK_MODEL;
}
