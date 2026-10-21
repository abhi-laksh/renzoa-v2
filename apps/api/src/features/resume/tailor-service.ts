import { TRPCError } from "@trpc/server";
import type { AiAdapter } from "../../adapters/ai";
import type { ResumeRepository } from "./repository";
import { TailoredResumeRepository } from "./tailor-repository";
import type { JobsRepository } from "../jobs/repository";
import { pickTailorStrategy } from "./strategies";
import { resumeJsonSchema } from "./schema";
import type { TailorStrategyKey } from "./tailor-schema";

export interface TailorResumeDeps {
  resumeRepo: ResumeRepository;
  tailoredResumeRepo: TailoredResumeRepository;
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
): Promise<{ tailoredResumeId: string; resume: ReturnType<typeof resumeJsonSchema.parse> }> {
  const resumeRow = await deps.resumeRepo.getById(args.userId, args.resumeId);
  if (!resumeRow) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
  }

  const job = await deps.jobsRepo.getJobById(args.userId, args.jobId);
  if (!job) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Job not found" });
  }

  const resumeJson = resumeJsonSchema.parse(
    resumeRow.json ? JSON.parse(resumeRow.json as string) : resumeRow.content,
  );

  const strategy = pickTailorStrategy(args.strategy);
  const prompt = strategy.buildPrompt(resumeJson, job);

  const tailored = await deps.ai.tailorResume(resumeJsonSchema, { prompt });

  const row = await deps.tailoredResumeRepo.insert({
    userId: args.userId,
    sourceResumeId: args.resumeId,
    jobId: args.jobId,
    strategy: args.strategy,
    resume: tailored,
  });

  return { tailoredResumeId: row.id, resume: tailored };
}
