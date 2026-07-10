import { z } from "zod";

export const jobFormSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  company: z.string().min(1, "Company is required").max(200),
  jdText: z.string().min(1, "Job description is required"),
  url: z
    .string()
    .url("Enter a valid URL")
    .optional()
    .or(z.literal("")),
});

export type JobFormValues = z.infer<typeof jobFormSchema>;
