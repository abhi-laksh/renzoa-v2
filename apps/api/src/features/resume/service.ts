import { TRPCError } from "@trpc/server";
import type { AiAdapter } from "../../adapters/ai";
import type { JobsRepository } from "../jobs/repository";
import { applyEdit, seedResumeBuilder } from "./builder";
import type { ResumeRepository } from "./repository";
import { editsEnvelopeSchema, resumeJsonSchema, type ResumeJson, type TailorStrategyName } from "./schema";
import { selectTailorStrategy } from "./strategies";

export interface TailorResumeDeps {
  ai: AiAdapter;
  resumeRepo: ResumeRepository;
  jobsRepo: JobsRepository;
  userId: string;
}

export interface TailorResumeArgs {
  resumeId: string;
  jobId: string;
  strategy: TailorStrategyName;
}

export interface TailorResumeResult {
  tailoredResumeId: string;
  strategy: TailorStrategyName;
  resume: ResumeJson;
}

export async function tailorResume(
  args: TailorResumeArgs,
  deps: TailorResumeDeps,
): Promise<TailorResumeResult> {
  const [resumeRow, job] = await Promise.all([
    deps.resumeRepo.getById(deps.userId, args.resumeId),
    deps.jobsRepo.getById(deps.userId, args.jobId),
  ]);
  if (!resumeRow) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
  }
  if (!job) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Job not found" });
  }

  const base = resumeJsonSchema.parse(resumeRow.content);
  const strategy = selectTailorStrategy(args.strategy);

  let envelope;
  try {
    envelope = await deps.ai.tailorResume(editsEnvelopeSchema, {
      resume: base,
      job: { title: job.title, company: job.company, description: job.description },
      strategy: strategy.name,
      systemPrompt: strategy.systemPrompt,
    });
  } catch (err) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "AI failed to tailor resume",
      cause: err,
    });
  }

  const builder = seedResumeBuilder(base);
  for (const edit of envelope.edits) {
    try {
      applyEdit(builder, base, edit);
    } catch (err) {
      console.warn(
        JSON.stringify({
          event: "tailor.edit_rejected",
          op: edit.op,
          strategy: strategy.name,
          error: String(err),
        }),
      );
    }
  }

  const tailored = builder.build();

  const row = await deps.resumeRepo.insertTailored({
    userId: deps.userId,
    sourceResumeId: args.resumeId,
    jobId: args.jobId,
    strategy: strategy.name,
    resume: tailored,
  });

  return { tailoredResumeId: row.id, strategy: strategy.name, resume: tailored };
}
