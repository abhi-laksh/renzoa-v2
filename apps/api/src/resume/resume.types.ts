import type { createDb } from "../db/index";
import type {
  LlmParsedResume,
  ListResumesQuery,
  PaginationDto,
  ResumeDetailDto,
  ResumeDto,
  ResumeListItemDto,
} from "./resume.dto";

export interface ResumeRepository {
  createResume(params: {
    id: string;
    userId: string;
    title: string;
    status: ResumeDto["status"];
    sourceType: ResumeDto["sourceType"];
    originalFileKey?: string;
    originalFileName?: string;
  }): Promise<ResumeDto>;

  findResumeById(id: string): Promise<ResumeDto | null>;

  findResumesByUserId(
    userId: string,
    query: ListResumesQuery,
  ): Promise<{ items: ResumeListItemDto[]; total: number }>;

  updateResumeStatus(
    id: string,
    status: ResumeDto["status"],
    extras?: { rawText?: string; errorMessage?: string },
  ): Promise<void>;

  deleteResume(id: string): Promise<void>;

  saveParsedSections(
    resumeId: string,
    sections: LlmParsedResume["sections"],
  ): Promise<void>;

  findResumeWithSections(id: string): Promise<ResumeDetailDto | null>;
}

export interface ResumeService {
  uploadResume(params: {
    userId: string;
    file: File;
    title?: string;
  }): Promise<{ id: string; title: string; status: string; sourceType: string; createdAt: string }>;

  listResumes(
    userId: string,
    query: ListResumesQuery,
  ): Promise<{ items: ResumeListItemDto[]; pagination: PaginationDto }>;

  getResumeDetail(resumeId: string, userId: string): Promise<ResumeDetailDto>;

  deleteResume(resumeId: string, userId: string): Promise<void>;

  downloadResume(
    resumeId: string,
    userId: string,
  ): Promise<{ data: ArrayBuffer; fileName: string }>;
}

export interface ResumeRouteDependencies {
  db: ReturnType<typeof createDb>;
  service: ResumeService;
}
