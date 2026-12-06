// src/services/ats/rules.ts
import type { FinalResume } from "@/services/ai/extractors";

const controlChars = /[\x00-\x08\x0B\x0C\x0E-\x1F]/;

export type AtsValidationResult = {
  ok: boolean;
  errors: string[];
};

/**
 * Validates the final resume against the ATS checklist (Section 10).
 *
 * Items covered here:
 * - No control characters.
 * - Target title and summary not empty.
 * - Dates in MM/YYYY (or "atual").
 * - Consistent bullet character across the resume (all "-" or all "•").
 * - Estimated length under 2 pages (~1400 words).
 *
 * Items guaranteed by the schema/JSON (no validation needed):
 * - No tables, double columns, text boxes, headers/footers (JSON has no such fields).
 * - No icons, graphs, images, emojis (JSON has no such fields).
 * - Links as plain text (linkedin/github are plain strings).
 * - Section headings standardized (the DOCX generator uses fixed uppercase headings).
 */
export function validateAtsResume(resume: FinalResume): AtsValidationResult {
  const errors: string[] = [];

  const serialized = JSON.stringify(resume);
  if (controlChars.test(serialized)) {
    errors.push("Resume contains control characters.");
  }

  if (resume.targetTitle.trim().length === 0) {
    errors.push("Target title is empty.");
  }

  if (resume.summary.trim().length === 0) {
    errors.push("Summary is empty.");
  }

  const bulletChars = new Set<string>();

  for (const experience of resume.experiences) {
    if (!experience.company || !experience.role) {
      errors.push("Experience missing company or role.");
    }
    if (!/^\d{2}\/\d{4}$/.test(experience.startDate)) {
      errors.push(
        `Experience ${experience.company} has invalid startDate (expected MM/YYYY).`,
      );
    }
    const end = experience.endDate.toLowerCase();
    if (end !== "atual" && !/^\d{2}\/\d{4}$/.test(experience.endDate)) {
      errors.push(
        `Experience ${experience.company} has invalid endDate (expected MM/YYYY or atual).`,
      );
    }
    for (const bullet of experience.bullets) {
      if (bullet.text.trim().length === 0) {
        errors.push(`Experience ${experience.company} has an empty bullet.`);
      }
      if (controlChars.test(bullet.text)) {
        errors.push(
          `Experience ${experience.company} bullet contains control characters.`,
        );
      }
      const firstChar = bullet.text.trimStart().charAt(0);
      if (firstChar === "-" || firstChar === "•" || firstChar === "*") {
        bulletChars.add(firstChar);
      }
    }
  }

  if (bulletChars.size > 1) {
    errors.push(
      `Inconsistent bullet characters found: ${Array.from(bulletChars).join(", ")}. Use a single character.`,
    );
  }

  const wordCount = estimateWordCount(resume);
  if (wordCount > 1400) {
    errors.push(`Estimated length (${wordCount} words) exceeds 2 pages.`);
  }

  return { ok: errors.length === 0, errors };
}

export function estimateWordCount(resume: FinalResume): number {
  const parts: string[] = [];
  parts.push(resume.targetTitle, resume.summary);
  for (const experience of resume.experiences) {
    parts.push(experience.company, experience.role);
    for (const bullet of experience.bullets) parts.push(bullet.text);
  }
  for (const group of resume.skills) {
    parts.push(group.category, group.items.join(" "));
  }
  for (const education of resume.education) {
    parts.push(education.institution, education.degree);
  }
  for (const course of resume.courses) {
    parts.push(course.name, course.institution);
  }
  for (const language of resume.languages) {
    parts.push(language.name, language.level);
  }

  return parts.join(" ").split(/\s+/).filter(Boolean).length;
}
