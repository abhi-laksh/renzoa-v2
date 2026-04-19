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
  originalFileName: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ResumeSection {
  id: string;
  type: SectionType;
  order: number;
  data: unknown;
  createdAt: string;
  updatedAt: string;
}

export interface ResumeDetail extends ResumeSummary {
  sections: ResumeSection[];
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
