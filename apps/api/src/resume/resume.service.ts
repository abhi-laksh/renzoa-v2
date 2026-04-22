import { nanoid } from "nanoid";
import { ERROR_CODES } from "../common/constants";
import { deleteFromR2, downloadFromR2, uploadToR2 } from "../lib/storage/r2";
import type { ResumeDetailDto, ResumeListDto, ResumeStatus, ResumeUploadResponseDto } from "./resume.dto";
import type { ResumeRepository } from "./resume.repository";
import type { ListResumesQuery } from "./resume.schema";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_MIME = "application/pdf";

export class ResumeError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly status: 400 | 401 | 403 | 404 | 429 = 400,
  ) {
    super(message);
  }
}

export function createResumeService(
  repository: ResumeRepository,
  bucket: R2Bucket,
  taskQueue: Queue,
) {
  return {
    async uploadResume(opts: {
      userId: string;
      file: File;
      title?: string;
    }): Promise<ResumeUploadResponseDto> {
      if (opts.file.type !== ALLOWED_MIME) {
        throw new ResumeError(
          ERROR_CODES.invalidFileType,
          "Only PDF files are accepted.",
          400,
        );
      }

      if (opts.file.size > MAX_FILE_SIZE) {
        throw new ResumeError(
          ERROR_CODES.fileTooLarge,
          "File size must not exceed 5MB.",
          400,
        );
      }

      const title =
        opts.title?.slice(0, 100) ||
        opts.file.name.replace(/\.pdf$/i, "").replace(/[_-]/g, " ").trim();

      const fileKey = `resumes/${opts.userId}/${nanoid()}.pdf`;
      const buffer = await opts.file.arrayBuffer();

      await uploadToR2(bucket, fileKey, buffer, ALLOWED_MIME);

      const resume = await repository.create({
        userId: opts.userId,
        title,
        originalFileKey: fileKey,
        originalFileName: opts.file.name,
      });

      await repository.updateStatus(resume.id, { status: "parsing" });

      await taskQueue.send({
        type: "parse-resume",
        resumeId: resume.id,
        fileKey,
      });

      return {
        id: resume.id,
        title: resume.title,
        status: "parsing",
        sourceType: resume.sourceType,
        createdAt: resume.createdAt,
      };
    },

    async getResume(opts: { resumeId: string; userId: string }): Promise<ResumeDetailDto> {
      const resume = await repository.findById(opts.resumeId);

      if (!resume) {
        throw new ResumeError(ERROR_CODES.notFound, "Resume not found.", 404);
      }

      if (resume.id && (await repository.findByIdRaw(opts.resumeId))?.userId !== opts.userId) {
        throw new ResumeError(ERROR_CODES.forbidden, "Access denied.", 403);
      }

      return resume;
    },

    async listResumes(
      userId: string,
      query: ListResumesQuery,
    ): Promise<ResumeListDto> {
      const { data, total } = await repository.findManyByUser(userId, {
        page: query.page,
        limit: query.limit,
        status: query.status as ResumeStatus | undefined,
      });

      return {
        data,
        pagination: {
          page: query.page,
          limit: query.limit,
          total,
          totalPages: Math.ceil(total / query.limit),
        },
      };
    },

    async deleteResume(opts: { resumeId: string; userId: string }): Promise<void> {
      const raw = await repository.findByIdRaw(opts.resumeId);

      if (!raw) {
        throw new ResumeError(ERROR_CODES.notFound, "Resume not found.", 404);
      }

      if (raw.userId !== opts.userId) {
        throw new ResumeError(ERROR_CODES.forbidden, "Access denied.", 403);
      }

      if (raw.originalFileKey) {
        await deleteFromR2(bucket, raw.originalFileKey).catch(() => {});
      }

      await repository.deleteById(opts.resumeId);
    },

    async downloadResume(opts: {
      resumeId: string;
      userId: string;
    }): Promise<{ body: ReadableStream; fileName: string }> {
      const raw = await repository.findByIdRaw(opts.resumeId);

      if (!raw) {
        throw new ResumeError(ERROR_CODES.notFound, "Resume not found.", 404);
      }

      if (raw.userId !== opts.userId) {
        throw new ResumeError(ERROR_CODES.forbidden, "Access denied.", 403);
      }

      if (!raw.originalFileKey) {
        throw new ResumeError(ERROR_CODES.notFound, "File not found.", 404);
      }

      const object = await downloadFromR2(bucket, raw.originalFileKey);

      if (!object) {
        throw new ResumeError(ERROR_CODES.notFound, "File not found.", 404);
      }

      return {
        body: object.body,
        fileName: raw.originalFileName ?? "resume.pdf",
      };
    },
  };
}

export type ResumeService = ReturnType<typeof createResumeService>;
