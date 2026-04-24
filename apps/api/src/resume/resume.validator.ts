import { listResumesQuerySchema, uploadResumeFormSchema } from "./resume.schema";

export function parseUploadForm(form: { title?: unknown }) {
  return uploadResumeFormSchema.parse(form);
}

export function parseListQuery(query: Record<string, string | undefined>) {
  return listResumesQuerySchema.parse(query);
}
