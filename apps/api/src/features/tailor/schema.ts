import { z } from "zod";
import { resumeJsonSchema } from "../resume/schema";

export const TAILOR_STRATEGIES = ["ats-keyword", "narrative", "concise"] as const;
export type TailorStrategyKey = (typeof TAILOR_STRATEGIES)[number];

export const DEFAULT_TAILOR_STRATEGY: TailorStrategyKey = "ats-keyword";

export const tailorResumeInput = z.object({
  resumeId: z.string().min(1),
  jobId: z.string().min(1),
  strategy: z.enum(TAILOR_STRATEGIES).optional().default(DEFAULT_TAILOR_STRATEGY),
});

export type TailorResumeInput = z.infer<typeof tailorResumeInput>;

// Output: the requested strategy key + a tailored Resume validated against the
// canonical Resume schema (re-used from the resume feature — never redefined).
export const tailorResumeOutput = z.object({
  strategy: z.enum(TAILOR_STRATEGIES),
  resume: resumeJsonSchema,
});

export type TailorResumeOutput = z.infer<typeof tailorResumeOutput>;
