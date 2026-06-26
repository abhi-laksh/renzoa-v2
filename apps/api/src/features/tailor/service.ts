import { TRPCError } from "@trpc/server";
import type { AiAdapter } from "../../adapters/ai";
import type { ResumeRepository } from "../resume/repository";
import type { JobsRepository } from "../jobs/repository";
import { resumeJsonSchema } from "../resume/schema";
import { pickStrategy } from "./strategies";
import type { TailorStrategyKey, TailorResumeOutput } from "./schema";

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

// Stateless v1: load the owned Resume + Job, run the selected TailorStrategy
// through the AI adapter, validate the output against the canonical Resume
// schema, and return the tailored Resume JSON. No persistence.
export async function tailorResume(
  args: TailorResumeArgs,
  deps: TailorResumeDeps,
): Promise<TailorResumeOutput> {
  const resume = await deps.resumeRepo.getById(args.userId, args.resumeId);
  if (!resume) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
  }

  const job = await deps.jobsRepo.getJobById(args.userId, args.jobId);
  if (!job) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Job not found" });
  }

  const strategy = pickStrategy(args.strategy);
  const prompt = strategy.buildPrompt(resume, job);

  const tailored = await deps.ai.tailorResume(resumeJsonSchema, { prompt });

  const parsed = resumeJsonSchema.safeParse(tailored);
  if (!parsed.success) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Tailored resume failed canonical schema validation",
    });
  }

  return { strategy: strategy.name, resume: parsed.data };
}
