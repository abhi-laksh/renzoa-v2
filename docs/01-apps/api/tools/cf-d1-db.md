---
id: "tool-cf-d1-db"
type: "tool"
name: "Cloudflare D1"
status: "adopted"
summary: "Serverless SQLite database; the canonical persistent store for Renzoa v2. Accessed exclusively via Drizzle ORM repositories."
category: "service"
version: "n/a"
docs: "https://developers.cloudflare.com/d1/"
keywords: ["d1", "sqlite", "cloudflare", "database"]
updated: "2026-04-26"
tags: ["tool", "db", "cloudflare"]
---

## Overview

D1 is Cloudflare's serverless SQLite, accessed via a Cloudflare Workers binding. Renzoa v2's only relational store. Wrapped exclusively by [[tool-drizzle-orm]] inside repository files.

---

## Purpose

- Canonical store for users, uploads, parsed resumes, jobs/JDs, generated artifacts (tailored resumes, cover letters, interview QAs).
- Provide ACID semantics for the write paths originating in [[api]] and [[pdf-parser-app]].

---

## Where Used

- [[api]] — all repositories. Schema canonical at [[apps/api/src/db/schema.ts]]. Migrations in [[apps/api/drizzle/]].
- [[pdf-parser-app]] — resume + upload repositories writing the parsed output.

---

## Setup

- Create DB: `wrangler d1 create renzoa-db` (per env).
- Bind in `wrangler.toml`: `[[d1_databases]] binding = "DB" database_id = "..."`.
- Apply migrations: `wrangler d1 migrations apply renzoa-db --env <env>`.

See [[api-infra]] and [[arch-infra]].

---

## Common Usage

```ts
const db = drizzle(env.DB);
await db.insert(uploads).values({ id: nanoid(), userId, status: 'queued' });
```

Patterns:

- One Drizzle client per request.
- `db.batch([...])` for atomic multi-statement writes.
- Repositories own all queries.

---

## Config

- Bindings per env (see [[api-infra]]).
- No connection string; access only via binding.

---

## Limitations

- Single-writer per DB; concurrent heavy writes serialize.
- Limited transaction model — `db.batch` is the practical atomic primitive.
- Storage and row-size limits scale with the D1 plan.
- Cross-region replication is read-replica only; writes go to primary.

---

## Alternatives

- **Cloudflare KV** — eventually consistent, no relational queries; only used as cache.
- **Durable Objects** — viable for very small per-entity state, not for relational.
- **Managed Postgres (Neon, Supabase)** — possible but breaks the CF-only constraint.

---

## Notes

- Keep migrations forward-only in prod.
- Don't run analytics on D1 directly; export to R2 / external warehouse if needed.
