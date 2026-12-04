// src/app/api/profile/achievements/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { achievementUpdateSchema } from "@/lib/validators/profile";
import {
  updateAchievement,
  deleteAchievement,
} from "@/repository/achievements";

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
  const parsed = achievementUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid_payload", issues: parsed.error.issues },
      { status: 400 },
    );
  }
  const achievement = updateAchievement(numericId, parsed.data);
  if (!achievement) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  return NextResponse.json({ achievement });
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
  deleteAchievement(numericId);
  return NextResponse.json({ ok: true });
}
