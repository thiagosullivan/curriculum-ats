// src/components/generate/ResumePreview.tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { FinalResumePayload } from "@/lib/validators/generate";

type Props = {
  resumeId: number;
  resume: FinalResumePayload;
};

export function ResumePreview({ resumeId, resume }: Props) {
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDownload() {
    setError(null);
    setDownloading(true);
    try {
      const response = await fetch(`/api/download/${resumeId}`, {
        method: "POST",
      });
      if (!response.ok) {
        setError("Não foi possível baixar o arquivo.");
        return;
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `curriculo-${resumeId}.docx`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch {
      setError("Erro de rede ao baixar o arquivo.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-medium">Pré-visualização</h2>
        <Button onClick={handleDownload} disabled={downloading}>
          {downloading ? "Baixando..." : "Baixar .docx"}
        </Button>
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      <article className="space-y-6 rounded-md border p-6">
        <header className="text-center">
          <h3 className="text-xl font-bold">{resume.targetTitle}</h3>
          {(resume.links.linkedin || resume.links.github) && (
            <p className="mt-1 text-sm text-muted-foreground">
              {[resume.links.linkedin, resume.links.github]
                .filter(Boolean)
                .join(" | ")}
            </p>
          )}
        </header>

        <section>
          <h4 className="mb-1 text-sm font-semibold uppercase">
            Resumo Profissional
          </h4>
          <p className="text-sm">{resume.summary}</p>
        </section>

        {resume.experiences.length > 0 && (
          <section>
            <h4 className="mb-1 text-sm font-semibold uppercase">
              Experiência Profissional
            </h4>
            <div className="space-y-3">
              {resume.experiences.map((experience, index) => (
                <div key={index}>
                  <p className="text-sm font-medium">
                    {experience.role} — {experience.company}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {experience.startDate} — {experience.endDate}
                  </p>
                  <ul className="mt-1 list-disc pl-5 text-sm">
                    {experience.bullets.map((bulletItem, bulletIndex) => (
                      <li key={bulletIndex}>
                        {bulletItem.text}
                        {bulletItem.metricEstimated ? (
                          <span className="ml-1 text-xs text-muted-foreground">
                            (métrica estimada)
                          </span>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        )}

        {resume.skills.length > 0 && (
          <section>
            <h4 className="mb-1 text-sm font-semibold uppercase">
              Habilidades Técnicas
            </h4>
            <ul className="space-y-1 text-sm">
              {resume.skills.map((group, index) => (
                <li key={index}>
                  <span className="font-medium">{group.category}:</span>{" "}
                  {group.items.join(", ")}
                </li>
              ))}
            </ul>
          </section>
        )}

        {resume.education.length > 0 && (
          <section>
            <h4 className="mb-1 text-sm font-semibold uppercase">
              Formação Acadêmica
            </h4>
            <div className="space-y-2">
              {resume.education.map((education, index) => (
                <div key={index}>
                  <p className="text-sm font-medium">
                    {education.degree} — {education.institution}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {education.startDate} — {education.endDate}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {resume.courses.length > 0 && (
          <section>
            <h4 className="mb-1 text-sm font-semibold uppercase">
              Cursos e Certificações
            </h4>
            <ul className="list-disc pl-5 text-sm">
              {resume.courses.map((course, index) => (
                <li key={index}>
                  {course.name} — {course.institution} ({course.year})
                </li>
              ))}
            </ul>
          </section>
        )}

        {resume.languages.length > 0 && (
          <section>
            <h4 className="mb-1 text-sm font-semibold uppercase">Idiomas</h4>
            <ul className="list-disc pl-5 text-sm">
              {resume.languages.map((language, index) => (
                <li key={index}>
                  {language.name} — {language.level}
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>
    </div>
  );
}
