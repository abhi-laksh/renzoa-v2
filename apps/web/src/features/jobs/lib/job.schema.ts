import { z } from "zod";

export const MAX_JD_CHARS = 30_000;

export const jobFormSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  company: z.string().min(1, "Company is required").max(200),
  jdText: z
    .string()
    .min(1, "Job description is required")
    .max(MAX_JD_CHARS, "Job description is too long"),
  url: z.string().max(2048).optional(),
});

export type JobFormValues = z.infer<typeof jobFormSchema>;
