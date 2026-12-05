// src/services/docx/generator.ts
import fs from "node:fs";
import path from "node:path";
import { AlignmentType, Document, Packer, Paragraph, TextRun } from "docx";
import type { FinalResume } from "@/services/ai/extractors";

const FONT = "Calibri";
const FONT_SIZE = 22;

function heading(text: string): Paragraph {
  return new Paragraph({
    spacing: { before: 240, after: 120 },
    children: [
      new TextRun({
        text: text.toUpperCase(),
        bold: true,
        font: FONT,
        size: FONT_SIZE,
      }),
    ],
  });
}

function body(text: string): Paragraph {
  return new Paragraph({
    spacing: { after: 80 },
    children: [new TextRun({ text, font: FONT, size: FONT_SIZE })],
  });
}

function bullet(text: string): Paragraph {
  return new Paragraph({
    bullet: { level: 0 },
    spacing: { after: 40 },
    children: [new TextRun({ text, font: FONT, size: FONT_SIZE })],
  });
}

function title(text: string): Paragraph {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 200 },
    children: [
      new TextRun({
        text,
        bold: true,
        font: FONT,
        size: 32,
      }),
    ],
  });
}

function buildDocument(resume: FinalResume): Document {
  const children: Paragraph[] = [];

  children.push(title(resume.targetTitle));

  const linkParts: string[] = [];
  if (resume.links.linkedin) linkParts.push(resume.links.linkedin);
  if (resume.links.github) linkParts.push(resume.links.github);
  if (linkParts.length > 0) {
    children.push(body(linkParts.join(" | ")));
  }

  children.push(heading("Resumo Profissional"));
  children.push(body(resume.summary));

  if (resume.experiences.length > 0) {
    children.push(heading("Experiência Profissional"));
    for (const experience of resume.experiences) {
      children.push(body(`${experience.role} — ${experience.company}`));
      children.push(body(`${experience.startDate} — ${experience.endDate}`));
      for (const bulletItem of experience.bullets) {
        children.push(bullet(bulletItem.text));
      }
    }
  }

  if (resume.skills.length > 0) {
    children.push(heading("Habilidades Técnicas"));
    for (const group of resume.skills) {
      children.push(body(`${group.category}: ${group.items.join(", ")}`));
    }
  }

  if (resume.education.length > 0) {
    children.push(heading("Formação Acadêmica"));
    for (const education of resume.education) {
      children.push(body(`${education.degree} — ${education.institution}`));
      children.push(body(`${education.startDate} — ${education.endDate}`));
    }
  }

  if (resume.courses.length > 0) {
    children.push(heading("Cursos e Certificações"));
    for (const course of resume.courses) {
      children.push(
        body(`${course.name} — ${course.institution} (${course.year})`),
      );
    }
  }

  if (resume.languages.length > 0) {
    children.push(heading("Idiomas"));
    for (const language of resume.languages) {
      children.push(body(`${language.name} — ${language.level}`));
    }
  }

  return new Document({
    sections: [
      {
        properties: {},
        children,
      },
    ],
  });
}

export async function generateResumeDocx(
  resume: FinalResume,
  resumeId: number,
): Promise<string> {
  const tmpDir = path.join(process.cwd(), "tmp");
  if (!fs.existsSync(tmpDir)) {
    fs.mkdirSync(tmpDir, { recursive: true });
  }

  const filePath = path.join(tmpDir, `${resumeId}.docx`);
  const doc = buildDocument(resume);
  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync(filePath, buffer);

  return path.join("tmp", `${resumeId}.docx`);
}
