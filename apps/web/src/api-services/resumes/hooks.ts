"use client";

import { notifications } from "@mantine/notifications";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { RESUME_QUERY_KEYS } from "./constants";
import {
  deleteResume,
  getResume,
  listResumes,
  uploadResume,
} from "./requests";
import type { ListResumesParams } from "./types";

export function useResumesList(params?: ListResumesParams) {
  return useQuery({
    queryKey: RESUME_QUERY_KEYS.list(params),
    queryFn: () => listResumes(params),
  });
}

export function useResumeDetail(id: string | undefined) {
  return useQuery({
    enabled: Boolean(id),
    queryKey: RESUME_QUERY_KEYS.detail(id ?? ""),
    queryFn: () => getResume(id as string),
    refetchInterval: (query) => {
      const status = query.state.data?.data?.status;
      return status === "parsing" ? 2000 : false;
    },
  });
}

export function useUploadResume() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: uploadResume,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: RESUME_QUERY_KEYS.all });
    },
    onError: (error) => {
      notifications.show({
        color: "red",
        title: "Upload failed",
        message:
          error instanceof Error ? error.message : "Could not upload resume.",
      });
    },
  });
}

export function useDeleteResume() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteResume,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: RESUME_QUERY_KEYS.all });
    },
    onError: (error) => {
      notifications.show({
        color: "red",
        title: "Delete failed",
        message:
          error instanceof Error ? error.message : "Could not delete resume.",
      });
    },
  });
}
