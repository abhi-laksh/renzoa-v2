import type { createDb } from "../db/index";
import type { createLlmClient } from "../lib/llm";
import type { createR2Storage } from "../lib/storage/r2";
import type {
  PaginationDto,
  ResumeDetailDto,
  ResumeDto,
  ResumeSectionDto,
  ResumeSectionTypeDto,
  ResumeStatusDto,
} from "./resume.dto";

export interface ResumeRepository {
  createResume(input: {
    id: string;
    userId: string;
    title: string;
    status: ResumeStatusDto;
    sourceType: "upload" | "linkedin" | "manual";
    originalFileKey?: string | null;
    originalFileName?: string | null;
  }): Promise<ResumeDto>;
  updateResumeStatus(
    id: string,
    status: ResumeStatusDto,
    extra?: { rawText?: string },
  ): Promise<void>;
  findResumeById(id: string): Promise<ResumeDto | null>;
  findResumeWithSections(id: string): Promise<ResumeDetailDto | null>;
  listResumesByUser(
    userId: string,
    opts: { page: number; limit: number; status?: ResumeStatusDto },
  ): Promise<{ items: ResumeDto[]; pagination: PaginationDto }>;
  deleteResume(id: string): Promise<void>;
  createSection(input: {
    id: string;
    resumeId: string;
    type: ResumeSectionTypeDto;
    order: number;
    data: Record<string, unknown>;
  }): Promise<ResumeSectionDto>;
  deleteAllSections(resumeId: string): Promise<void>;
}

export interface ResumeService {
  uploadResume(input: {
    userId: string;
    fileBuffer: ArrayBuffer;
    fileName: string;
    title?: string;
  }): Promise<ResumeDto>;
  getResume(id: string, userId: string): Promise<ResumeDetailDto>;
  listResumes(
    userId: string,
    query: { page: number; limit: number; status?: ResumeStatusDto },
  ): Promise<{ items: ResumeDto[]; pagination: PaginationDto }>;
  deleteResume(id: string, userId: string): Promise<void>;
  downloadOriginalFile(id: string, userId: string): Promise<{ buffer: ArrayBuffer; fileName: string }>;
}

export interface ResumeRouteDependencies {
  service: ResumeService;
}

export interface ParseResumeJobPayload {
  resumeId: string;
  fileKey: string;
}

export interface ResumeParserDependencies {
  db: ReturnType<typeof createDb>;
  storage: ReturnType<typeof createR2Storage>;
  llm: ReturnType<typeof createLlmClient>;
}
