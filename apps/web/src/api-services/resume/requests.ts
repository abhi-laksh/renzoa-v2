import axios from "axios";
import { get, del, patch } from "../http";
import type { ResumeDetail, ResumeListResponse, ResumeSummary } from "./types";

const API_BASE_URL =
  typeof window === "undefined"
    ? process.env.NEXT_PUBLIC_API_URL ?? ""
    : process.env.NEXT_PUBLIC_API_URL ?? "";

export function listResumes(params?: { page?: number; limit?: number; status?: string }) {
  return get<ResumeListResponse>("/resumes", { params, withCredentials: true });
}

export function getResume(id: string) {
  return get<ResumeDetail>(`/resumes/${id}`, { withCredentials: true });
}

export async function uploadResume(file: File, title?: string): Promise<ResumeSummary> {
  const formData = new FormData();
  formData.append("file", file);
  if (title) formData.append("title", title);

  const response = await axios.post<{ success: boolean; data: ResumeSummary }>(
    `${API_BASE_URL}/resumes/upload`,
    formData,
    {
      withCredentials: true,
      headers: { "Content-Type": "multipart/form-data" },
    },
  );
  return response.data.data!;
}

export function deleteResume(id: string) {
  return del<{ deleted: boolean }>(`/resumes/${id}`, { withCredentials: true });
}

export function updateResumeTitle(id: string, title: string) {
  return patch<ResumeSummary, { title: string }>(`/resumes/${id}`, { title }, { withCredentials: true });
}

export function updateSection(resumeId: string, sectionId: string, data: unknown) {
  return patch<unknown, { data: unknown }>(
    `/resumes/${resumeId}/sections/${sectionId}`,
    { data },
    { withCredentials: true },
  );
}

export function reorderSections(resumeId: string, order: string[]) {
  return patch<{ reordered: boolean }, { order: string[] }>(
    `/resumes/${resumeId}/sections/reorder`,
    { order },
    { withCredentials: true },
  );
}

export function addSection(resumeId: string, type: string, data?: unknown) {
  return patch<unknown, { type: string; data?: unknown }>(
    `/resumes/${resumeId}/sections`,
    { type, data },
    { withCredentials: true },
  );
}

export function deleteSection(resumeId: string, sectionId: string) {
  return del<{ deleted: boolean }>(`/resumes/${resumeId}/sections/${sectionId}`, {
    withCredentials: true,
  });
}
