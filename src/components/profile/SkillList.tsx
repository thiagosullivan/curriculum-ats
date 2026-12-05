// src/components/profile/SkillList.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Skill } from "@/db/schema";

type Props = { items: Skill[] };

type FormState = {
  name: string;
  category: string;
  level: "junior" | "pleno" | "senior" | "especialista";
  usedIn: string;
};

const emptyForm: FormState = {
  name: "",
  category: "",
  level: "pleno",
  usedIn: "",
};

const levelLabels: Record<FormState["level"], string> = {
  junior: "Júnior",
  pleno: "Pleno",
  senior: "Sênior",
  especialista: "Especialista",
};

export function SkillList({ items }: Props) {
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
      category: form.category,
      level: form.level,
      usedIn: form.usedIn
        ? form.usedIn
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : [],
    };
    const url = editingId
      ? `/api/profile/skills/${editingId}`
      : "/api/profile/skills";
    const method = editingId ? "PATCH" : "POST";
    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      setError("Não foi possível salvar a habilidade.");
      return;
    }
    reset();
    router.refresh();
  }

  async function handleDelete(id: number) {
    const response = await fetch(`/api/profile/skills/${id}`, {
      method: "DELETE",
    });
    if (response.ok) router.refresh();
  }

  function startEdit(item: Skill) {
    setEditingId(item.id);
    setForm({
      name: item.name,
      category: item.category,
      level: item.level as FormState["level"],
      usedIn: item.usedIn.join(", "),
    });
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>
            {editingId ? "Editar habilidade" : "Nova habilidade"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="skill-name" className="mb-2">
                Nome
              </Label>
              <Input
                id="skill-name"
                value={form.name}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, name: e.target.value }))
                }
                required
              />
            </div>
            <div>
              <Label htmlFor="skill-category" className="mb-2">
                Categoria
              </Label>
              <Input
                id="skill-category"
                value={form.category}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, category: e.target.value }))
                }
                required
              />
            </div>
            <div>
              <Label htmlFor="skill-level" className="mb-2">
                Nível
              </Label>
              <select
                id="skill-level"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={form.level}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    level: e.target.value as FormState["level"],
                  }))
                }
              >
                {(Object.keys(levelLabels) as FormState["level"][]).map(
                  (level) => (
                    <option key={level} value={level}>
                      {levelLabels[level]}
                    </option>
                  ),
                )}
              </select>
            </div>
            <div>
              <Label htmlFor="skill-usedin" className="mb-2">
                Usada em (separado por vírgula)
              </Label>
              <Input
                id="skill-usedin"
                value={form.usedIn}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, usedIn: e.target.value }))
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
            Nenhuma habilidade registrada.
          </p>
        ) : (
          items.map((item) => (
            <Card key={item.id}>
              <CardContent className="flex items-start justify-between gap-4 pt-6">
                <div>
                  <p className="font-medium">
                    {item.name} — {item.category}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Nível: {levelLabels[item.level as FormState["level"]]}
                  </p>
                  {item.usedIn.length > 0 ? (
                    <p className="text-sm text-muted-foreground">
                      Usada em: {item.usedIn.join(", ")}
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
