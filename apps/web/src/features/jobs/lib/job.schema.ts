import { z } from "zod";

const httpUrl = z
  .string()
  .url()
  .max(2048)
  .refine((u) => /^https?:\/\//i.test(u), { message: "Must be a valid http(s) URL" });

export const jobFormSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  company: z.string().min(1, "Company is required").max(200),
  jdText: z.string().min(1, "Job description is required").max(32 * 1024, "Job description is too large"),
  url: z.union([httpUrl, z.literal("")]).optional(),
});

export type JobFormValues = z.infer<typeof jobFormSchema>;
