import { TRPCError } from "@trpc/server";
import type { ResumeRow } from "../../db/schema";
import type { UploadRepository } from "../upload/repository";
import type { UploadStatus } from "../upload/schema";
import type { ResumeRepository } from "./repository";
import {
  resumeJsonSchema,
  type ResumeDetail,
  type ResumeJson,
  type ResumeStatusOutput,
  type ResumeSummary,
} from "./schema";

function parseResumeJson(row: ResumeRow): ResumeJson {
  if (!row.json) {
    return resumeJsonSchema.parse({ basics: { name: "" } });
  }
  return resumeJsonSchema.parse(JSON.parse(row.json));
}

function toSummary(row: ResumeRow): ResumeSummary {
  let name: string | null = null;
  if (row.json) {
    try {
      name = (JSON.parse(row.json) as { basics?: { name?: string } }).basics?.name ?? null;
    } catch {
      name = null;
    }
  }
  return {
    id: row.id,
    uploadId: row.uploadId,
    name,
    parseStatus: row.parseStatus,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function toDetail(row: ResumeRow): ResumeDetail {
  return {
    id: row.id,
    uploadId: row.uploadId,
    parseStatus: row.parseStatus,
    data: parseResumeJson(row),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export async function listResumes(
  repo: ResumeRepository,
  userId: string,
): Promise<ResumeSummary[]> {
  const rows = await repo.listByUser(userId);
  return rows.map(toSummary);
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

export async function updateResume(
  repo: ResumeRepository,
  userId: string,
  resumeId: string,
  data: ResumeJson,
): Promise<ResumeDetail> {
  const row = await repo.updateJson(userId, resumeId, data);
  if (!row) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
  }
  return toDetail(row);
}

export async function deleteResume(
  repo: ResumeRepository,
  userId: string,
  resumeId: string,
): Promise<{ ok: true }> {
  const removed = await repo.delete(userId, resumeId);
  if (!removed) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
  }
  return { ok: true };
}

export async function getResumeStatus(
  uploadRepo: UploadRepository,
  resumeRepo: ResumeRepository,
  userId: string,
  uploadId: string,
): Promise<ResumeStatusOutput> {
  const upload = await uploadRepo.findById(uploadId);
  if (!upload || upload.userId !== userId) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Upload not found" });
  }
  const status = upload.status as UploadStatus;
  if (status !== "parsed") {
    return { status, resumeId: null };
  }
  const resume = await resumeRepo.findByUploadId(userId, uploadId);
  return { status, resumeId: resume?.id ?? null };
}
