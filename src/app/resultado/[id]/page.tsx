// src/app/resultado/[id]/page.tsx
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { QuestionsPanel } from "@/components/generate/QuestionsPanel";
import { getGeneratedResumeById } from "@/repository/generatedResumes";
import type { QuestionPayload } from "@/lib/validators/generate";

type PageProps = {
  params: Promise<{ id: string }>;
};

function ResumeResult({ id }: { id: string }) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId)) notFound();

  const resume = getGeneratedResumeById(numericId);
  if (!resume) notFound();

  const questionsRaw = resume.questionsJson as unknown as {
    questions: QuestionPayload[];
  } | null;

  const questions = questionsRaw?.questions ?? [];

  return (
    <main className="mx-auto max-w-3xl space-y-6 p-6">
      <header>
        <h1 className="text-2xl font-semibold">{resume.jobTitle}</h1>
        <p className="text-sm text-muted-foreground">Status: {resume.status}</p>
      </header>

      {resume.status === "awaiting_answers" && questions.length > 0 ? (
        <section>
          <h2 className="mb-3 text-lg font-medium">
            Perguntas sobre gaps críticos
          </h2>
          <QuestionsPanel
            resumeId={resume.id}
            questions={questions}
            onSubmitted={() => {
              window.location.reload();
            }}
          />
        </section>
      ) : null}

      {resume.status === "awaiting_answers" && questions.length === 0 ? (
        <section>
          <p className="text-sm text-muted-foreground">
            Nenhuma pergunta gerada ainda.
          </p>
        </section>
      ) : null}

      {resume.status === "completed" ? (
        <section>
          <p className="text-sm text-muted-foreground">
            Currículo finalizado. Pré-visualização e download entram na próxima
            fase.
          </p>
        </section>
      ) : null}
    </main>
  );
}

export default function ResultadoPage({ params }: PageProps) {
  return (
    <Suspense fallback={<p className="p-6">Carregando...</p>}>
      <ResolvedPage params={params} />
    </Suspense>
  );
}

async function ResolvedPage({ params }: PageProps) {
  const { id } = await params;
  return <ResumeResult id={id} />;
}
