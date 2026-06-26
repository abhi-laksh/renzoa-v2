import { z } from "zod";

export const resumeSourceSchema = z.enum(["pdf", "linkedin"]);
export type ResumeSource = z.infer<typeof resumeSourceSchema>;

export const parseStatusSchema = z.enum(["complete", "partial"]);
export type ParseStatus = z.infer<typeof parseStatusSchema>;

const isoDateLike = z
  .string()
  .min(4)
  .max(32)
  .regex(/^[0-9]{4}(-[0-9]{2})?(-[0-9]{2})?$|^Present$|^present$/i)
  .optional();

export const linkSchema = z.object({
  label: z.string().min(1).max(64),
  url: z.string().url(),
});

export const basicsSchema = z.object({
  name: z.string().min(1).max(200),
  headline: z.string().max(300).optional(),
  email: z.string().email().optional(),
  phone: z.string().max(64).optional(),
  location: z.string().max(200).optional(),
  summary: z.string().max(4000).optional(),
  picture: z.string().min(1).max(2048).optional(),
  links: z.array(linkSchema).default([]),
});

export const workEntrySchema = z.object({
  company: z.string().min(1).max(200),
  title: z.string().min(1).max(200),
  location: z.string().max(200).optional(),
  startDate: isoDateLike,
  endDate: isoDateLike,
  description: z.string().max(8000).optional(),
});

export const educationEntrySchema = z.object({
  institution: z.string().min(1).max(200),
  area: z.string().max(200).optional(),
  studyType: z.string().max(200).optional(),
  startDate: isoDateLike,
  endDate: isoDateLike,
  score: z.string().max(64).optional(),
});

export const projectEntrySchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().max(4000).optional(),
  url: z.string().url().optional(),
});

export const certificationEntrySchema = z.object({
  name: z.string().min(1).max(200),
  issuer: z.string().max(200).optional(),
  date: isoDateLike,
});

export const languageEntrySchema = z.object({
  name: z.string().min(1).max(64),
  fluency: z.string().max(64).optional(),
});

export const resumeJsonSchema = z.object({
  basics: basicsSchema,
  work: z.array(workEntrySchema).default([]),
  education: z.array(educationEntrySchema).default([]),
  projects: z.array(projectEntrySchema).default([]),
  certifications: z.array(certificationEntrySchema).default([]),
  languages: z.array(languageEntrySchema).default([]),
  skills: z.array(z.string().min(1).max(120)).default([]),
  parseStatus: parseStatusSchema.default("complete"),
});

export type ResumeJson = z.infer<typeof resumeJsonSchema>;
export type Basics = z.infer<typeof basicsSchema>;
export type WorkEntry = z.infer<typeof workEntrySchema>;
export type EducationEntry = z.infer<typeof educationEntrySchema>;
export type ProjectEntry = z.infer<typeof projectEntrySchema>;
export type CertificationEntry = z.infer<typeof certificationEntrySchema>;
export type LanguageEntry = z.infer<typeof languageEntrySchema>;
export type ResumeLink = z.infer<typeof linkSchema>;

// --- Read API (list / get) schemas ---

export const listResumesInput = z.object({
  cursor: z.string().optional(),
  limit: z.number().int().min(1).max(100).default(20),
});

export const resumeSummarySchema = z.object({
  id: z.string(),
  title: z.string().nullable(),
  parseStatus: parseStatusSchema.nullable(),
  createdAt: z.number(),
  updatedAt: z.number(),
});

export const listResumesOutput = z.object({
  items: z.array(resumeSummarySchema),
  nextCursor: z.string().nullable(),
});

export const getResumeInput = z.object({ resumeId: z.string().min(1) });

export const getResumeOutput = z.object({
  id: z.string(),
  userId: z.string(),
  uploadId: z.string().nullable(),
  title: z.string().nullable(),
  parseStatus: parseStatusSchema.nullable(),
  // Parsed resume content (the stored `json` column). Historical/seeded rows
  // do not all conform to resumeJsonSchema, so this is returned as-is (parsed)
  // rather than strictly re-validated. May be null for unparsed rows.
  // NOTE: field is named `content`, not `json`, on purpose — the no-transformer
  // tRPC test client treats any object containing a top-level `json` key as a
  // superjson wrapper and would unwrap it, corrupting the response.
  content: z.unknown().nullable(),
  createdAt: z.number(),
  updatedAt: z.number(),
});

export type ListResumesInput = z.infer<typeof listResumesInput>;
export type ResumeSummary = z.infer<typeof resumeSummarySchema>;
export type GetResumeOutput = z.infer<typeof getResumeOutput>;

export const resumeRowSchema = z.object({
  id: z.string(),
  userId: z.string(),
  uploadId: z.string(),
  source: resumeSourceSchema,
  data: resumeJsonSchema,
  parseStatus: parseStatusSchema,
  createdAt: z.number(),
  updatedAt: z.number(),
});

export type ResumeRow = z.infer<typeof resumeRowSchema>;
