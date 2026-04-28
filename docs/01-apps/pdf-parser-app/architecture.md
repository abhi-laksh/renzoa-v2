---
id: "pdf-parser-arch"
type: "architecture"
name: "PDF Parser App — Internal Architecture"
status: "stable"
summary: "Cloudflare Queue consumer entrypoint deployed on its own Cloudflare Worker. Pipeline: dequeue → fetch from R2 → ParsingStrategy (Pdf | LinkedIn) → AI SDK structuring (Zod-typed) → repository save to D1. Retries + DLQ on permanent failure."
keywords: ["pdf-parser-app", "architecture", "queue-consumer", "pipeline", "parsing-strategy", "ai-sdk", "drizzle"]
updated: "2026-04-26"
tags: ["architecture", "pdf-parser"]
---

## Overview

[[pdf-parser-app]] is a single-purpose app deployed on its own Cloudflare Worker: it exports a `queue` handler and nothing else. Each batch of messages is run through a deterministic pipeline that turns a source pointer (R2 key for PDFs, KV/R2 key for LinkedIn payloads) into canonical resume JSON saved to [[tool-cf-d1-db]]. The **ParsingStrategy** registry (Strategy pattern) handles per-source extraction; the **adapters** layer wraps R2, AI SDK, and pdf-parse so the pipeline stays testable.

---

## Tech Stack

- Cloudflare Workers runtime, queue-consumer trigger.
- [[tool-cf-queues-pdf-parser]] (consumer side).
- [[tool-cf-r2-pdf-parser]], [[tool-cf-kv-pdf-parser]], [[tool-cf-d1-db-pdf-parser]].
- [[tool-pdf-parse]] for PDF text extraction.
- [[tool-ai-sdk-pdf-parser]] for `generateObject` LLM structuring.
- [[tool-drizzle-orm]] (canonical schema imported from [[apps/api/src/db/schema.ts]]).
- [[tool-zod]] (queue message schema + canonical resume schema).

---

## Tools

See [[pdf-parser-app]] for the full list. Architecturally important: [[tool-cf-queues-pdf-parser]], [[tool-pdf-parse]], [[tool-ai-sdk-pdf-parser]], [[tool-drizzle-orm]].

---

## External APIs

- LLM provider via [[tool-ai-sdk-pdf-parser]] — sole external dependency.

No Apify here, no Google. LinkedIn raw payloads are fetched and cached by [[api]]; the PDF parser app only reads them.

---

## Frontend

N/A — no HTTP, no UI.

---

## Backend

### Entrypoint

[[apps/pdf-parser/src/index.ts]] exports:

```ts
export default {
  async queue(batch: MessageBatch<unknown>, env: Env, ctx: ExecutionContext) {
    for (const msg of batch.messages) {
      try {
        const job = PdfParseJob.parse(msg.body); // Zod
        await runPipeline(job, env, ctx);
        msg.ack();
      } catch (e) {
        if (isPermanent(e)) msg.ack();   // sent to DLQ via separate handler in future
        else msg.retry();
      }
    }
  },
};
```

`runPipeline` lives in [[apps/pdf-parser/src/pipeline/run.ts]].

### Message schema

`PdfParseJob` (defined in [[apps/pdf-parser/src/schema/queue-message.ts]], shared with [[api]]):

```ts
export const PdfParseJob = z.object({
  uploadId: z.string(),
  r2Key: z.string(),
  userId: z.string(),
  source: z.enum(['pdf', 'linkedin']),
  payloadKey: z.string().optional(),  // for source='linkedin', points at KV/R2
}).strict();
```

### Pipeline

```
PdfParseJob
  └─> markUploadStatus(processing)
  └─> ParsingStrategy.select(source) → strategy
  └─> strategy.extract(env, job) → RawText | RawProfile
  └─> aiAdapter.structureResume(raw) → ResumeJson (Zod-validated)
  └─> resumeRepository.upsert(userId, ResumeJson)
  └─> markUploadStatus(parsed)
```

On error: `markUploadStatus(failed, errorMessage)` and either retry or DLQ depending on `isPermanent`.

### Strategy pattern: ParsingStrategy

Defined at [[apps/pdf-parser/src/strategies/parsing/index.ts]]:

```ts
export interface ParsingStrategy {
  extract(env: Env, job: PdfParseJob): Promise<{ text?: string; profile?: unknown }>;
}
export const parsingStrategies: Record<PdfParseJob['source'], ParsingStrategy> = {
  pdf: new PdfParsingStrategy(),
  linkedin: new LinkedInParsingStrategy(),
};
```

Implementations:

- `PdfParsingStrategy` ([[apps/pdf-parser/src/strategies/parsing/pdf.ts]]) — reads R2 object, runs [[tool-pdf-parse]] via the pdf adapter, returns `{ text }`.
- `LinkedInParsingStrategy` ([[apps/pdf-parser/src/strategies/parsing/linkedin.ts]]) — reads cached payload from KV (or R2 if too large), normalises shape, returns `{ profile }`. May skip the LLM step if the payload is already a clean profile, falling back to a minimal mapping function.

Adding a strategy = add a file + register in the record. No switch statements in pipeline code.

### Builder pattern: ResumeBuilder

The pipeline's AI structuring step does not produce a finished Resume in one shot — sections (basics, work, education, skills, projects, certifications, languages) may arrive separately or in chunks, and partial AI failures should degrade gracefully rather than fail the whole job. A `ResumeBuilder` (defined at [[apps/pdf-parser/src/features/resume/builder.ts]]) accumulates per-section state via setters (`setBasics`, `addWork`, `addEducation`, `addSkill`, etc.), and on `.build()` runs a full Zod parse against the canonical Resume schema at [[apps/api/src/features/resume/schema.ts]]. A `.buildPartial()` variant returns a `ResumeJson` with `parseStatus: "partial"` for the degraded path (see [[ec-builder-partial-build]]).

Builder is the **same module** used by [[api]] (re-exported via the shared resume package) so [[feature-linkedin-sync]] and [[feature-tailor-resume]] produce byte-identical canonical Resume JSON. This is the single source of truth for Resume assembly across the system. Builder sits **alongside** Strategy + Adapter + Repository: ParsingStrategy decides *what* extraction to run, Adapter wraps external IO, Builder assembles + validates output, Repository persists.

### Adapter layer

| Adapter | File | Wraps |
|---|---|---|
| R2 | [[apps/pdf-parser/src/adapters/r2.ts]] | `env.R2_BUCKET.get` with a typed key. |
| PDF | [[apps/pdf-parser/src/adapters/pdf.ts]] | [[tool-pdf-parse]] — `extractText(bytes)` only. |
| AI | [[apps/pdf-parser/src/adapters/ai.ts]] | [[tool-ai-sdk-pdf-parser]] — `structureResume(input): Promise<ResumeJson>`; `generateObject` with the canonical Zod schema. |

Pipeline code never imports `pdf-parse` or `ai` directly.

### Repositories

Two repositories:

- [[apps/pdf-parser/src/db/repositories/upload.ts]] — `markStatus(uploadId, status, error?)`.
- [[apps/pdf-parser/src/db/repositories/resume.ts]] — `upsert(userId, resumeJson)`.

Both import the canonical schema from [[apps/api/src/db/schema.ts]] (or a shared package). [[pdf-parser-app]] never re-defines tables.

### Retry / DLQ behaviour

- Wrangler `max_retries` set per env (typical: 3).
- `msg.retry()` for transient errors (LLM 5xx, R2 transient, transient D1).
- `msg.ack()` after marking the upload `failed` for permanent errors (Zod parse error on output, missing R2 object, oversized PDF).
- Cloudflare routes exhausted retries to `pdf-parse-dlq`.
- Future: a dedicated DLQ-handler app (separate Cloudflare Worker) that surfaces permanent failures to ops dashboards.

### Idempotency

- `uploadId` is the dedupe key. The pipeline checks the upload status first; if already `parsed`, it acks immediately.
- Resume repository uses upsert (`ON CONFLICT ... UPDATE`) keyed by `(userId, uploadId)`.

---

## Cloud / Infra

See [[pdf-parser-infra]] for queue consumer config, batch sizes, retries, DLQ binding.

---

## Apps

This document scopes [[pdf-parser-app]]. Producer of its messages: [[api]]. System view: [[arch-system]].

---

## Core Features

- [[feature-resume-parse]] — the entire pipeline this app implements.
- Indirectly serves [[feature-upload-pdf]] (consumes its messages) and [[feature-linkedin-sync]] (when LinkedIn ingestion routes through the queue).

---

## Constraints / Decisions

1. **One handler, one purpose.** Only `queue` exported. No `fetch`. No HTTP.
2. **Pipeline is pure orchestration.** All side effects through adapters and repositories.
3. **Strategy registry, not switch.** Per-source extraction is a Strategy lookup.
4. **Canonical schema is owned by [[api]].** [[pdf-parser-app]] imports; never duplicates table defs.
5. **Validate LLM output.** Always run `ResumeJson.parse(...)`; on failure, retry once with stricter prompt then DLQ.
6. **Idempotent.** Re-running a pipeline on the same `uploadId` is safe.
7. **No HTTP egress except via adapters.** All external calls go through the AI adapter.

---

## Risks / Gotchas

- **CPU budget.** Large PDFs + heavy LLM calls can blow CPU limits — defensive size checks before parse.
- **Bundle size.** [[tool-pdf-parse]] is sizeable; mind the Cloudflare Workers bundle limit. Tree-shake aggressively.
- **Schema drift.** Shared schema with [[api]] must stay in lockstep — keep imports tight, version the package.
- **DLQ silent failures.** Without a DLQ-handler, permanent failures rot in the DLQ. Build / monitor.
- **Batch failure semantics.** A throw outside per-message try/catch fails the whole batch — keep error handling per-message.
- **Cold start.** First message in a batch pays init cost; batch size set to amortise.
