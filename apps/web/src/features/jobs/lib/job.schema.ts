import { z } from "zod";

export const MAX_JD_CHARS = 32 * 1024;

export const jobFormSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  company: z.string().min(1, "Company is required").max(200),
  jdText: z
    .string()
    .min(1, "Job description is required")
    .max(MAX_JD_CHARS, `Job description must be under ${MAX_JD_CHARS} characters`),
  url: z
    .string()
    .url("Must be a valid URL")
    .max(2048)
    .optional()
    .or(z.literal("")),
});

export type JobFormValues = z.infer<typeof jobFormSchema>;
