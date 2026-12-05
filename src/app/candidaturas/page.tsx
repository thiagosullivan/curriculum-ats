// src/app/candidaturas/page.tsx
import {
  listApplications,
  getApplicationStats,
} from "@/repository/applications";
import { ApplicationsTable } from "@/components/applications/ApplicationsTable";
import { StatsCards } from "@/components/applications/StatsCards";
import { NewApplicationButton } from "@/components/applications/NewApplicationButton";

type PageProps = {
  searchParams: Promise<{
    status?: string;
    from?: string;
    to?: string;
  }>;
};

export default async function CandidaturasPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const applications = listApplications({
    status: params.status as never,
    from: params.from,
    to: params.to,
  });
  const stats = getApplicationStats();

  return (
    <main className="mx-auto max-w-6xl space-y-6 p-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Candidaturas</h1>
        <NewApplicationButton />
      </header>
      <StatsCards stats={stats} />
      <ApplicationsTable
        applications={applications}
        initialFilters={{
          status: params.status,
          from: params.from,
          to: params.to,
        }}
      />
    </main>
  );
}
