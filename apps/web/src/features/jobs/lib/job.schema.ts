import { z } from "zod";

const httpUrl = z
  .string()
  .url({ message: "Must be a valid URL" })
  .refine((u) => /^https?:\/\//i.test(u), { message: "Must start with http:// or https://" });

export const jobFormSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  company: z.string().min(1, "Company is required").max(200),
  jdText: z.string().min(1, "Job description is required"),
  url: z.union([httpUrl, z.literal("")]).optional(),
});

export type JobFormValues = z.infer<typeof jobFormSchema>;
