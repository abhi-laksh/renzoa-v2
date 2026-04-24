import { z } from "zod";

export const resumeStatusSchema = z.enum(["uploading", "parsing", "parsed", "failed"]);
export const resumeSourceTypeSchema = z.enum(["upload", "linkedin", "manual"]);

export const resumeSectionTypeSchema = z.enum([
  "personal_info",
  "summary",
  "experience",
  "education",
  "skills",
  "projects",
  "certifications",
  "languages",
  "awards",
]);

export const resumeSectionSchema = z.object({
  id: z.string(),
  resumeId: z.string(),
  type: resumeSectionTypeSchema,
  order: z.number().int().nonnegative(),
  data: z.record(z.string(), z.unknown()),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const resumeSchema = z.object({
  id: z.string(),
  userId: z.string(),
  title: z.string(),
  status: resumeStatusSchema,
  sourceType: resumeSourceTypeSchema,
  originalFileKey: z.string().nullable(),
  originalFileName: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const resumeDetailSchema = resumeSchema.extend({
  sections: z.array(resumeSectionSchema),
});

export const uploadResumeRequestSchema = z.object({
  title: z.string().max(100).optional(),
});

export const listResumesQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(50).default(20),
  status: resumeStatusSchema.optional(),
});

export const paginationSchema = z.object({
  page: z.number(),
  limit: z.number(),
  total: z.number(),
  totalPages: z.number(),
});
