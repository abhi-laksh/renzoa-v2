import type { KvCache } from "../../src/adapters/kv";

export interface FakeKv extends KvCache {
  store: Map<string, { value: unknown; expiresAt: number | null }>;
  size(): number;
  has(key: string): boolean;
  rawGet(key: string): unknown | null;
}

export function createFakeKv(): FakeKv {
  const store = new Map<string, { value: unknown; expiresAt: number | null }>();

  function isExpired(entry: { expiresAt: number | null }): boolean {
    return entry.expiresAt !== null && entry.expiresAt <= Date.now();
  }

  return {
    store,
    size: () => store.size,
    has: (key) => {
      const e = store.get(key);
      if (!e) return false;
      if (isExpired(e)) {
        store.delete(key);
        return false;
      }
      return true;
    },
    rawGet: (key) => {
      const e = store.get(key);
      if (!e || isExpired(e)) return null;
      return e.value;
    },
    async get<T = unknown>(key: string) {
      const e = store.get(key);
      if (!e || isExpired(e)) return null;
      return e.value as T;
    },
    async put(key, value, ttlSeconds) {
      store.set(key, {
        value,
        expiresAt: ttlSeconds ? Date.now() + ttlSeconds * 1000 : null,
      });
    },
    async del(key) {
      store.delete(key);
    },
  };
}
