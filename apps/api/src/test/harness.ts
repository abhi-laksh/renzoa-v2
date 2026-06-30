import http from "node:http";
import type { AddressInfo } from "node:net";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { serve } from "@hono/node-server";
import { nanoid } from "nanoid";
import * as schema from "../db/schema";
import type { AppDb } from "../db/client";
import type { KvCache } from "../adapters/kv";
import type { AiAdapter } from "../adapters/ai";
import { createApp } from "../app-factory";
import type { Env } from "../trpc/context";
import {
  signSession,
  verifySession,
  SESSION_COOKIE_NAME,
} from "../features/auth/service";
import { AuthRepository } from "../features/auth/repository";
import type { User } from "../features/auth/schema";
import { CREATE_SCHEMA_SQL } from "./sql";

const TEST_JWT_SECRET = "test-jwt-secret-please-change";

export interface SeedIds {
  userId: string;
  resumeId: string;
  jobId: string;
  otherUserId: string;
  otherResumeId: string;
  uploadId: string;
  otherUploadId: string;
}

export interface SeedUser {
  id: string;
  email: string;
  name: string | null;
}

export interface Harness {
  baseUrl: string;
  sqlite: Database.Database;
  db: AppDb;
  user: SeedUser;
  resumeId: string;
  jobId: string;
  ids: SeedIds;
  cookie: string;
  otherCookie: string;
  setAi(ai: AiAdapter): void;
  close(): Promise<void>;
}

export interface HarnessOpts {
  ai?: AiAdapter;
  user?: User | null;
}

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
    LOG_LEVEL: "silent",
  };
}

function stubAi(): AiAdapter {
  return {
    async generateQaItems() {
      throw new Error("AI adapter not provided in harness");
    },
    async extractTopics() {
      throw new Error("AI adapter not provided in harness");
    },
    async generateCoverLetter() {
      return { body: "stub" };
    },
  };
}

export async function startHarness(opts: HarnessOpts = {}): Promise<Harness> {
  const sqlite = new Database(":memory:");
  sqlite.exec(CREATE_SCHEMA_SQL);
  const db = drizzle(sqlite, { schema }) as unknown as AppDb;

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
      fileKey: `uploads/${userId}/${uploadId}.pdf`,
      fileName: "resume.pdf",
      fileSizeBytes: 1024,
      status: "parsed",
      errorMessage: null,
      createdAt: new Date(now),
      updatedAt: new Date(now),
    },
    {
      id: otherUploadId,
      userId: otherUserId,
      fileKey: `uploads/${otherUserId}/${otherUploadId}.pdf`,
      fileName: "other.pdf",
      fileSizeBytes: 1024,
      status: "parsed",
      errorMessage: null,
      createdAt: new Date(now),
      updatedAt: new Date(now),
    },
  ]);

  await db.insert(schema.resumes).values([
    {
      id: resumeId,
      userId,
      uploadId,
      json: JSON.stringify({
        basics: { name: "Test User", links: [] },
        work: [{ company: "X", title: "Engineer", startDate: "2020" }],
        education: [],
        projects: [],
        certifications: [],
        languages: [],
        skills: ["ts", "node"],
        parseStatus: "complete",
      }),
      parseStatus: "complete",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: otherResumeId,
      userId: otherUserId,
      uploadId: otherUploadId,
      json: JSON.stringify({
        basics: { name: "Other User", links: [] },
        work: [],
        education: [],
        projects: [],
        certifications: [],
        languages: [],
        skills: ["py"],
        parseStatus: "complete",
      }),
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

  let currentAi: AiAdapter = opts.ai ?? stubAi();

  const seededUser: User = {
    id: userRow.id,
    email: userRow.email,
    name: userRow.name,
    picture: userRow.picture,
  } as User;

  async function resolveUser(token: string | null): Promise<User | null> {
    if (opts.user === null) return null;
    if (opts.user) return opts.user;
    if (!token) return null;
    try {
      const payload = await verifySession(token, TEST_JWT_SECRET);
      return authRepo.findById(payload.sub);
    } catch {
      return seededUser;
    }
  }

  const app = createApp({
    db,
    kv,
    aiFactory: () => currentAi,
    resolveUser,
  });

  const server = await new Promise<http.Server>((resolve) => {
    const s = serve(
      {
        fetch: (req: Request) => app.fetch(req, env),
        port: 0,
      },
      () => resolve(s as unknown as http.Server),
    );
  });

  const addr = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${addr.port}`;

  return {
    baseUrl,
    sqlite,
    db,
    user: { id: userId, email: "test@example.com", name: "Test User" },
    resumeId,
    jobId,
    ids: { userId, resumeId, jobId, otherUserId, otherResumeId, uploadId, otherUploadId },
    cookie: `${SESSION_COOKIE_NAME}=${sessionToken}`,
    otherCookie: `${SESSION_COOKIE_NAME}=${otherSessionToken}`,
    setAi(ai) {
      currentAi = ai;
    },
    close() {
      return new Promise<void>((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
        sqlite.close();
      });
    },
  };
}
