// src/app/api/applications/route.ts
import { NextRequest, NextResponse } from "next/server";
import {
  applicationCreateSchema,
  applicationListFiltersSchema,
} from "@/lib/validators/applications";
import { createApplication, listApplications } from "@/repository/applications";
import { getGeneratedResumeById } from "@/repository/generatedResumes";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const rawFilters = {
    status: url.searchParams.get("status") ?? undefined,
    from: url.searchParams.get("from") ?? undefined,
    to: url.searchParams.get("to") ?? undefined,
  };

  const parsedFilters = applicationListFiltersSchema.safeParse(rawFilters);
  if (!parsedFilters.success) {
    return NextResponse.json(
      { error: "invalid_filters", issues: parsedFilters.error.issues },
      { status: 400 },
    );
  }

  const applications = listApplications(parsedFilters.data);
  return NextResponse.json({ applications });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = applicationCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid_payload", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  if (parsed.data.resumeId) {
    const resume = getGeneratedResumeById(parsed.data.resumeId);
    if (!resume) {
      return NextResponse.json({ error: "resume_not_found" }, { status: 400 });
    }
  }

  const application = createApplication(parsed.data);
  return NextResponse.json({ id: application.id }, { status: 201 });
}
