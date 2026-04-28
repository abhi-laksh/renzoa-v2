---
id: "arch-infra"
type: "architecture"
name: "Renzoa v2 — Cloudflare Infrastructure"
status: "stable"
summary: "Cloudflare-only infrastructure footprint: two Cloudflare Workers (one per app — [[api]] and [[pdf-parser-app]]), R2 buckets, KV namespaces, D1 database, Queues with DLQ, and Wrangler-managed envs/bindings/secrets."
keywords: ["infra", "cloudflare", "workers", "r2", "kv", "d1", "queues", "wrangler"]
updated: "2026-04-26"
tags: ["architecture", "infra", "cloudflare"]
---

## Overview

Renzoa v2's infrastructure is exclusively Cloudflare. Two Cloudflare Workers — one per backend app, [[api]] and [[pdf-parser-app]] — one R2 bucket, one D1 database, two KV namespaces, and one queue (with DLQ) form the entire backend footprint. Everything is provisioned and deployed via [[tool-wrangler]]; secrets via `wrangler secret put`; envs split `dev` / `prod` cleanly. See [[arch-system]] for the architectural rationale.

---

## Tech Stack

- **Compute:** Cloudflare Workers (edge runtime, V8 isolates).
- **Object storage:** Cloudflare R2 (S3-compatible).
- **KV store:** Cloudflare Workers KV.
- **Database:** Cloudflare D1 (serverless SQLite).
- **Async messaging:** Cloudflare Queues (with DLQ).
- **Tooling:** [[tool-wrangler]] for local dev, deploy, secrets, queue management, D1 migrations.

---

## Tools

- [[tool-wrangler]] — single source of truth for infra config (`wrangler.toml` per app).
- [[tool-cf-d1-db]] — D1 binding consumed by [[tool-drizzle-orm]] in both apps.
- [[tool-cf-kv]] — KV bindings for cache + rate limit.
- [[tool-cf-r2]] — R2 binding for upload bucket.
- [[tool-cf-queues]] — queue producer binding in [[api]], consumer binding in [[pdf-parser-app]].

---

## External APIs

Externally consumed services (called from inside Cloudflare Workers, not Cloudflare-provisioned):

- **Google OAuth** — token verification endpoint + JWKS.
- **Apify HarvestAPI** — `https://api.apify.com/...` for LinkedIn scrapes.
- **LLM providers** — OpenAI / Anthropic / Google via [[tool-ai-sdk]].

All require secrets registered through Wrangler.

---

## Frontend

[[web]] (planned) deploys to Cloudflare Pages/Workers separately and is out of scope for this doc beyond noting that it shares the same Cloudflare account and consumes [[api]].

---

## Backend

Two deployable apps, each on its own Cloudflare Worker:

- [[api]] — public-facing app, custom domain (e.g., `api.renzoa.app`). HTTP entrypoint. See [[api-infra]].
- [[pdf-parser-app]] — queue consumer app, no public route. See [[pdf-parser-infra]].

---

## Cloud / Infra

### Cloudflare Workers (one per app)

| App (Cloudflare Worker) | Type | Routes | Bindings |
|--------|------|--------|----------|
| [[api]] | HTTP | `api.renzoa.app/*` | `DB` (D1), `KV` (KV ns), `R2_BUCKET` (R2), `QUEUE_PRODUCER` (queue), AI/Apify/Google secrets |
| [[pdf-parser-app]] | Queue consumer | (none — queue trigger) | `DB`, `KV`, `R2_BUCKET`, AI secrets |

### R2

- **Bucket:** `renzoa-uploads` (dev: `renzoa-uploads-dev`).
- **Key layout:** `uploads/{userId}/{uploadId}.pdf` for incoming, `generated/{userId}/{artifactId}.pdf` for outgoing (future).
- **Access:** read+write from both apps' Cloudflare Workers via R2 binding (no public bucket; signed URLs only if needed by [[web]]).

### KV

| Namespace | Purpose | Typical TTL |
|-----------|---------|-------------|
| `CACHE` | LinkedIn scrape JSON, parsed resume snapshots, prompt cache | 1h–24h |
| `RATE_LIMIT` | [[tool-hono-rate-limiter]] state | seconds–minutes |

### D1

- **Database:** `renzoa-db` (dev: `renzoa-db-dev`).
- **Migrations:** Drizzle-generated SQL in `apps/api/drizzle/` (canonical source); applied via `wrangler d1 migrations apply`.
- **Bindings:** `DB` in both apps' Cloudflare Workers.

### Queues

- **Queue:** `pdf-parse` — main async pipeline.
- **DLQ:** `pdf-parse-dlq` — receives messages after `max_retries` exhausted.
- **Producer:** [[api]] (`QUEUE_PRODUCER` binding).
- **Consumer:** [[pdf-parser-app]] (queue trigger; batch size + max retries set in `wrangler.toml`).
- **Message schema:** Zod-validated `PdfParseJob` carrying `uploadId`, `r2Key`, `userId`, `source` (`pdf` | `linkedin`), `payloadKey?`.

### Wrangler envs

- `dev` — local + remote dev, separate D1, KV, R2, queue resources.
- `prod` — production resources, custom domains, stricter rate limits.

### Secrets (per env, via `wrangler secret put`)

- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET` (if exchanging codes server-side)
- `APIFY_TOKEN`
- `OPENAI_API_KEY` / `ANTHROPIC_API_KEY` / `GOOGLE_AI_API_KEY` (whichever providers are enabled)
- `JWT_SECRET` (for app session tokens issued by [[api]])

---

## Apps

- [[api]] — see [[api-infra]] for Wrangler bindings, env, and deploy notes.
- [[pdf-parser-app]] — see [[pdf-parser-infra]] for queue consumer config.
- [[web]] (planned) — separate Pages project; not covered here.

---

## Core Features

Infra primarily serves these features:

- [[feature-upload-pdf]] (R2 + Queue producer)
- [[feature-resume-parse]] (Queue consumer + R2 reader + D1 writer)
- [[feature-linkedin-sync]] (KV cache + Apify external)
- [[feature-g-auth]] (D1 user table + JWT secret)
- [[feature-tailor-resume]] / [[feature-tailor-cover-letter]] / [[feature-interview-qa]] (D1 + AI provider secrets)

---

## Constraints / Decisions

1. **Single Cloudflare account, two envs.** No multi-account split; `dev` and `prod` distinguished by Wrangler env, not by account.
2. **Bindings over URLs.** Cloudflare Workers always reach R2/D1/KV/Queues through bindings, never via HTTP/S3 endpoints. This avoids auth headers and gets the lowest latency path.
3. **DLQ is mandatory** for any consumer that touches an LLM or external HTTP — these are the highest-failure surfaces.
4. **No long-running infra.** No always-on VMs, no Redis, no managed Postgres. If the workload needs that, it doesn't belong here.
5. **Migrations in repo, applied via CI.** D1 migrations live alongside the producing app ([[api]] owns the schema); CI runs `wrangler d1 migrations apply` per env.
6. **Secrets never in `wrangler.toml`.** Only `vars` (non-secret) live there. Secrets always via `wrangler secret put`.

---

## Risks / Gotchas

- **D1 size + write throughput limits.** D1 is a SQLite shim; very large resumes or analytics-heavy queries can hit limits. Plan for archival to R2 + summary tables if it grows.
- **R2 → Cloudflare Workers egress to outside CF.** Free between R2 and Cloudflare Workers; expensive if [[web]] proxies large PDFs through itself instead of using a signed R2 URL.
- **KV consistency.** Eventually consistent across regions (~60s); never use as a source of truth, only cache.
- **Queue retries.** Retries can fire on partial success — consumer must be idempotent (dedupe on `uploadId`).
- **Wrangler env drift.** It's easy for `dev` and `prod` `wrangler.toml` blocks to diverge silently. Lint or diff them in CI.
- **Secret rotation.** No managed rotation; manual `wrangler secret put` per env. Document rotation runbooks per secret.
- **Local dev parity.** `wrangler dev` simulates bindings but Queues + D1 behavior diverges subtly from prod; integration tests via [[tool-cloudflare-vitest-pool-workers]] are the safety net.
