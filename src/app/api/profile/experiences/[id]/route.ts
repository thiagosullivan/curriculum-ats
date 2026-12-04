// src/app/api/profile/experiences/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { experienceUpdateSchema } from "@/lib/validators/profile";
import { updateExperience, deleteExperience } from "@/repository/experiences";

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
  const parsed = experienceUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid_payload", issues: parsed.error.issues },
      { status: 400 },
    );
  }
  const experience = updateExperience(numericId, parsed.data);
  if (!experience) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  return NextResponse.json({ experience });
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
  deleteExperience(numericId);
  return NextResponse.json({ ok: true });
}
