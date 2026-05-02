import { TRPCError } from "@trpc/server";
import type { AiAdapter } from "../../adapters/ai";
import type { ResumeRepository } from "../resume/repository";
import type { JobsRepository } from "../jobs/repository";
import { CoverLetterRepository } from "./repository";
import { pickStrategy } from "./strategies";
import { MAX_BODY_CHARS, TONES, type Tone, type CoverLetter } from "./schema";
import type { CoverLetterRow } from "../../db/schema";

export interface TailorDeps {
  resumeRepo: ResumeRepository;
  jobsRepo: JobsRepository;
  coverLetterRepo: CoverLetterRepository;
  ai: AiAdapter;
}

export interface TailorArgs {
  userId: string;
  resumeId: string;
  jobId: string;
  tone: Tone;
}

export async function tailorCoverLetter(
  args: TailorArgs,
  deps: TailorDeps,
): Promise<{ coverLetterId: string; body: string }> {
  const resume = await deps.resumeRepo.getById(args.userId, args.resumeId);
  if (!resume) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
  }

  const job = await deps.jobsRepo.getJobById(args.userId, args.jobId);
  if (!job) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Job not found" });
  }

  const strategy = pickStrategy(args.tone);
  const prompt = strategy.buildPrompt(resume, job);

  const { body } = await deps.ai.generateCoverLetter({
    prompt,
    maxOutputChars: MAX_BODY_CHARS,
  });

  const trimmed = body.slice(0, MAX_BODY_CHARS).trim();
  if (!trimmed) {
    throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Empty cover letter" });
  }

  const row = await deps.coverLetterRepo.insert({
    userId: args.userId,
    resumeId: args.resumeId,
    jobId: args.jobId,
    tone: args.tone,
    strategy: strategy.name,
    body: trimmed,
  });

  return { coverLetterId: row.id, body: row.body };
}

function parseTone(raw: string): Tone {
  if ((TONES as readonly string[]).includes(raw)) return raw as Tone;
  throw new TRPCError({
    code: "INTERNAL_SERVER_ERROR",
    message: `Corrupt tone in DB: ${raw}`,
  });
}

export function rowToCoverLetter(row: CoverLetterRow): CoverLetter {
  return {
    id: row.id,
    userId: row.userId,
    resumeId: row.resumeId,
    jobId: row.jobId,
    tone: parseTone(row.tone),
    strategy: row.strategy,
    body: row.body,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}
