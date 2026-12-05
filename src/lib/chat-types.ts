// src/lib/chat-types.ts
export type ExtractedType =
  | "experiencia"
  | "projeto"
  | "skill"
  | "curso"
  | "learning";

export type ExtractedPayload = {
  type: ExtractedType;
  data: Record<string, unknown>;
  confidence: number;
  clarificationQuestion?: string;
};

export type ChatMessageDto = {
  id: number;
  role: string;
  content: string;
  extractedJson: Record<string, unknown> | null;
  createdAt: string;
};

export type ChatApiResponse = {
  message: ChatMessageDto;
  extraction: ExtractedPayload | null;
  cached: boolean;
};
