import { TRPCError } from "@trpc/server";
import { z } from "zod";
import type { AiAdapter } from "../../adapters/ai";
import type { JobsRepository } from "../jobs/repository";
import { ResumeBuilder } from "./builder";
import type { ResumeRepository } from "./repository";
import { basicsSchema, resumeJsonSchema, workEntrySchema, type ResumeJson } from "./schema";
import { pickStrategy, tailorEditsSchema, type TailorEdit } from "./strategies";

export interface TailorResumeDeps {
  resumeRepo: ResumeRepository;
  jobsRepo: JobsRepository;
  ai: AiAdapter;
}

export interface TailorResumeArgs {
  userId: string;
  resumeId: string;
  jobId: string;
  strategy: string;
}

function loadBase(rawContent: unknown): ResumeJson {
  const parsed = resumeJsonSchema.safeParse(rawContent);
  if (!parsed.success) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Stored resume content is not a valid ResumeJson",
    });
  }
  return parsed.data;
}

function seedBuilder(base: ResumeJson): ResumeBuilder {
  const builder = new ResumeBuilder();
  builder.setBasics(base.basics);
  builder.mergeLinks(base.basics.links);
  base.work.forEach((w) => builder.addWork(w));
  base.education.forEach((e) => builder.addEducation(e));
  base.projects.forEach((p) => builder.addProject(p));
  base.certifications.forEach((c) => builder.addCertification(c));
  base.languages.forEach((l) => builder.addLanguage(l));
  builder.addSkill(base.skills);
  return builder;
}

const skillEditSchema = z.string().min(1).max(120);

/**
 * Applies one Strategy-produced edit through the builder's setters. Throws on
 * any schema violation so the caller can fall back to the base value —
 * see ec-tailor-edit-violates-schema.
 */
export function applyEdit(builder: ResumeBuilder, edit: TailorEdit): void {
  switch (edit.op) {
    case "rewriteSummary": {
      const summary = basicsSchema.shape.summary.parse(edit.value);
      builder.setBasics({ summary });
      return;
    }
    case "replaceWork": {
      const current = builder.getWork(edit.index);
      if (!current) {
        throw new Error(`INVALID_WORK_INDEX: ${edit.index}`);
      }
      const merged = workEntrySchema.parse({ ...current, ...edit.value });
      builder.replaceWorkAt(edit.index, merged);
      return;
    }
    case "addSkill": {
      builder.addSkill(skillEditSchema.parse(edit.value));
      return;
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

  const base = loadBase(resumeRow.content);
  const strategy = pickStrategy(args.strategy);

  let edits: TailorEdit[];
  try {
    const out = await deps.ai.tailorResume(tailorEditsSchema, {
      prompt: strategy.buildPrompt(base, job),
    });
    edits = out.edits;
  } catch (err) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "AI failed to produce tailoring edits",
      cause: err,
    });
  }

  const builder = seedBuilder(base);
  for (const edit of edits) {
    try {
      applyEdit(builder, edit);
    } catch (err) {
      console.warn("tailor.edit_rejected", { op: edit.op, err });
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
