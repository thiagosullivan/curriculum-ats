// src/components/profile/ProjectList.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Project } from "@/db/schema";

type Props = { items: Project[] };

type FormState = {
  name: string;
  description: string;
  stack: string;
  link: string;
  status: string;
};

const emptyForm: FormState = {
  name: "",
  description: "",
  stack: "",
  link: "",
  status: "active",
};

export function ProjectList({ items }: Props) {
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
      description: form.description,
      stack: form.stack
        ? form.stack
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : [],
      link: form.link || null,
      status: form.status,
    };
    const url = editingId
      ? `/api/profile/projects/${editingId}`
      : "/api/profile/projects";
    const method = editingId ? "PATCH" : "POST";
    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      setError("Não foi possível salvar o projeto.");
      return;
    }
    reset();
    router.refresh();
  }

  async function handleDelete(id: number) {
    const response = await fetch(`/api/profile/projects/${id}`, {
      method: "DELETE",
    });
    if (response.ok) router.refresh();
  }

  function startEdit(item: Project) {
    setEditingId(item.id);
    setForm({
      name: item.name,
      description: item.description,
      stack: item.stack.join(", "),
      link: item.link ?? "",
      status: item.status,
    });
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>{editingId ? "Editar projeto" : "Novo projeto"}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="proj-name" className="mb-2">
                Nome
              </Label>
              <Input
                id="proj-name"
                value={form.name}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, name: e.target.value }))
                }
                required
              />
            </div>
            <div>
              <Label htmlFor="proj-status" className="mb-2">
                Status
              </Label>
              <Input
                id="proj-status"
                value={form.status}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, status: e.target.value }))
                }
                required
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="proj-description" className="mb-2">
                Descrição
              </Label>
              <Input
                id="proj-description"
                value={form.description}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                required
              />
            </div>
            <div>
              <Label htmlFor="proj-stack" className="mb-2">
                Stack (separada por vírgula)
              </Label>
              <Input
                id="proj-stack"
                value={form.stack}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, stack: e.target.value }))
                }
              />
            </div>
            <div>
              <Label htmlFor="proj-link" className="mb-2">
                Link
              </Label>
              <Input
                id="proj-link"
                value={form.link}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, link: e.target.value }))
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
            Nenhum projeto registrado.
          </p>
        ) : (
          items.map((item) => (
            <Card key={item.id}>
              <CardContent className="flex items-start justify-between gap-4 pt-6">
                <div>
                  <p className="font-medium">
                    {item.name} ({item.status})
                  </p>
                  <p className="text-sm">{item.description}</p>
                  {item.stack.length > 0 ? (
                    <p className="text-sm text-muted-foreground">
                      {item.stack.join(", ")}
                    </p>
                  ) : null}
                  {item.link ? (
                    <p className="text-sm text-muted-foreground">{item.link}</p>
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
