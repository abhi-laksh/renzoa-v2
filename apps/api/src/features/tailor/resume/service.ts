import { TRPCError } from "@trpc/server";
import type { AiAdapter } from "../../../adapters/ai";
import type { ResumeRepository } from "../../resume/repository";
import type { JobsRepository } from "../../jobs/repository";
import { TailoredResumeRepository } from "./repository";
import { pickStrategy } from "./strategies";
import { resumeJsonSchema, type ResumeJson } from "../../resume/schema";
import type { TailorStrategy, TailoredResume } from "./schema";
import type { TailoredResumeRow } from "../../../db/schema";

export interface TailorResumeDeps {
  resumeRepo: ResumeRepository;
  jobsRepo: JobsRepository;
  tailoredRepo: TailoredResumeRepository;
  ai: AiAdapter;
}

export interface TailorResumeArgs {
  userId: string;
  resumeId: string;
  jobId: string;
  strategy: TailorStrategy;
}

export async function tailorResume(
  args: TailorResumeArgs,
  deps: TailorResumeDeps,
): Promise<{ tailoredResumeId: string; resume: ResumeJson }> {
  const resumeRow = await deps.resumeRepo.getById(args.userId, args.resumeId);
  if (!resumeRow) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
  }
  if (!resumeRow.json) {
    throw new TRPCError({ code: "BAD_REQUEST", message: "Resume has no parsed content" });
  }

  const jobRow = await deps.jobsRepo.getJobById(args.userId, args.jobId);
  if (!jobRow) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Job not found" });
  }

  const strategy = pickStrategy(args.strategy);
  const systemPrompt = strategy.buildSystemPrompt(resumeRow, jobRow);

  const sourceResume = JSON.parse(resumeRow.json) as unknown;

  const tailored = await deps.ai.tailorResume(resumeJsonSchema, {
    resume: sourceResume,
    job: {
      title: jobRow.title,
      company: jobRow.company,
      description: jobRow.description,
    },
    strategy: args.strategy,
    systemPrompt,
  });

  const row = await deps.tailoredRepo.insert({
    userId: args.userId,
    resumeId: args.resumeId,
    jobId: args.jobId,
    strategy: args.strategy,
    resume: tailored,
  });

  return { tailoredResumeId: row.id, resume: tailored };
}

export function rowToTailoredResume(row: TailoredResumeRow): TailoredResume {
  return {
    id: row.id,
    userId: row.userId,
    resumeId: row.resumeId,
    jobId: row.jobId,
    strategy: row.strategy as TailorStrategy,
    resume: JSON.parse(row.json) as unknown,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}
