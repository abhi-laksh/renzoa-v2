import type { z } from "zod";
import type {
  awardsDataSchema,
  certificationsDataSchema,
  educationDataSchema,
  experienceDataSchema,
  languagesDataSchema,
  listResumesQuerySchema,
  llmParsedResumeSchema,
  personalInfoDataSchema,
  projectsDataSchema,
  resumeSchema,
  resumeSectionSchema,
  resumeSourceTypeSchema,
  resumeStatusSchema,
  skillsDataSchema,
  summaryDataSchema,
  uploadResumeRequestSchema,
} from "./resume.schema";

export type ResumeStatus = z.infer<typeof resumeStatusSchema>;
export type ResumeSourceType = z.infer<typeof resumeSourceTypeSchema>;

export type ResumeDto = z.infer<typeof resumeSchema>;
export type ResumeSectionDto = z.infer<typeof resumeSectionSchema>;

export type PersonalInfoData = z.infer<typeof personalInfoDataSchema>;
export type SummaryData = z.infer<typeof summaryDataSchema>;
export type ExperienceData = z.infer<typeof experienceDataSchema>;
export type EducationData = z.infer<typeof educationDataSchema>;
export type SkillsData = z.infer<typeof skillsDataSchema>;
export type ProjectsData = z.infer<typeof projectsDataSchema>;
export type CertificationsData = z.infer<typeof certificationsDataSchema>;
export type LanguagesData = z.infer<typeof languagesDataSchema>;
export type AwardsData = z.infer<typeof awardsDataSchema>;

export type UploadResumeRequest = z.infer<typeof uploadResumeRequestSchema>;
export type ListResumesQuery = z.infer<typeof listResumesQuerySchema>;
export type LlmParsedResume = z.infer<typeof llmParsedResumeSchema>;

export interface ResumeSectionWithParsedData {
  id: string;
  type: string;
  order: number;
  data: Record<string, unknown>;
}

export interface ResumeDetailDto extends Omit<ResumeDto, "rawText" | "errorMessage" | "userId" | "createdAt" | "updatedAt"> {
  createdAt: string;
  updatedAt: string;
  sections: ResumeSectionWithParsedData[];
}

export interface ResumeListItemDto {
  id: string;
  title: string;
  status: ResumeStatus;
  sourceType: ResumeSourceType;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationDto {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ParseResumeQueueMessage {
  type: "parse-resume";
  resumeId: string;
  fileKey: string;
}
