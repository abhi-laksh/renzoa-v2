import { listResumesQuerySchema, uploadResumeRequestSchema } from "./resume.schema";

export function parseUploadResumeRequest(payload: unknown) {
  return uploadResumeRequestSchema.parse(payload);
}

export function parseListResumesQuery(payload: unknown) {
  return listResumesQuerySchema.parse(payload);
}
