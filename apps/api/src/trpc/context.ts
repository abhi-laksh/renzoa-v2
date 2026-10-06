import type { Context as HonoContext } from "hono";
import { getCookie } from "hono/cookie";
import { createDb, type AppDb } from "../db/client";
import { createKv, type KvCache } from "../adapters/kv";
import { verifySession, SESSION_COOKIE_NAME } from "../features/auth/service";
import { AuthRepository } from "../features/auth/repository";
import { UploadRepository } from "../features/upload/repository";
import { JobsRepository } from "../features/jobs/repository";
import { ArtifactsRepository } from "../features/jobs/artifacts-repository";
import { ResumeRepository } from "../features/resume/repository";
import type { User } from "../features/auth/schema";
import { createAiAdapter, type AiAdapter } from "../adapters/ai";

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
  OPENAI_API_KEY?: string;
  OPENAI_MODEL?: string;
  APIFY_TOKEN?: string;
  MAX_JD_BYTES?: string;
}

export interface AppContext {
  honoCtx: HonoContext;
  env: Env;
  db: AppDb;
  kv: KvCache;
  user: User | null;
  authRepo: AuthRepository;
  uploadRepo: UploadRepository;
  jobsRepo: JobsRepository;
  artifactsRepo: ArtifactsRepository;
  resumeRepo: ResumeRepository;
  ai: AiAdapter;
  aiFactory: () => AiAdapter;
}

export type Context = AppContext;

export interface ContextOverrides {
  db?: AppDb;
  kv?: KvCache;
  ai?: AiAdapter;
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
  return () =>
    createAiAdapter({
      apiKey: env.OPENAI_API_KEY,
      model: env.OPENAI_MODEL,
      ENV: env.ENV,
    });
}

export function createContextFactory(overrides: ContextOverrides = {}) {
  return async function createContext(c: HonoContext): Promise<AppContext> {
    const env = c.env as unknown as Env;
    const db = overrides.db ?? createDb(env.DB);
    const kv = overrides.kv ?? createKv(env.KV);
    const authRepo = new AuthRepository(db);
    const uploadRepo = new UploadRepository(db);
    const jobsRepo = new JobsRepository(db);
    const artifactsRepo = new ArtifactsRepository(db);
    const resumeRepo = new ResumeRepository(db);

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

    const aiFactory = overrides.aiFactory ?? defaultAiFactory(env);
    const ai = overrides.ai ?? aiFactory();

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
      resumeRepo,
      ai,
      aiFactory,
    };
  };
}

export const createContext = createContextFactory();
