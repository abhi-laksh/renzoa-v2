import { del, get, post } from "../http";
import { RESUME_ENDPOINTS } from "./constants";
import type { ResumeDetail, ResumeListResponse, ResumeUploadResponse } from "./types";

export function uploadResume(file: File, title?: string) {
  const formData = new FormData();
  formData.append("file", file);
  if (title) formData.append("title", title);

  return post<ResumeUploadResponse, FormData>(RESUME_ENDPOINTS.upload, formData, {
    withCredentials: true,
    headers: { "Content-Type": "multipart/form-data" },
  });
}

export function listResumes(params?: { page?: number; limit?: number; status?: string }) {
  return get<ResumeListResponse>(RESUME_ENDPOINTS.list, {
    withCredentials: true,
    params: params as Record<string, string | number | boolean | undefined>,
  });
}

export function getResume(id: string) {
  return get<ResumeDetail>(RESUME_ENDPOINTS.detail(id), {
    withCredentials: true,
  });
}

export function deleteResume(id: string) {
  return del<{ deleted: boolean }>(RESUME_ENDPOINTS.delete(id), {
    withCredentials: true,
  });
}
