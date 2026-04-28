---
id: "pdf-parser-infra"
type: "architecture"
name: "PDF Parser App — Wrangler Config, Bindings, Queue Consumer"
status: "stable"
summary: "Wrangler queue-consumer configuration for the pdf-parser-app (deployed on its own Cloudflare Worker): bindings (DB, KV, R2, AI keys), batch sizes, max retries, DLQ wiring."
keywords: ["pdf-parser-app", "infra", "wrangler", "queue-consumer", "dlq", "bindings"]
updated: "2026-04-26"
tags: ["architecture", "pdf-parser", "infra"]
---

## Overview

Deployment-side concerns for [[pdf-parser-app]]: the Wrangler queue consumer block, bindings to D1 / KV / R2, retries / DLQ, secrets for the LLM provider, and per-env (`dev` / `prod`) splits. Pairs with [[pdf-parser-arch]] (internals) and [[arch-infra]] (system-wide).

---

## Tech Stack

- [[tool-wrangler]].
- Cloudflare Workers runtime (queue trigger).
- [[tool-cf-queues-pdf-parser]] consumer binding.
- [[tool-cf-d1-db-pdf-parser]], [[tool-cf-kv-pdf-parser]], [[tool-cf-r2-pdf-parser]] bindings.

---

## Tools

- [[tool-wrangler]]
- [[tool-cf-queues-pdf-parser]]
- [[tool-cf-d1-db-pdf-parser]]
- [[tool-cf-kv-pdf-parser]]
- [[tool-cf-r2-pdf-parser]]

---

## External APIs

- LLM provider (OpenAI/Anthropic/Google) reachable from inside the Cloudflare Worker running [[pdf-parser-app]]; auth via secret.

---

## Frontend

N/A.

---

## Backend

### Bindings (per env)

| Binding | Type | Resource | Used by |
|---|---|---|---|
| `DB` | D1 | `renzoa-db` (`-dev`) | resume + upload repositories |
| `KV` | KV | `CACHE` ns | LinkedIn cached payload reads |
| `R2_BUCKET` | R2 | `renzoa-uploads` (`-dev`) | PDF reads |

### `wrangler.toml` shape (illustrative)

```toml
name = "renzoa-pdf-parser"
main = "src/index.ts"
compatibility_date = "2025-01-01"

[vars]
ENV = "dev"
LOG_LEVEL = "debug"
LLM_MODEL = "gpt-4o-mini"
MAX_PDF_BYTES = "5242880"

[[d1_databases]]
binding = "DB"
database_name = "renzoa-db-dev"
database_id = "..."

[[kv_namespaces]]
binding = "KV"
id = "..."

[[r2_buckets]]
binding = "R2_BUCKET"
bucket_name = "renzoa-uploads-dev"

[[queues.consumers]]
queue = "pdf-parse"
max_batch_size = 5
max_batch_timeout = 10
max_retries = 3
dead_letter_queue = "pdf-parse-dlq"

[env.prod]
# overrides for prod ids and stricter limits
```

### Env vars (non-secret)

- `ENV` — `dev` | `prod`.
- `LOG_LEVEL`.
- `LLM_MODEL` — pinned model id passed to the AI adapter.
- `MAX_PDF_BYTES` — defensive size cap; messages over this are marked `failed` immediately.

### Secrets

- LLM provider key: `OPENAI_API_KEY` (or `ANTHROPIC_API_KEY` / `GOOGLE_AI_API_KEY`).

No Google / Apify secrets here — those live in [[api]].

### Queue consumer config

- `max_batch_size = 5` — small batches; LLM calls are the bottleneck, not throughput.
- `max_batch_timeout = 10` (seconds) — flush partial batches quickly.
- `max_retries = 3` — then DLQ.
- `dead_letter_queue = pdf-parse-dlq`.

---

## Cloud / Infra

### Routes

None — no HTTP routes.

### Deploy

- `wrangler deploy --env <env>` per env.
- Queue + DLQ must already exist (created from [[api]]'s side or via Wrangler queues commands).
- D1 schema must match what's deployed for [[api]] (same DB binding).

### CI/CD

- On PR: typecheck + tests via [[tool-vitest]] + [[tool-cloudflare-vitest-pool-workers]].
- On merge: deploy to `dev`, run a smoke message through the queue.
- On tag: deploy to `prod`.

### Observability

- `wrangler tail --env prod` for live logs.
- `wrangler queues consumer ...` to inspect lag and DLQ depth.
- Each pipeline run logs `uploadId`, `source`, duration, outcome.

---

## Apps

Sibling: [[api]] (its [[api-infra]] is the producer side). System view: [[arch-infra]].

---

## Core Features

- [[feature-resume-parse]] — what [[pdf-parser-app]] exists for.
- Indirectly: [[feature-upload-pdf]], [[feature-linkedin-sync]].

---

## Constraints / Decisions

1. **Same D1 binding as [[api]].** One canonical DB; no separate "PDF parser DB".
2. **Small batches.** LLM latency dominates; large batches stall acks.
3. **DLQ mandatory.** Cloudflare-managed, named `pdf-parse-dlq`.
4. **No producer binding here.** [[pdf-parser-app]] only consumes; if it ever needs to enqueue follow-on work, add an explicit producer binding and document it.
5. **Secrets per env.** Never reuse prod LLM keys in dev.

---

## Risks / Gotchas

- **`max_batch_timeout` too high** delays user-visible status.
- **Schema mismatch with [[api]]** silently corrupts data — keep migrations centralised on the [[api]] side and deploy [[pdf-parser-app]] after migrations apply.
- **DLQ orphans.** Without a DLQ consumer or alert, failures rot. Build / monitor.
- **Bundle size limit.** [[tool-pdf-parse]] makes the bundle large; periodically check `wrangler deploy`'s reported size.
- **Missing LLM secret in prod** = every job fails permanently and floods the DLQ. Smoke-test after deploy.
