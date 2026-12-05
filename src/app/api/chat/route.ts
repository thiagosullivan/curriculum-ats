// src/app/api/chat/route.ts
import { NextRequest, NextResponse } from "next/server";
import { chatRequestSchema } from "@/lib/validators/chat";

import { FEEDER_SYSTEM_PROMPT } from "@/services/ai/prompts";
import {
  computePromptHash,
  getCachedResponse,
  setCachedResponse,
} from "@/services/ai/cache";
import { createDeepSeekClient, getModel } from "@/services/ai/client";
import { parseExtraction, stripJsonFences } from "@/services/ai/extractors";
import type { ChatApiResponse, ExtractedPayload } from "@/lib/chat-types";
import { insertChatMessage, listChatMessages } from "@/services/ai/chat";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = chatRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid_payload", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const userMessage = insertChatMessage({
    role: "user",
    content: parsed.data.message,
  });

  const model = getModel();
  const promptHash = computePromptHash(
    model,
    FEEDER_SYSTEM_PROMPT,
    parsed.data.message,
  );

  let extraction: ExtractedPayload | null = null;
  let cached = false;
  let tokensInput = 0;
  let tokensOutput = 0;

  const cachedRaw = getCachedResponse<ExtractedPayload>(promptHash);
  if (cachedRaw) {
    extraction = cachedRaw;
    cached = true;
  } else {
    const client = createDeepSeekClient();
    const completion = await client.chat.completions.create({
      model,
      messages: [
        { role: "system", content: FEEDER_SYSTEM_PROMPT },
        { role: "user", content: parsed.data.message },
      ],
      response_format: { type: "json_object" },
      temperature: 0.1,
    });

    tokensInput = completion.usage?.prompt_tokens ?? 0;
    tokensOutput = completion.usage?.completion_tokens ?? 0;

    const rawContent = completion.choices[0]?.message?.content ?? "";
    const cleaned = stripJsonFences(rawContent);
    const parsedExtraction = parseExtraction(cleaned);
    extraction = parsedExtraction as ExtractedPayload;

    setCachedResponse(
      promptHash,
      model,
      parsedExtraction as unknown as Record<string, unknown>,
      tokensInput,
      tokensOutput,
    );
  }

  const assistantMessage = insertChatMessage({
    role: "assistant",
    content: extraction
      ? JSON.stringify(extraction)
      : "Não foi possível interpretar a mensagem.",
    extractedJson: extraction
      ? (extraction as unknown as Record<string, unknown>)
      : null,
  });

  const response: ChatApiResponse = {
    message: assistantMessage
      ? {
          id: assistantMessage.id,
          role: assistantMessage.role,
          content: assistantMessage.content,
          extractedJson:
            (assistantMessage.extractedJson as Record<
              string,
              unknown
            > | null) ?? null,
          createdAt: assistantMessage.createdAt,
        }
      : {
          id: userMessage?.id ?? 0,
          role: "assistant",
          content: "",
          extractedJson: null,
          createdAt: new Date().toISOString(),
        },
    extraction,
    cached,
  };

  return NextResponse.json(response);
}

export async function GET() {
  return NextResponse.json({ messages: listChatMessages() });
}
