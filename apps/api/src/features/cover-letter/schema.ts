import { z } from "zod";

export const TONES = ["professional", "enthusiastic", "concise"] as const;
export type Tone = (typeof TONES)[number];

export const tailorCoverLetterInput = z.object({
  resumeId: z.string().min(1),
  jobId: z.string().min(1),
  tone: z.enum(TONES).optional().default("professional"),
});

export type TailorCoverLetterInput = z.infer<typeof tailorCoverLetterInput>;

export const coverLetterSchema = z.object({
  id: z.string(),
  userId: z.string(),
  resumeId: z.string(),
  jobId: z.string(),
  tone: z.enum(TONES),
  strategy: z.string(),
  body: z.string(),
  createdAt: z.number(),
  updatedAt: z.number(),
});

export type CoverLetter = z.infer<typeof coverLetterSchema>;

export const tailorCoverLetterOutput = z.object({
  coverLetterId: z.string(),
  body: z.string(),
});

export const listCoverLettersOutput = z.array(coverLetterSchema);

export const getCoverLetterInput = z.object({ id: z.string().min(1) });

export const MAX_BODY_CHARS = 8000;

export const updateCoverLetterInput = z.object({
  id: z.string().min(1),
  body: z.string().min(1).max(MAX_BODY_CHARS),
});
