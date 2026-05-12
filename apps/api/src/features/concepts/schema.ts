import { z } from "zod";

export const topicStrategy = z.enum(["taxonomy-grounded"]);
export type TopicStrategy = z.infer<typeof topicStrategy>;

export const topicsEnvelope = z.object({
  topics: z.array(z.string().min(1)),
});

export const extractTopicsInput = z.object({
  resumeId: z.string().min(1),
  jobId: z.string().min(1),
  strategy: topicStrategy.optional(),
  cap: z.number().int().min(1).max(100).optional(),
});
export type ExtractTopicsInput = z.infer<typeof extractTopicsInput>;

export const extractTopicsOutput = z.object({
  topicSetId: z.string(),
  topics: z.array(z.string()),
});

export const listTopicsInput = z.object({
  resumeId: z.string().optional(),
  jobId: z.string().optional(),
});

export const topicSetSummary = z.object({
  id: z.string(),
  resumeId: z.string(),
  jobId: z.string(),
  strategy: topicStrategy,
  topicCount: z.number(),
  createdAt: z.number(),
});
