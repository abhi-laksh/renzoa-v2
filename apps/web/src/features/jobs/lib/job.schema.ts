import { z } from "zod";

export const DEFAULT_MAX_JD_BYTES = 32 * 1024;

const utf8ByteLength = (s: string) => new TextEncoder().encode(s).byteLength;

export const jobFormSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  company: z.string().min(1, "Company is required").max(200),
  jdText: z
    .string()
    .min(1, "Job description is required")
    .refine((s) => utf8ByteLength(s) <= DEFAULT_MAX_JD_BYTES, {
      message: "Job description exceeds 32 KB limit",
    }),
  url: z
    .string()
    .url("Must be a valid URL")
    .max(2048)
    .optional()
    .or(z.literal("")),
});

export type JobFormValues = z.infer<typeof jobFormSchema>;
