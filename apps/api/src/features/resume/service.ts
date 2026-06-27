import { TRPCError } from "@trpc/server";
import type { AiAdapter } from "../../adapters/ai";
import type { JobsRepository } from "../jobs/repository";
import { ResumeBuilder } from "./builder";
import type { ResumeRepository } from "./repository";
import { tryParseResumeData } from "./repository";
import { selectTailorStrategy } from "./strategies";
import { tailorEditsEnvelope, type ResumeJson, type TailorEdit, type TailorStrategyKey } from "./schema";

export interface TailorResumeDeps {
  resumeRepo: ResumeRepository;
  jobsRepo: JobsRepository;
  ai: AiAdapter;
  onEditRejected?: (info: { strategy: TailorStrategyKey; op: TailorEdit["op"] }) => void;
}

export interface TailorResumeArgs {
  userId: string;
  resumeId: string;
  jobId: string;
  strategy: TailorStrategyKey;
}

function seedBuilder(base: ResumeJson): ResumeBuilder {
  const builder = new ResumeBuilder();
  builder.setBasics(base.basics);
  builder.mergeLinks(base.basics.links);
  for (const entry of base.work) builder.addWork(entry);
  for (const entry of base.education) builder.addEducation(entry);
  for (const entry of base.projects) builder.addProject(entry);
  for (const entry of base.certifications) builder.addCertification(entry);
  for (const entry of base.languages) builder.addLanguage(entry);
  for (const skill of base.skills) builder.addSkillStrict(skill);
  return builder;
}

function applyEdit(builder: ResumeBuilder, edit: TailorEdit): void {
  switch (edit.op) {
    case "rewriteSummary":
      builder.setSummary(edit.value);
      return;
    case "replaceWork":
      builder.replaceWorkAt(edit.index, edit.value);
      return;
    case "addSkill":
      builder.addSkillStrict(edit.value);
      return;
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

  const base = tryParseResumeData(resumeRow);
  if (!base) {
    throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Resume has no parsed data" });
  }

  const strategy = selectTailorStrategy(args.strategy);

  let envelope;
  try {
    envelope = await deps.ai.tailorResumeEdits(tailorEditsEnvelope, {
      resume: base,
      job: { title: job.title, company: job.company, description: job.description },
      strategy: strategy.name,
      systemPrompt: strategy.systemPrompt,
    });
  } catch (err) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "AI failed to produce a valid tailored Resume",
      cause: err,
    });
  }

  const builder = seedBuilder(base);
  for (const edit of envelope.edits) {
    try {
      applyEdit(builder, edit);
    } catch {
      deps.onEditRejected?.({ strategy: strategy.name, op: edit.op });
    }
  }

  const tailored = builder.build();

  const row = await deps.resumeRepo.insertTailored({
    userId: args.userId,
    sourceResumeId: args.resumeId,
    jobId: args.jobId,
    strategy: strategy.name,
    resume: tailored,
  });

  return { tailoredResumeId: row.id, resume: tailored };
}
