import { TRPCError } from "@trpc/server";
import { and, desc, eq, lt } from "drizzle-orm";
import type { DrizzleD1 } from "../../db/client";
import { resumes, uploads } from "../../db/schema";
import { ResumeRepository } from "./repository";
import type { ResumeJson } from "./schema";

export interface ResumeSummary {
  id: string;
  uploadId: string | null;
  parseStatus: "complete" | "partial" | null;
  name: string | null;
  uploadStatus: string | null;
  fileName: string | null;
  createdAt: number;
  updatedAt: number;
}

export interface ResumeDetail extends ResumeSummary {
  json: ResumeJson | null;
}

export async function listResumes(
  db: DrizzleD1,
  userId: string,
  limit = 20,
  cursor?: number,
): Promise<{ items: ResumeSummary[]; nextCursor: number | null }> {
  const rows = await db
    .select({
      id: resumes.id,
      uploadId: resumes.uploadId,
      parseStatus: resumes.parseStatus,
      json: resumes.json,
      createdAt: resumes.createdAt,
      updatedAt: resumes.updatedAt,
      uploadStatus: uploads.status,
      fileName: uploads.fileName,
    })
    .from(resumes)
    .leftJoin(uploads, eq(resumes.uploadId, uploads.id))
    .where(
      cursor
        ? and(eq(resumes.userId, userId), lt(resumes.createdAt, cursor))
        : eq(resumes.userId, userId),
    )
    .orderBy(desc(resumes.createdAt))
    .limit(limit + 1);

  const hasMore = rows.length > limit;
  const items = rows.slice(0, limit).map((r) => {
    let name: string | null = null;
    if (r.json) {
      try {
        const parsed = JSON.parse(r.json as string);
        name = parsed?.basics?.name ?? null;
      } catch {
        // ignore
      }
    }
    return {
      id: r.id,
      uploadId: r.uploadId ?? null,
      parseStatus: r.parseStatus as "complete" | "partial" | null,
      name,
      uploadStatus: r.uploadStatus ?? null,
      fileName: r.fileName ?? null,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
    };
  });

  const nextCursor = hasMore ? items[items.length - 1]!.createdAt : null;
  return { items, nextCursor };
}

export async function getResume(
  db: DrizzleD1,
  userId: string,
  resumeId: string,
): Promise<ResumeDetail> {
  const repo = new ResumeRepository(db);
  const row = await repo.getById(userId, resumeId);
  if (!row) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
  }

  let uploadStatus: string | null = null;
  let fileName: string | null = null;
  if (row.uploadId) {
    const uploadRows = await db
      .select({ status: uploads.status, fileName: uploads.fileName })
      .from(uploads)
      .where(eq(uploads.id, row.uploadId))
      .limit(1);
    const upload = uploadRows[0];
    uploadStatus = upload?.status ?? null;
    fileName = upload?.fileName ?? null;
  }

  let json: ResumeJson | null = null;
  let name: string | null = null;
  if (row.json) {
    try {
      json = JSON.parse(row.json as string) as ResumeJson;
      name = json?.basics?.name ?? null;
    } catch {
      // ignore
    }
  }

  return {
    id: row.id,
    uploadId: row.uploadId ?? null,
    parseStatus: row.parseStatus as "complete" | "partial" | null,
    name,
    uploadStatus,
    fileName,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    json,
  };
}

export async function deleteResume(
  db: DrizzleD1,
  userId: string,
  resumeId: string,
): Promise<void> {
  const repo = new ResumeRepository(db);
  const row = await repo.getById(userId, resumeId);
  if (!row) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
  }
  await db.delete(resumes).where(and(eq(resumes.id, resumeId), eq(resumes.userId, userId)));
}
