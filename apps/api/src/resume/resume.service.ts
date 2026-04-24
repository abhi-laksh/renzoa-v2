import { APIError } from "better-auth/api";
import { nanoid } from "nanoid";
import { ERROR_CODES, RESUME_LIMITS } from "../common/constants";
import {
  deleteFile,
  downloadFile,
  resumeFileKey,
  uploadFile,
} from "../lib/storage/r2";
import type {
  ResumeDetailDto,
  ResumeListResponseDto,
  ResumeSectionDto,
  ResumeSummaryDto,
  ResumeStatus,
} from "./resume.dto";
import type {
  ResumeRepository,
  ResumeRow,
  ResumeSectionRow,
} from "./resume.repository";

export interface QueueLike {
  send(message: unknown): Promise<void>;
}

export interface ResumeServiceDeps {
  repository: ResumeRepository;
  bucket: R2Bucket;
  queue: QueueLike;
}

function toSummary(row: ResumeRow): ResumeSummaryDto {
  return {
    id: row.id,
    title: row.title,
    status: row.status,
    sourceType: row.sourceType,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function toSectionDto(row: ResumeSectionRow): ResumeSectionDto {
  let parsed: unknown = null;
  try {
    parsed = JSON.parse(row.data);
  } catch {
    parsed = null;
  }
  return {
    id: row.id,
    type: row.type,
    order: row.order,
    data: parsed,
  };
}

function sniffPdf(buffer: ArrayBuffer): boolean {
  if (buffer.byteLength < 4) return false;
  const bytes = new Uint8Array(buffer, 0, 4);
  return (
    bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46
  );
}

function stripPdfExtension(name: string) {
  return name.replace(/\.pdf$/i, "");
}

function assertOwnership(row: ResumeRow | null, userId: string): ResumeRow {
  if (!row) {
    throw new APIError("FORBIDDEN", {
      code: ERROR_CODES.forbidden,
      message: "Resume not accessible.",
    });
  }
  if (row.userId !== userId) {
    throw new APIError("FORBIDDEN", {
      code: ERROR_CODES.forbidden,
      message: "Resume not accessible.",
    });
  }
  return row;
}

export function createResumeService(deps: ResumeServiceDeps) {
  const { repository, bucket, queue } = deps;

  async function uploadResume(args: {
    userId: string;
    fileBuffer: ArrayBuffer;
    fileName: string;
    title?: string;
  }): Promise<ResumeSummaryDto> {
    if (args.fileBuffer.byteLength > RESUME_LIMITS.maxFileSizeBytes) {
      throw new APIError("BAD_REQUEST", {
        code: ERROR_CODES.fileTooLarge,
        message: "File exceeds 5MB limit.",
      });
    }

    if (!sniffPdf(args.fileBuffer)) {
      throw new APIError("BAD_REQUEST", {
        code: ERROR_CODES.invalidFileType,
        message: "Only PDF files are accepted.",
      });
    }

    const id = `res_${nanoid(12)}`;
    const key = resumeFileKey(args.userId, id);

    await uploadFile(bucket, key, args.fileBuffer, { contentType: "application/pdf" });

    const title = args.title?.trim()
      ? args.title.trim()
      : stripPdfExtension(args.fileName) || "Untitled Resume";

    const row = await repository.createResume({
      id,
      userId: args.userId,
      title,
      status: "parsing",
      sourceType: "upload",
      originalFileKey: key,
      originalFileName: args.fileName,
    });

    try {
      await queue.send({ type: "parse-resume", resumeId: id, userId: args.userId });
    } catch (err) {
      console.error(
        JSON.stringify({ event: "queue_send_failed", resumeId: id, error: String(err) }),
      );
      await repository.updateResumeStatus(id, {
        status: "failed",
        errorMessage: "queue-enqueue-failed",
      });
      throw new APIError("INTERNAL_SERVER_ERROR", {
        code: ERROR_CODES.internalError,
        message: "Failed to enqueue parse job.",
      });
    }

    return toSummary(row);
  }

  async function listResumes(args: {
    userId: string;
    page: number;
    limit: number;
    status?: ResumeStatus;
  }): Promise<ResumeListResponseDto> {
    const { items, total } = await repository.listResumesByUser(args);
    return {
      items: items.map(toSummary),
      pagination: {
        page: args.page,
        limit: args.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / args.limit)),
      },
    };
  }

  async function getResumeDetail(args: {
    userId: string;
    resumeId: string;
  }): Promise<ResumeDetailDto> {
    const row = assertOwnership(
      await repository.getResumeById(args.resumeId),
      args.userId,
    );
    const sections = await repository.getSectionsForResume(row.id);
    return {
      ...toSummary(row),
      originalFileName: row.originalFileName,
      errorMessage: row.errorMessage,
      sections: sections.map(toSectionDto),
    };
  }

  async function deleteResume(args: {
    userId: string;
    resumeId: string;
  }): Promise<{ deleted: true }> {
    const row = assertOwnership(
      await repository.getResumeById(args.resumeId),
      args.userId,
    );
    if (row.originalFileKey) {
      try {
        await deleteFile(bucket, row.originalFileKey);
      } catch (err) {
        console.warn(
          JSON.stringify({ event: "r2_delete_failed", resumeId: row.id, error: String(err) }),
        );
      }
    }
    await repository.deleteResume(row.id);
    return { deleted: true };
  }

  async function getDownload(args: {
    userId: string;
    resumeId: string;
  }): Promise<{ object: R2ObjectBody; fileName: string }> {
    const row = assertOwnership(
      await repository.getResumeById(args.resumeId),
      args.userId,
    );
    if (!row.originalFileKey) {
      throw new APIError("NOT_FOUND", {
        code: ERROR_CODES.notFound,
        message: "Original file not found.",
      });
    }
    const object = await downloadFile(bucket, row.originalFileKey);
    if (!object) {
      throw new APIError("NOT_FOUND", {
        code: ERROR_CODES.notFound,
        message: "Original file not found.",
      });
    }
    return {
      object: object as R2ObjectBody,
      fileName: row.originalFileName ?? "resume.pdf",
    };
  }

  return {
    uploadResume,
    listResumes,
    getResumeDetail,
    deleteResume,
    getDownload,
  };
}

export type ResumeService = ReturnType<typeof createResumeService>;
