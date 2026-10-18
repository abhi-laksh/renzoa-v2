import { TRPCError } from "@trpc/server";
import { nanoid } from "nanoid";
import type { DrizzleD1 } from "../../db/client";
import { tailoredResumes } from "../../db/schema";
import type { AiAdapter } from "../../adapters/ai";
import { ResumeRepository } from "./repository";
import { JobsRepository } from "../jobs/repository";
import { TAILOR_STRATEGIES } from "./strategies";
import { resumeJsonSchema, type ResumeJson } from "./schema";

export interface TailorResumeArgs {
  userId: string;
  resumeId: string;
  jobId: string;
  strategy: string;
}

export interface TailorResumeDeps {
  db: DrizzleD1;
  ai: AiAdapter;
}

export interface TailoredResumeSummary {
  tailoredResumeId: string;
  json: ResumeJson;
}

export async function tailorResume(
  args: TailorResumeArgs,
  deps: TailorResumeDeps,
): Promise<TailoredResumeSummary> {
  const strategyImpl = TAILOR_STRATEGIES[args.strategy];
  if (!strategyImpl) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `Unknown strategy: ${args.strategy}. Valid options: ${Object.keys(TAILOR_STRATEGIES).join(", ")}`,
    });
  }

  const resumeRepo = new ResumeRepository(deps.db);
  const jobsRepo = new JobsRepository(deps.db);

  const resumeRow = await resumeRepo.getById(args.userId, args.resumeId);
  if (!resumeRow) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
  }

  if (!resumeRow.json) {
    throw new TRPCError({ code: "PRECONDITION_FAILED", message: "Resume has not been parsed yet" });
  }

  let resumeJson: ResumeJson;
  try {
    resumeJson = resumeJsonSchema.parse(JSON.parse(resumeRow.json as string));
  } catch {
    throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Resume JSON is corrupt" });
  }

  const job = await jobsRepo.getJobById(args.userId, args.jobId);
  if (!job) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Job not found" });
  }

  const prompt = strategyImpl.buildPrompt(resumeJson, {
    title: job.title,
    company: job.company ?? null,
    description: job.description,
  });

  const tailored = await deps.ai.tailorResume(resumeJsonSchema, { prompt });

  const now = Date.now();
  const id = nanoid();

  await deps.db.insert(tailoredResumes).values({
    id,
    userId: args.userId,
    sourceResumeId: args.resumeId,
    jobId: args.jobId,
    strategy: args.strategy,
    json: JSON.stringify(tailored),
    createdAt: now,
    updatedAt: now,
  });

  return { tailoredResumeId: id, json: tailored };
}
