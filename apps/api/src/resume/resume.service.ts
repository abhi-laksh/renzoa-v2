import { nanoid } from "nanoid";
import { ERROR_CODES } from "../common/constants";
import { uploadToR2, downloadFromR2, deleteFromR2 } from "../lib/storage/r2.js";
import type { AppEnv } from "../common/types";
import type { ListResumesQuery, PaginationDto, ResumeDetailDto, ResumeListItemDto } from "./resume.dto";
import type { ResumeRepository, ResumeService } from "./resume.types";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

interface ResumeServiceDeps {
  repository: ResumeRepository;
  files: AppEnv["Bindings"]["FILES"];
  queue: AppEnv["Bindings"]["TASK_QUEUE"];
}

class ResumeError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly status: number,
  ) {
    super(message);
  }
}

export function createResumeService({ repository, files, queue }: ResumeServiceDeps): ResumeService {
  return {
    async uploadResume({ userId, file, title }) {
      if (!file.type.includes("pdf")) {
        throw new ResumeError("INVALID_FILE_TYPE", "Only PDF files are accepted.", 400);
      }

      if (file.size > MAX_FILE_SIZE_BYTES) {
        throw new ResumeError("FILE_TOO_LARGE", "File exceeds the 5MB limit.", 400);
      }

      const resumeId = `res_${nanoid()}`;
      const fileKey = `resumes/${userId}/${resumeId}/${file.name}`;
      const resolvedTitle = title ?? file.name.replace(/\.pdf$/i, "");

      const buffer = await file.arrayBuffer();
      await uploadToR2(files, fileKey, buffer, "application/pdf");

      const resume = await repository.createResume({
        id: resumeId,
        userId,
        title: resolvedTitle,
        status: "parsing",
        sourceType: "upload",
        originalFileKey: fileKey,
        originalFileName: file.name,
      });

      await queue.send({
        type: "parse-resume",
        resumeId,
        fileKey,
      });

      return {
        id: resume.id,
        title: resume.title,
        status: resume.status,
        sourceType: resume.sourceType,
        createdAt: new Date(resume.createdAt).toISOString(),
      };
    },

    async listResumes(userId, query) {
      const { items, total } = await repository.findResumesByUserId(userId, query);
      const totalPages = Math.ceil(total / query.limit);

      const pagination: PaginationDto = {
        page: query.page,
        limit: query.limit,
        total,
        totalPages,
      };

      return { items, pagination };
    },

    async getResumeDetail(resumeId, userId) {
      const resume = await repository.findResumeWithSections(resumeId);

      if (!resume) {
        throw new ResumeError(ERROR_CODES.notFound, "Resume not found.", 404);
      }

      const raw = await repository.findResumeById(resumeId);

      if (!raw || raw.userId !== userId) {
        if (!raw) {
          throw new ResumeError(ERROR_CODES.notFound, "Resume not found.", 404);
        }
        throw new ResumeError(ERROR_CODES.forbidden, "Access denied.", 403);
      }

      return resume;
    },

    async deleteResume(resumeId, userId) {
      const resume = await repository.findResumeById(resumeId);

      if (!resume) {
        throw new ResumeError(ERROR_CODES.notFound, "Resume not found.", 404);
      }

      if (resume.userId !== userId) {
        throw new ResumeError(ERROR_CODES.forbidden, "Access denied.", 403);
      }

      if (resume.originalFileKey) {
        await deleteFromR2(files, resume.originalFileKey);
      }

      await repository.deleteResume(resumeId);
    },

    async downloadResume(resumeId, userId) {
      const resume = await repository.findResumeById(resumeId);

      if (!resume) {
        throw new ResumeError(ERROR_CODES.notFound, "Resume not found.", 404);
      }

      if (resume.userId !== userId) {
        throw new ResumeError(ERROR_CODES.forbidden, "Access denied.", 403);
      }

      if (!resume.originalFileKey) {
        throw new ResumeError(ERROR_CODES.notFound, "Original file not found.", 404);
      }

      const data = await downloadFromR2(files, resume.originalFileKey);

      if (!data) {
        throw new ResumeError(ERROR_CODES.notFound, "File not found in storage.", 404);
      }

      return {
        data,
        fileName: resume.originalFileName ?? "resume.pdf",
      };
    },
  };
}

export { ResumeError };
