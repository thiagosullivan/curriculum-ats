// src/components/applications/ApplicationBlock.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ApplicationForm } from "@/components/applications/ApplicationForm";

type Props = {
  resumeId: number;
  jobTitle: string;
  existingApplicationId: number | null;
};

export function ApplicationBlock({
  resumeId,
  jobTitle,
  existingApplicationId,
}: Props) {
  const [open, setOpen] = useState(false);

  if (existingApplicationId) {
    return (
      <section className="rounded-md border p-4">
        <p className="text-sm">
          Você já registrou uma candidatura para este currículo.
        </p>
        <Link
          href={`/candidaturas/${existingApplicationId}`}
          className="mt-2 inline-block text-sm underline"
        >
          Ver candidatura
        </Link>
      </section>
    );
  }

  return (
    <section className="rounded-md border p-4">
      <div className="flex items-center justify-between">
        <p className="text-sm">Você se candidatou?</p>
        {!open ? (
          <div className="flex gap-2">
            <Button type="button" onClick={() => setOpen(true)}>
              Sim
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Agora não
            </Button>
          </div>
        ) : null}
      </div>
      {open ? (
        <div className="mt-3">
          <ApplicationForm
            mode="create"
            initialValues={{
              resumeId,
              jobTitle,
              status: "sent",
              appliedAt: new Date().toISOString().slice(0, 10),
            }}
            onSuccess={() => setOpen(false)}
            onCancel={() => setOpen(false)}
            showCancel
          />
        </div>
      ) : null}
    </section>
  );
}
