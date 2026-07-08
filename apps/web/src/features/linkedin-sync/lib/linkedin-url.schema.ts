import { z } from "zod";

const LINKEDIN_PROFILE_RE = /^https:\/\/(www\.)?linkedin\.com\/in\/[A-Za-z0-9\-_%]+\/?$/;

export const linkedInUrlFormSchema = z.object({
  url: z
    .string()
    .url({ message: "Must be a valid URL" })
    .regex(LINKEDIN_PROFILE_RE, "Must be a https://linkedin.com/in/<handle> URL"),
});

export type LinkedInUrlFormValues = z.infer<typeof linkedInUrlFormSchema>;
