import type { Context as HonoContext } from "hono";
import { createDb, type AppDb } from "../db/client";
import { createKv, type KvCache } from "../adapters/kv";
import { verifySession, SESSION_COOKIE_NAME } from "../features/auth/service";
import { AuthRepository } from "../features/auth/repository";
import type { User } from "../features/auth/schema";
import { getCookie } from "hono/cookie";
import { createAiAdapter, type AiAdapter } from "../adapters/ai";

export interface Env {
  DB: D1Database;
  KV: KVNamespace;
  GOOGLE_CLIENT_ID: string;
  GOOGLE_CLIENT_SECRET: string;
  GOOGLE_REDIRECT_URI: string;
  JWT_SECRET: string;
  WEB_ORIGIN: string;
  COOKIE_DOMAIN: string;
  ENV: string;
  LOG_LEVEL: string;
  OPENAI_API_KEY?: string;
  OPENAI_MODEL?: string;
}

export interface AppContext {
  honoCtx: HonoContext;
  env: Env;
  db: AppDb;
  kv: KvCache;
  user: User | null;
  authRepo: AuthRepository;
  aiFactory: () => AiAdapter;
}

export type Context = AppContext;

export interface ContextOverrides {
  db?: AppDb;
  kv?: KvCache;
  aiFactory?: () => AiAdapter;
  resolveUser?: (token: string | null) => Promise<User | null>;
}

function extractToken(c: HonoContext): string | null {
  const auth = c.req.header("authorization");
  if (auth?.startsWith("Bearer ")) return auth.slice(7);
  const cookie = getCookie(c, SESSION_COOKIE_NAME);
  return cookie ?? null;
}

function defaultAiFactory(env: Env): () => AiAdapter {
  return () => {
    if (!env.OPENAI_API_KEY) {
      throw new Error("OPENAI_API_KEY not configured");
    }
    return createAiAdapter({ apiKey: env.OPENAI_API_KEY, model: env.OPENAI_MODEL });
  };
}

export function createContextFactory(overrides: ContextOverrides = {}) {
  return async function createContext(c: HonoContext): Promise<AppContext> {
    const env = c.env as unknown as Env;
    const db = overrides.db ?? createDb(env.DB);
    const kv = overrides.kv ?? createKv(env.KV);
    const authRepo = new AuthRepository(db);

    const token = extractToken(c);
    let user: User | null = null;
    if (overrides.resolveUser) {
      user = await overrides.resolveUser(token);
    } else if (token) {
      try {
        const payload = await verifySession(token, env.JWT_SECRET);
        user = await authRepo.findById(payload.sub);
      } catch {
        user = null;
      }
    }

    return {
      honoCtx: c,
      env,
      db,
      kv,
      user,
      authRepo,
      aiFactory: overrides.aiFactory ?? defaultAiFactory(env),
    };
  };
}

export const createContext = createContextFactory();
