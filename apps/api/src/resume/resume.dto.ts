import type { SectionType } from "./section.schema";

export interface ResumeSummaryDto {
  id: string;
  title: string;
  status: "uploading" | "parsing" | "parsed" | "failed";
  sourceType: "upload" | "linkedin" | "manual";
  originalFileName: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ResumeSectionDto {
  id: string;
  type: SectionType;
  order: number;
  data: unknown;
  createdAt: string;
  updatedAt: string;
}

export interface ResumeDetailDto extends ResumeSummaryDto {
  sections: ResumeSectionDto[];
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
