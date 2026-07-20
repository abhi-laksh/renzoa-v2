import { TRPCError } from "@trpc/server";
import type { AiAdapter } from "../../adapters/ai";
import type { ResumeRepository } from "./repository";
import type { JobsRepository } from "../jobs/repository";
import { pickTailorStrategy, type TailorStrategyKey } from "./strategies";
import { resumeJsonSchema, type ResumeJson } from "./schema";
import type { TailoredResumeRow, ResumeRow } from "../../db/schema";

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

export interface TailoredResumeResult {
  tailoredResumeId: string;
  data: ResumeJson;
}

function parseResumeRow(row: ResumeRow): ResumeJson {
  if (!row.json) {
    throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Resume has no parsed data" });
  }
  let raw: unknown;
  try {
    raw = JSON.parse(row.json);
  } catch {
    throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Resume data is corrupt" });
  }
  const result = resumeJsonSchema.safeParse(raw);
  if (!result.success) {
    throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Resume data failed schema validation" });
  }
  return result.data;
}

export function parseTailoredRow(row: TailoredResumeRow): ResumeJson {
  let raw: unknown;
  try {
    raw = JSON.parse(row.json);
  } catch {
    throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Tailored resume data is corrupt" });
  }
  const result = resumeJsonSchema.safeParse(raw);
  if (!result.success) {
    throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Tailored resume data failed schema validation" });
  }
  return result.data;
}

export async function tailorResume(
  args: TailorResumeArgs,
  deps: TailorResumeDeps,
): Promise<TailoredResumeResult> {
  const [resumeRow, jobRow] = await Promise.all([
    deps.resumeRepo.getById(args.userId, args.resumeId),
    deps.jobsRepo.getById(args.userId, args.jobId),
  ]);

  if (!resumeRow) throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
  if (!jobRow) throw new TRPCError({ code: "NOT_FOUND", message: "Job not found" });

  const baseResume = parseResumeRow(resumeRow);
  const strategy = pickTailorStrategy(args.strategy);
  const prompt = strategy.buildPrompt(baseResume, jobRow);

  let tailored: ResumeJson;
  try {
    tailored = await deps.ai.tailorResume(resumeJsonSchema, { prompt });
  } catch (err) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "AI failed to produce a valid tailored resume",
      cause: err,
    });
  }

  const row = await deps.resumeRepo.insertTailored({
    userId: args.userId,
    sourceResumeId: args.resumeId,
    jobId: args.jobId,
    strategy: args.strategy,
    data: tailored,
  });

  return { tailoredResumeId: row.id, data: tailored };
}
