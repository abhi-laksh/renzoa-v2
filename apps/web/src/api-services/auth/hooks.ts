"use client";

import { notifications } from "@mantine/notifications";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AUTH_QUERY_KEYS } from "./constants";
import {
  getCurrentUser,
  getSession,
  signOut,
  startGoogleSignIn,
} from "./requests";

export function useSession() {
  return useQuery({
    queryKey: AUTH_QUERY_KEYS.session,
    queryFn: getSession,
  });
}

export function useCurrentUser() {
  return useQuery({
    queryKey: [...AUTH_QUERY_KEYS.session, "me"],
    queryFn: getCurrentUser,
  });
}

export function useStartGoogleSignIn() {
  return useMutation({
    mutationFn: (callbackURL?: string) => startGoogleSignIn(callbackURL),
    onError: (error) => {
      notifications.show({
        color: "red",
        title: "Google sign-in failed",
        message:
          error instanceof Error ? error.message : "Unable to start sign-in.",
      });
    },
  });
}

export function useSignOut() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: signOut,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: AUTH_QUERY_KEYS.session,
      });
    },
    onError: (error) => {
      notifications.show({
        color: "red",
        title: "Sign out failed",
        message: error instanceof Error ? error.message : "Unable to sign out.",
      });
    },
  });
}
