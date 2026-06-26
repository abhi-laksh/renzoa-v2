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
}

export interface SeedUser {
  id: string;
  email: string;
  name: string | null;
}

export interface FakeR2Put {
  key: string;
  body: ArrayBuffer | ReadableStream | Uint8Array;
  contentType?: string;
}

export interface FakeR2Bucket extends R2Bucket {
  puts: FakeR2Put[];
  deletes: string[];
  store: Map<string, ArrayBuffer>;
}

export interface FakeQueue<T = unknown> {
  send(message: T): Promise<void>;
  messages: T[];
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
  files: FakeR2Bucket;
  queue: FakeQueue;
  setAi(ai: AiAdapter): void;
  close(): Promise<void>;
}

export interface HarnessOpts {
  ai?: AiAdapter;
  user?: User | null;
  files?: FakeR2Bucket;
  queue?: FakeQueue;
  envOverrides?: Partial<Env>;
}

function makeFakeR2(): FakeR2Bucket {
  const store = new Map<string, ArrayBuffer>();
  const puts: FakeR2Put[] = [];
  const deletes: string[] = [];

  function toArrayBuffer(
    body: ArrayBuffer | ReadableStream | Uint8Array,
  ): ArrayBuffer {
    if (body instanceof ArrayBuffer) return body;
    if (body instanceof Uint8Array) {
      return body.buffer.slice(
        body.byteOffset,
        body.byteOffset + body.byteLength,
      ) as ArrayBuffer;
    }
    return new ArrayBuffer(0);
  }

  const bucket = {
    puts,
    deletes,
    store,
    async put(key: string, body: unknown, opts?: { httpMetadata?: { contentType?: string } }) {
      const buf = toArrayBuffer(body as ArrayBuffer | ReadableStream | Uint8Array);
      store.set(key, buf);
      puts.push({
        key,
        body: body as ArrayBuffer,
        contentType: opts?.httpMetadata?.contentType,
      });
      return { key } as unknown as R2Object;
    },
    async delete(keyOrKeys: string | string[]) {
      const keys = Array.isArray(keyOrKeys) ? keyOrKeys : [keyOrKeys];
      for (const k of keys) {
        deletes.push(k);
        store.delete(k);
      }
    },
    async get(key: string) {
      if (!store.has(key)) return null;
      const buf = store.get(key)!;
      return { body: buf, arrayBuffer: async () => buf } as unknown as R2ObjectBody;
    },
    async head() {
      return null as unknown as R2Object | null;
    },
    async list() {
      return { objects: [], truncated: false, delimitedPrefixes: [] } as unknown as R2Objects;
    },
    async createMultipartUpload() {
      throw new Error("not implemented");
    },
    async resumeMultipartUpload() {
      throw new Error("not implemented");
    },
  } as unknown as FakeR2Bucket;
  return bucket;
}

function makeFakeQueue(): FakeQueue {
  const messages: unknown[] = [];
  return {
    messages,
    async send(message: unknown) {
      messages.push(message);
    },
  } as FakeQueue;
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

function buildEnv(
  files: R2Bucket,
  queue: Queue<unknown>,
  overrides: Partial<Env> = {},
): Env {
  return {
    DB: undefined as unknown as D1Database,
    KV: undefined as unknown as KVNamespace,
    FILES: files,
    TASK_QUEUE: queue,
    GOOGLE_CLIENT_ID: "test-client",
    GOOGLE_CLIENT_SECRET: "test-secret",
    GOOGLE_REDIRECT_URI: "http://localhost/callback",
    JWT_SECRET: TEST_JWT_SECRET,
    WEB_ORIGIN: "http://localhost",
    COOKIE_DOMAIN: "",
    ENV: "test",
    LOG_LEVEL: "silent",
    APIFY_TOKEN: "test-apify-token",
    ...overrides,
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
    async tailorResume() {
      throw new Error("AI adapter not provided in harness");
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

  const nowDate = new Date(now);
  await db.insert(schema.uploads).values([
    {
      id: uploadId,
      userId,
      fileKey: `uploads/${userId}/${uploadId}.pdf`,
      fileName: "resume.pdf",
      fileSizeBytes: 1024,
      status: "parsed",
      errorMessage: null,
      createdAt: nowDate,
      updatedAt: nowDate,
    },
    {
      id: otherUploadId,
      userId: otherUserId,
      fileKey: `uploads/${otherUserId}/${otherUploadId}.pdf`,
      fileName: "other.pdf",
      fileSizeBytes: 2048,
      status: "parsed",
      errorMessage: null,
      createdAt: nowDate,
      updatedAt: nowDate,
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

  const files = opts.files ?? makeFakeR2();
  const queue = opts.queue ?? makeFakeQueue();
  const env = buildEnv(files, queue as unknown as Queue<unknown>, opts.envOverrides);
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
    ids: { userId, resumeId, jobId, otherUserId, otherResumeId },
    cookie: `${SESSION_COOKIE_NAME}=${sessionToken}`,
    otherCookie: `${SESSION_COOKIE_NAME}=${otherSessionToken}`,
    files,
    queue,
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
