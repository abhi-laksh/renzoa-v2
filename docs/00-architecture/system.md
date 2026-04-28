---
id: "arch-system"
type: "architecture"
name: "Renzoa v2 — System Architecture"
status: "stable"
summary: "Three-app Cloudflare-native resume builder: Next.js web client, Hono+tRPC API app on Cloudflare Workers, and a queue-driven PDF parser app on Cloudflare Workers. Data flows through R2 (storage), D1 (database), KV (cache), and Cloudflare Queues."
keywords:
  [
    "system",
    "architecture",
    "cloudflare",
    "trpc",
    "hono",
    "queues",
    "resume-builder",
  ]
updated: "2026-04-26"
tags: ["architecture", "system", "overview"]
---

## Overview

Renzoa v2 is an AI-powered resume builder that ingests user resumes (PDF or LinkedIn profile) and produces tailored resumes, cover letters, and interview Q&A against arbitrary job descriptions. The system is intentionally Cloudflare-native: every compute path runs on Workers, every byte of state lives in R2, KV, or D1, and every async job moves through Cloudflare Queues. It is decomposed into three deployable apps — [[web]] (planned, Next.js client), [[api]] (Hono + tRPC edge API on its own Cloudflare Worker), and [[pdf-parser-app]] (queue-consuming app on its own Cloudflare Worker) — connected by a small set of typed contracts and shared schemas. The two backend apps communicate via the `pdf-parse` Cloudflare Queue: [[api]] enqueues, [[pdf-parser-app]] consumes.

---

## Tech Stack

- **Runtime:** Cloudflare Workers (V8 isolates, edge runtime) for [[api]] and [[pdf-parser-app]]; Cloudflare Pages / Workers for [[web]].
- **Languages:** TypeScript end-to-end; Zod for runtime schema validation across boundaries.
- **API surface:** [[tool-trpc]] (typed RPC, primary surface) + [[tool-hono]] (HTTP for `/health`, `/upload/*` binary endpoints).
- **DB:** [[tool-cf-d1-db]] accessed exclusively via [[tool-drizzle-orm]] using the **repository pattern** — no raw SQL outside repos.
- **Storage:** [[tool-cf-r2]] for PDFs and generated artifacts.
- **Cache:** [[tool-cf-kv]] for short-TTL caches (LinkedIn scrape results, parsed resume snapshots, rate-limit counters).
- **Queues:** [[tool-cf-queues]] — [[api]] is producer, [[pdf-parser-app]] is consumer.
- **AI:** [[tool-ai-sdk]] (Vercel AI SDK) as a provider-agnostic adapter for LLM calls.
- **PDF parsing:** [[tool-pdf-parse]] in [[pdf-parser-app]].
- **Validation:** [[tool-zod]] + [[tool-hono-zod-validator]] at every boundary.
- **Rate limiting:** [[tool-hono-rate-limiter]].
- **IDs:** [[tool-nanoid]].
- **Build / deploy:** [[tool-wrangler]].
- **Testing:** [[tool-vitest]] + [[tool-cloudflare-vitest-pool-workers]].

---

## Tools

Cross-cutting tooling used by multiple apps:

- [[tool-wrangler]] — deploy, local dev, secrets, queues, bindings.
- [[tool-drizzle-orm]] — DB access layer for both [[api]] and [[pdf-parser-app]].
- [[tool-zod]] — schema source of truth shared across producer/consumer.
- [[tool-vitest]] / [[tool-cloudflare-vitest-pool-workers]] — Workers-aware test runtime.
- [[tool-ai-sdk]] — LLM adapter (used heaviest in [[pdf-parser-app]] and tailoring features).
- [[tool-nanoid]] — id generation for uploads, jobs, resume entities.

---

## External APIs

- **Google OAuth** — server-side ID token verification for sign-up / sign-in (see [[feature-g-auth]]). [[api]] is the only consumer.
- **Apify HarvestAPI LinkedIn Profile Scraper** (`https://apify.com/harvestapi/linkedin-profile-scraper`) — pulls structured LinkedIn profile data; consumed by [[feature-linkedin-sync]] in [[api]] (and indirectly by the LinkedIn `ParsingStrategy` in [[pdf-parser-app]] when LinkedIn ingestion is wired through the queue).
- **LLM providers** — OpenAI / Anthropic / Google reachable through [[tool-ai-sdk]]; specific provider is an adapter detail.

---

## Frontend

[[web]] (planned, Next.js, App Router) is the only user-facing surface. It runs on Cloudflare Pages/Workers, talks to [[api]] over typed tRPC (using inferred types from the api package) for everything except binary uploads, which go through Hono `/upload/*` endpoints with multipart form data. State is server-driven where possible; client state minimised. Auth tokens are issued by [[api]] after Google OAuth verification.

---

## Backend

Backend is split between two apps, each on its own Cloudflare Worker:

- [[api]] — synchronous edge API. Hono mounts tRPC at `/trpc/*` and exposes `/health` plus `/upload/*` (binary) directly. Feature-modular layout: each feature owns `router.ts` (tRPC), `service.ts` (business logic), `repository.ts` (Drizzle), `schema.ts` (Zod + Drizzle table refs), and a `strategies/` folder where the **Strategy pattern** applies (resume tailoring prompts, parsing strategies, cover-letter generation, interview Q&A generation). Adapters wrap [[tool-cf-r2]], [[tool-ai-sdk]], and external HTTP clients.
- [[pdf-parser-app]] — asynchronous queue consumer. Pure pipeline: dequeue → fetch from R2 → parse → structure with LLM → persist via repository.

See [[api-arch]] and [[pdf-parser-arch]] for app-level detail.

---

## Cloud / Infra

100% Cloudflare:

- **Cloudflare Workers** — runtime for [[api]] (HTTP) and [[pdf-parser-app]] (queue consumer); each app is its own Worker. Both deployed via [[tool-wrangler]].
- **R2** — bucket for raw PDF uploads and any generated PDFs.
- **KV** — namespaces for cache (LinkedIn scrape, parsed snapshots) and rate-limit state.
- **D1** — single database; bindings provided to both apps' Cloudflare Workers; schema migrated via Drizzle.
- **Queues** — `pdf-parse` queue (producer: [[api]], consumer: [[pdf-parser-app]]) with DLQ.
- **Envs** — `dev` and `prod` Wrangler environments; secrets via `wrangler secret put`.

See [[arch-infra]], [[api-infra]], and [[pdf-parser-infra]].

---

## Apps

- [[api]] — edge HTTP API; the system's front door.
- [[pdf-parser-app]] — queue consumer that turns raw PDFs (and eventually LinkedIn payloads) into structured resume JSON.
- [[web]] — Next.js client (planned, phase 4+).

---

## Core Features

All planned feature nodes (phase 4) — these wiki-links resolve later:

- [[feature-g-auth]] — Google OAuth sign-up / sign-in, owned by [[api]].
- [[feature-upload-pdf]] — multipart PDF upload to R2 + queue dispatch, owned by [[api]].
- [[feature-resume-parse]] — parse + structure pipeline, owned by [[pdf-parser-app]].
- [[feature-linkedin-sync]] — Apify-driven LinkedIn profile ingestion, owned by [[api]].
- [[feature-tailor-resume]] — JD-tailored resume generation, owned by [[api]].
- [[feature-tailor-cover-letter]] — JD-tailored cover letter, owned by [[api]].
- [[feature-interview-qa]] — interview Q&A generation, owned by [[api]].
- [[feature-concept-topics]] — concept/topic extraction for a JD, owned by [[api]].
- [[feature-jobs]] — job/JD persistence and lookup, owned by [[api]].

---

## Constraints / Decisions

1. **Cloudflare-only infra.** No AWS, no GCP runtime. This makes edge runtime constraints (no Node fs, no long-lived sockets, sub-request limits, CPU time limits) load-bearing decisions everywhere.
2. **Repository pattern, no raw SQL.** All D1 access goes through `repository.ts` files using [[tool-drizzle-orm]]. No `db.prepare(...)` or raw `SELECT` outside repos.
3. **Feature-Based Modular layout.** Every feature is a self-contained folder (`router.ts` / `service.ts` / `repository.ts` / `schema.ts` / `strategies/`). Cross-feature imports go through services, never repos.
4. **tRPC for typed RPC, Hono for everything else.** tRPC is the default. Use raw Hono only when tRPC is a poor fit: binary uploads (`/upload/*`), liveness (`/health`), webhooks, OpenAPI surfaces.
5. **Strategy pattern for AI flows.** Resume tailoring, parsing (Pdf vs LinkedIn), cover letter generation, interview Q&A, and any AI generation that has multiple "modes" implement a `Strategy` interface; selection is by string key.
6. **Adapter pattern for I/O.** R2, AI SDK, PDF parser, Apify HTTP — each behind an adapter so feature code never imports a vendor SDK directly.
7. **Builder pattern for canonical Resume JSON assembly.** The canonical Resume (Zod schema at [[apps/api/src/features/resume/schema.ts]]) is assembled from heterogeneous sources — chunked AI output in [[feature-resume-parse]], Apify HarvestAPI fields in [[feature-linkedin-sync]], and Strategy-produced edit sets in [[feature-tailor-resume]]. A shared `ResumeBuilder` (single source of truth, exported from a shared resume package and used in both [[api]] and [[pdf-parser-app]]) accumulates basics / work / education / skills / projects / certifications / languages incrementally, then enforces full Zod validation on `.build()`. Builder lives **alongside** Strategy + Adapter + Repository: Strategy decides *what* to change, Adapter wraps external IO, Builder enforces *how* to construct safely, Repository persists.
8. **Zod everywhere on the wire.** Every queue message, tRPC input, Hono body, and external API response is `parse()`-d. Drizzle table types and Zod schemas stay aligned via `drizzle-zod`-style co-location.
9. **Async by default.** Anything > a few hundred ms (PDF parse, LLM calls that aren't latency-critical, scraping) goes through a queue; the API stays fast.
10. **Idempotent jobs.** Queue messages carry an `uploadId` / `jobId` so consumers can dedupe on retry.

---

## Risks / Gotchas

- **Cloudflare Workers CPU + sub-request limits.** [[tool-pdf-parse]] is CPU-heavy; large PDFs can blow the CPU budget. Mitigation: size cap on upload (validated in [[feature-upload-pdf]]), DLQ on failure, and a future "split into chunks" strategy.
- **D1 write contention.** D1 is single-writer; concurrent queue consumers writing the same row need transactions or last-write-wins. Use repository-level transactions.
- **AI SDK provider drift.** [[tool-ai-sdk]] hides the provider but model behaviour drifts; pin model IDs in env, snapshot prompts, version strategies.
- **Apify cost & latency.** LinkedIn scrapes are slow and metered. Always cache results in KV and dedupe by profile URL.
- **Cold starts / module size.** Keep the [[pdf-parser-app]] (queue consumer) lean — pdf-parse alone is sizeable.
- **Queue message size.** ~128KB cap; never put PDFs in messages — only R2 keys.
- **Edge runtime quirks.** No Node `fs`, no `Buffer` semantics in some places, crypto via Web Crypto only.

---

## Data Flows

### PDF Upload → Parse → Store

1. Client (`[[web]]`) posts multipart PDF to `POST /upload/resume` on [[api]] (Hono route, not tRPC).
2. [[api]] validates (size, mime, auth), generates `uploadId` via [[tool-nanoid]], writes the PDF to [[tool-cf-r2]] under `uploads/{userId}/{uploadId}.pdf`, inserts a row in `uploads` (status=`queued`) via the upload repository, and enqueues a `PdfParseJob{ uploadId, r2Key, userId }` onto the `pdf-parse` queue.
3. [[pdf-parser-app]] consumes the message (batch), pulls bytes from R2, runs [[tool-pdf-parse]] to extract text, hands text to [[tool-ai-sdk]] with the resume-structuring prompt and Zod-typed `generateObject`, validates, and writes the structured resume to D1 via the resume repository. Status flips to `parsed` (or `failed` → DLQ on permanent failure).
4. [[web]] polls / subscribes via [[api]] tRPC `resume.getByUploadId` until status flips.

### Auth Flow

1. Client obtains a Google ID token in-browser.
2. Client calls `auth.signInWithGoogle({ idToken })` via tRPC.
3. [[api]] verifies the token server-side against Google's JWKS, upserts the user via the user repository, and returns an app session token (signed JWT or opaque token in KV).
4. Subsequent tRPC calls present the token; an auth middleware in [[api-arch]] resolves the user and attaches it to the tRPC context.

### Tailoring Flow

1. User selects a parsed resume + a job (JD) in [[web]].
2. Client calls `tailor.resume({ resumeId, jobId, strategy })` on [[api]].
3. The tailor service loads both, picks a `TailorStrategy` (Strategy pattern — e.g., `ats-keyword`, `narrative`, `concise`), builds a prompt, calls [[tool-ai-sdk]], validates output with Zod, and persists the tailored resume version via repository.
4. Result returned synchronously (LLM latency is acceptable here) — or async via queue if the strategy is expensive (future).

### LinkedIn Sync Flow

1. User submits a LinkedIn URL via tRPC `linkedin.sync({ url })`.
2. [[api]] checks KV for a cached scrape under `linkedin:{normalisedUrl}`. If hit + fresh, returns immediately.
3. On miss: calls Apify HarvestAPI through the Apify adapter, awaits the scrape result, writes to KV with TTL, and either (a) hands the raw JSON to the LinkedIn `ParsingStrategy` directly, or (b) enqueues to `pdf-parse` (re-used queue, different message variant) so [[pdf-parser-app]] structures it identically to PDFs.
4. Structured resume saved to D1 the same way as the PDF flow — same repository, same schema.
