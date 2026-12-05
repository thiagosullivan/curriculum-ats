// src/components/applications/ApplicationForm.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  STATUS_OPTIONS,
  statusLabel,
} from "@/components/applications/StatusBadge";
import type { ApplicationStatus } from "@/lib/validators/applications";

type Props = {
  mode: "create" | "edit";
  applicationId?: number;
  initialValues?: {
    resumeId?: number | null;
    jobTitle: string;
    jobLink?: string | null;
    status: ApplicationStatus;
    notes?: string | null;
    appliedAt: string;
  };
  onSuccess?: () => void;
  onCancel?: () => void;
  showCancel?: boolean;
};

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function ApplicationForm({
  mode,
  applicationId,
  initialValues,
  onSuccess,
  onCancel,
  showCancel = false,
}: Props) {
  const router = useRouter();
  const [jobTitle, setJobTitle] = useState(initialValues?.jobTitle ?? "");
  const [jobLink, setJobLink] = useState(initialValues?.jobLink ?? "");
  const [status, setStatus] = useState<ApplicationStatus>(
    initialValues?.status ?? "sent",
  );
  const [notes, setNotes] = useState(initialValues?.notes ?? "");
  const [appliedAt, setAppliedAt] = useState(
    initialValues?.appliedAt ?? todayIso(),
  );
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setSaving(true);

    const payload = {
      resumeId: initialValues?.resumeId ?? null,
      jobTitle,
      jobLink: jobLink || null,
      status,
      notes: notes || null,
      appliedAt,
    };

    const url =
      mode === "edit"
        ? `/api/applications/${applicationId}`
        : "/api/applications";
    const method = mode === "edit" ? "PATCH" : "POST";

    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    setSaving(false);

    if (!response.ok) {
      setError("Não foi possível salvar a candidatura.");
      return;
    }

    if (onSuccess) onSuccess();
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <Label htmlFor="app-jobTitle">Título da vaga</Label>
        <Input
          id="app-jobTitle"
          value={jobTitle}
          onChange={(event) => setJobTitle(event.target.value)}
          required
        />
      </div>
      <div>
        <Label htmlFor="app-jobLink">Link da vaga</Label>
        <Input
          id="app-jobLink"
          value={jobLink}
          onChange={(event) => setJobLink(event.target.value)}
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <Label htmlFor="app-status">Status</Label>
          <select
            id="app-status"
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as ApplicationStatus)
            }
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {statusLabel(option)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="app-appliedAt">Data</Label>
          <Input
            id="app-appliedAt"
            type="date"
            value={appliedAt}
            onChange={(event) => setAppliedAt(event.target.value)}
            required
          />
        </div>
      </div>
      <div>
        <Label htmlFor="app-notes">Observações</Label>
        <Input
          id="app-notes"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
        />
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <div className="flex gap-2">
        <Button type="submit" disabled={saving}>
          {saving
            ? "Salvando..."
            : mode === "edit"
              ? "Salvar alterações"
              : "Salvar candidatura"}
        </Button>
        {showCancel && onCancel ? (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
        ) : null}
      </div>
    </form>
  );
}
