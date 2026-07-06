"use client";

import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { clearToken } from "@/lib/trpc/links";

export function AppHeader() {
  const router = useRouter();
  const utils = trpc.useUtils();
  const { data: user } = trpc.auth.me.useQuery();

  const signOut = trpc.auth.signOut.useMutation({
    onSuccess() {
      clearToken();
      utils.auth.me.invalidate();
      router.replace("/login");
    },
  });

  return (
    <header className="flex h-14 items-center justify-between border-b border-[#d9c9ad] bg-[#fdf8ec] px-6">
      <div />
      <div className="flex items-center gap-3">
        {user && (
          <>
            {user.picture ? (
              <img
                src={user.picture}
                alt={user.name ?? user.email}
                className="size-7 rounded-full object-cover"
              />
            ) : (
              <span className="grid size-7 place-items-center rounded-full bg-[#5a3825]/15 text-xs font-semibold text-[#5a3825]">
                {(user.name ?? user.email).charAt(0).toUpperCase()}
              </span>
            )}
            <span className="text-sm text-[#2a1a10]">{user.name ?? user.email}</span>
          </>
        )}
        <button
          type="button"
          onClick={() => signOut.mutate()}
          disabled={signOut.isPending}
          className="rounded-full border border-[#d9c9ad] px-3 py-1 text-xs text-[#7a6553] transition hover:border-[#5a3825]/40 hover:text-[#5a3825] disabled:opacity-50"
        >
          Sign out
        </button>
      </div>
    </header>
  );
}
