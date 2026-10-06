import { TRPCError } from "@trpc/server";
import type { ResumeRepository } from "./repository";
import type { UploadRepository } from "../upload/repository";
import type { ResumeJson } from "./schema";

export interface ResumeSummary {
  id: string;
  uploadId: string | null;
  parseStatus: string | null;
  title: string | null;
  createdAt: number;
  updatedAt: number;
}

export interface ResumeDetail extends ResumeSummary {
  data: ResumeJson | null;
}

export interface UploadStatusResult {
  uploadId: string;
  status: string;
  errorMessage: string | null;
  resumeId: string | null;
}

export async function listResumes(
  repo: ResumeRepository,
  userId: string,
): Promise<ResumeSummary[]> {
  return repo.listByUser(userId);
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
  return rowToDetail(row);
}

export async function getResumeByUploadId(
  resumeRepo: ResumeRepository,
  userId: string,
  uploadId: string,
): Promise<ResumeDetail | null> {
  const row = await resumeRepo.findByUploadId(userId, uploadId);
  if (!row) return null;
  return rowToDetail(row);
}

export async function getUploadStatus(
  uploadRepo: UploadRepository,
  resumeRepo: ResumeRepository,
  userId: string,
  uploadId: string,
): Promise<UploadStatusResult> {
  const upload = await uploadRepo.findById(uploadId);
  if (!upload || upload.userId !== userId) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Upload not found" });
  }

  let resumeId: string | null = null;
  if (upload.status === "parsed") {
    const resume = await resumeRepo.findByUploadId(userId, uploadId);
    resumeId = resume?.id ?? null;
  }

  return {
    uploadId: upload.id,
    status: upload.status,
    errorMessage: upload.errorMessage ?? null,
    resumeId,
  };
}

export async function updateResume(
  repo: ResumeRepository,
  userId: string,
  resumeId: string,
  data: ResumeJson,
): Promise<ResumeDetail> {
  const existing = await repo.getById(userId, resumeId);
  if (!existing) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
  }
  const row = await repo.updateData(userId, resumeId, data);
  return rowToDetail(row);
}

export async function deleteResume(
  repo: ResumeRepository,
  userId: string,
  resumeId: string,
): Promise<void> {
  const existing = await repo.getById(userId, resumeId);
  if (!existing) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
  }
  await repo.deleteById(userId, resumeId);
}

function rowToDetail(row: {
  id: string;
  uploadId: string | null;
  parseStatus: string | null;
  title: string | null;
  json: string | null;
  createdAt: number;
  updatedAt: number;
}): ResumeDetail {
  let data: ResumeJson | null = null;
  if (row.json) {
    try {
      data = JSON.parse(row.json) as ResumeJson;
    } catch {
      data = null;
    }
  }
  return {
    id: row.id,
    uploadId: row.uploadId,
    parseStatus: row.parseStatus,
    title: row.title,
    data,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}
