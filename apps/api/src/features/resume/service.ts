import { TRPCError } from "@trpc/server";
import type { ResumeRepository } from "./repository";
import type { UploadRepository } from "../upload/repository";
import { resumeJsonSchema, type ResumeJson } from "./schema";
import type { ResumeRow } from "../../db/schema";

export function rowToResumeJson(row: ResumeRow): ResumeJson {
  if (!row.json) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Resume data not available" });
  }
  const parsed = resumeJsonSchema.safeParse(JSON.parse(row.json));
  if (!parsed.success) {
    throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Resume data corrupt" });
  }
  return parsed.data;
}

export interface ResumeSummary {
  id: string;
  uploadId: string | null;
  parseStatus: "complete" | "partial" | null;
  basics: { name: string; headline?: string } | null;
  createdAt: number;
  updatedAt: number;
}

export function rowToSummary(row: ResumeRow): ResumeSummary {
  let basics: { name: string; headline?: string } | null = null;
  if (row.json) {
    try {
      const data = JSON.parse(row.json) as { basics?: { name?: string; headline?: string } };
      if (data.basics?.name) {
        basics = { name: data.basics.name, headline: data.basics.headline };
      }
    } catch {
      // ignore
    }
  }
  return {
    id: row.id,
    uploadId: row.uploadId ?? null,
    parseStatus: row.parseStatus ?? null,
    basics,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export async function listResumes(
  resumeRepo: ResumeRepository,
  userId: string,
  limit = 20,
): Promise<ResumeSummary[]> {
  const rows = await resumeRepo.list(userId, limit);
  return rows.map(rowToSummary);
}

export async function getResume(
  resumeRepo: ResumeRepository,
  userId: string,
  resumeId: string,
): Promise<{ row: ResumeRow; data: ResumeJson }> {
  const row = await resumeRepo.getById(userId, resumeId);
  if (!row) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
  }
  const data = rowToResumeJson(row);
  return { row, data };
}

export async function getResumeByUploadId(
  resumeRepo: ResumeRepository,
  uploadRepo: UploadRepository,
  userId: string,
  uploadId: string,
): Promise<{ resume: ResumeSummary | null; uploadStatus: string | null }> {
  const upload = await uploadRepo.findById(uploadId);
  if (!upload || upload.userId !== userId) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Upload not found" });
  }
  const resumeRow = await resumeRepo.findByUploadId(userId, uploadId);
  return {
    resume: resumeRow ? rowToSummary(resumeRow) : null,
    uploadStatus: upload.status,
  };
}

export async function updateResume(
  resumeRepo: ResumeRepository,
  userId: string,
  resumeId: string,
  data: ResumeJson,
): Promise<ResumeSummary> {
  const row = await resumeRepo.update(userId, resumeId, data);
  if (!row) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
  }
  return rowToSummary(row);
}
