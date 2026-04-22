import { listResumesQuerySchema, resumeParamSchema } from "./resume.schema";

export function validateListResumesQuery(query: unknown) {
  return listResumesQuerySchema.parse(query);
}

export function validateResumeParam(params: unknown) {
  return resumeParamSchema.parse(params);
}
