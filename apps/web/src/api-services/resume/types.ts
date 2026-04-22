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
  type: ResumeSectionType;
  order: number;
  data: Record<string, unknown>;
}

export interface ResumeDetail extends ResumeSummary {
  originalFileName: string | null;
  sections: ResumeSection[];
}

export interface ResumeUploadResponse {
  id: string;
  title: string;
  status: ResumeStatus;
  sourceType: ResumeSourceType;
  createdAt: string;
}

export interface ResumeListResponse {
  data: ResumeSummary[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
