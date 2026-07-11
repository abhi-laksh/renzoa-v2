import { z } from "zod";
import { resumeJsonSchema } from "../resume/schema";
import { STRATEGY_KEYS } from "../resume/strategies";

export const tailorResumeInput = z.object({
  resumeId: z.string().min(1),
  jobId: z.string().min(1),
  strategy: z.enum(STRATEGY_KEYS).optional().default("ats-keyword"),
});

export type TailorResumeInput = z.infer<typeof tailorResumeInput>;

export const tailorResumeOutput = z.object({
  tailoredResumeId: z.string(),
  resume: resumeJsonSchema,
});

export type TailorResumeOutput = z.infer<typeof tailorResumeOutput>;
