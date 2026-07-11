import { TRPCError } from "@trpc/server";
import type { AiAdapter } from "../../adapters/ai";
import type { ResumeRepository } from "../resume/repository";
import type { JobsRepository } from "../jobs/repository";
import { TailoredResumeRepository } from "./repository";
import { pickStrategy } from "../resume/strategies";
import { resumeJsonSchema, type ResumeJson } from "../resume/schema";
import type { StrategyKey } from "../resume/strategies";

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
  strategy: StrategyKey;
}

export async function tailorResume(
  args: TailorResumeArgs,
  deps: TailorResumeDeps,
): Promise<{ tailoredResumeId: string; resume: ResumeJson }> {
  const resumeRow = await deps.resumeRepo.getById(args.userId, args.resumeId);
  if (!resumeRow) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
  }

  const job = await deps.jobsRepo.getJobById(args.userId, args.jobId);
  if (!job) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Job not found" });
  }

  const resumeData = parseResumeJson(resumeRow.json);

  const strategy = pickStrategy(args.strategy);
  const prompt = strategy.buildPrompt(resumeData, job);

  let tailored: ResumeJson;
  try {
    tailored = await deps.ai.tailorResume({ schema: resumeJsonSchema, prompt });
  } catch (err) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: `AI tailoring failed: ${err instanceof Error ? err.message : String(err)}`,
    });
  }

  const row = await deps.tailoredRepo.insert({
    userId: args.userId,
    sourceResumeId: args.resumeId,
    jobId: args.jobId,
    strategy: args.strategy,
    data: tailored,
  });

  return { tailoredResumeId: row.id, resume: tailored };
}

function parseResumeJson(raw: string | null): ResumeJson {
  if (!raw) {
    throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Resume has no parsed data" });
  }
  try {
    return resumeJsonSchema.parse(JSON.parse(raw));
  } catch {
    throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Resume data is corrupt" });
  }
}
