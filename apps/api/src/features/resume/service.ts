import { TRPCError } from "@trpc/server";
import type { AiAdapter } from "../../adapters/ai";
import type { ResumeRepository } from "./repository";
import type { JobsRepository } from "../jobs/repository";
import { pickTailorStrategy, type TailorStrategyKey } from "./strategies";
import { resumeJsonSchema, type ResumeJson } from "./schema";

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

export async function tailorResume(
  args: TailorResumeArgs,
  deps: TailorResumeDeps,
): Promise<{ tailoredResumeId: string; resume: ResumeJson }> {
  const resume = await deps.resumeRepo.getById(args.userId, args.resumeId);
  if (!resume) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
  }

  const job = await deps.jobsRepo.getJobById(args.userId, args.jobId);
  if (!job) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Job not found" });
  }

  const strategy = pickTailorStrategy(args.strategy);
  const prompt = strategy.buildPrompt(resume, job);

  let tailored: ResumeJson;
  try {
    tailored = await deps.ai.tailorResume({
      schema: resumeJsonSchema,
      systemPrompt: strategy.systemPrompt,
      prompt,
    });
  } catch (cause) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "AI tailoring failed",
      cause,
    });
  }

  const row = await deps.resumeRepo.insertTailored({
    userId: args.userId,
    sourceResumeId: args.resumeId,
    jobId: args.jobId,
    strategy: strategy.key,
    json: tailored,
  });

  return { tailoredResumeId: row.id, resume: tailored };
}
