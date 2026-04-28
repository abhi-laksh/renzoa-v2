import { TRPCError } from "@trpc/server";
import { getGoogleJwk } from "./google-jwks";
import {
  googleClaimsSchema,
  sessionPayloadSchema,
  type GoogleClaims,
  type Session,
  type SessionPayload,
  type User,
} from "./schema";
import type { KvCache } from "../../adapters/kv";
import type { AuthRepository } from "./repository";

const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;
const VALID_ISSUERS = new Set(["https://accounts.google.com", "accounts.google.com"]);

function b64urlDecode(input: string): Uint8Array {
  const pad = input.length % 4;
  const padded = input + (pad ? "=".repeat(4 - pad) : "");
  const b64 = padded.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function b64urlEncode(bytes: Uint8Array | string): string {
  const data = typeof bytes === "string" ? new TextEncoder().encode(bytes) : bytes;
  let bin = "";
  for (let i = 0; i < data.length; i++) bin += String.fromCharCode(data[i]);
  return btoa(bin).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
}

function bytesToString(bytes: Uint8Array): string {
  return new TextDecoder().decode(bytes);
}

function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

export async function verifyGoogleIdToken(
  idToken: string,
  audience: string,
  kv: KvCache,
): Promise<GoogleClaims> {
  const parts = idToken.split(".");
  if (parts.length !== 3) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Malformed Google ID token" });
  }
  const [headerB64, payloadB64, sigB64] = parts;

  let header: { kid?: string; alg?: string };
  try {
    header = JSON.parse(bytesToString(b64urlDecode(headerB64)));
  } catch {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Invalid token header" });
  }
  if (!header.kid || header.alg !== "RS256") {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Unsupported token alg" });
  }

  const jwk = await getGoogleJwk(header.kid, kv);
  if (!jwk) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Unknown signing key" });
  }

  const key = await crypto.subtle.importKey(
    "jwk",
    jwk as JsonWebKey,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["verify"],
  );

  const data = new TextEncoder().encode(`${headerB64}.${payloadB64}`);
  const signature = b64urlDecode(sigB64);

  const valid = await crypto.subtle.verify(
    "RSASSA-PKCS1-v1_5",
    key,
    signature as BufferSource,
    data,
  );
  if (!valid) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Invalid token signature" });
  }

  let rawClaims: unknown;
  try {
    rawClaims = JSON.parse(bytesToString(b64urlDecode(payloadB64)));
  } catch {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Invalid token payload" });
  }

  const parsed = googleClaimsSchema.safeParse(rawClaims);
  if (!parsed.success) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Bad Google claims" });
  }
  const claims = parsed.data;

  const now = Math.floor(Date.now() / 1000);
  if (!VALID_ISSUERS.has(claims.iss)) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Bad issuer" });
  }
  if (claims.aud !== audience) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Bad audience" });
  }
  if (claims.exp <= now) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Token expired" });
  }
  if (!claims.email_verified) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Email not verified" });
  }

  return claims;
}

async function hmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

export async function signSession(user: User, secret: string): Promise<string> {
  const header = { alg: "HS256", typ: "JWT" };
  const now = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    sub: user.id,
    email: user.email,
    iat: now,
    exp: now + SESSION_TTL_SECONDS,
  };

  const headerB64 = b64urlEncode(JSON.stringify(header));
  const payloadB64 = b64urlEncode(JSON.stringify(payload));
  const data = new TextEncoder().encode(`${headerB64}.${payloadB64}`);
  const key = await hmacKey(secret);
  const sigBuf = await crypto.subtle.sign("HMAC", key, data);
  const sigB64 = b64urlEncode(new Uint8Array(sigBuf));
  return `${headerB64}.${payloadB64}.${sigB64}`;
}

export async function verifySession(token: string, secret: string): Promise<SessionPayload> {
  const parts = token.split(".");
  if (parts.length !== 3) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Malformed session" });
  }
  const [headerB64, payloadB64, sigB64] = parts;

  const key = await hmacKey(secret);
  const data = new TextEncoder().encode(`${headerB64}.${payloadB64}`);
  const expected = new Uint8Array(await crypto.subtle.sign("HMAC", key, data));
  const got = b64urlDecode(sigB64);
  if (!constantTimeEqual(expected, got)) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Bad session signature" });
  }

  let rawPayload: unknown;
  try {
    rawPayload = JSON.parse(bytesToString(b64urlDecode(payloadB64)));
  } catch {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Bad session payload" });
  }

  const parsed = sessionPayloadSchema.safeParse(rawPayload);
  if (!parsed.success) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Bad session payload" });
  }

  const now = Math.floor(Date.now() / 1000);
  if (parsed.data.exp <= now) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Session expired" });
  }
  return parsed.data;
}

export interface AuthDeps {
  repo: AuthRepository;
  kv: KvCache;
  googleClientId: string;
  googleClientSecret: string;
  googleRedirectUri: string;
  jwtSecret: string;
}

interface GoogleTokenResponse {
  id_token?: string;
  access_token?: string;
  expires_in?: number;
  token_type?: string;
  scope?: string;
}

export async function exchangeGoogleCode(
  code: string,
  deps: Pick<AuthDeps, "googleClientId" | "googleClientSecret" | "googleRedirectUri">,
): Promise<string> {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: deps.googleClientId,
      client_secret: deps.googleClientSecret,
      redirect_uri: deps.googleRedirectUri,
      grant_type: "authorization_code",
    }),
  });
  if (!res.ok) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Code exchange failed" });
  }
  const body = (await res.json()) as GoogleTokenResponse;
  if (!body.id_token) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "No id_token in code exchange" });
  }
  return body.id_token;
}

export async function signInWithGoogle(code: string, deps: AuthDeps): Promise<Session> {
  const idToken = await exchangeGoogleCode(code, deps);
  const claims = await verifyGoogleIdToken(idToken, deps.googleClientId, deps.kv);
  const user = await deps.repo.upsertByGoogleSub({
    sub: claims.sub,
    email: claims.email,
    name: claims.name,
    picture: claims.picture,
  });
  const sessionToken = await signSession(user, deps.jwtSecret);
  return { sessionToken, user };
}

export const SESSION_COOKIE_NAME = "rz_session";
export const SESSION_COOKIE_MAX_AGE = SESSION_TTL_SECONDS;
