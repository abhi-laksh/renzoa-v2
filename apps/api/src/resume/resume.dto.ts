import type { z } from "zod";
import type {
  deleteResumeResponseSchema,
  listResumesQuerySchema,
  resumeDetailSchema,
  resumeListResponseSchema,
  resumeSectionSchema,
  resumeSummarySchema,
  uploadResumeFormSchema,
  uploadResumeResponseSchema,
} from "./resume.schema";

export type ResumeStatus = "uploading" | "parsing" | "parsed" | "failed";
export type ResumeSourceType = "upload" | "linkedin" | "manual";

export type ListResumesQueryDto = z.infer<typeof listResumesQuerySchema>;
export type UploadResumeFormDto = z.infer<typeof uploadResumeFormSchema>;

export type ResumeSummaryDto = z.infer<typeof resumeSummarySchema>;
export type ResumeSectionDto = z.infer<typeof resumeSectionSchema>;
export type ResumeDetailDto = z.infer<typeof resumeDetailSchema>;
export type ResumeListResponseDto = z.infer<typeof resumeListResponseSchema>;
export type UploadResumeResponseDto = z.infer<typeof uploadResumeResponseSchema>;
export type DeleteResumeResponseDto = z.infer<typeof deleteResumeResponseSchema>;
