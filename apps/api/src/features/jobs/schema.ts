import { z } from "zod";

export const DEFAULT_MAX_JD_BYTES = 32 * 1024;

const utf8ByteLength = (s: string) => new TextEncoder().encode(s).byteLength;

const httpUrl = z
  .string()
  .url()
  .max(2048)
  .refine((u) => /^https?:\/\//i.test(u), { message: "INVALID_URL_SCHEME" });

export const createJobInput = z.object({
  title: z.string().min(1).max(200),
  company: z.string().min(1).max(200),
  jdText: z
    .string()
    .min(1)
    .refine((s) => utf8ByteLength(s) <= DEFAULT_MAX_JD_BYTES, { message: "OVERSIZE" }),
  url: httpUrl.optional(),
});

export const listJobsInput = z.object({
  cursor: z.string().optional(),
  limit: z.number().int().min(1).max(100).default(20),
});

export const getJobInput = z.object({ jobId: z.string().min(1) });
export const deleteJobInput = z.object({ jobId: z.string().min(1) });

export const artifactKindSchema = z.enum([
  "tailored_resume",
  "cover_letter",
  "qa_set",
  "topic_set",
]);
export type ArtifactKind = z.infer<typeof artifactKindSchema>;

export const attachArtifactInput = z.object({
  jobId: z.string().min(1),
  kind: artifactKindSchema,
  artifactId: z.string().min(1),
});

export const jobSchema = z.object({
  id: z.string(),
  userId: z.string(),
  title: z.string(),
  company: z.string(),
  jdText: z.string(),
  url: z.string().nullable(),
  createdAt: z.number(),
});

export const jobSummarySchema = jobSchema.omit({ jdText: true, userId: true });

export const listJobsOutput = z.object({
  items: z.array(jobSummarySchema),
  nextCursor: z.string().nullable(),
});

export const jobArtifactRefSchema = z.object({
  id: z.string(),
  createdAt: z.number(),
});

export const getJobOutput = jobSchema.extend({
  tailoredResumes: z.array(jobArtifactRefSchema),
  coverLetters: z.array(jobArtifactRefSchema),
  qaSets: z.array(jobArtifactRefSchema),
  topicSets: z.array(jobArtifactRefSchema),
});

export type Job = z.infer<typeof jobSchema>;
export type JobSummary = z.infer<typeof jobSummarySchema>;
export type GetJob = z.infer<typeof getJobOutput>;
export type AttachArtifactInput = z.infer<typeof attachArtifactInput>;
