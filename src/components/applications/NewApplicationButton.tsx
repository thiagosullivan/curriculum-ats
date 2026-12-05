// src/components/applications/NewApplicationButton.tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ApplicationForm } from "@/components/applications/ApplicationForm";

export function NewApplicationButton() {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <Button type="button" onClick={() => setOpen((value) => !value)}>
        {open ? "Fechar" : "Nova candidatura"}
      </Button>
      {open ? (
        <div className="mt-3 rounded-md border p-4">
          <ApplicationForm
            mode="create"
            onSuccess={() => setOpen(false)}
            onCancel={() => setOpen(false)}
            showCancel
          />
        </div>
      ) : null}
    </div>
  );
}
