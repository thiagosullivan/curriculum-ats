// src/app/api/profile/courses/route.ts
import { NextRequest, NextResponse } from "next/server";
import { courseCreateSchema } from "@/lib/validators/profile";
import { createCourse } from "@/repository/courses";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = courseCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid_payload", issues: parsed.error.issues },
      { status: 400 },
    );
  }
  const course = createCourse(parsed.data);
  return NextResponse.json({ course }, { status: 201 });
}
