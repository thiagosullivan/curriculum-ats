// src/app/api/profile/experiences/route.ts
import { NextRequest, NextResponse } from "next/server";
import { experienceCreateSchema } from "@/lib/validators/profile";
import { createExperience } from "@/repository/experiences";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = experienceCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid_payload", issues: parsed.error.issues },
      { status: 400 },
    );
  }
  const experience = createExperience(parsed.data);
  return NextResponse.json({ experience }, { status: 201 });
}
