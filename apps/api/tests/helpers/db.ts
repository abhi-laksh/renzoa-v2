import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "../../src/db/schema";
import type { DrizzleD1 } from "../../src/db/client";

export interface InMemDb {
  db: DrizzleD1;
  raw: Database.Database;
  close(): void;
}

const MIGRATIONS_DIR = resolve(__dirname, "../../drizzle");

function loadMigrations(): string[] {
  const files = readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith(".sql"))
    .sort();
  return files.map((f) => readFileSync(join(MIGRATIONS_DIR, f), "utf8"));
}

export function createInMemDb(): InMemDb {
  const sqlite = new Database(":memory:");
  sqlite.pragma("journal_mode = WAL");

  for (const sql of loadMigrations()) {
    const statements = sql
      .split("--> statement-breakpoint")
      .map((s) => s.trim())
      .filter(Boolean);
    for (const stmt of statements) {
      sqlite.exec(stmt);
    }
  }

  const db = drizzle(sqlite, { schema }) as unknown as DrizzleD1;

  return {
    db,
    raw: sqlite,
    close() {
      sqlite.close();
    },
  };
}
