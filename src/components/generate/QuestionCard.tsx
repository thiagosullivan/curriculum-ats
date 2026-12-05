// src/components/generate/QuestionCard.tsx
"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { QuestionPayload } from "@/lib/validators/generate";

type Props = {
  question: QuestionPayload;
  value: string;
  onChange: (value: string) => void;
};

export function QuestionCard({ question, value, onChange }: Props) {
  return (
    <div className="rounded-md border p-4">
      <p className="mb-1 text-xs uppercase tracking-wide text-muted-foreground">
        {question.topic}
      </p>
      <p className="mb-3 text-sm">{question.question}</p>

      {question.type === "yes_no_partial" ? (
        <div className="flex flex-wrap gap-2">
          {(question.options ?? ["Sim", "Parcialmente", "Não"]).map(
            (option) => (
              <button
                key={option}
                type="button"
                onClick={() => onChange(option)}
                className={
                  value === option
                    ? "rounded-md border border-primary bg-primary px-3 py-1 text-sm text-primary-foreground"
                    : "rounded-md border px-3 py-1 text-sm"
                }
              >
                {option}
              </button>
            ),
          )}
        </div>
      ) : question.type === "numeric_range" ? (
        <div>
          <Label htmlFor={`q-${question.id}`} className="mb-2">
            Valor
          </Label>
          <Input
            id={`q-${question.id}`}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder="Ex.: 28%"
          />
        </div>
      ) : (
        <div>
          <Label htmlFor={`q-${question.id}`} className="mb-2">
            Resposta
          </Label>
          <Input
            id={`q-${question.id}`}
            value={value}
            onChange={(event) => onChange(event.target.value)}
          />
        </div>
      )}
    </div>
  );
}
