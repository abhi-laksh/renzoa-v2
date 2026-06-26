import { TRPCError } from "@trpc/server";
import type { AiAdapter } from "../../adapters/ai";
import type { JobsRepository } from "../jobs/repository";
import { ResumeBuilder, applyTailorEdit } from "./builder";
import type { ResumeRepository } from "./repository";
import { resumeJsonSchema, type ResumeJson, type TailorStrategyKey } from "./schema";
import { pickStrategy, tailorEditsEnvelope, type TailorEdit } from "./strategies";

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

function seedBuilder(builder: ResumeBuilder, base: ResumeJson): void {
  builder.setBasics(base.basics);
  builder.mergeLinks(base.basics.links);
  base.work.forEach((entry) => builder.addWork(entry));
  base.education.forEach((entry) => builder.addEducation(entry));
  base.projects.forEach((entry) => builder.addProject(entry));
  base.certifications.forEach((entry) => builder.addCertification(entry));
  base.languages.forEach((entry) => builder.addLanguage(entry));
  builder.addSkill(base.skills);
}

function applyEdits(builder: ResumeBuilder, edits: TailorEdit[], strategyKey: string): void {
  for (const edit of edits) {
    try {
      applyTailorEdit(builder, edit);
    } catch (err) {
      console.warn(
        JSON.stringify({
          event: "tailor.edit_rejected",
          strategy: strategyKey,
          op: edit.op,
          error: err instanceof Error ? err.message : String(err),
        }),
      );
    }
  }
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

  const base = resumeJsonSchema.parse(resumeRow.content);
  const strategy = pickStrategy(args.strategy);
  const prompt = strategy.buildPrompt(base, job);

  let edits: TailorEdit[];
  try {
    const out = await deps.ai.tailorResume(tailorEditsEnvelope, { prompt });
    edits = out.edits;
  } catch (err) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "AI failed to produce tailoring edits",
      cause: err,
    });
  }

  const builder = new ResumeBuilder();
  seedBuilder(builder, base);
  applyEdits(builder, edits, strategy.name);

  const tailored = builder.build();

  const row = await deps.resumeRepo.insertTailored({
    userId: args.userId,
    sourceResumeId: args.resumeId,
    jobId: args.jobId,
    strategy: args.strategy,
    resume: tailored,
  });

  return { tailoredResumeId: row.id, resume: tailored };
}
