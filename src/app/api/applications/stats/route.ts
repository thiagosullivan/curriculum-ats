// src/app/api/applications/stats/route.ts
import { NextResponse } from "next/server";
import { getApplicationStats } from "@/repository/applications";

export async function GET() {
  return NextResponse.json(getApplicationStats());
}
