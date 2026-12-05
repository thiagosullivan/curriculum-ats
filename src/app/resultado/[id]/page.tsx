// src/app/resultado/[id]/page.tsx
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { QuestionsPanel } from "@/components/generate/QuestionsPanel";
import { ResumePreview } from "@/components/generate/ResumePreview";
import { ApplicationBlock } from "@/components/applications/ApplicationBlock";
import { getGeneratedResumeById } from "@/repository/generatedResumes";
import { getApplicationByResumeId } from "@/repository/applications";
import type {
  FinalResumePayload,
  QuestionPayload,
} from "@/lib/validators/generate";

type PageProps = {
  params: Promise<{ id: string }>;
};

type AnswersShape = {
  resume?: FinalResumePayload;
};

function ResumeResult({ id }: { id: string }) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId)) notFound();

  const resume = getGeneratedResumeById(numericId);
  if (!resume) notFound();

  const existingApplication = getApplicationByResumeId(numericId);

  const questionsRaw = resume.questionsJson as unknown as {
    questions: QuestionPayload[];
  } | null;
  const answersRaw = resume.answersJson as unknown as AnswersShape | null;

  const questions = questionsRaw?.questions ?? [];
  const finalResume = answersRaw?.resume ?? null;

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
          <QuestionsPanel resumeId={resume.id} questions={questions} />
        </section>
      ) : null}

      {resume.status === "awaiting_answers" && questions.length === 0 ? (
        <section>
          <p className="text-sm text-muted-foreground">
            Nenhuma pergunta gerada ainda.
          </p>
        </section>
      ) : null}

      {resume.status === "completed" && finalResume ? (
        <section>
          <ResumePreview resumeId={resume.id} resume={finalResume} />
        </section>
      ) : null}

      {resume.status === "completed" ? (
        <ApplicationBlock
          resumeId={resume.id}
          jobTitle={resume.jobTitle}
          existingApplicationId={existingApplication?.id ?? null}
        />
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
