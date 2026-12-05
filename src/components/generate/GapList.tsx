// src/components/generate/GapList.tsx
"use client";

import type { GapAnalysisResult } from "@/lib/generate-types";

type Props = {
  gaps: GapAnalysisResult;
};

export function GapList({ gaps }: Props) {
  const sections = [
    { key: "critical", label: "🔴 Críticas", items: gaps.critical },
    { key: "important", label: "🟡 Importantes", items: gaps.important },
    { key: "desirable", label: "⚪ Desejáveis", items: gaps.desirable },
  ] as const;

  const hasAny =
    gaps.critical.length +
      gaps.important.length +
      gaps.desirable.length +
      gaps.partial.length >
    0;

  if (!hasAny) {
    return (
      <p className="text-sm text-muted-foreground">Nenhum gap identificado.</p>
    );
  }

  return (
    <div className="space-y-4">
      {sections.map((section) =>
        section.items.length > 0 ? (
          <div key={section.key}>
            <p className="mb-1 text-sm font-medium">{section.label}</p>
            <ul className="space-y-1">
              {section.items.map((gap, index) => (
                <li key={`${section.key}-${index}`} className="text-sm">
                  <span className="font-medium">{gap.item}</span>
                  {gap.reason ? (
                    <span className="text-muted-foreground">
                      {" "}
                      — {gap.reason}
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        ) : null,
      )}

      {gaps.partial.length > 0 ? (
        <div>
          <p className="mb-1 text-sm font-medium">🟠 Parciais</p>
          <ul className="space-y-1">
            {gaps.partial.map((gap, index) => (
              <li key={`partial-${index}`} className="text-sm">
                <span className="font-medium">{gap.jobItem}</span>
                <span className="text-muted-foreground">
                  {" "}
                  — aproximado por {gap.profileItem}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
