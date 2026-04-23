import type { resumeSections, resumes } from "../db/schema";

export type ResumeStatus = "uploading" | "parsing" | "parsed" | "failed";
export type ResumeSourceType = "upload" | "linkedin" | "manual";
export type SectionType =
  | "personal_info"
  | "summary"
  | "experience"
  | "education"
  | "skills"
  | "projects"
  | "certifications"
  | "languages"
  | "awards";

export type ResumeRecord = typeof resumes.$inferSelect;
export type ResumeSectionRecord = typeof resumeSections.$inferSelect;

export interface ResumeRepository {
  create(data: {
    id: string;
    userId: string;
    title: string;
    status: ResumeStatus;
    sourceType: ResumeSourceType;
    originalFileKey?: string;
    originalFileName?: string;
  }): Promise<ResumeRecord>;

  findById(id: string): Promise<ResumeRecord | null>;
  findByIdAndUserId(id: string, userId: string): Promise<ResumeRecord | null>;
  findByUserId(
    userId: string,
    opts: { page: number; limit: number; status?: ResumeStatus },
  ): Promise<{ items: ResumeRecord[]; total: number }>;

  updateStatus(
    id: string,
    status: ResumeStatus,
    extra?: { rawText?: string },
  ): Promise<void>;

  delete(id: string): Promise<void>;

  createSection(data: {
    id: string;
    resumeId: string;
    type: SectionType;
    order: number;
    data: string;
  }): Promise<ResumeSectionRecord>;

  deleteSectionsByResumeId(resumeId: string): Promise<void>;
  findSectionsByResumeId(resumeId: string): Promise<ResumeSectionRecord[]>;
}

export interface ResumeService {
  upload(params: {
    userId: string;
    file: File;
    title?: string;
    queue: Queue;
    bucket: R2Bucket;
  }): Promise<import("./resume.dto").ResumeDto>;

  getById(id: string, userId: string): Promise<import("./resume.dto").ResumeDetailDto>;
  list(
    userId: string,
    opts: { page: number; limit: number; status?: ResumeStatus },
  ): Promise<{ items: import("./resume.dto").ResumeDto[]; total: number }>;
  deleteById(id: string, userId: string, bucket: R2Bucket): Promise<void>;
  downloadFile(id: string, userId: string, bucket: R2Bucket): Promise<R2ObjectBody>;
}
