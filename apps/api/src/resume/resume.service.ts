import { APIError } from "better-auth/api";
import { nanoid } from "nanoid";
import { ERROR_CODES } from "../common/constants";
import type { R2Storage } from "../lib/storage/r2";
import type { ResumeRepository, ResumeService } from "./resume.types";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const PDF_MIME_TYPE = "application/pdf";

function generateResumeId() {
  return `res_${nanoid(12)}`;
}

function generateSectionId() {
  return `sec_${nanoid(12)}`;
}

function deriveTitleFromFileName(fileName: string): string {
  return fileName.replace(/\.pdf$/i, "").replace(/[_-]/g, " ").trim() || "Untitled Resume";
}

export function createResumeService(
  repository: ResumeRepository,
  storage: R2Storage,
  enqueueParseJob: (resumeId: string, fileKey: string) => Promise<void>,
): ResumeService {
  return {
    async uploadResume({ userId, fileBuffer, fileName, title }) {
      if (fileBuffer.byteLength > MAX_FILE_SIZE) {
        throw new APIError("BAD_REQUEST", {
          code: ERROR_CODES.fileTooLarge,
          message: "File exceeds the maximum allowed size of 5MB.",
        });
      }

      const resolvedTitle = title?.trim() || deriveTitleFromFileName(fileName);
      const resumeId = generateResumeId();
      const fileKey = `resumes/${userId}/${resumeId}/${fileName}`;

      await storage.upload(fileKey, fileBuffer, PDF_MIME_TYPE);

      const resume = await repository.createResume({
        id: resumeId,
        userId,
        title: resolvedTitle,
        status: "parsing",
        sourceType: "upload",
        originalFileKey: fileKey,
        originalFileName: fileName,
      });

      await enqueueParseJob(resumeId, fileKey);

      return resume;
    },

    async getResume(id, userId) {
      const resume = await repository.findResumeWithSections(id);

      if (!resume) {
        throw new APIError("NOT_FOUND", {
          code: ERROR_CODES.notFound,
          message: "Resume not found.",
        });
      }

      if (resume.userId !== userId) {
        throw new APIError("FORBIDDEN", {
          code: ERROR_CODES.forbidden,
          message: "You do not have access to this resume.",
        });
      }

      return resume;
    },

    async listResumes(userId, query) {
      return repository.listResumesByUser(userId, query);
    },

    async deleteResume(id, userId) {
      const resume = await repository.findResumeById(id);

      if (!resume) {
        throw new APIError("NOT_FOUND", {
          code: ERROR_CODES.notFound,
          message: "Resume not found.",
        });
      }

      if (resume.userId !== userId) {
        throw new APIError("FORBIDDEN", {
          code: ERROR_CODES.forbidden,
          message: "You do not have access to this resume.",
        });
      }

      if (resume.originalFileKey) {
        await storage.delete(resume.originalFileKey);
      }

      await repository.deleteResume(id);
    },

    async downloadOriginalFile(id, userId) {
      const resume = await repository.findResumeById(id);

      if (!resume) {
        throw new APIError("NOT_FOUND", {
          code: ERROR_CODES.notFound,
          message: "Resume not found.",
        });
      }

      if (resume.userId !== userId) {
        throw new APIError("FORBIDDEN", {
          code: ERROR_CODES.forbidden,
          message: "You do not have access to this resume.",
        });
      }

      if (!resume.originalFileKey) {
        throw new APIError("NOT_FOUND", {
          code: ERROR_CODES.notFound,
          message: "Original file not found.",
        });
      }

      const buffer = await storage.download(resume.originalFileKey);

      if (!buffer) {
        throw new APIError("NOT_FOUND", {
          code: ERROR_CODES.notFound,
          message: "File not found in storage.",
        });
      }

      return {
        buffer,
        fileName: resume.originalFileName ?? "resume.pdf",
      };
    },
  };
}

export { generateSectionId };
