---
id: "api"
type: "app"
name: "API (Hono + tRPC on Cloudflare Workers)"
status: "active"
summary: "Edge HTTP API for Renzoa v2. Hono root with tRPC mounted at /trpc/* for typed RPC, plus raw /health and /upload/* routes. Feature-modular layout with repository, strategy, and adapter patterns."
kind: "api"
repo: "apps/api"
owner: "platform"
keywords: ["api", "hono", "trpc", "cloudflare-workers", "edge"]
updated: "2026-04-26"
tags: ["app", "api", "edge"]
---

## Overview

`api` is the synchronous front door for Renzoa v2. It runs on Cloudflare Workers, mounts a tRPC router at `/trpc/*` for the typed RPC surface used by [[web]], and exposes raw Hono routes for things tRPC handles poorly: `/health` (liveness) and `/upload/*` (multipart binary uploads). It owns the D1 schema, originates queue messages onto the `pdf-parse` queue consumed by [[pdf-parser-app]], and is the only system component that talks to Google OAuth and Apify.

---

## Purpose

- Accept user-facing requests from [[web]] over a typed contract.
- Authenticate users (Google OAuth) and issue session tokens.
- Persist canonical state in [[tool-cf-d1-db]] via repositories.
- Initiate async work (PDF parse, LinkedIn structuring) by enqueuing onto [[tool-cf-queues]].
- Run synchronous AI flows where latency is acceptable (tailoring, cover letter, interview Q&A).

---

## Stack

- **Runtime:** Cloudflare Workers (edge).
- **HTTP:** [[tool-hono]].
- **RPC:** [[tool-trpc]] (mounted under Hono).
- **DB:** [[tool-cf-d1-db]] via [[tool-drizzle-orm]] (repository pattern).
- **Validation:** [[tool-zod]] + [[tool-hono-zod-validator]].
- **Rate limit:** [[tool-hono-rate-limiter]] (KV-backed).
- **AI:** [[tool-ai-sdk]] (provider-agnostic adapter).
- **Queue producer:** [[tool-cf-queues]].
- **IDs:** [[tool-nanoid]].

Architecture detail: [[api-arch]]. Infra detail: [[api-infra]].

---

## Tools

- [[tool-hono]]
- [[tool-trpc]]
- [[tool-zod]]
- [[tool-hono-zod-validator]]
- [[tool-hono-rate-limiter]]
- [[tool-drizzle-orm]]
- [[tool-cf-d1-db]]
- [[tool-cf-kv]]
- [[tool-cf-r2]]
- [[tool-cf-queues]]
- [[tool-ai-sdk]]
- [[tool-nanoid]]
- [[tool-wrangler]]
- [[tool-vitest]]
- [[tool-cloudflare-vitest-pool-workers]]

---

## External Services

- **Google OAuth** — server-side ID token verification for [[feature-g-auth]].
- **Apify HarvestAPI** — LinkedIn profile scraper for [[feature-linkedin-sync]].
- **LLM providers** — via [[tool-ai-sdk]] for [[feature-tailor-resume]], [[feature-tailor-cover-letter]], [[feature-interview-qa]], [[feature-concept-topics]].

See [[arch-system]] for system-wide context.

---

## Features

Owned by `api`:

- [[feature-g-auth]] — Google OAuth sign-up / sign-in.
- [[feature-upload-pdf]] — PDF upload to R2 + queue dispatch to [[pdf-parser-app]].
- [[feature-linkedin-sync]] — Apify-driven LinkedIn ingestion.
- [[feature-tailor-resume]] — JD-tailored resume.
- [[feature-tailor-cover-letter]] — JD-tailored cover letter.
- [[feature-interview-qa]] — interview Q&A generation.
- [[feature-concept-topics]] — concept/topic extraction for a JD.
- [[feature-jobs]] — job/JD persistence and lookup.

---

## Sub-Features

- Auth middleware + session token issuance (sub of [[feature-g-auth]]).
- Upload validation + R2 write (sub of [[feature-upload-pdf]]).
- KV-backed scrape cache (sub of [[feature-linkedin-sync]]).

---

## Key Files

Planned source layout — links resolve when files are created:

- [[apps/api/src/index.ts]] — API app entrypoint (runs on Cloudflare Workers); constructs Hono app, mounts tRPC, exports `fetch` handler.
- [[apps/api/src/trpc/router.ts]] — root tRPC router merging per-feature routers.
- [[apps/api/src/trpc/context.ts]] — builds tRPC context (user, bindings).
- [[apps/api/src/middleware/auth.ts]] — auth middleware (Hono + tRPC variants).
- [[apps/api/src/middleware/rate-limit.ts]] — [[tool-hono-rate-limiter]] config.
- [[apps/api/src/middleware/error.ts]] — error normaliser.
- [[apps/api/src/db/client.ts]] — Drizzle client factory bound to `env.DB`.
- [[apps/api/src/db/schema.ts]] — Drizzle table definitions (canonical schema).
- [[apps/api/src/adapters/r2.ts]] — R2 adapter.
- [[apps/api/src/adapters/ai.ts]] — AI SDK adapter.
- [[apps/api/src/adapters/apify.ts]] — Apify HTTP adapter.
- [[apps/api/src/queue/producer.ts]] — typed wrapper over `env.QUEUE_PRODUCER.send()`.
- [[apps/api/src/features/auth/router.ts]] / `service.ts` / `repository.ts` / `schema.ts`
- [[apps/api/src/features/upload/router.ts]] (Hono routes for `/upload/*`)
- [[apps/api/src/features/resume/]] (router/service/repository/schema/strategies/)
- [[apps/api/src/features/cover-letter/]]
- [[apps/api/src/features/interview-qa/]]
- [[apps/api/src/features/jobs/]]
- [[apps/api/src/features/linkedin-sync/]]
- [[apps/api/wrangler.toml]] — bindings, envs, vars.
- [[apps/api/drizzle.config.ts]] — Drizzle migration config.
- [[apps/api/drizzle/]] — generated SQL migrations.

---

## Config / Env

Bindings (see [[api-infra]] for full table):

- `DB` — D1 database.
- `KV` — KV namespace (cache + rate limit).
- `R2_BUCKET` — R2 bucket for uploads.
- `QUEUE_PRODUCER` — `pdf-parse` queue producer.

Secrets:

- `GOOGLE_CLIENT_ID`, `JWT_SECRET`, `APIFY_TOKEN`, `OPENAI_API_KEY` (or other LLM provider keys).

Vars:

- `ENV` (`dev` | `prod`), `LOG_LEVEL`, `MAX_UPLOAD_BYTES`.

---

## Run / Deploy Notes

- **Local dev:** `pnpm --filter api dev` → `wrangler dev` with local D1, KV, R2 simulation. Queue producer writes go to local queue mock.
- **Tests:** `pnpm --filter api test` → [[tool-vitest]] under [[tool-cloudflare-vitest-pool-workers]].
- **Migrations:** `pnpm --filter api db:generate` (Drizzle) → `wrangler d1 migrations apply renzoa-db --env <env>`.
- **Deploy:** `wrangler deploy --env prod`. CI applies migrations first, then deploys.

---

## Gotchas

- **tRPC + Hono mount order matters.** Mount `/trpc/*` before catch-alls; ensure CORS middleware runs before tRPC.
- **Edge runtime has no Node `Buffer`.** Use `Uint8Array` and Web APIs in adapters.
- **R2 multipart uploads** are not supported the same way as S3; large files need a different approach (currently capped via `MAX_UPLOAD_BYTES`).
- **Queue `send()` is fire-and-forget** — wrap in a try/catch and surface errors to the client; otherwise an enqueue failure looks like a successful upload.
- **Rate limiter is KV-backed** so it's eventually consistent — tolerable for soft limits, not for security limits.
- **JWT verification** must use Web Crypto, not `jsonwebtoken` (Node-only).
