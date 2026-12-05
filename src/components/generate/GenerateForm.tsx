// src/components/generate/GenerateForm.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AnalyzeResult, JobExtractResult } from "@/lib/generate-types";

type Step = "idle" | "extracting" | "analyzing" | "questions" | "redirecting";

const stepLabels: Record<Step, string> = {
  idle: "",
  extracting: "Extraindo requisitos da vaga...",
  analyzing: "Analisando gaps entre vaga e perfil...",
  questions: "Gerando perguntas sobre gaps críticos...",
  redirecting: "Redirecionando...",
};

export function GenerateForm() {
  const router = useRouter();
  const [jobText, setJobText] = useState("");
  const [targetTitle, setTargetTitle] = useState("");
  const [step, setStep] = useState<Step>("idle");
  const [error, setError] = useState<string | null>(null);

  const busy = step !== "idle";
  const canSubmit =
    jobText.trim().length > 0 && targetTitle.trim().length > 0 && !busy;

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!canSubmit) return;

    console.log("DEBUG canSubmit:", canSubmit, {
      jobTextLen: jobText.length,
      targetTitleLen: targetTitle.length,
      busy,
    });

    setError(null);

    try {
      setStep("extracting");
      const extractResponse = await fetch("/api/job/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: jobText }),
      });
      if (!extractResponse.ok) {
        setError("Não foi possível extrair os requisitos da vaga.");
        setStep("idle");
        return;
      }
      const job: JobExtractResult = await extractResponse.json();

      setStep("analyzing");
      const analyzeResponse = await fetch("/api/generate/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ job, targetTitle }),
      });
      if (!analyzeResponse.ok) {
        setError("Não foi possível analisar os gaps.");
        setStep("idle");
        return;
      }
      const analysis: AnalyzeResult = await analyzeResponse.json();

      if (analysis.gaps.critical.length > 0) {
        setStep("questions");
        const questionsResponse = await fetch("/api/generate/questions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ resumeId: analysis.resumeId }),
        });
        if (!questionsResponse.ok) {
          setError(
            "Currículo analisado, mas não foi possível gerar as perguntas.",
          );
        }
      }

      setStep("redirecting");
      router.push(`/resultado/${analysis.resumeId}`);
    } catch {
      setError("Erro de rede ao processar a vaga.");
      setStep("idle");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="job-text">Descrição da vaga</Label>
        <textarea
          id="job-text"
          value={jobText}
          onChange={(event) => setJobText(event.target.value)}
          placeholder="Cole aqui o texto da descrição da vaga..."
          rows={12}
          disabled={busy}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        />
      </div>

      <div>
        <Label htmlFor="target-title">Título alvo</Label>
        <Input
          id="target-title"
          value={targetTitle}
          onChange={(event) => setTargetTitle(event.target.value)}
          placeholder="Ex.: Desenvolvedor Frontend Sênior"
          disabled={busy}
        />
      </div>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      {busy ? (
        <p className="text-sm text-muted-foreground">{stepLabels[step]}</p>
      ) : null}

      <button
        type="submit"
        disabled={!canSubmit}
        className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-50"
      >
        Analisar vaga
      </button>
    </form>
  );
}
