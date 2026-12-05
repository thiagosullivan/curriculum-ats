// src/components/profile/CourseList.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Course } from "@/db/schema";

type Props = { items: Course[] };

type FormState = {
  name: string;
  institution: string;
  year: string;
  technologies: string;
};

const emptyForm: FormState = {
  name: "",
  institution: "",
  year: "",
  technologies: "",
};

export function CourseList({ items }: Props) {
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
      institution: form.institution,
      year: form.year,
      technologies: form.technologies
        ? form.technologies
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean)
        : [],
    };
    const url = editingId
      ? `/api/profile/courses/${editingId}`
      : "/api/profile/courses";
    const method = editingId ? "PATCH" : "POST";
    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      setError("Não foi possível salvar o curso.");
      return;
    }
    reset();
    router.refresh();
  }

  async function handleDelete(id: number) {
    const response = await fetch(`/api/profile/courses/${id}`, {
      method: "DELETE",
    });
    if (response.ok) router.refresh();
  }

  function startEdit(item: Course) {
    setEditingId(item.id);
    setForm({
      name: item.name,
      institution: item.institution,
      year: item.year,
      technologies: item.technologies.join(", "),
    });
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>{editingId ? "Editar curso" : "Novo curso"}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="course-name" className="mb-2">
                Nome
              </Label>
              <Input
                id="course-name"
                value={form.name}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, name: e.target.value }))
                }
                required
              />
            </div>
            <div>
              <Label htmlFor="course-institution" className="mb-2">
                Instituição
              </Label>
              <Input
                id="course-institution"
                value={form.institution}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    institution: e.target.value,
                  }))
                }
                required
              />
            </div>
            <div>
              <Label htmlFor="course-year" className="mb-2">
                Ano
              </Label>
              <Input
                id="course-year"
                value={form.year}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, year: e.target.value }))
                }
                required
              />
            </div>
            <div>
              <Label htmlFor="course-technologies" className="mb-2">
                Tecnologias (separadas por vírgula)
              </Label>
              <Input
                id="course-technologies"
                value={form.technologies}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    technologies: e.target.value,
                  }))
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
            Nenhum curso registrado.
          </p>
        ) : (
          items.map((item) => (
            <Card key={item.id}>
              <CardContent className="flex items-start justify-between gap-4 pt-6">
                <div>
                  <p className="font-medium">
                    {item.name} — {item.institution} ({item.year})
                  </p>
                  {item.technologies.length > 0 ? (
                    <p className="text-sm text-muted-foreground">
                      {item.technologies.join(", ")}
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
