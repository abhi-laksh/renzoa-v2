import { uploadToR2, downloadFromR2, deleteFromR2 } from "../lib/storage/r2";
import { ERROR_CODES } from "../common/constants";
import type { ResumeDetailDto, ResumeDto } from "./resume.dto";
import type { ResumeRepository, ResumeService, ResumeStatus } from "./resume.types";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

function toResumeDto(record: {
  id: string;
  title: string;
  status: string;
  sourceType: string;
  createdAt: Date;
  updatedAt: Date;
}): ResumeDto {
  return {
    id: record.id,
    title: record.title,
    status: record.status,
    sourceType: record.sourceType,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}

export function createResumeService(repository: ResumeRepository): ResumeService {
  return {
    async upload({ userId, file, title, queue, bucket }) {
      if (file.type !== "application/pdf") {
        const error = new Error("Only PDF files are allowed.");
        (error as NodeJS.ErrnoException).code = ERROR_CODES.invalidFileType;
        throw error;
      }

      if (file.size > MAX_FILE_SIZE) {
        const error = new Error("File exceeds the 5MB size limit.");
        (error as NodeJS.ErrnoException).code = ERROR_CODES.fileTooLarge;
        throw error;
      }

      const { nanoid } = await import("nanoid");
      const resumeId = `res_${nanoid()}`;
      const fileKey = `resumes/${userId}/${resumeId}/${file.name}`;
      const resumeTitle = title ?? file.name.replace(/\.pdf$/i, "");

      const fileBuffer = await file.arrayBuffer();
      await uploadToR2(bucket, fileKey, fileBuffer, "application/pdf");

      const resume = await repository.create({
        id: resumeId,
        userId,
        title: resumeTitle.slice(0, 100),
        status: "parsing",
        sourceType: "upload",
        originalFileKey: fileKey,
        originalFileName: file.name,
      });

      await queue.send({ type: "parse-resume", resumeId, fileKey });

      return toResumeDto(resume);
    },

    async getById(id, userId) {
      const resume = await repository.findByIdAndUserId(id, userId);

      if (!resume) {
        const err = new Error("Resume not found.");
        (err as NodeJS.ErrnoException).code = "RESUME_NOT_FOUND";
        throw err;
      }

      const sections = await repository.findSectionsByResumeId(id);

      return {
        ...toResumeDto(resume),
        originalFileName: resume.originalFileName ?? null,
        sections: sections.map((s) => ({
          id: s.id,
          type: s.type,
          order: s.order,
          data: JSON.parse(s.data) as unknown,
        })),
      } satisfies ResumeDetailDto;
    },

    async list(userId, opts) {
      const { items, total } = await repository.findByUserId(userId, opts);
      return { items: items.map(toResumeDto), total };
    },

    async deleteById(id, userId, bucket) {
      const resume = await repository.findByIdAndUserId(id, userId);

      if (!resume) {
        const err = new Error("Resume not found.");
        (err as NodeJS.ErrnoException).code = "RESUME_NOT_FOUND";
        throw err;
      }

      if (resume.originalFileKey) {
        await deleteFromR2(bucket, resume.originalFileKey);
      }

      await repository.delete(id);
    },

    async downloadFile(id, userId, bucket) {
      const resume = await repository.findByIdAndUserId(id, userId);

      if (!resume || !resume.originalFileKey) {
        const err = new Error("Resume file not found.");
        (err as NodeJS.ErrnoException).code = "RESUME_NOT_FOUND";
        throw err;
      }

      const object = await downloadFromR2(bucket, resume.originalFileKey);

      if (!object) {
        const err = new Error("Resume file not found.");
        (err as NodeJS.ErrnoException).code = "RESUME_NOT_FOUND";
        throw err;
      }

      return object;
    },
  };
}
