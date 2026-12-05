// src/app/api/chat/confirm/route.ts
import { NextRequest, NextResponse } from "next/server";
import { chatConfirmSchema } from "@/lib/validators/chat";
import {
  experienceCreateSchema,
  projectCreateSchema,
  skillCreateSchema,
  courseCreateSchema,
  learningCreateSchema,
} from "@/lib/validators/profile";
import { createExperience } from "@/repository/experiences";
import { createProject } from "@/repository/projects";
import { createSkill } from "@/repository/skills";
import { createCourse } from "@/repository/courses";
import { createLearningItem } from "@/repository/learning";
import { insertChatMessage } from "@/services/ai/chat";
import { mapTypeToPersisted } from "@/services/ai/extractors";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = chatConfirmSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid_payload", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const persistedType = mapTypeToPersisted(parsed.data.type);

  try {
    switch (persistedType) {
      case "experience": {
        const data = experienceCreateSchema.parse(parsed.data.data);
        const experience = createExperience(data);
        insertChatMessage({
          role: "system",
          content: "Experiência confirmada.",
          extractedJson: { type: persistedType, data },
        });
        return NextResponse.json({
          ok: true,
          type: persistedType,
          record: experience,
        });
      }
      case "project": {
        const data = projectCreateSchema.parse(parsed.data.data);
        const project = createProject(data);
        insertChatMessage({
          role: "system",
          content: "Projeto confirmado.",
          extractedJson: { type: persistedType, data },
        });
        return NextResponse.json({
          ok: true,
          type: persistedType,
          record: project,
        });
      }
      case "skill": {
        const data = skillCreateSchema.parse(parsed.data.data);
        const skill = createSkill(data);
        insertChatMessage({
          role: "system",
          content: "Habilidade confirmada.",
          extractedJson: { type: persistedType, data },
        });
        return NextResponse.json({
          ok: true,
          type: persistedType,
          record: skill,
        });
      }
      case "course": {
        const data = courseCreateSchema.parse(parsed.data.data);
        const course = createCourse(data);
        insertChatMessage({
          role: "system",
          content: "Curso confirmado.",
          extractedJson: { type: persistedType, data },
        });
        return NextResponse.json({
          ok: true,
          type: persistedType,
          record: course,
        });
      }
      case "learning": {
        const data = learningCreateSchema.parse(parsed.data.data);
        const learningItem = createLearningItem(data);
        insertChatMessage({
          role: "system",
          content: "Item de aprendizado confirmado.",
          extractedJson: { type: persistedType, data },
        });
        return NextResponse.json({
          ok: true,
          type: persistedType,
          record: learningItem,
        });
      }
    }
  } catch (error) {
    return NextResponse.json(
      { error: "invalid_extraction", details: String(error) },
      { status: 400 },
    );
  }
}
