import "server-only";

import { AUTH_ENDPOINTS } from "@/api-services/auth/constants";
import type { AuthSession } from "@/api-services/auth/types";
import type { ApiResponse } from "@/api-services/common.types";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

function getApiBaseUrl() {
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL;

  if (!apiBaseUrl) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured for the web app.");
  }

  return apiBaseUrl;
}

async function fetchSessionFromApi() {
  const incomingHeaders = await headers();
  const cookie = incomingHeaders.get("cookie");

  const response = await fetch(`${getApiBaseUrl()}${AUTH_ENDPOINTS.session}`, {
    headers: cookie
      ? {
          cookie,
        }
      : undefined,
    cache: "no-store",
  });

  if (!response.ok) {
    return null;
  }

  const payload = (await response.json()) as ApiResponse<AuthSession | null>;
  return payload.data ?? null;
}

export async function getServerSession() {
  return fetchSessionFromApi();
}

export async function requireServerSession() {
  const session = await fetchSessionFromApi();

  if (!session) {
    redirect("/login");
  }

  return session;
}

export async function redirectAuthenticatedUser() {
  const session = await fetchSessionFromApi();

  if (session) {
    redirect("/");
  }
}
