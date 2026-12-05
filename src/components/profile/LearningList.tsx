// src/components/profile/LearningList.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { LearningItem } from "@/db/schema";

type Props = { items: LearningItem[] };

type FormState = {
  name: string;
  status: string;
  context: string;
};

const emptyForm: FormState = {
  name: "",
  status: "in_progress",
  context: "",
};

export function LearningList({ items }: Props) {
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
      name: form.name,
      status: form.status,
      context: form.context || null,
    };
    const url = editingId
      ? `/api/profile/learning/${editingId}`
      : "/api/profile/learning";
    const method = editingId ? "PATCH" : "POST";
    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      setError("Não foi possível salvar o item de aprendizado.");
      return;
    }
    reset();
    router.refresh();
  }

  async function handleDelete(id: number) {
    const response = await fetch(`/api/profile/learning/${id}`, {
      method: "DELETE",
    });
    if (response.ok) router.refresh();
  }

  function startEdit(item: LearningItem) {
    setEditingId(item.id);
    setForm({
      name: item.name,
      status: item.status,
      context: item.context ?? "",
    });
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>
            {editingId ? "Editar aprendizado" : "Novo aprendizado"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="learn-name" className="mb-2">
                Nome
              </Label>
              <Input
                id="learn-name"
                value={form.name}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, name: e.target.value }))
                }
                required
              />
            </div>
            <div>
              <Label htmlFor="learn-status" className="mb-2">
                Status
              </Label>
              <Input
                id="learn-status"
                value={form.status}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, status: e.target.value }))
                }
                required
              />
            </div>
            <div className="sm:col-span-2 mb-2">
              <Label htmlFor="learn-context">Contexto</Label>
              <Input
                id="learn-context"
                value={form.context}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, context: e.target.value }))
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
            Nenhum item de aprendizado registrado.
          </p>
        ) : (
          items.map((item) => (
            <Card key={item.id}>
              <CardContent className="flex items-start justify-between gap-4 pt-6">
                <div>
                  <p className="font-medium">
                    {item.name} ({item.status})
                  </p>
                  {item.context ? (
                    <p className="text-sm text-muted-foreground">
                      {item.context}
                    </p>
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
