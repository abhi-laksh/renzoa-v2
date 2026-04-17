import { listResumesQuerySchema, uploadResumeRequestSchema } from "./resume.schema";
import type { ListResumesQuery, UploadResumeRequest } from "./resume.dto";

export function validateUploadResumeRequest(payload: unknown): UploadResumeRequest {
  return uploadResumeRequestSchema.parse(payload);
}

export function validateListResumesQuery(payload: unknown): ListResumesQuery {
  return listResumesQuerySchema.parse(payload);
}
