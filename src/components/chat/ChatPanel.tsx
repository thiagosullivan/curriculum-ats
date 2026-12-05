// src/components/chat/ChatPanel.tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ChatApiResponse, ExtractedPayload } from "@/lib/chat-types";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

type Props = {
  onExtracted: (payload: ExtractedPayload | null) => void;
};

export function ChatPanel({ onExtracted }: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSend(event: React.FormEvent) {
    event.preventDefault();
    if (!input.trim() || loading) return;

    const userText = input.trim();
    setInput("");
    setError(null);
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: "user", content: userText },
    ]);
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userText }),
      });

      if (!response.ok) {
        setError("Não foi possível processar a mensagem.");
        setLoading(false);
        return;
      }

      const data: ChatApiResponse = await response.json();
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${data.message.id}`,
          role: "assistant",
          content: data.extraction
            ? `Extraí um(a) ${data.extraction.type}. Confira ao lado.`
            : "Não consegui interpretar. Tente descrever de outra forma.",
        },
      ]);
      onExtracted(data.extraction);
    } catch {
      setError("Erro de rede ao enviar a mensagem.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex h-[420px] flex-col rounded-md border">
      <div className="flex-1 space-y-2 overflow-y-auto p-3">
        {messages.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Descreva uma experiência, projeto, habilidade, curso ou aprendizado.
          </p>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={
                message.role === "user"
                  ? "ml-auto max-w-[80%] rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground"
                  : "mr-auto max-w-[80%] rounded-md bg-muted px-3 py-2 text-sm"
              }
            >
              {message.content}
            </div>
          ))
        )}
      </div>
      {error ? (
        <p className="px-3 pb-2 text-sm text-destructive">{error}</p>
      ) : null}
      <form onSubmit={handleSend} className="flex gap-2 border-t p-3">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ex.: Trabalhei na Empresa X como dev pleno de 01/2020 a 03/2023..."
          disabled={loading}
        />
        <Button type="submit" disabled={loading || !input.trim()}>
          {loading ? "Enviando..." : "Enviar"}
        </Button>
      </form>
    </div>
  );
}
