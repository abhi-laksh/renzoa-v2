import { TRPCError } from "@trpc/server";
import type { ResumeRow, UploadRow } from "../../db/schema";
import type { ResumeRepository } from "./repository";
import type { UploadRepository } from "../upload/repository";
import type { ResumeDetail, ResumeJson, ResumeStatusOutput, ResumeSummary } from "./schema";

function parseJson(row: ResumeRow): ResumeJson | null {
  if (!row.json) return null;
  return JSON.parse(row.json) as ResumeJson;
}

function toSummary(row: ResumeRow): ResumeSummary {
  const data = parseJson(row);
  return {
    id: row.id,
    uploadId: row.uploadId,
    parseStatus: row.parseStatus,
    name: data?.basics.name ?? null,
    headline: data?.basics.headline ?? null,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function toDetail(row: ResumeRow): ResumeDetail {
  return {
    id: row.id,
    uploadId: row.uploadId,
    parseStatus: row.parseStatus,
    data: parseJson(row),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export async function listResumes(
  repo: ResumeRepository,
  userId: string,
  limit: number,
  cursor?: string,
): Promise<{ items: ResumeSummary[]; nextCursor: string | null }> {
  const page = await repo.list(userId, limit, cursor);
  return {
    items: page.items.map(toSummary),
    nextCursor: page.nextCursor,
  };
}

export async function getResume(
  repo: ResumeRepository,
  userId: string,
  resumeId: string,
): Promise<ResumeDetail> {
  const row = await repo.getById(userId, resumeId);
  if (!row) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
  }
  return toDetail(row);
}

export async function getResumeByUploadId(
  repo: ResumeRepository,
  userId: string,
  uploadId: string,
): Promise<ResumeDetail> {
  const row = await repo.findByUploadId(userId, uploadId);
  if (!row) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
  }
  return toDetail(row);
}

export async function getResumeStatus(
  uploadRepo: UploadRepository,
  resumeRepo: ResumeRepository,
  userId: string,
  uploadId: string,
): Promise<ResumeStatusOutput> {
  const upload: UploadRow | null = await uploadRepo.findById(uploadId);
  if (!upload || upload.userId !== userId) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Upload not found" });
  }

  const resume = await resumeRepo.findByUploadId(userId, uploadId);

  return {
    uploadId: upload.id,
    status: upload.status as ResumeStatusOutput["status"],
    error: upload.errorMessage ?? null,
    resumeId: resume?.id ?? null,
  };
}
