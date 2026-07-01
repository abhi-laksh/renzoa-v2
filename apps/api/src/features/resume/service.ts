import { TRPCError } from "@trpc/server";
import { nanoid } from "nanoid";
import type { AiAdapter } from "../../adapters/ai";
import type { AppDb } from "../../db/client";
import { resumes } from "../../db/schema";
import { eq, and, desc } from "drizzle-orm";
import type { JobsRepository } from "../jobs/repository";
import { ResumeRepository } from "./repository";
import { resumeJsonSchema } from "./schema";
import { pickTailorStrategy } from "./strategies";
import type { TailorResumeInput, ResumeDetail, ResumeSummary } from "./schema";
import type { ResumeRow } from "../../db/schema";

function rowToSummary(row: ResumeRow): ResumeSummary {
  return {
    id: row.id,
    userId: row.userId,
    uploadId: row.uploadId ?? null,
    title: row.title ?? null,
    parseStatus: (row.parseStatus as "complete" | "partial" | null) ?? null,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function rowToDetail(row: ResumeRow): ResumeDetail {
  let data = null;
  if (row.json) {
    try {
      const parsed = resumeJsonSchema.safeParse(JSON.parse(row.json));
      if (parsed.success) data = parsed.data;
    } catch {
      // malformed JSON stored — skip
    }
  } else if (row.content) {
    try {
      const parsed = resumeJsonSchema.safeParse(row.content);
      if (parsed.success) data = parsed.data;
    } catch {
      // ignore
    }
  }
  return { ...rowToSummary(row), data };
}

export async function listResumes(db: AppDb, userId: string): Promise<ResumeSummary[]> {
  const rows = await db
    .select()
    .from(resumes)
    .where(eq(resumes.userId, userId))
    .orderBy(desc(resumes.createdAt));
  return rows.map(rowToSummary);
}

export async function getResume(db: AppDb, userId: string, resumeId: string): Promise<ResumeDetail> {
  const rows = await db
    .select()
    .from(resumes)
    .where(and(eq(resumes.id, resumeId), eq(resumes.userId, userId)))
    .limit(1);
  const row = rows[0];
  if (!row) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
  }
  return rowToDetail(row);
}

export async function getResumeByUploadId(
  db: AppDb,
  userId: string,
  uploadId: string,
): Promise<ResumeDetail | null> {
  const rows = await db
    .select()
    .from(resumes)
    .where(and(eq(resumes.uploadId, uploadId), eq(resumes.userId, userId)))
    .limit(1);
  const row = rows[0];
  return row ? rowToDetail(row) : null;
}

export async function updateResume(
  db: AppDb,
  userId: string,
  resumeId: string,
  patch: { title?: string; data?: unknown },
): Promise<ResumeDetail> {
  const rows = await db
    .select()
    .from(resumes)
    .where(and(eq(resumes.id, resumeId), eq(resumes.userId, userId)))
    .limit(1);
  if (!rows[0]) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
  }

  const update: Record<string, unknown> = { updatedAt: Date.now() };
  if (patch.title !== undefined) update.title = patch.title;
  if (patch.data !== undefined) {
    const validated = resumeJsonSchema.safeParse(patch.data);
    if (!validated.success) {
      throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid resume data" });
    }
    update.json = JSON.stringify(validated.data);
    update.parseStatus = validated.data.parseStatus;
  }

  const [updated] = await db
    .update(resumes)
    .set(update)
    .where(and(eq(resumes.id, resumeId), eq(resumes.userId, userId)))
    .returning();

  if (!updated) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
  }
  return rowToDetail(updated);
}

export async function tailorResume(
  {
    userId,
    input,
  }: { userId: string; input: TailorResumeInput },
  deps: { db: AppDb; jobsRepo: JobsRepository; ai: AiAdapter },
): Promise<{ tailoredResumeId: string; data: ReturnType<typeof resumeJsonSchema.parse> }> {
  const repo = new ResumeRepository(deps.db);

  const resumeRow = await repo.getById(userId, input.resumeId);
  if (!resumeRow) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
  }

  const jobRow = await deps.jobsRepo.getJobById(userId, input.jobId);
  if (!jobRow) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Job not found" });
  }

  const strategy = pickTailorStrategy(input.strategy);
  const prompt = strategy.buildPrompt(resumeRow, jobRow);

  let tailored: ReturnType<typeof resumeJsonSchema.parse>;
  try {
    tailored = await deps.ai.tailorResume(resumeJsonSchema, { prompt });
  } catch {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "AI tailoring failed",
    });
  }

  const now = Date.now();
  const id = nanoid();
  const [inserted] = await deps.db
    .insert(resumes)
    .values({
      id,
      userId,
      uploadId: null,
      title: `Tailored — ${jobRow.title}${jobRow.company ? " @ " + jobRow.company : ""}`,
      json: JSON.stringify(tailored),
      parseStatus: tailored.parseStatus,
      createdAt: now,
      updatedAt: now,
    })
    .returning();

  if (!inserted) {
    throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to persist tailored resume" });
  }

  return { tailoredResumeId: inserted.id, data: tailored };
}
