import type { z } from "zod";
import type {
  listResumesQuerySchema,
  paginationSchema,
  resumeDetailSchema,
  resumeSchema,
  resumeSectionSchema,
  resumeSectionTypeSchema,
  resumeSourceTypeSchema,
  resumeStatusSchema,
  uploadResumeRequestSchema,
} from "./resume.schema";

export type ResumeStatusDto = z.infer<typeof resumeStatusSchema>;
export type ResumeSourceTypeDto = z.infer<typeof resumeSourceTypeSchema>;
export type ResumeSectionTypeDto = z.infer<typeof resumeSectionTypeSchema>;
export type ResumeSectionDto = z.infer<typeof resumeSectionSchema>;
export type ResumeDto = z.infer<typeof resumeSchema>;
export type ResumeDetailDto = z.infer<typeof resumeDetailSchema>;
export type UploadResumeRequestDto = z.infer<typeof uploadResumeRequestSchema>;
export type ListResumesQueryDto = z.infer<typeof listResumesQuerySchema>;
export type PaginationDto = z.infer<typeof paginationSchema>;
