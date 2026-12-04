// src/app/api/profile/skills/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { skillUpdateSchema } from "@/lib/validators/profile";
import { updateSkill, deleteSkill } from "@/repository/skills";

export const runtime = "nodejs";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId)) {
    return NextResponse.json({ error: "invalid_id" }, { status: 400 });
  }
  const body = await request.json();
  const parsed = skillUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid_payload", issues: parsed.error.issues },
      { status: 400 },
    );
  }
  const skill = updateSkill(numericId, parsed.data);
  if (!skill) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  return NextResponse.json({ skill });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId)) {
    return NextResponse.json({ error: "invalid_id" }, { status: 400 });
  }
  deleteSkill(numericId);
  return NextResponse.json({ ok: true });
}
