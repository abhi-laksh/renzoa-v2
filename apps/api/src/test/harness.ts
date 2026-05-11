import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { Hono } from "hono";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { serve } from "@hono/node-server";
import { nanoid } from "nanoid";
import * as schema from "../db/schema";
import type { DrizzleD1 } from "../db/client";
import type { AppContext, Env } from "../trpc/context";
import { appRouter } from "../trpc/router";
import { errorMiddleware } from "../middleware/error";
import { AuthRepository } from "../features/auth/repository";
import { signSession, verifySession, SESSION_COOKIE_NAME } from "../features/auth/service";
import type { User } from "../features/auth/schema";
import type { AiAdapter } from "../adapters/ai";
import type { KvCache } from "../adapters/kv";
import { CREATE_SCHEMA_SQL } from "./sql";

export interface SeedIds {
  userId: string;
  resumeId: string;
  jobId: string;
  otherUserId: string;
  otherResumeId: string;
}

export interface Harness {
  baseUrl: string;
  cookie: string;
  otherCookie: string;
  ids: SeedIds;
  db: DrizzleD1;
  setAi(ai: AiAdapter): void;
  close(): Promise<void>;
}

const TEST_JWT_SECRET = "test-jwt-secret-please-change";

function memKv(): KvCache {
  const store = new Map<string, { value: string; expiresAt: number | null }>();
  return {
    async get<T = unknown>(key: string) {
      const entry = store.get(key);
      if (!entry) return null;
      if (entry.expiresAt && entry.expiresAt < Date.now()) {
        store.delete(key);
        return null;
      }
      try {
        return JSON.parse(entry.value) as T;
      } catch {
        return null;
      }
    },
    async put(key, value, ttlSeconds) {
      store.set(key, {
        value: JSON.stringify(value),
        expiresAt: ttlSeconds ? Date.now() + ttlSeconds * 1000 : null,
      });
    },
    async del(key) {
      store.delete(key);
    },
  };
}

function buildEnv(): Env {
  return {
    DB: undefined as unknown as D1Database,
    KV: undefined as unknown as KVNamespace,
    GOOGLE_CLIENT_ID: "test-client",
    GOOGLE_CLIENT_SECRET: "test-secret",
    GOOGLE_REDIRECT_URI: "http://localhost/callback",
    JWT_SECRET: TEST_JWT_SECRET,
    WEB_ORIGIN: "http://localhost",
    COOKIE_DOMAIN: "",
    ENV: "test",
    LOG_LEVEL: "debug",
  };
}

export async function startHarness(): Promise<Harness> {
  const sqlite = new Database(":memory:");
  sqlite.exec(CREATE_SCHEMA_SQL);
  const db = drizzle(sqlite, { schema }) as unknown as DrizzleD1;

  const now = Date.now();
  const userId = nanoid();
  const otherUserId = nanoid();
  const resumeId = nanoid();
  const otherResumeId = nanoid();
  const uploadId = nanoid();
  const otherUploadId = nanoid();
  const jobId = nanoid();

  await db.insert(schema.users).values([
    {
      id: userId,
      googleSub: `sub-${userId}`,
      email: "test@example.com",
      name: "Test User",
      picture: null,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: otherUserId,
      googleSub: `sub-${otherUserId}`,
      email: "other@example.com",
      name: "Other User",
      picture: null,
      createdAt: now,
      updatedAt: now,
    },
  ]);

  await db.insert(schema.uploads).values([
    {
      id: uploadId,
      userId,
      r2Key: `uploads/${userId}/${uploadId}.pdf`,
      filename: "resume.pdf",
      mimeType: "application/pdf",
      status: "parsed",
      errorMessage: null,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: otherUploadId,
      userId: otherUserId,
      r2Key: `uploads/${otherUserId}/${otherUploadId}.pdf`,
      filename: "other.pdf",
      mimeType: "application/pdf",
      status: "parsed",
      errorMessage: null,
      createdAt: now,
      updatedAt: now,
    },
  ]);

  await db.insert(schema.resumes).values([
    {
      id: resumeId,
      userId,
      uploadId,
      json: JSON.stringify({ skills: ["ts", "node"], experience: [{ company: "X", years: 3 }] }),
      parseStatus: "complete",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: otherResumeId,
      userId: otherUserId,
      uploadId: otherUploadId,
      json: JSON.stringify({ skills: ["py"] }),
      parseStatus: "complete",
      createdAt: now,
      updatedAt: now,
    },
  ]);

  await db.insert(schema.jobs).values({
    id: jobId,
    userId,
    title: "Senior Engineer",
    company: "Acme",
    description: "Build cool stuff with TypeScript and Node.",
    sourceUrl: null,
    createdAt: now,
  });

  const env = buildEnv();
  const kv = memKv();
  const authRepo = new AuthRepository(db);
  const userRow = await authRepo.findById(userId);
  const otherUserRow = await authRepo.findById(otherUserId);
  if (!userRow || !otherUserRow) throw new Error("Seed users not found");

  const sessionToken = await signSession(userRow as User, TEST_JWT_SECRET);
  const otherSessionToken = await signSession(otherUserRow as User, TEST_JWT_SECRET);

  let aiOverride: AiAdapter | undefined;

  async function userFromCookie(cookie: string | undefined): Promise<User | null> {
    if (!cookie) return null;
    const match = cookie.split(/;\s*/).find((p) => p.startsWith(`${SESSION_COOKIE_NAME}=`));
    if (!match) return null;
    const token = match.slice(SESSION_COOKIE_NAME.length + 1);
    try {
      const payload = await verifySession(token, TEST_JWT_SECRET);
      return authRepo.findById(payload.sub);
    } catch {
      return null;
    }
  }

  const app = new Hono<{ Bindings: Env }>();
  app.use("*", errorMiddleware);

  app.all("/trpc/*", async (c) => {
    const cookie = c.req.header("cookie") ?? undefined;
    const user = await userFromCookie(cookie);
    const ctx: AppContext = {
      honoCtx: c,
      env,
      db,
      kv,
      user,
      authRepo,
      ai: aiOverride,
    };
    return fetchRequestHandler({
      endpoint: "/trpc",
      req: c.req.raw,
      router: appRouter,
      createContext: () => ctx,
    });
  });

  const server = serve({ fetch: app.fetch, port: 0 });
  await new Promise<void>((resolve) => {
    server.once("listening", () => resolve());
  });
  const address = server.address();
  if (!address || typeof address === "string") {
    throw new Error("Failed to bind test server");
  }
  const baseUrl = `http://127.0.0.1:${address.port}`;

  return {
    baseUrl,
    cookie: `${SESSION_COOKIE_NAME}=${sessionToken}`,
    otherCookie: `${SESSION_COOKIE_NAME}=${otherSessionToken}`,
    ids: { userId, resumeId, jobId, otherUserId, otherResumeId },
    db,
    setAi(ai) {
      aiOverride = ai;
    },
    async close() {
      await new Promise<void>((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      });
      sqlite.close();
    },
  };
}
