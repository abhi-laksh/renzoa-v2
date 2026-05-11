import { z } from "zod";

const LINKEDIN_PROFILE_RE = /^https:\/\/(www\.)?linkedin\.com\/in\/[A-Za-z0-9\-_%]+\/?$/;

export const linkedinUrlSchema = z
  .string()
  .url()
  .max(300)
  .regex(LINKEDIN_PROFILE_RE, "Must be a https://linkedin.com/in/<handle> URL")
  .transform((raw) => {
    const trimmed = raw.trim().replace(/\/+$/, "");
    try {
      const u = new URL(trimmed);
      u.hostname = u.hostname.toLowerCase();
      u.pathname = u.pathname
        .replace(/\/+$/, "")
        .replace(/^\/in\/(.+)$/, (_, handle: string) => `/in/${handle.toLowerCase()}`);
      u.search = "";
      u.hash = "";
      return u.toString();
    } catch {
      return trimmed;
    }
  });

export const linkedinSyncInput = z.object({
  url: linkedinUrlSchema,
});

export type LinkedinSyncInput = z.infer<typeof linkedinSyncInput>;

export const linkedinSyncOutput = z.object({
  resumeId: z.string(),
  cached: z.boolean(),
});

export type LinkedinSyncOutput = z.infer<typeof linkedinSyncOutput>;
