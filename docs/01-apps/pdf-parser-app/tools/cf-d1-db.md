---
id: "tool-cf-d1-db-pdf-parser"
type: "tool"
name: "Cloudflare D1 (PDF parser app)"
status: "adopted"
summary: "D1 binding in pdf-parser-app for writing parsed resume JSON and updating upload status. Same DB as api, schema imported from api."
category: "service"
version: "n/a"
docs: "https://developers.cloudflare.com/d1/"
keywords: ["d1", "sqlite", "cloudflare", "pdf-parser-app", "db"]
updated: "2026-04-26"
tags: ["tool", "db", "cloudflare", "pdf-parser"]
---

## Overview

D1 binding for [[pdf-parser-app]]. Same database as [[api]]; the PDF parser app imports the canonical Drizzle schema rather than redefining tables. For DB-wide details see [[tool-cf-d1-db]].

---

## Purpose

- Persist the parsed resume JSON (`resumes` table).
- Update upload row status (`uploads` table).
- Provide a single source of truth shared with [[api]].

---

## Where Used

- [[pdf-parser-app]] — repositories at [[apps/pdf-parser/src/db/repositories/resume.ts]] and [[apps/pdf-parser/src/db/repositories/upload.ts]].

---

## Setup

- Bind in [[apps/pdf-parser/wrangler.toml]]: `[[d1_databases]] binding = "DB" database_name = "renzoa-db" database_id = "..."` — same id as the [[api]] env block.
- No separate migrations — owned by [[api]].

---

## Common Usage

```ts
const db = drizzle(env.DB);
await db.insert(resumes).values({ ... }).onConflictDoUpdate({ target: [resumes.userId, resumes.uploadId], set: { json: ..., updatedAt: now } });
```

Patterns:

- Upsert on `(userId, uploadId)` for idempotency.
- Use `db.batch` to update upload status + insert resume atomically when possible.

---

## Config

- Same per-env database id as [[api]] — see [[pdf-parser-infra]] and [[api-infra]].

---

## Limitations

- Schema mismatch with [[api]] silently corrupts data — keep schema imports tight.
- Single-writer; large concurrent writes serialize.

---

## Alternatives

- **Direct HTTP back to [[api]]** to do the write — couples [[pdf-parser-app]] to API app uptime; rejected.
- **App-local SQLite via Durable Object** — viable but adds complexity.

---

## Notes

- Don't run migrations from the PDF parser app; only [[api]]'s deploy applies them.
- Treat the schema import as a public contract; bumps must coordinate deploys.
