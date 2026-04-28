"use client";

import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { clearToken } from "@/lib/trpc/links";

export function useAuth() {
  const router = useRouter();
  const utils = trpc.useUtils();
  const meQuery = trpc.auth.me.useQuery(undefined, { retry: false });

  const signOutMut = trpc.auth.signOut.useMutation({
    onSuccess() {
      clearToken();
      utils.auth.me.reset();
      router.replace("/login");
    },
  });

  return {
    user: meQuery.data ?? null,
    isLoading: meQuery.isLoading,
    isAuthenticated: !!meQuery.data,
    signOut: () => signOutMut.mutate(),
    refetch: meQuery.refetch,
  };
}
