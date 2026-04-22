"use client";

import { notifications } from "@mantine/notifications";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { RESUME_ENDPOINTS, RESUME_QUERY_KEYS } from "./constants";
import { deleteResume, getResume, listResumes, uploadResume } from "./requests";

export function useResumes(params?: { page?: number; limit?: number; status?: string }) {
  return useQuery({
    queryKey: RESUME_QUERY_KEYS.list(params),
    queryFn: () => listResumes(params),
  });
}

export function useResume(id: string, opts?: { refetchInterval?: number | false }) {
  return useQuery({
    queryKey: RESUME_QUERY_KEYS.detail(id),
    queryFn: () => getResume(id),
    refetchInterval: opts?.refetchInterval,
    enabled: Boolean(id),
  });
}

export function useUploadResume() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ file, title }: { file: File; title?: string }) => uploadResume(file, title),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: RESUME_QUERY_KEYS.all });
    },
    onError: (error) => {
      notifications.show({
        color: "red",
        title: "Upload failed",
        message: error instanceof Error ? error.message : "Could not upload resume.",
      });
    },
  });
}

export function useDeleteResume() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteResume(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: RESUME_QUERY_KEYS.all });
      notifications.show({
        color: "green",
        title: "Resume deleted",
        message: "The resume has been deleted.",
      });
    },
    onError: (error) => {
      notifications.show({
        color: "red",
        title: "Delete failed",
        message: error instanceof Error ? error.message : "Could not delete resume.",
      });
    },
  });
}

export function getResumeDownloadUrl(id: string) {
  const base =
    typeof window === "undefined"
      ? process.env.NEXT_SERVER_API_URL ?? process.env.NEXT_PUBLIC_API_URL
      : process.env.NEXT_PUBLIC_API_URL;
  return `${base}${RESUME_ENDPOINTS.download(id)}`;
}
