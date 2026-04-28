import "server-only";
import { cookies } from "next/headers";

export const SESSION_COOKIE_NAME = "rz_session";

export async function readSessionCookie(): Promise<string | null> {
  const store = await cookies();
  return store.get(SESSION_COOKIE_NAME)?.value ?? null;
}
