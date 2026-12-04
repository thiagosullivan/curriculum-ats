// src/app/api/profile/achievements/route.ts
import { NextRequest, NextResponse } from "next/server";
import { achievementCreateSchema } from "@/lib/validators/profile";
import { createAchievement } from "@/repository/achievements";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = achievementCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid_payload", issues: parsed.error.issues },
      { status: 400 },
    );
  }
  const achievement = createAchievement(parsed.data);
  return NextResponse.json({ achievement }, { status: 201 });
}
