import { drizzle } from "drizzle-orm/d1";
import type { BaseSQLiteDatabase } from "drizzle-orm/sqlite-core";
import * as schema from "./schema";

export type AppDb = BaseSQLiteDatabase<"async" | "sync", unknown, typeof schema>;

export type DrizzleD1 = AppDb;

export function createDb(d1: D1Database): AppDb {
  return drizzle(d1, { schema }) as unknown as AppDb;
}
