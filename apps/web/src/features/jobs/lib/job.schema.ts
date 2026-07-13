import { z } from "zod";

export const createJobSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  company: z.string().min(1, "Company is required").max(200),
  jdText: z
    .string()
    .min(1, "Job description is required")
    .max(32768, "Job description is too long (max 32 KB)"),
  url: z
    .string()
    .url("Must be a valid URL")
    .max(2048)
    .optional()
    .or(z.literal("")),
});

export type CreateJobValues = z.infer<typeof createJobSchema>;
