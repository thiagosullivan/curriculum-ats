// src/app/candidaturas/[id]/page.tsx
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";
import { getApplicationById } from "@/repository/applications";
import { ApplicationForm } from "@/components/applications/ApplicationForm";
import { StatusBadge } from "@/components/applications/StatusBadge";
import type { ApplicationStatus } from "@/lib/validators/applications";

type PageProps = {
  params: Promise<{ id: string }>;
};

function ApplicationDetail({ id }: { id: string }) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId)) notFound();

  const application = getApplicationById(numericId);
  if (!application) notFound();

  return (
    <main className="mx-auto max-w-3xl space-y-6 p-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold">{application.jobTitle}</h1>
        <div className="flex items-center gap-2">
          <StatusBadge status={application.status as ApplicationStatus} />
          <span className="text-sm text-muted-foreground">
            {application.appliedAt}
          </span>
        </div>
        {application.jobLink ? (
          <a
            href={application.jobLink}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm underline"
          >
            Link da vaga
          </a>
        ) : null}
      </header>

      <section>
        <h2 className="mb-2 text-lg font-medium">Editar</h2>
        <ApplicationForm
          mode="edit"
          applicationId={application.id}
          initialValues={{
            resumeId: application.resumeId,
            jobTitle: application.jobTitle,
            jobLink: application.jobLink,
            status: application.status as ApplicationStatus,
            notes: application.notes,
            appliedAt: application.appliedAt,
          }}
        />
      </section>

      {application.resumeId ? (
        <section className="rounded-md border p-4">
          <p className="text-sm">Currículo vinculado</p>
          <div className="mt-2 flex gap-3">
            <Link
              href={`/resultado/${application.resumeId}`}
              className="text-sm underline"
            >
              Ver currículo
            </Link>
            <a
              href={`/api/download/${application.resumeId}`}
              className="text-sm underline"
            >
              Baixar .docx
            </a>
          </div>
        </section>
      ) : null}
    </main>
  );
}

export default function CandidaturaDetailPage({ params }: PageProps) {
  return (
    <Suspense fallback={<p className="p-6">Carregando...</p>}>
      <ResolvedPage params={params} />
    </Suspense>
  );
}

async function ResolvedPage({ params }: PageProps) {
  const { id } = await params;
  return <ApplicationDetail id={id} />;
}
