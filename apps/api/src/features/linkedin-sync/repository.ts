import type { KvCache } from "../../adapters/kv";

const SCRAPE_TTL_SECONDS = 60 * 60 * 24;
const KV_VALUE_LIMIT_BYTES = 24 * 1024 * 1024;

async function sha256Hex(input: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function urlHash(url: string): Promise<string> {
  return sha256Hex(url);
}

export function syntheticUploadIdFromHash(hash: string, userId: string): string {
  return `linkedin:${userId}:${hash}`;
}

export function cacheKeyFromHash(hash: string): string {
  return `linkedin:scrape:${hash}`;
}

export class LinkedInScrapeCache {
  constructor(private kv: KvCache, private ttl: number = SCRAPE_TTL_SECONDS) {}

  async get(hash: string): Promise<unknown | null> {
    return this.kv.get(cacheKeyFromHash(hash));
  }

  async put(hash: string, raw: unknown): Promise<boolean> {
    const serialized = JSON.stringify(raw);
    const size = new TextEncoder().encode(serialized).byteLength;
    if (size > KV_VALUE_LIMIT_BYTES) return false;
    await this.kv.put(cacheKeyFromHash(hash), raw, this.ttl);
    return true;
  }

  async invalidate(hash: string): Promise<void> {
    await this.kv.del(cacheKeyFromHash(hash));
  }
}
