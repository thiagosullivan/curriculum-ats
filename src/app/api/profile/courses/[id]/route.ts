// src/app/api/profile/courses/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { courseUpdateSchema } from "@/lib/validators/profile";
import { updateCourse, deleteCourse } from "@/repository/courses";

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
  const parsed = courseUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid_payload", issues: parsed.error.issues },
      { status: 400 },
    );
  }
  const course = updateCourse(numericId, parsed.data);
  if (!course) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  return NextResponse.json({ course });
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
  deleteCourse(numericId);
  return NextResponse.json({ ok: true });
}
