// src/app/api/profile/skills/route.ts
import { NextRequest, NextResponse } from "next/server";
import { skillCreateSchema } from "@/lib/validators/profile";
import { createSkill } from "@/repository/skills";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = skillCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid_payload", issues: parsed.error.issues },
      { status: 400 },
    );
  }
  const skill = createSkill(parsed.data);
  return NextResponse.json({ skill }, { status: 201 });
}
