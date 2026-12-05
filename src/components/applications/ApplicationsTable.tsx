// src/components/applications/ApplicationsTable.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  STATUS_OPTIONS,
  StatusBadge,
  statusLabel,
} from "@/components/applications/StatusBadge";
import type { ApplicationStatus } from "@/lib/validators/applications";

type ApplicationRow = {
  id: number;
  resumeId: number | null;
  jobTitle: string;
  jobLink: string | null;
  status: string;
  notes: string | null;
  appliedAt: string;
  createdAt: string;
  updatedAt: string;
};

type Props = {
  applications: ApplicationRow[];
  initialFilters: {
    status?: string;
    from?: string;
    to?: string;
  };
};

export function ApplicationsTable({ applications, initialFilters }: Props) {
  const router = useRouter();
  const [status, setStatus] = useState(initialFilters.status ?? "");
  const [from, setFrom] = useState(initialFilters.from ?? "");
  const [to, setTo] = useState(initialFilters.to ?? "");
  const [deletingId, setDeletingId] = useState<number | null>(null);

  function applyFilters() {
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    const query = params.toString();
    router.push(`/candidaturas${query ? `?${query}` : ""}`);
  }

  async function handleDelete(id: number) {
    if (!confirm("Excluir esta candidatura?")) return;
    setDeletingId(id);
    const response = await fetch(`/api/applications/${id}`, {
      method: "DELETE",
    });
    setDeletingId(null);
    if (response.ok) {
      router.refresh();
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <Label htmlFor="filter-status">Status</Label>
          <select
            id="filter-status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="">Todos</option>
            {STATUS_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {statusLabel(option)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="filter-from">De</Label>
          <Input
            id="filter-from"
            type="date"
            value={from}
            onChange={(event) => setFrom(event.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="filter-to">Até</Label>
          <Input
            id="filter-to"
            type="date"
            value={to}
            onChange={(event) => setTo(event.target.value)}
          />
        </div>
      </div>
      <Button type="button" variant="outline" onClick={applyFilters}>
        Aplicar filtros
      </Button>

      {applications.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Nenhuma candidatura registrada.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-md border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-3 py-2 text-left">Título</th>
                <th className="px-3 py-2 text-left">Link</th>
                <th className="px-3 py-2 text-left">Status</th>
                <th className="px-3 py-2 text-left">Data</th>
                <th className="px-3 py-2 text-left">Observações</th>
                <th className="px-3 py-2 text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((application) => (
                <tr key={application.id} className="border-t">
                  <td className="px-3 py-2">{application.jobTitle}</td>
                  <td className="px-3 py-2">
                    {application.jobLink ? (
                      <a
                        href={application.jobLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline"
                      >
                        Abrir
                      </a>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="px-3 py-2">
                    <StatusBadge
                      status={application.status as ApplicationStatus}
                    />
                  </td>
                  <td className="px-3 py-2">{application.appliedAt}</td>
                  <td className="px-3 py-2">{application.notes ?? "—"}</td>
                  <td className="px-3 py-2 text-right">
                    <div className="flex justify-end gap-2">
                      <Link
                        href={`/candidaturas/${application.id}`}
                        className="rounded-md border px-2 py-1 text-xs"
                      >
                        Editar
                      </Link>
                      {application.resumeId ? (
                        <Link
                          href={`/resultado/${application.resumeId}`}
                          className="rounded-md border px-2 py-1 text-xs"
                        >
                          Ver currículo
                        </Link>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => handleDelete(application.id)}
                        disabled={deletingId === application.id}
                        className="rounded-md border border-destructive px-2 py-1 text-xs text-destructive"
                      >
                        {deletingId === application.id
                          ? "Excluindo..."
                          : "Excluir"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
