import { serve, type ServerType } from "@hono/node-server";
import type { AddressInfo } from "node:net";
import { createApp } from "../../src/app";
import { createInMemDb, type InMemDb } from "./db";
import { createFakeKv, type FakeKv } from "./kv";
import type { Env } from "../../src/trpc/context";

export const TEST_ENV: Env = {
  DB: undefined as unknown as D1Database,
  KV: undefined as unknown as KVNamespace,
  FILES: undefined as unknown as R2Bucket,
  TASK_QUEUE: undefined as unknown as Queue<unknown>,
  GOOGLE_CLIENT_ID: "test-client",
  GOOGLE_CLIENT_SECRET: "test-secret",
  GOOGLE_REDIRECT_URI: "postmessage",
  JWT_SECRET: "test-jwt-secret-change-me",
  WEB_ORIGIN: "http://localhost:3000",
  COOKIE_DOMAIN: "",
  ENV: "test",
  LOG_LEVEL: "silent",
  APIFY_TOKEN: "test-apify-token",
};

export interface TestServer {
  url: string;
  server: ServerType;
  db: InMemDb;
  kv: FakeKv;
  env: Env;
  close(): Promise<void>;
}
