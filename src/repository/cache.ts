// src/repository/cache.ts
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { aiCache, type NewAiCacheEntry } from "@/db/schema";

export function findCacheByHash(promptHash: string) {
  return db
    .select()
    .from(aiCache)
    .where(eq(aiCache.promptHash, promptHash))
    .get();
}

export function insertCacheEntry(input: NewAiCacheEntry) {
  return db.insert(aiCache).values(input).returning().get();
}
