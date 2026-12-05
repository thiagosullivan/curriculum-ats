// src/services/ai/cache.ts
import { createHash } from "node:crypto";
import { findCacheByHash, insertCacheEntry } from "@/repository/cache";
import { getEnv } from "@/lib/env";

export function computePromptHash(
  model: string,
  systemPrompt: string,
  userPrompt: string,
): string {
  return createHash("sha256")
    .update(`${model}\n${systemPrompt}\n${userPrompt}`)
    .digest("hex");
}

export function getCachedResponse<T>(promptHash: string): T | null {
  const entry = findCacheByHash(promptHash);
  if (!entry) return null;

  const { CACHE_TTL_DAYS } = getEnv();
  const createdAt = new Date(entry.createdAt).getTime();
  const ttlMs = CACHE_TTL_DAYS * 24 * 60 * 60 * 1000;
  if (Date.now() - createdAt > ttlMs) return null;

  return entry.responseJson as T;
}

export function setCachedResponse(
  promptHash: string,
  model: string,
  responseJson: Record<string, unknown>,
  tokensInput: number,
  tokensOutput: number,
): void {
  insertCacheEntry({
    promptHash,
    model,
    responseJson,
    tokensInput,
    tokensOutput,
  });
}
