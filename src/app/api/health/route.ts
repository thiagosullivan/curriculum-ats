// src/app/api/health/route.ts
import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { db } from "@/db/client";
import { getEnv } from "@/lib/env";

export const runtime = "nodejs";

type HealthStatus = {
  sqlite: "ok" | "error";
  deepseekApiKey: "configured" | "missing";
};

export async function GET() {
  let sqlite: HealthStatus["sqlite"] = "error";

  try {
    db.run(sql`SELECT 1`);
    sqlite = "ok";
  } catch {
    sqlite = "error";
  }

  let deepseekApiKey: HealthStatus["deepseekApiKey"] = "missing";

  try {
    const env = getEnv();
    deepseekApiKey = env.DEEPSEEK_API_KEY.length > 0 ? "configured" : "missing";
  } catch {
    deepseekApiKey = "missing";
  }

  const healthy = sqlite === "ok" && deepseekApiKey === "configured";

  return NextResponse.json(
    {
      status: healthy ? "ok" : "degraded",
      checks: { sqlite, deepseekApiKey },
    },
    { status: healthy ? 200 : 503 },
  );
}
