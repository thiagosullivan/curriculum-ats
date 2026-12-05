// src/components/profile/AchievementList.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Achievement, Experience, Project } from "@/db/schema";

type Props = {
  items: Achievement[];
  experiences: Experience[];
  projects: Project[];
};

type FormState = {
  experienceId: string;
  projectId: string;
  description: string;
  technologies: string;
  resultMetric: string;
  metricConfirmed: boolean;
};

const emptyForm: FormState = {
  experienceId: "",
  projectId: "",
  description: "",
  technologies: "",
  resultMetric: "",
  metricConfirmed: false,
};

export function AchievementList({ items, experiences, projects }: Props) {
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
      experienceId: form.experienceId ? Number(form.experienceId) : null,
      projectId: form.projectId ? Number(form.projectId) : null,
      description: form.description,
      technologies: form.technologies
        ? form.technologies
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean)
        : [],
      resultMetric: form.resultMetric || null,
      metricConfirmed: form.metricConfirmed,
    };
    const url = editingId
      ? `/api/profile/achievements/${editingId}`
      : "/api/profile/achievements";
    const method = editingId ? "PATCH" : "POST";
    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      setError("Não foi possível salvar a conquista.");
      return;
    }
    reset();
    router.refresh();
  }

  async function handleDelete(id: number) {
    const response = await fetch(`/api/profile/achievements/${id}`, {
      method: "DELETE",
    });
    if (response.ok) router.refresh();
  }

  function startEdit(item: Achievement) {
    setEditingId(item.id);
    setForm({
      experienceId: item.experienceId ? String(item.experienceId) : "",
      projectId: item.projectId ? String(item.projectId) : "",
      description: item.description,
      technologies: item.technologies.join(", "),
      resultMetric: item.resultMetric ?? "",
      metricConfirmed: item.metricConfirmed,
    });
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>
            {editingId ? "Editar conquista" : "Nova conquista"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="ach-experience" className="mb-2">
                Experiência (opcional)
              </Label>
              <select
                id="ach-experience"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={form.experienceId}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    experienceId: e.target.value,
                  }))
                }
              >
                <option value="">—</option>
                {experiences.map((exp) => (
                  <option key={exp.id} value={exp.id}>
                    {exp.role} — {exp.company}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="ach-project" className="mb-2">
                Projeto (opcional)
              </Label>
              <select
                id="ach-project"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={form.projectId}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, projectId: e.target.value }))
                }
              >
                <option value="">—</option>
                {projects.map((proj) => (
                  <option key={proj.id} value={proj.id}>
                    {proj.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="ach-description" className="mb-2">
                Descrição
              </Label>
              <Input
                id="ach-description"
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
              <Label htmlFor="ach-technologies" className="mb-2">
                Tecnologias (separadas por vírgula)
              </Label>
              <Input
                id="ach-technologies"
                value={form.technologies}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    technologies: e.target.value,
                  }))
                }
              />
            </div>
            <div>
              <Label htmlFor="ach-metric" className="mb-2">
                Métrica de resultado
              </Label>
              <Input
                id="ach-metric"
                value={form.resultMetric}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    resultMetric: e.target.value,
                  }))
                }
              />
            </div>
            <label className="flex items-center gap-2 text-sm sm:col-span-2">
              <input
                type="checkbox"
                checked={form.metricConfirmed}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    metricConfirmed: e.target.checked,
                  }))
                }
              />
              Métrica confirmada
            </label>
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
            Nenhuma conquista registrada.
          </p>
        ) : (
          items.map((item) => (
            <Card key={item.id}>
              <CardContent className="flex items-start justify-between gap-4 pt-6">
                <div>
                  <p className="font-medium">{item.description}</p>
                  {item.technologies.length > 0 ? (
                    <p className="text-sm text-muted-foreground">
                      {item.technologies.join(", ")}
                    </p>
                  ) : null}
                  {item.resultMetric ? (
                    <p className="text-sm">
                      Métrica: {item.resultMetric}
                      {item.metricConfirmed
                        ? " (confirmada)"
                        : " (não confirmada)"}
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
