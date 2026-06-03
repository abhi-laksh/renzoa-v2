import { z } from "zod";

/**
 * Mirror of the API `createJobInput` for client-side validation.
 * Keep in sync with apps/api/src/features/jobs/schema.ts.
 */
export const MAX_JD_BYTES = 32 * 1024;

const utf8ByteLength = (s: string) => new TextEncoder().encode(s).byteLength;

export const jobFormSchema = z.object({
  title: z.string().min(1, "Title is required").max(200, "Max 200 characters"),
  company: z.string().min(1, "Company is required").max(200, "Max 200 characters"),
  jdText: z
    .string()
    .min(1, "Job description is required")
    .refine((s) => utf8ByteLength(s) <= MAX_JD_BYTES, {
      message: `Job description exceeds ${Math.floor(MAX_JD_BYTES / 1024)}KB limit`,
    }),
  url: z
    .union([
      z.string().length(0),
      z
        .string()
        .url("Enter a valid URL")
        .max(2048, "URL too long")
        .refine((u) => /^https?:\/\//i.test(u), { message: "Must start with http(s)://" }),
    ])
    .optional()
    .transform((v) => (v ? v : undefined)),
});

export type JobFormValues = z.infer<typeof jobFormSchema>;
