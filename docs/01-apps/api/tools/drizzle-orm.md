---
id: "tool-drizzle-orm"
type: "tool"
name: "Drizzle ORM"
status: "adopted"
summary: "Type-safe SQL query builder used over Cloudflare D1 in api and pdf-parser-app. Sole entry point for D1 from inside repository.ts files."
category: "library"
version: "latest"
docs: "https://orm.drizzle.team/"
keywords: ["orm", "drizzle", "d1", "sql", "typescript"]
updated: "2026-04-26"
tags: ["tool", "db", "drizzle"]
---

## Overview

Drizzle ORM is a thin, type-safe SQL query builder. In Renzoa v2 it is the only library allowed to talk to [[tool-cf-d1-db]]. It runs in both [[api]] and [[pdf-parser-app]], with the canonical schema defined in [[apps/api/src/db/schema.ts]] and re-used by the PDF parser app.

---

## Purpose

- Compile-time safety on D1 queries via inferred types.
- Single schema source of truth driving migrations and Zod inference.
- Avoid raw SQL strings drifting across the codebase.

---

## Where Used

- [[api]] — all repositories under [[apps/api/src/features/]] and [[apps/api/src/db/repositories/]].
- [[pdf-parser-app]] — repositories under [[apps/pdf-parser/src/db/repositories/]].
- Schema co-location: [[apps/api/src/db/schema.ts]] (canonical), imported by [[pdf-parser-app]].

---

## Setup

- Install: `pnpm add drizzle-orm` + `pnpm add -D drizzle-kit`.
- Config: [[apps/api/drizzle.config.ts]].
- Client factory: [[apps/api/src/db/client.ts]] returns `drizzle(env.DB)` per request.
- Migrations: `pnpm --filter api db:generate` writes SQL into [[apps/api/drizzle/]]; applied via `wrangler d1 migrations apply`.

---

## Common Usage

```ts
// In a repository (only place that imports from db/schema.ts)
import { eq, and } from 'drizzle-orm';
import { resumes } from '../db/schema';

export class ResumeRepository {
  constructor(private db: DrizzleD1) {}
  getById(userId: string, id: string) {
    return this.db.select().from(resumes)
      .where(and(eq(resumes.id, id), eq(resumes.userId, userId)))
      .get();
  }
}
```

Patterns enforced:

- Repositories return Zod-inferred domain types, not raw row types.
- Multi-statement atomic ops use `db.batch([...])`.
- No `db.run('SELECT ...')` raw SQL.

---

## Config

- Driver: `drizzle-orm/d1`.
- Migrations folder: [[apps/api/drizzle/]].
- Schema input: [[apps/api/src/db/schema.ts]].

---

## Limitations

- D1 is single-writer; long batches can serialize.
- Transactions are limited compared to Postgres — use `db.batch` for atomicity, no nested transactions.
- Some Drizzle features (relational query API) have rough edges on D1 — prefer explicit joins until a verified version.

---

## Alternatives

- **Raw `env.DB.prepare(...)`** — rejected; loses types and bypasses repository discipline.
- **Kysely** — viable, but Drizzle's schema-as-code + migration generation tipped it.
- **Prisma** — heavier runtime, not edge-friendly historically.

---

## Notes

- Pin Drizzle + drizzle-kit versions together; mismatches cause migration generation bugs.
- Schema changes are forward-only in prod (expand → backfill → contract).
- Do not import schema from outside repositories — see [[api-arch]] rules.
