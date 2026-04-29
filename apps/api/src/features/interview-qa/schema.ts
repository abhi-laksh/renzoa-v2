import { z } from "zod";

export const qaStrategy = z.enum(["behavioural", "technical", "system-design"]);
export type QaStrategy = z.infer<typeof qaStrategy>;

export const qaItem = z.object({
  question: z.string().min(1),
  answer: z.string().min(1),
  tags: z.array(z.string()).default([]),
});
export type QaItem = z.infer<typeof qaItem>;

export const qaItemsEnvelope = z.object({
  items: z.array(qaItem),
});
export type QaItemsEnvelope = z.infer<typeof qaItemsEnvelope>;

export const generateQaInput = z.object({
  resumeId: z.string().min(1),
  jobId: z.string().min(1),
  strategy: qaStrategy,
  count: z.number().int().min(1).max(50).optional(),
});
export type GenerateQaInput = z.infer<typeof generateQaInput>;

export const generateQaOutput = z.object({
  qaSetId: z.string(),
  strategy: qaStrategy,
  items: z.array(qaItem),
});

export const listQaInput = z.object({
  resumeId: z.string().optional(),
  jobId: z.string().optional(),
});

export const qaSetSummary = z.object({
  id: z.string(),
  resumeId: z.string(),
  jobId: z.string(),
  strategy: qaStrategy,
  itemCount: z.number(),
  createdAt: z.number(),
});

export const qaSetDetail = qaSetSummary.extend({
  items: z.array(qaItem),
});
