// src/repository/applications.ts
import { and, desc, eq, gte, lte, sql } from "drizzle-orm";
import { db } from "@/db/client";
import { applications, type NewApplication } from "@/db/schema";
import type {
  ApplicationCreateInput,
  ApplicationListFilters,
  ApplicationStatus,
  ApplicationUpdateInput,
} from "@/lib/validators/applications";

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function nowIso(): string {
  return new Date().toISOString();
}

export function listApplications(filters: ApplicationListFilters) {
  const conditions = [];

  if (filters.status) {
    conditions.push(eq(applications.status, filters.status));
  }
  if (filters.from) {
    conditions.push(gte(applications.appliedAt, filters.from));
  }
  if (filters.to) {
    conditions.push(lte(applications.appliedAt, filters.to));
  }

  const whereClause =
    conditions.length === 0
      ? undefined
      : conditions.length === 1
        ? conditions[0]
        : and(...conditions);

  if (whereClause) {
    return db
      .select()
      .from(applications)
      .where(whereClause)
      .orderBy(desc(applications.appliedAt))
      .all();
  }

  return db
    .select()
    .from(applications)
    .orderBy(desc(applications.appliedAt))
    .all();
}

export function getApplicationById(id: number) {
  return db.select().from(applications).where(eq(applications.id, id)).get();
}

export function getApplicationByResumeId(resumeId: number) {
  return db
    .select()
    .from(applications)
    .where(eq(applications.resumeId, resumeId))
    .get();
}

export function createApplication(input: ApplicationCreateInput) {
  const now = nowIso();
  const values: NewApplication = {
    resumeId: input.resumeId ?? null,
    jobTitle: input.jobTitle,
    jobLink: input.jobLink ?? null,
    status: input.status,
    notes: input.notes ?? null,
    appliedAt: input.appliedAt ?? todayIso(),
    createdAt: now,
    updatedAt: now,
  };
  return db.insert(applications).values(values).returning().get();
}

export function updateApplication(id: number, input: ApplicationUpdateInput) {
  const values: Partial<NewApplication> = {
    ...input,
    updatedAt: nowIso(),
  };
  return db
    .update(applications)
    .set(values)
    .where(eq(applications.id, id))
    .returning()
    .get();
}

export function deleteApplication(id: number) {
  return db.delete(applications).where(eq(applications.id, id)).run();
}

export type ApplicationStats = Record<ApplicationStatus, number> & {
  total: number;
};

export function getApplicationStats(): ApplicationStats {
  const rows = db
    .select({
      status: applications.status,
      count: sql<number>`count(*)`.as("count"),
    })
    .from(applications)
    .groupBy(applications.status)
    .all();

  const stats: ApplicationStats = {
    sent: 0,
    in_review: 0,
    interview: 0,
    rejected: 0,
    offer: 0,
    withdrawn: 0,
    total: 0,
  };

  for (const row of rows) {
    const key = row.status as ApplicationStatus;
    if (key in stats) {
      stats[key] = Number(row.count);
      stats.total += Number(row.count);
    }
  }

  return stats;
}
