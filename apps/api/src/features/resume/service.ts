import { TRPCError } from "@trpc/server";
import type { AiAdapter } from "../../adapters/ai";
import type { JobsRepository } from "../jobs/repository";
import { ResumeBuilder } from "./builder";
import { ResumeRepository } from "./repository";
import { pickStrategy } from "./strategies";
import {
  resumeJsonSchema,
  tailorEditsSchema,
  type ResumeJson,
  type TailorResumeOutput,
  type TailorStrategyKey,
} from "./schema";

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

function parseBaseResume(json: string | null): ResumeJson {
  if (!json) {
    throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Resume has no parsed data" });
  }
  try {
    return resumeJsonSchema.parse(JSON.parse(json));
  } catch {
    throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Corrupt resume data" });
  }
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
  builder.addSkill(base.skills);
  return builder;
}

export async function tailorResume(
  args: TailorResumeArgs,
  deps: TailorResumeDeps,
): Promise<TailorResumeOutput> {
  const resumeRow = await deps.resumeRepo.getById(args.userId, args.resumeId);
  if (!resumeRow) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
  }

  const job = await deps.jobsRepo.getJobById(args.userId, args.jobId);
  if (!job) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Job not found" });
  }

  const baseResume = parseBaseResume(resumeRow.json);
  const strategy = pickStrategy(args.strategy);
  const prompt = strategy.buildPrompt(baseResume, job);

  let edits;
  try {
    edits = await deps.ai.tailorResume(tailorEditsSchema, {
      resume: baseResume,
      jd: job.description,
      prompt,
    });
  } catch {
    throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to tailor resume" });
  }

  const builder = seedBuilder(baseResume);

  if (edits.summary !== undefined) {
    try {
      builder.setSummary(edits.summary);
    } catch {
      if (baseResume.basics.summary !== undefined) {
        builder.setSummary(baseResume.basics.summary);
      }
    }
  }

  if (edits.work !== undefined) {
    try {
      builder.replaceWork(edits.work);
    } catch {
      builder.replaceWork(baseResume.work);
    }
  }

  if (edits.skills !== undefined) {
    try {
      builder.replaceSkills(edits.skills);
    } catch {
      builder.replaceSkills(baseResume.skills);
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

  return {
    tailoredResumeId: row.id,
    strategy: strategy.name,
    resume: tailored,
  };
}
