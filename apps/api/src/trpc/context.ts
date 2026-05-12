import type { Context as HonoContext } from "hono";
import { createDb, type DrizzleD1 } from "../db/client";
import { createKv, type KvCache } from "../adapters/kv";
import { verifySession, SESSION_COOKIE_NAME } from "../features/auth/service";
import { AuthRepository } from "../features/auth/repository";
import { UploadRepository } from "../features/upload/repository";
import { JobsRepository } from "../features/jobs/repository";
import { ArtifactsRepository } from "../features/jobs/artifacts-repository";
import type { User } from "../features/auth/schema";
import type { AiAdapter } from "../adapters/ai";
import { getCookie } from "hono/cookie";

export interface Env {
  DB: D1Database;
  KV: KVNamespace;
  FILES: R2Bucket;
  TASK_QUEUE: Queue<unknown>;
  GOOGLE_CLIENT_ID: string;
  GOOGLE_CLIENT_SECRET: string;
  GOOGLE_REDIRECT_URI: string;
  JWT_SECRET: string;
  WEB_ORIGIN: string;
  COOKIE_DOMAIN: string;
  ENV: string;
  LOG_LEVEL: string;
  APIFY_TOKEN: string;
  MAX_JD_BYTES?: string;
}

export interface AppContext {
  honoCtx: HonoContext;
  env: Env;
  db: DrizzleD1;
  kv: KvCache;
  user: User | null;
  authRepo: AuthRepository;
  uploadRepo: UploadRepository;
  jobsRepo: JobsRepository;
  artifactsRepo: ArtifactsRepository;
  ai?: AiAdapter;
}

function extractToken(c: HonoContext): string | null {
  const auth = c.req.header("authorization");
  if (auth?.startsWith("Bearer ")) return auth.slice(7);
  const cookie = getCookie(c, SESSION_COOKIE_NAME);
  return cookie ?? null;
}

export interface ContextOverrides {
  db?: DrizzleD1;
  kv?: KvCache;
}

export function createContextFactory(overrides: ContextOverrides = {}) {
  return async (c: HonoContext): Promise<AppContext> => {
    const env = c.env as unknown as Env;
    const db = overrides.db ?? createDb(env.DB);
    const kv = overrides.kv ?? createKv(env.KV);
    const authRepo = new AuthRepository(db);
    const uploadRepo = new UploadRepository(db);
    const jobsRepo = new JobsRepository(db);
    const artifactsRepo = new ArtifactsRepository(db);

    let user: User | null = null;
    const token = extractToken(c);
    if (token) {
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
      uploadRepo,
      jobsRepo,
      artifactsRepo,
    };
  };
}

export const createContext = createContextFactory();

export type Context = AppContext;
