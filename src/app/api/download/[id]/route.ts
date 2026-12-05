// src/app/api/download/[id]/route.ts
import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { getGeneratedResumeById } from "@/repository/generatedResumes";

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId)) {
    return NextResponse.json({ error: "invalid_id" }, { status: 400 });
  }

  const resume = getGeneratedResumeById(numericId);
  if (!resume) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  if (!resume.filePath) {
    return NextResponse.json(
      { error: "resume_not_generated" },
      { status: 409 },
    );
  }

  const absolutePath = path.join(process.cwd(), resume.filePath);
  if (!fs.existsSync(absolutePath)) {
    return NextResponse.json({ error: "file_missing" }, { status: 410 });
  }

  const buffer = fs.readFileSync(absolutePath);
  return new NextResponse(buffer, {
    status: 200,
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": `attachment; filename="curriculo-${numericId}.docx"`,
    },
  });
}
