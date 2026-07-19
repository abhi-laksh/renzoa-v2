import { z } from "zod";
import { JD_MAX_BYTES } from "../constants";

const utf8ByteLength = (s: string) => new TextEncoder().encode(s).byteLength;

export const jobFormSchema = z.object({
  title: z.string().min(1, "Job title is required").max(200),
  company: z.string().min(1, "Company is required").max(200),
  jdText: z
    .string()
    .min(1, "Job description is required")
    .refine((s) => utf8ByteLength(s) <= JD_MAX_BYTES, {
      message: `Job description must be under ${JD_MAX_BYTES / 1024} KB`,
    }),
  url: z
    .string()
    .url("Must be a valid URL")
    .max(2048)
    .optional()
    .or(z.literal("")),
});

export type JobFormValues = z.infer<typeof jobFormSchema>;
