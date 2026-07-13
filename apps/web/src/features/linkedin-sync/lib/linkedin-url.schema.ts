import { z } from "zod";

export const linkedInUrlSchema = z.object({
  url: z
    .string()
    .min(1, "LinkedIn URL is required")
    .url("Must be a valid URL")
    .refine(
      (u) => /linkedin\.com\/in\//i.test(u),
      "Must be a linkedin.com/in/ profile URL",
    ),
});

export type LinkedInUrlValues = z.infer<typeof linkedInUrlSchema>;
