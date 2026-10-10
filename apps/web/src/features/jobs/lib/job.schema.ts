import { z } from "zod";

export const DEFAULT_MAX_JD_BYTES = 32 * 1024;

const utf8ByteLength = (s: string) => new TextEncoder().encode(s).byteLength;

export const createJobFormSchema = z.object({
  title: z.string().min(1, "Title is required").max(200, "Title too long"),
  company: z.string().min(1, "Company is required").max(200, "Company too long"),
  jdText: z
    .string()
    .min(1, "Job description is required")
    .refine((s) => utf8ByteLength(s) <= DEFAULT_MAX_JD_BYTES, {
      message: `Job description must be under ${DEFAULT_MAX_JD_BYTES / 1024} KB`,
    }),
  url: z
    .string()
    .url("Must be a valid URL")
    .max(2048)
    .optional()
    .or(z.literal("")),
});

export type CreateJobFormValues = z.infer<typeof createJobFormSchema>;
