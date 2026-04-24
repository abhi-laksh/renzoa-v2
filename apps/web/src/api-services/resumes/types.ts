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

export interface ResumeSummary {
  id: string;
  title: string;
  status: ResumeStatus;
  sourceType: ResumeSourceType;
  createdAt: string;
  updatedAt: string;
}

export interface ResumeSection {
  id: string;
  type: SectionType;
  order: number;
  data: unknown;
}

export interface ResumeDetail extends ResumeSummary {
  originalFileName: string | null;
  errorMessage: string | null;
  sections: ResumeSection[];
}

export interface ResumeListResponse {
  items: ResumeSummary[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ListResumesParams {
  page?: number;
  limit?: number;
  status?: ResumeStatus;
}
