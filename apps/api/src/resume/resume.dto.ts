export type ResumeStatus = "uploading" | "parsing" | "parsed" | "failed";
export type ResumeSourceType = "upload" | "linkedin" | "manual";
export type ResumeSectionType =
  | "personal_info"
  | "summary"
  | "experience"
  | "education"
  | "skills"
  | "projects"
  | "certifications"
  | "languages"
  | "awards";

export interface ResumeSummaryDto {
  id: string;
  title: string;
  status: ResumeStatus;
  sourceType: ResumeSourceType;
  createdAt: string;
  updatedAt: string;
}

export interface ResumeSectionDto {
  id: string;
  type: ResumeSectionType;
  order: number;
  data: Record<string, unknown>;
}

export interface ResumeDetailDto extends ResumeSummaryDto {
  originalFileName: string | null;
  sections: ResumeSectionDto[];
}

export interface ResumeUploadResponseDto {
  id: string;
  title: string;
  status: ResumeStatus;
  sourceType: ResumeSourceType;
  createdAt: string;
}

export interface ResumeListDto {
  data: ResumeSummaryDto[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface CreateResumeInput {
  userId: string;
  title: string;
  originalFileKey: string;
  originalFileName: string;
}

export interface UpdateResumeStatusInput {
  status: ResumeStatus;
  rawText?: string;
  errorMessage?: string;
}

export interface CreateSectionInput {
  resumeId: string;
  type: ResumeSectionType;
  order: number;
  data: Record<string, unknown>;
}
