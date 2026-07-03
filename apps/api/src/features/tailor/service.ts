import { TRPCError } from "@trpc/server";
import type { AiAdapter } from "../../adapters/ai";
import type { ResumeRepository } from "../resume/repository";
import type { JobsRepository } from "../jobs/repository";
import type { TailoredResumeRepository } from "./repository";
import { resumeJsonSchema, type ResumeJson } from "../resume/schema";
import { pickTailorStrategy, type TailorStrategyName } from "./strategies";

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
  strategy: TailorStrategyName;
}

export async function tailorResume(
  args: TailorResumeArgs,
  deps: TailorResumeDeps,
): Promise<{ tailoredResumeId: string; json: ResumeJson }> {
  const sourceResume = await deps.resumeRepo.getById(args.userId, args.resumeId);
  if (!sourceResume) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
  }

  const parsed = sourceResume.json ? resumeJsonSchema.safeParse(JSON.parse(sourceResume.json)) : null;
  if (!parsed?.success) {
    throw new TRPCError({ code: "PRECONDITION_FAILED", message: "Resume JSON is not parseable" });
  }
  const resumeJson = parsed.data;

  const jobRow = await deps.jobsRepo.getJobById(args.userId, args.jobId);
  if (!jobRow) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Job not found" });
  }

  const strategy = pickTailorStrategy(args.strategy);
  const systemPrompt = strategy.buildPrompt(resumeJson, jobRow);

  const tailoredJson = await deps.ai.tailorResume(resumeJsonSchema, {
    resume: resumeJson,
    job: {
      title: jobRow.title,
      company: jobRow.company,
      description: jobRow.description,
    },
    strategy: strategy.name,
    systemPrompt,
  });

  const row = await deps.tailoredRepo.insert({
    userId: args.userId,
    sourceResumeId: args.resumeId,
    jobId: args.jobId,
    strategy: strategy.name,
    json: tailoredJson,
  });

  return { tailoredResumeId: row.id, json: tailoredJson };
}
