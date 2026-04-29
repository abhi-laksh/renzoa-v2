import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import http from "node:http";
import { AddressInfo } from "node:net";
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
import type { User } from "../features/auth/schema";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const MIGRATIONS_DIR = path.resolve(__dirname, "../../drizzle");

export function createInMemoryDb(): { sqlite: Database.Database; db: AppDb } {
  const sqlite = new Database(":memory:");
  sqlite.pragma("journal_mode = WAL");
  applyMigrations(sqlite);
  const db = drizzle(sqlite, { schema }) as unknown as AppDb;
  return { sqlite, db };
}

function applyMigrations(sqlite: Database.Database) {
  const files = fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith(".sql"))
    .sort();
  for (const file of files) {
    const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, file), "utf8");
    const statements = sql
      .split("--> statement-breakpoint")
      .map((s) => s.trim())
      .filter(Boolean);
    for (const stmt of statements) sqlite.exec(stmt);
  }
}

export function createMemoryKv(): KvCache {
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

export interface SeedUser {
  id: string;
  email: string;
  name: string;
}

export interface SeedResult {
  user: SeedUser;
  resumeId: string;
  jobId: string;
}

export function seed(sqlite: Database.Database): SeedResult {
  const now = Date.now();
  const userId = nanoid();
  const resumeId = nanoid();
  const jobId = nanoid();

  sqlite
    .prepare(
      `INSERT INTO users (id, google_sub, email, name, picture, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(userId, `google-${userId}`, "tester@example.com", "Tester", null, now, now);

  sqlite
    .prepare(
      `INSERT INTO resumes (id, user_id, source, content, created_at)
       VALUES (?, ?, ?, ?, ?)`,
    )
    .run(
      resumeId,
      userId,
      "pdf",
      JSON.stringify({ basics: { name: "Tester" }, skills: ["typescript", "react"] }),
      now,
    );

  sqlite
    .prepare(
      `INSERT INTO jobs (id, user_id, title, company, description, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .run(jobId, userId, "Senior Engineer", "ACME", "Build distributed systems with TypeScript.", now);

  return {
    user: { id: userId, email: "tester@example.com", name: "Tester" },
    resumeId,
    jobId,
  };
}

export interface HarnessOpts {
  ai?: AiAdapter;
  user?: User | null;
}

export interface Harness {
  baseUrl: string;
  sqlite: Database.Database;
  db: AppDb;
  user: SeedUser;
  resumeId: string;
  jobId: string;
  close: () => Promise<void>;
}

export async function startHarness(opts: HarnessOpts = {}): Promise<Harness> {
  const { sqlite, db } = createInMemoryDb();
  const seeded = seed(sqlite);

  const env: Env = {
    DB: undefined as unknown as D1Database,
    KV: undefined as unknown as KVNamespace,
    GOOGLE_CLIENT_ID: "",
    GOOGLE_CLIENT_SECRET: "",
    GOOGLE_REDIRECT_URI: "",
    JWT_SECRET: "test-secret",
    WEB_ORIGIN: "http://localhost:3000",
    COOKIE_DOMAIN: "",
    ENV: "test",
    LOG_LEVEL: "silent",
  };

  const kv = createMemoryKv();
  const aiFactory = opts.ai
    ? () => opts.ai!
    : () => {
        throw new Error("AI adapter not provided in harness");
      };

  const app = createApp({
    db,
    kv,
    aiFactory,
    resolveUser: async (token) => {
      if (opts.user === null) return null;
      if (opts.user) return opts.user;
      if (!token) return null;
      // Default: treat any non-empty token as the seeded user.
      return { id: seeded.user.id, email: seeded.user.email, name: seeded.user.name, picture: null };
    },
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
    user: seeded.user,
    resumeId: seeded.resumeId,
    jobId: seeded.jobId,
    close: () =>
      new Promise<void>((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
        sqlite.close();
      }),
  };
}
