import { authClient } from "@/lib/auth-client";
import { get } from "../http";
import { AUTH_ENDPOINTS } from "./constants";
import type { AuthSession } from "./types";

export function getSession() {
  return get<AuthSession | null>(AUTH_ENDPOINTS.session, {
    withCredentials: true,
  });
}

export function getCurrentUser() {
  return get<AuthSession>(AUTH_ENDPOINTS.me, {
    withCredentials: true,
  });
}

export function startGoogleSignIn(callbackURL?: string) {
  return authClient.signIn.social({
    provider: "google",
    callbackURL,
  });
}

export function signOut() {
  return authClient.signOut();
}
