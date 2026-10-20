import { TRPCError } from "@trpc/server";
import type { AiAdapter } from "../../adapters/ai";
import type { ResumeRepository } from "./repository";
import type { JobsRepository } from "../jobs/repository";
import { pickTailorStrategy, type TailorStrategyKey } from "./strategies";
import { resumeJsonSchema, type ResumeJson } from "./schema";

export interface TailorResumeArgs {
  userId: string;
  resumeId: string;
  jobId: string;
  strategy: TailorStrategyKey;
}

export interface TailorResumeDeps {
  resumeRepo: ResumeRepository;
  jobsRepo: JobsRepository;
  ai: AiAdapter;
}

export async function tailorResume(
  args: TailorResumeArgs,
  deps: TailorResumeDeps,
): Promise<{ tailoredResumeId: string; tailoredResume: ResumeJson }> {
  const resume = await deps.resumeRepo.getById(args.userId, args.resumeId);
  if (!resume) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
  }

  const job = await deps.jobsRepo.getJobById(args.userId, args.jobId);
  if (!job) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Job not found" });
  }

  const strat = pickTailorStrategy(args.strategy);
  const prompt = strat.buildPrompt(resume, job);

  let tailoredResume: ResumeJson;
  try {
    tailoredResume = await deps.ai.tailorResume(resumeJsonSchema, { prompt, schema: resumeJsonSchema });
  } catch {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "AI tailoring failed — try again",
    });
  }

  const validated = resumeJsonSchema.parse(tailoredResume);
  const row = await deps.resumeRepo.insertTailored(
    args.userId,
    args.resumeId,
    args.jobId,
    args.strategy,
    validated,
  );

  return { tailoredResumeId: row.id, tailoredResume: validated };
}
