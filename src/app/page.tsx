// src/app/page.tsx
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { HealthBadge } from "@/components/dashboard/HealthBadge";
import { listExperiences } from "@/repository/experiences";
import { listProjects } from "@/repository/projects";
import { listSkills } from "@/repository/skills";
import { getApplicationStats } from "@/repository/applications";
import { statusLabel } from "@/components/applications/StatusBadge";
import { db } from "@/db/client";
import { generatedResumes } from "@/db/schema";
import { sql } from "drizzle-orm";

const shortcuts = [
  { href: "/perfil", label: "Alimentar perfil" },
  { href: "/gerar", label: "Gerar currículo" },
  { href: "/candidaturas", label: "Ver candidaturas" },
];

export default function DashboardPage() {
  const experiencesCount = listExperiences().length;
  const projectsCount = listProjects().length;
  const skillsCount = listSkills().length;
  const applicationsStats = getApplicationStats();
  const resumesCount =
    db
      .select({ count: sql<number>`count(*)` })
      .from(generatedResumes)
      .get()?.count ?? 0;

  return (
    <main className="mx-auto max-w-6xl space-y-6 p-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <HealthBadge />
      </header>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">
              Experiências
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{experiencesCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">
              Projetos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{projectsCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">
              Habilidades
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{skillsCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">
              Currículos gerados
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{resumesCount}</p>
          </CardContent>
        </Card>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-medium">Candidaturas por status</h2>
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {(
            [
              "sent",
              "in_review",
              "interview",
              "rejected",
              "offer",
              "withdrawn",
            ] as const
          ).map((status) => (
            <Card key={status}>
              <CardHeader>
                <CardTitle className="text-xs uppercase tracking-wide text-muted-foreground">
                  {statusLabel(status)}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-lg font-semibold">
                  {applicationsStats[status]}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          Total: {applicationsStats.total}
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-medium">Atalhos</h2>
        <div className="flex flex-wrap gap-3">
          {shortcuts.map((shortcut) => (
            <Link
              key={shortcut.href}
              href={shortcut.href}
              className="rounded-md border px-4 py-2 text-sm hover:bg-muted"
            >
              {shortcut.label}
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
