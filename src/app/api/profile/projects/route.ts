// src/app/api/profile/projects/route.ts
import { NextRequest, NextResponse } from "next/server";
import { projectCreateSchema } from "@/lib/validators/profile";
import { createProject } from "@/repository/projects";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = projectCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid_payload", issues: parsed.error.issues },
      { status: 400 },
    );
  }
  const project = createProject(parsed.data);
  return NextResponse.json({ project }, { status: 201 });
}
