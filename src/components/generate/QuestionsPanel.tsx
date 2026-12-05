// src/components/generate/QuestionsPanel.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { QuestionCard } from "@/components/generate/QuestionCard";
import type { QuestionPayload } from "@/lib/validators/generate";

type Props = {
  resumeId: number;
  questions: QuestionPayload[];
};

export function QuestionsPanel({ resumeId, questions }: Props) {
  const router = useRouter();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setSaving(true);

    const payload = {
      resumeId,
      answers: questions.map((question) => ({
        questionId: question.id,
        value: answers[question.id] ?? "",
      })),
    };

    const response = await fetch("/api/generate/finalize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    setSaving(false);

    if (!response.ok) {
      setError("Não foi possível finalizar. Tente novamente.");
      return;
    }

    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-3">
        {questions.map((question) => (
          <QuestionCard
            key={question.id}
            question={question}
            value={answers[question.id] ?? ""}
            onChange={(value) =>
              setAnswers((prev) => ({ ...prev, [question.id]: value }))
            }
          />
        ))}
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <Button type="submit" disabled={saving}>
        {saving ? "Finalizando..." : "Finalizar currículo"}
      </Button>
    </form>
  );
}
