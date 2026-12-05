// src/repository/chat.ts
import { asc } from "drizzle-orm";
import { db } from "@/db/client";
import { chatMessages, type NewChatMessage } from "@/db/schema";

export function listChatMessages() {
  return db
    .select()
    .from(chatMessages)
    .orderBy(asc(chatMessages.createdAt))
    .all();
}

export function insertChatMessage(input: NewChatMessage) {
  return db.insert(chatMessages).values(input).returning().get();
}
