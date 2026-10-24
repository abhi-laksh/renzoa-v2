import { z } from "zod";

export const TONES = ["professional", "enthusiastic", "concise"] as const;
export type Tone = (typeof TONES)[number];

export const coverLetterPromptSchema = z.object({
  resumeId: z.string().min(1, "Please select a resume"),
  jobId: z.string().min(1, "Please select a job"),
  tone: z.enum(TONES).default("professional"),
});

export type CoverLetterPromptValues = z.infer<typeof coverLetterPromptSchema>;
