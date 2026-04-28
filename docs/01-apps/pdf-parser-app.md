---
id: "pdf-parser-app"
type: "app"
name: "PDF Parser App (Queue Consumer)"
status: "active"
summary: "Cloudflare Queue-consuming app deployed on its own Cloudflare Worker. Turns raw PDFs (and LinkedIn payloads) into structured, Zod-validated resume JSON in D1. Uses pdf-parse for text extraction and Vercel AI SDK for structuring."
kind: "queue-consumer-app"
repo: "apps/pdf-parser"
owner: "platform"
keywords: ["pdf-parser-app", "queue-consumer", "pdf-parse", "ai-sdk", "cloudflare-queues"]
updated: "2026-04-26"
tags: ["app", "pdf-parser", "async"]
---

## Overview

`pdf-parser-app` is the asynchronous half of Renzoa v2. It does no HTTP — it only consumes messages from the `pdf-parse` Cloudflare Queue produced by [[api]]. Both [[api]] and [[pdf-parser-app]] run on Cloudflare Workers, but they are separate, independently deployed apps. Each queue message points at an R2 object (PDF) or a cached payload (LinkedIn JSON). The PDF parser app fetches the source, runs a `ParsingStrategy` to produce raw text or pre-structured fields, calls an LLM through [[tool-ai-sdk]] with a Zod-typed prompt to structure into a canonical resume, and persists via the resume repository to [[tool-cf-d1-db]]. Failed messages retry; permanently failed ones land in the DLQ.

---

## Purpose

- Keep heavy CPU + slow LLM calls off the synchronous [[api]] path.
- Centralise resume structuring so PDF and LinkedIn ingestion produce identical canonical JSON.
- Provide a single retry/DLQ surface for ingestion failures.

---

## Stack

- **Runtime:** Cloudflare Workers (queue consumer trigger).
- **Queue:** [[tool-cf-queues]] (consumer binding).
- **Storage:** [[tool-cf-r2]] (read), [[tool-cf-d1-db]] (write via [[tool-drizzle-orm]]), [[tool-cf-kv]] (read for cached LinkedIn payloads).
- **PDF:** [[tool-pdf-parse]].
- **AI:** [[tool-ai-sdk]] (`generateObject` with Zod schema).
- **Validation:** [[tool-zod]].

Architecture detail: [[pdf-parser-arch]]. Infra detail: [[pdf-parser-infra]].

---

## Tools

- [[tool-cf-queues-pdf-parser]]
- [[tool-cf-r2-pdf-parser]]
- [[tool-cf-d1-db-pdf-parser]]
- [[tool-cf-kv-pdf-parser]]
- [[tool-pdf-parse]]
- [[tool-ai-sdk-pdf-parser]]
- [[tool-drizzle-orm]]
- [[tool-zod]]
- [[tool-wrangler]]
- [[tool-vitest]]
- [[tool-cloudflare-vitest-pool-workers]]

---

## External Services

- **LLM providers** via [[tool-ai-sdk]] — primary external dependency.

No direct Apify, no Google. LinkedIn raw payloads are fetched by [[api]] (cached in KV) and either passed by R2/KV reference in the queue message.

---

## Features

Owned by `pdf-parser-app`:

- [[feature-resume-parse]] — full ingest pipeline (PDF + LinkedIn variants).

Implements parsing strategies that back features owned by [[api]]:

- LinkedIn `ParsingStrategy` is exercised on behalf of [[feature-linkedin-sync]].

---

## Sub-Features

- `PdfParsingStrategy` — extracts text via [[tool-pdf-parse]], hands to LLM structurer.
- `LinkedInParsingStrategy` — reads cached Apify JSON from KV/R2, normalises, hands to LLM structurer (or skips LLM if the payload is already structured enough).
- DLQ handler (future) — separate consumer for `pdf-parse-dlq` to surface permanent failures.

---

## Key Files

Planned source layout — links resolve when files are created:

- [[apps/pdf-parser/src/index.ts]] — PDF parser app entrypoint; exports `queue` handler.
- [[apps/pdf-parser/src/pipeline/run.ts]] — orchestrates fetch → parse → structure → save.
- [[apps/pdf-parser/src/strategies/parsing/index.ts]] — `ParsingStrategy` interface + registry.
- [[apps/pdf-parser/src/strategies/parsing/pdf.ts]] — `PdfParsingStrategy`.
- [[apps/pdf-parser/src/strategies/parsing/linkedin.ts]] — `LinkedInParsingStrategy`.
- [[apps/pdf-parser/src/adapters/r2.ts]] — R2 read adapter.
- [[apps/pdf-parser/src/adapters/ai.ts]] — AI SDK adapter (`structureResume(text)`).
- [[apps/pdf-parser/src/adapters/pdf.ts]] — wrapper over [[tool-pdf-parse]].
- [[apps/pdf-parser/src/db/client.ts]] — Drizzle client.
- [[apps/pdf-parser/src/db/repositories/resume.ts]] — resume repository (write canonical JSON).
- [[apps/pdf-parser/src/db/repositories/upload.ts]] — upload repository (status transitions).
- [[apps/pdf-parser/src/schema/queue-message.ts]] — Zod schema for `PdfParseJob`.
- [[apps/pdf-parser/src/schema/resume.ts]] — canonical Zod resume schema (shared shape).
- [[apps/pdf-parser/wrangler.toml]] — queue consumer config, bindings.

Note: the canonical Drizzle schema lives in [[apps/api/src/db/schema.ts]]; the PDF parser app imports/re-exports it (via a shared package or path import) — never re-defines tables.

---

## Config / Env

Bindings (see [[pdf-parser-infra]]):

- `DB` — D1.
- `KV` — KV namespace (read cached LinkedIn payloads).
- `R2_BUCKET` — read uploads.

Secrets:

- LLM provider keys (`OPENAI_API_KEY` or equivalent).

Vars:

- `ENV`, `LOG_LEVEL`, `LLM_MODEL` (pinned model id), `MAX_PDF_BYTES`.

---

## Run / Deploy Notes

- **Local dev:** `pnpm --filter pdf-parser dev` → `wrangler dev` with local queue + R2 + D1 mocks. Trigger by sending test messages via `wrangler queues producer ...` or by running [[api]] in parallel.
- **Tests:** unit tests for strategies + integration tests for the full pipeline using [[tool-cloudflare-vitest-pool-workers]] (mock LLM calls).
- **Deploy:** `wrangler deploy --env prod`. Queue binding must already exist (created from [[api]] side or via `wrangler queues create`).
- **DLQ inspection:** `wrangler queues consumer ... pdf-parse-dlq` to peek failed messages.

---

## Gotchas

- **CPU budget.** [[tool-pdf-parse]] is CPU-heavy; large PDFs can blow Cloudflare Workers CPU limits. Cap upload size in [[api]]; in [[pdf-parser-app]], also defensively check size before parse and short-circuit to `failed`.
- **LLM non-determinism.** Always validate `generateObject` output against the Zod resume schema; on schema-validation failure, retry once with a stricter system prompt then DLQ.
- **Idempotency.** Queue retries can fire after partial success. The pipeline must be safe to re-run for the same `uploadId` — use upsert on resume save and check upload status before doing expensive work.
- **No sync responses.** Nothing returns to the user from here — surface state via the `uploads` row (status + error message). [[api]] reads it.
- **Schema drift.** The canonical Drizzle schema and the canonical Zod resume schema must stay in lockstep with [[api]]; keep them in a shared module or shared package, not duplicated.
- **Module size.** [[tool-pdf-parse]] is large; mind the bundled Cloudflare Workers size limit.
