import axios from "axios";
import { del, get } from "../http";
import type { ApiResponse } from "../common.types";
import { RESUME_ENDPOINTS } from "./constants";
import type {
  ListResumesParams,
  ResumeDetail,
  ResumeListResponse,
  ResumeSummary,
} from "./types";

const API_BASE_URL =
  typeof window === "undefined"
    ? process.env.NEXT_PUBLIC_API_URL ?? process.env.NEXT_SERVER_API_URL
    : process.env.NEXT_PUBLIC_API_URL;

export async function uploadResume(args: { file: File; title?: string }) {
  const form = new FormData();
  form.append("file", args.file);
  if (args.title) form.append("title", args.title);

  const response = await axios.post<ApiResponse<ResumeSummary>>(
    `${API_BASE_URL ?? ""}${RESUME_ENDPOINTS.upload}`,
    form,
    { withCredentials: true },
  );
  return response.data;
}

export function listResumes(params?: ListResumesParams) {
  return get<ResumeListResponse>(RESUME_ENDPOINTS.base, {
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
  return del<{ deleted: true }>(RESUME_ENDPOINTS.detail(id), {
    withCredentials: true,
  });
}
