export interface KvCache {
  get<T = unknown>(key: string): Promise<T | null>;
  put(key: string, value: unknown, ttlSeconds?: number): Promise<void>;
  del(key: string): Promise<void>;
}

export function createKv(kv: KVNamespace): KvCache {
  return {
    async get<T = unknown>(key: string) {
      const raw = await kv.get(key);
      if (!raw) return null;
      try {
        return JSON.parse(raw) as T;
      } catch {
        return null;
      }
    },
    async put(key, value, ttlSeconds) {
      await kv.put(key, JSON.stringify(value), ttlSeconds ? { expirationTtl: ttlSeconds } : undefined);
    },
    async del(key) {
      await kv.delete(key);
    },
  };
}
