import { TRPCError } from "@trpc/server";
import type { AiAdapter } from "../../adapters/ai";
import type { JobsRepository } from "../jobs/repository";
import type { ResumeRepository } from "./repository";
import { pickStrategy, type TailorStrategyKey } from "./strategies";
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

  let baseJson: ResumeJson;
  try {
    baseJson = resumeJsonSchema.parse(JSON.parse(resume.json ?? "{}"));
  } catch {
    throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Resume data is corrupt" });
  }

  const strategy = pickStrategy(args.strategy);
  const prompt = strategy.buildPrompt(baseJson, job);

  let tailored: ResumeJson;
  try {
    tailored = await deps.ai.tailorResume(resumeJsonSchema, { prompt });
  } catch {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "AI failed to tailor resume",
    });
  }

  const row = await deps.resumeRepo.insertTailored({
    userId: args.userId,
    sourceResumeId: args.resumeId,
    jobId: args.jobId,
    strategy: args.strategy,
    json: tailored,
  });

  return { tailoredResumeId: row.id, resume: tailored };
}
