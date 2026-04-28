import type { KvCache } from "../../adapters/kv";

const JWKS_URL = "https://www.googleapis.com/oauth2/v3/certs";
const KV_KEY_PREFIX = "google:jwk:";
const TTL_SECONDS = 60 * 60;

export interface JsonWebKey {
  kid: string;
  n: string;
  e: string;
  kty: string;
  alg: string;
  use: string;
}

export async function getGoogleJwk(kid: string, kv: KvCache): Promise<JsonWebKey | null> {
  const cached = await kv.get<JsonWebKey>(KV_KEY_PREFIX + kid);
  if (cached) return cached;

  const res = await fetch(JWKS_URL);
  if (!res.ok) return null;
  const body = (await res.json()) as { keys: JsonWebKey[] };

  for (const k of body.keys) {
    await kv.put(KV_KEY_PREFIX + k.kid, k, TTL_SECONDS);
  }

  return body.keys.find((k) => k.kid === kid) ?? null;
}
