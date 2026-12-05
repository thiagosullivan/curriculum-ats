// src/app/api/chat/history/route.ts
import { NextResponse } from "next/server";
import { listChatMessages } from "@/services/ai/chat";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({ messages: listChatMessages() });
}
