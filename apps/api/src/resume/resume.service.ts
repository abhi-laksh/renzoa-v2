import { nanoid } from "nanoid";
import type { createR2Storage } from "../lib/storage/r2";
import type { ResumeSectionDto, ResumeSummaryDto } from "./resume.dto";
import type { ResumeRepository } from "./resume.repository";
import {
  SINGLETON_SECTION_TYPES,
  type SectionType,
  DEFAULT_SECTION_DATA,
  validateSectionData,
} from "./section.schema";

export class ResumeError extends Error {
  constructor(
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

export interface ResumeService {
  uploadResume(params: {
    userId: string;
    file: File;
    title?: string;
    queue: Queue;
  }): Promise<ResumeSummaryDto>;

  getResume(resumeId: string, userId: string): Promise<{ resume: ResumeSummaryDto; sections: ResumeSectionDto[] }>;
  listResumes(params: { userId: string; page: number; limit: number; status?: string }): Promise<{
    data: ResumeSummaryDto[];
    pagination: { page: number; limit: number; total: number; totalPages: number };
  }>;
  deleteResume(resumeId: string, userId: string): Promise<void>;
  downloadResume(resumeId: string, userId: string): Promise<{ buffer: ArrayBuffer; fileName: string }>;
  updateTitle(resumeId: string, userId: string, title: string): Promise<ResumeSummaryDto>;

  addSection(resumeId: string, userId: string, type: SectionType, data?: unknown): Promise<ResumeSectionDto>;
  updateSection(resumeId: string, userId: string, sectionId: string, data: unknown): Promise<ResumeSectionDto>;
  reorderSections(resumeId: string, userId: string, orderedIds: string[]): Promise<void>;
  deleteSection(resumeId: string, userId: string, sectionId: string): Promise<void>;
}

export function createResumeService(
  repository: ResumeRepository,
  storage: ReturnType<typeof createR2Storage>,
): ResumeService {
  async function assertOwnership(resumeId: string, userId: string) {
    const resume = await repository.findById(resumeId);
    if (!resume) throw new ResumeError("NOT_FOUND", "Resume not found.");
    if (resume.userId !== userId) throw new ResumeError("FORBIDDEN", "Access denied.");
    return resume;
  }

  return {
    async uploadResume({ userId, file, title, queue }) {
      if (file.type !== "application/pdf") {
        throw new ResumeError("INVALID_FILE_TYPE", "Only PDF files are accepted.");
      }
      if (file.size > 5 * 1024 * 1024) {
        throw new ResumeError("FILE_TOO_LARGE", "File size must not exceed 5MB.");
      }

      const resumeId = `res_${nanoid()}`;
      const fileKey = `resumes/${userId}/${resumeId}.pdf`;
      const derivedTitle = title ?? file.name.replace(/\.pdf$/i, "");

      const buffer = await file.arrayBuffer();
      await storage.upload(fileKey, buffer, "application/pdf");

      const resume = await repository.create({
        id: resumeId,
        userId,
        title: derivedTitle.slice(0, 100),
        status: "parsing",
        sourceType: "upload",
        originalFileKey: fileKey,
        originalFileName: file.name,
      });

      await queue.send({ type: "parse-resume", resumeId, fileKey });

      return resume;
    },

    async getResume(resumeId, userId) {
      await assertOwnership(resumeId, userId);
      const result = await repository.findWithSections(resumeId);
      if (!result) throw new ResumeError("NOT_FOUND", "Resume not found.");
      return result;
    },

    async listResumes({ userId, page, limit, status }) {
      const { rows, total } = await repository.listByUser({ userId, page, limit, status });
      return {
        data: rows,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    },

    async deleteResume(resumeId, userId) {
      const resume = await assertOwnership(resumeId, userId);
      if (resume.originalFileKey) {
        await storage.delete(resume.originalFileKey);
      }
      await repository.deleteById(resumeId);
    },

    async downloadResume(resumeId, userId) {
      const resume = await assertOwnership(resumeId, userId);
      if (!resume.originalFileKey) {
        throw new ResumeError("NOT_FOUND", "No file available for this resume.");
      }
      const buffer = await storage.download(resume.originalFileKey);
      if (!buffer) throw new ResumeError("NOT_FOUND", "File not found in storage.");
      return { buffer, fileName: resume.originalFileName ?? "resume.pdf" };
    },

    async updateTitle(resumeId, userId, title) {
      await assertOwnership(resumeId, userId);
      const updated = await repository.updateTitle(resumeId, title);
      if (!updated) throw new ResumeError("NOT_FOUND", "Resume not found.");
      return updated;
    },

    async addSection(resumeId, userId, type, data) {
      await assertOwnership(resumeId, userId);

      if (SINGLETON_SECTION_TYPES.includes(type)) {
        const existing = await repository.countSectionsByType(resumeId, type);
        if (existing > 0) {
          throw new ResumeError("DUPLICATE_SECTION", `A ${type} section already exists.`);
        }
      }

      const sectionData = data ?? DEFAULT_SECTION_DATA[type];
      const validation = validateSectionData(type, sectionData);
      if (!validation.success) {
        throw new ResumeError("VALIDATION_ERROR", "Invalid section data.");
      }

      const maxOrder = await repository.maxSectionOrder(resumeId);
      const sectionId = `sec_${nanoid()}`;

      return repository.createSection({
        id: sectionId,
        resumeId,
        type,
        order: maxOrder + 1,
        data: validation.data,
      });
    },

    async updateSection(resumeId, userId, sectionId, data) {
      await assertOwnership(resumeId, userId);

      const section = await repository.findSectionById(sectionId);
      if (!section) throw new ResumeError("NOT_FOUND", "Section not found.");

      const validation = validateSectionData(section.type, data);
      if (!validation.success) {
        throw new ResumeError("VALIDATION_ERROR", "Invalid section data.");
      }

      const updated = await repository.updateSection(sectionId, validation.data);
      if (!updated) throw new ResumeError("NOT_FOUND", "Section not found.");
      return updated;
    },

    async reorderSections(resumeId, userId, orderedIds) {
      await assertOwnership(resumeId, userId);
      const result = await repository.findWithSections(resumeId);
      if (!result) throw new ResumeError("NOT_FOUND", "Resume not found.");

      const existingIds = new Set(result.sections.map((s) => s.id));
      for (const id of orderedIds) {
        if (!existingIds.has(id)) {
          throw new ResumeError("INVALID_ORDER", `Unknown section ID: ${id}`);
        }
      }
      if (orderedIds.length !== existingIds.size) {
        throw new ResumeError("INVALID_ORDER", "All section IDs must be provided.");
      }

      await repository.reorderSections(resumeId, orderedIds);
    },

    async deleteSection(resumeId, userId, sectionId) {
      await assertOwnership(resumeId, userId);
      const section = await repository.findSectionById(sectionId);
      if (!section) throw new ResumeError("NOT_FOUND", "Section not found.");
      await repository.deleteSection(sectionId);
    },
  };
}
