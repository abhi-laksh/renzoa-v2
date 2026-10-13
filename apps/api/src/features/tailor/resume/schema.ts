import { z } from "zod";
import { resumeJsonSchema } from "../../resume/schema";

export const TAILOR_STRATEGIES = ["ats-keyword", "narrative", "concise"] as const;
export type TailorStrategy = (typeof TAILOR_STRATEGIES)[number];

export const tailorResumeInput = z.object({
  resumeId: z.string().min(1),
  jobId: z.string().min(1),
  strategy: z.enum(TAILOR_STRATEGIES).optional().default("ats-keyword"),
});

export type TailorResumeInput = z.infer<typeof tailorResumeInput>;

export const tailorResumeOutput = z.object({
  tailoredResumeId: z.string(),
  resume: resumeJsonSchema,
});

export type TailorResumeOutput = z.infer<typeof tailorResumeOutput>;

export const tailoredResumeSchema = z.object({
  id: z.string(),
  userId: z.string(),
  resumeId: z.string(),
  jobId: z.string(),
  strategy: z.enum(TAILOR_STRATEGIES),
  resume: resumeJsonSchema,
  createdAt: z.number(),
  updatedAt: z.number(),
});

export type TailoredResume = z.infer<typeof tailoredResumeSchema>;

export const listTailoredResumesOutput = z.array(
  z.object({
    id: z.string(),
    resumeId: z.string(),
    jobId: z.string(),
    strategy: z.enum(TAILOR_STRATEGIES),
    createdAt: z.number(),
  }),
);

export const getTailoredResumeInput = z.object({ id: z.string().min(1) });
