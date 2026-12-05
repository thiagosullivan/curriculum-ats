// src/components/applications/StatsCards.tsx
import type { ApplicationStats } from "@/repository/applications";
import { statusLabel } from "@/components/applications/StatusBadge";
import type { ApplicationStatus } from "@/lib/validators/applications";

type Props = {
  stats: ApplicationStats;
};

const order: ApplicationStatus[] = [
  "sent",
  "in_review",
  "interview",
  "rejected",
  "offer",
  "withdrawn",
];

export function StatsCards({ stats }: Props) {
  return (
    <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {order.map((status) => (
        <div key={status} className="rounded-md border p-3">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">
            {statusLabel(status)}
          </p>
          <p className="text-lg font-semibold">{stats[status]}</p>
        </div>
      ))}
      <div className="rounded-md border p-3">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">
          Total
        </p>
        <p className="text-lg font-semibold">{stats.total}</p>
      </div>
    </div>
  );
}
