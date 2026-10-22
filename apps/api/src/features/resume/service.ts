import { TRPCError } from "@trpc/server";
import type { AiAdapter } from "../../adapters/ai";
import type { ResumeRepository } from "./repository";
import type { JobsRepository } from "../jobs/repository";
import { resumeJsonSchema, type ResumeJson } from "./schema";
import { pickTailorStrategy, type TailorStrategyKey } from "./strategies";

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
): Promise<{ tailoredJson: ResumeJson }> {
  const [resume, job] = await Promise.all([
    deps.resumeRepo.getById(args.userId, args.resumeId),
    deps.jobsRepo.getJobById(args.userId, args.jobId),
  ]);

  if (!resume) throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
  if (!job) throw new TRPCError({ code: "NOT_FOUND", message: "Job not found" });

  const strategy = pickTailorStrategy(args.strategy);
  const prompt = strategy.buildPrompt(resume, job);

  let tailored: ResumeJson;
  try {
    tailored = await deps.ai.tailorResume(resumeJsonSchema, { prompt });
  } catch (err) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "AI failed to produce a valid tailored resume",
      cause: err,
    });
  }

  return { tailoredJson: tailored };
}