// src/lib/validators/applications.ts
import { z } from "zod";

export const applicationStatusSchema = z.enum([
  "sent",
  "in_review",
  "interview",
  "rejected",
  "offer",
  "withdrawn",
]);

export type ApplicationStatus = z.infer<typeof applicationStatusSchema>;

export const applicationCreateSchema = z.object({
  resumeId: z.number().int().positive().optional().nullable(),
  jobTitle: z.string().min(1),
  jobLink: z.string().optional().nullable(),
  status: applicationStatusSchema,
  notes: z.string().optional().nullable(),
  appliedAt: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Expected ISO date YYYY-MM-DD")
    .optional(),
});

export type ApplicationCreateInput = z.infer<typeof applicationCreateSchema>;

export const applicationUpdateSchema = applicationCreateSchema.partial();

export type ApplicationUpdateInput = z.infer<typeof applicationUpdateSchema>;

export const applicationListFiltersSchema = z.object({
  status: applicationStatusSchema.optional(),
  from: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Expected ISO date YYYY-MM-DD")
    .optional(),
  to: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Expected ISO date YYYY-MM-DD")
    .optional(),
});

export type ApplicationListFilters = z.infer<
  typeof applicationListFiltersSchema
>;
