import { z } from "zod";

const MAX_JD_BYTES = 32 * 1024;
const utf8ByteLength = (s: string) => new TextEncoder().encode(s).byteLength;

export const jobFormSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  company: z.string().min(1, "Company is required").max(200),
  jdText: z
    .string()
    .min(1, "Job description is required")
    .refine((s) => utf8ByteLength(s) <= MAX_JD_BYTES, {
      message: "Job description exceeds 32 KB limit",
    }),
  url: z
    .string()
    .refine((v) => v === "" || (/^https?:\/\//i.test(v) && z.string().url().safeParse(v).success), {
      message: "Must be a valid http/https URL",
    })
    .optional(),
});

export type JobFormValues = z.infer<typeof jobFormSchema>;
