// src/components/chat/ExtractedDataPanel.tsx
"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ExtractedPayload } from "@/lib/chat-types";

type Props = {
  payload: ExtractedPayload | null;
  onConfirmed: () => void;
  onDiscarded: () => void;
};

const typeLabels: Record<ExtractedPayload["type"], string> = {
  experiencia: "Experiência",
  projeto: "Projeto",
  skill: "Habilidade",
  curso: "Curso",
  learning: "Aprendizado",
};

function toDraft(data: Record<string, unknown>): Record<string, string> {
  const next: Record<string, string> = {};
  for (const [key, value] of Object.entries(data)) {
    if (Array.isArray(value)) {
      next[key] = value.join(", ");
    } else if (value === null || value === undefined) {
      next[key] = "";
    } else {
      next[key] = String(value);
    }
  }
  return next;
}

export function ExtractedDataPanel({
  payload,
  onConfirmed,
  onDiscarded,
}: Props) {
  const router = useRouter();
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [editedPayloadKey, setEditedPayloadKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const payloadKey = useMemo(() => {
    if (!payload) return null;
    return JSON.stringify(payload);
  }, [payload]);

  if (payloadKey !== editedPayloadKey) {
    setEditedPayloadKey(payloadKey);
    setDraft(payload ? toDraft(payload.data) : {});
    setError(null);
  }

  if (!payload) {
    return (
      <div className="flex h-[420px] items-center justify-center rounded-md border p-4 text-sm text-muted-foreground">
        Nenhum dado extraído ainda.
      </div>
    );
  }

  const currentPayload: ExtractedPayload = payload;
  const lowConfidence = currentPayload.confidence < 0.6;

  function handleFieldChange(key: string, value: string) {
    setDraft((prev) => ({ ...prev, [key]: value }));
  }

  function buildData(): Record<string, unknown> {
    const result: Record<string, unknown> = {};
    for (const [key, raw] of Object.entries(draft)) {
      const original = currentPayload.data[key];
      if (Array.isArray(original)) {
        result[key] = raw
          .split(",")
          .map((part) => part.trim())
          .filter(Boolean);
      } else if (typeof original === "boolean") {
        result[key] = raw === "true";
      } else if (typeof original === "number") {
        const numeric = Number(raw);
        result[key] = Number.isNaN(numeric) ? raw : numeric;
      } else {
        result[key] = raw === "" ? null : raw;
      }
    }
    return result;
  }

  async function handleConfirm() {
    setError(null);
    setSaving(true);
    const response = await fetch("/api/chat/confirm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: currentPayload.type,
        data: buildData(),
      }),
    });
    setSaving(false);
    if (!response.ok) {
      setError("Não foi possível confirmar. Verifique os campos.");
      return;
    }
    onConfirmed();
    router.refresh();
  }

  return (
    <div className="flex h-[420px] flex-col rounded-md border p-4">
      <div className="mb-2 flex items-center justify-between">
        <p className="font-medium">{typeLabels[currentPayload.type]}</p>
        <span className="text-xs text-muted-foreground">
          confiança: {(currentPayload.confidence * 100).toFixed(0)}%
        </span>
      </div>
      {lowConfidence && currentPayload.clarificationQuestion ? (
        <p className="mb-2 rounded-md bg-muted p-2 text-sm">
          {currentPayload.clarificationQuestion}
        </p>
      ) : null}
      <div className="flex-1 space-y-3 overflow-y-auto">
        {Object.keys(draft).map((key) => (
          <div key={key}>
            <Label htmlFor={`field-${key}`} className="mb-2">
              {key}
            </Label>
            <Input
              id={`field-${key}`}
              value={draft[key] ?? ""}
              onChange={(e) => handleFieldChange(key, e.target.value)}
            />
          </div>
        ))}
      </div>
      {error ? <p className="mt-2 text-sm text-destructive">{error}</p> : null}
      <div className="mt-3 flex gap-2">
        <Button
          type="button"
          onClick={handleConfirm}
          disabled={lowConfidence || saving}
        >
          {saving ? "Salvando..." : "Confirmar"}
        </Button>
        <Button type="button" variant="outline" onClick={onDiscarded}>
          Descartar
        </Button>
      </div>
    </div>
  );
}
