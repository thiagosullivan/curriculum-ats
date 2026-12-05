// src/components/profile/ExperienceList.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Experience } from "@/db/schema";

type Props = { items: Experience[] };

type FormState = {
  company: string;
  role: string;
  startDate: string;
  endDate: string;
  description: string;
};

const emptyForm: FormState = {
  company: "",
  role: "",
  startDate: "",
  endDate: "",
  description: "",
};

export function ExperienceList({ items }: Props) {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  function reset() {
    setForm(emptyForm);
    setEditingId(null);
    setError(null);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    const payload = {
      company: form.company,
      role: form.role,
      startDate: form.startDate,
      endDate: form.endDate || null,
      description: form.description || null,
    };
    const url = editingId
      ? `/api/profile/experiences/${editingId}`
      : "/api/profile/experiences";
    const method = editingId ? "PATCH" : "POST";
    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      setError("Não foi possível salvar a experiência.");
      return;
    }
    reset();
    router.refresh();
  }

  async function handleDelete(id: number) {
    const response = await fetch(`/api/profile/experiences/${id}`, {
      method: "DELETE",
    });
    if (response.ok) router.refresh();
  }

  function startEdit(item: Experience) {
    setEditingId(item.id);
    setForm({
      company: item.company,
      role: item.role,
      startDate: item.startDate,
      endDate: item.endDate ?? "",
      description: item.description ?? "",
    });
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>
            {editingId ? "Editar experiência" : "Nova experiência"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="exp-company" className="mb-2">
                Empresa
              </Label>
              <Input
                id="exp-company"
                value={form.company}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, company: e.target.value }))
                }
                required
              />
            </div>
            <div>
              <Label htmlFor="exp-role" className="mb-2">
                Cargo
              </Label>
              <Input
                id="exp-role"
                value={form.role}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, role: e.target.value }))
                }
                required
              />
            </div>
            <div>
              <Label htmlFor="exp-start" className="mb-2">
                Início (MM/YYYY)
              </Label>
              <Input
                id="exp-start"
                value={form.startDate}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, startDate: e.target.value }))
                }
                required
              />
            </div>
            <div>
              <Label htmlFor="exp-end" className="mb-2">
                Fim (MM/YYYY ou vazio)
              </Label>
              <Input
                id="exp-end"
                value={form.endDate}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, endDate: e.target.value }))
                }
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="exp-description" className="mb-2">
                Descrição
              </Label>
              <Input
                id="exp-description"
                value={form.description}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, description: e.target.value }))
                }
              />
            </div>
            {error ? (
              <p className="text-sm text-destructive sm:col-span-2">{error}</p>
            ) : null}
            <div className="flex gap-2 sm:col-span-2">
              <Button type="submit">
                {editingId ? "Salvar alterações" : "Adicionar"}
              </Button>
              {editingId ? (
                <Button type="button" variant="outline" onClick={reset}>
                  Cancelar
                </Button>
              ) : null}
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-2">
        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Nenhuma experiência registrada.
          </p>
        ) : (
          items.map((item) => (
            <Card key={item.id}>
              <CardContent className="flex items-start justify-between gap-4 pt-6">
                <div>
                  <p className="font-medium">
                    {item.role} — {item.company}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {item.startDate} — {item.endDate ?? "atual"}
                  </p>
                  {item.description ? (
                    <p className="mt-1 text-sm">{item.description}</p>
                  ) : null}
                </div>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => startEdit(item)}
                  >
                    Editar
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(item.id)}
                  >
                    Excluir
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
