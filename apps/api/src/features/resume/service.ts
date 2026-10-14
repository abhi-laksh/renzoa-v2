import { TRPCError } from "@trpc/server";
import type { AiAdapter } from "../../adapters/ai";
import type { ResumeRepository } from "./repository";
import type { JobsRepository } from "../jobs/repository";
import { pickTailorStrategy, type TailorStrategyKey } from "./strategies";
import { resumeJsonSchema } from "./schema";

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
): Promise<{ tailoredResumeId: string; data: ReturnType<typeof resumeJsonSchema.parse> }> {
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

  let tailoredJson;
  try {
    tailoredJson = await deps.ai.generateTailoredResume({
      schema: resumeJsonSchema,
      prompt,
    });
  } catch {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "AI tailoring failed; please try again.",
    });
  }

  const parsed = resumeJsonSchema.safeParse(tailoredJson);
  if (!parsed.success) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Tailored resume failed schema validation.",
    });
  }

  const row = await deps.resumeRepo.insertTailored({
    userId: args.userId,
    sourceResumeId: args.resumeId,
    jobId: args.jobId,
    strategy: args.strategy,
    data: parsed.data,
  });

  return { tailoredResumeId: row.id, data: parsed.data };
}
