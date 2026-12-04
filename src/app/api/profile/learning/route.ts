// src/app/api/profile/learning/route.ts
import { NextRequest, NextResponse } from "next/server";
import { learningCreateSchema } from "@/lib/validators/profile";
import { createLearningItem } from "@/repository/learning";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = learningCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid_payload", issues: parsed.error.issues },
      { status: 400 },
    );
  }
  const learningItem = createLearningItem(parsed.data);
  return NextResponse.json({ learningItem }, { status: 201 });
}
