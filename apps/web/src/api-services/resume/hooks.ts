"use client";

import { notifications } from "@mantine/notifications";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  addSection,
  deleteResume,
  deleteSection,
  getResume,
  listResumes,
  reorderSections,
  updateResumeTitle,
  updateSection,
  uploadResume,
} from "./requests";

export const RESUME_QUERY_KEYS = {
  list: ["resumes"],
  detail: (id: string) => ["resumes", id],
} as const;

export function useResumes(params?: { page?: number; limit?: number; status?: string }) {
  return useQuery({
    queryKey: [...RESUME_QUERY_KEYS.list, params],
    queryFn: () => listResumes(params),
  });
}

export function useResume(id: string) {
  return useQuery({
    queryKey: RESUME_QUERY_KEYS.detail(id),
    queryFn: () => getResume(id),
    refetchInterval: (query) => {
      const status = query.state.data?.data?.status;
      return status === "parsing" || status === "uploading" ? 2000 : false;
    },
  });
}

export function useUploadResume() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ file, title }: { file: File; title?: string }) => uploadResume(file, title),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: RESUME_QUERY_KEYS.list });
    },
    onError: (error: Error) => {
      notifications.show({
        title: "Upload failed",
        message: error.message,
        color: "red",
      });
    },
  });
}

export function useDeleteResume() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteResume(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: RESUME_QUERY_KEYS.list });
    },
    onError: (error: Error) => {
      notifications.show({ title: "Delete failed", message: error.message, color: "red" });
    },
  });
}

export function useUpdateResumeTitle(resumeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (title: string) => updateResumeTitle(resumeId, title),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: RESUME_QUERY_KEYS.detail(resumeId) });
    },
  });
}

export function useUpdateSection(resumeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ sectionId, data }: { sectionId: string; data: unknown }) =>
      updateSection(resumeId, sectionId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: RESUME_QUERY_KEYS.detail(resumeId) });
    },
    onError: (error: Error) => {
      notifications.show({ title: "Save failed", message: error.message, color: "red" });
    },
  });
}

export function useReorderSections(resumeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (order: string[]) => reorderSections(resumeId, order),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: RESUME_QUERY_KEYS.detail(resumeId) });
    },
  });
}

export function useAddSection(resumeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ type, data }: { type: string; data?: unknown }) =>
      addSection(resumeId, type, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: RESUME_QUERY_KEYS.detail(resumeId) });
    },
  });
}

export function useDeleteSection(resumeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (sectionId: string) => deleteSection(resumeId, sectionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: RESUME_QUERY_KEYS.detail(resumeId) });
    },
    onError: (error: Error) => {
      notifications.show({ title: "Delete failed", message: error.message, color: "red" });
    },
  });
}
