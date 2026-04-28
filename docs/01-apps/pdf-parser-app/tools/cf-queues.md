---
id: "tool-cf-queues-pdf-parser"
type: "tool"
name: "Cloudflare Queues (consumer)"
status: "adopted"
summary: "Consumer side of the pdf-parse queue. Triggers the [[pdf-parser-app]] handler with batched messages; retries + DLQ on failure."
category: "service"
version: "n/a"
docs: "https://developers.cloudflare.com/queues/"
keywords: ["queues", "cloudflare", "consumer", "dlq"]
updated: "2026-04-26"
tags: ["tool", "queue", "cloudflare", "pdf-parser"]
---

## Overview

Consumer side of Cloudflare Queues for [[pdf-parser-app]]. The app (running on its own Cloudflare Worker) exports a `queue` handler invoked with `MessageBatch<unknown>`; each message is a `PdfParseJob` produced by [[api]]. For producer-side details see the api-side tool doc [[tool-cf-queues]].

---

## Purpose

- Drive the asynchronous parse pipeline.
- Provide retries + DLQ semantics for transient and permanent failures.
- Batch messages to amortise cold-start + LLM init.

---

## Where Used

- [[pdf-parser-app]] — [[apps/pdf-parser/src/index.ts]] (`queue` export); [[apps/pdf-parser/src/pipeline/run.ts]] consumes per-message.

---

## Setup

- Bind in [[apps/pdf-parser/wrangler.toml]]:
  ```toml
  [[queues.consumers]]
  queue = "pdf-parse"
  max_batch_size = 5
  max_batch_timeout = 10
  max_retries = 3
  dead_letter_queue = "pdf-parse-dlq"
  ```

---

## Common Usage

```ts
export default {
  async queue(batch: MessageBatch<unknown>, env: Env, ctx: ExecutionContext) {
    for (const msg of batch.messages) {
      try {
        const job = PdfParseJob.parse(msg.body);
        await runPipeline(job, env, ctx);
        msg.ack();
      } catch (e) {
        if (isPermanent(e)) msg.ack(); // future: route to DLQ explicitly
        else msg.retry();
      }
    }
  },
};
```

Patterns:

- Per-message try/catch — never let one message fail the whole batch.
- Idempotent pipeline (dedupe on `uploadId`).
- Pin Zod schema to producer's schema.

---

## Config

- `max_batch_size = 5`, `max_batch_timeout = 10s`, `max_retries = 3` — see [[pdf-parser-infra]].
- DLQ: `pdf-parse-dlq`.

---

## Limitations

- Batches are best-effort; partial-batch acks supported but throwing outside the loop fails the whole batch.
- No FIFO guarantees.
- DLQ doesn't auto-alert; needs explicit monitoring.

---

## Alternatives

- **Direct app-to-app HTTP fetch (between two Cloudflare Workers)** — couples uptime, no retries.
- **Durable Objects queue** — viable for ordering but heavier.

---

## Notes

- Future: a dedicated DLQ-handler app (separate Cloudflare Worker) that surfaces permanent failures.
- Document the message schema once, in a shared module — see [[apps/pdf-parser/src/schema/queue-message.ts]].
