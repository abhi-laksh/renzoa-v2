import { z } from "zod";

export const listResumesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  status: z.enum(["parsing", "parsed", "failed"]).optional(),
});

export const resumeParamSchema = z.object({
  id: z.string().min(1),
});

export const resumeSectionDtoSchema = z.object({
  id: z.string(),
  type: z.enum([
    "personal_info",
    "summary",
    "experience",
    "education",
    "skills",
    "projects",
    "certifications",
    "languages",
    "awards",
  ]),
  order: z.number(),
  data: z.record(z.string(), z.unknown()),
});

export const resumeSummaryDtoSchema = z.object({
  id: z.string(),
  title: z.string(),
  status: z.enum(["uploading", "parsing", "parsed", "failed"]),
  sourceType: z.enum(["upload", "linkedin", "manual"]),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const resumeDetailDtoSchema = resumeSummaryDtoSchema.extend({
  originalFileName: z.string().nullable(),
  sections: z.array(resumeSectionDtoSchema),
});

export type ListResumesQuery = z.infer<typeof listResumesQuerySchema>;
