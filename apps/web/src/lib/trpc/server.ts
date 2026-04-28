import "server-only";
import { createTRPCClient, httpBatchLink } from "@trpc/client";
import { cookies } from "next/headers";
import type { AppRouter } from "../../../../api/src/trpc/router";
import { SESSION_COOKIE_NAME } from "@/lib/auth/cookie";

export async function createServerTrpc() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) throw new Error("NEXT_PUBLIC_API_URL not configured");

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  return createTRPCClient<AppRouter>({
    links: [
      httpBatchLink({
        url: `${apiUrl}/trpc`,
        headers() {
          return token ? { authorization: `Bearer ${token}` } : {};
        },
      }),
    ],
  });
}
