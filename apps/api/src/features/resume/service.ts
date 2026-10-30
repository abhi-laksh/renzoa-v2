import { TRPCError } from "@trpc/server";
import type { AiAdapter } from "../../adapters/ai";
import type { ResumeRepository } from "./repository";
import type { JobsRepository } from "../jobs/repository";
import { pickTailorStrategy, type TailorStrategyKey } from "./strategies";
import { resumeJsonSchema, type ResumeJson } from "./schema";
import type { TailoredResumeRow } from "../../db/schema";

export interface TailorResumeDeps {
  resumeRepo: ResumeRepository;
  jobsRepo: JobsRepository;
  ai: AiAdapter;
}

export interface TailorResumeArgs {
  userId: string;
  resumeId: string;
  jobId: string;
  strategy: TailorStrategyKey;
}

export interface TailorResumeResult {
  tailoredResumeId: string;
  resume: ResumeJson;
}

export async function tailorResume(
  args: TailorResumeArgs,
  deps: TailorResumeDeps,
): Promise<TailorResumeResult> {
  const resumeRow = await deps.resumeRepo.getById(args.userId, args.resumeId);
  if (!resumeRow) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
  }

  const jobRow = await deps.jobsRepo.getJobById(args.userId, args.jobId);
  if (!jobRow) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Job not found" });
  }

  const strategy = pickTailorStrategy(args.strategy);
  const prompt = strategy.buildPrompt(resumeRow, jobRow);

  let tailored: ResumeJson;
  try {
    tailored = await deps.ai.tailorResume(resumeJsonSchema, { prompt });
  } catch {
    throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "AI tailoring failed" });
  }

  const row = await deps.resumeRepo.insertTailored(
    args.userId,
    args.resumeId,
    args.jobId,
    args.strategy,
    tailored,
  );

  return { tailoredResumeId: row.id, resume: tailored };
}

export function rowToResume(row: { json: string | null; id: string; userId: string; uploadId: string | null; parseStatus: string | null; title: string | null; createdAt: number; updatedAt: number }) {
  return {
    id: row.id,
    userId: row.userId,
    uploadId: row.uploadId,
    parseStatus: row.parseStatus,
    title: row.title,
    resume: row.json ? (JSON.parse(row.json) as ResumeJson) : null,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export function tailoredRowToResume(row: TailoredResumeRow) {
  return {
    id: row.id,
    userId: row.userId,
    resumeId: row.resumeId,
    jobId: row.jobId,
    strategy: row.strategy,
    resume: JSON.parse(row.json) as ResumeJson,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}
