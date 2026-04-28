---
id: "tool-cf-queues"
type: "tool"
name: "Cloudflare Queues (producer)"
status: "adopted"
summary: "Async messaging service. api is the producer to the pdf-parse queue; pdf-parser-app is the consumer. DLQ on max retries."
category: "service"
version: "n/a"
docs: "https://developers.cloudflare.com/queues/"
keywords: ["queues", "cloudflare", "async", "producer"]
updated: "2026-04-26"
tags: ["tool", "queue", "cloudflare", "api"]
---

## Overview

Cloudflare Queues is the async messaging primitive between [[api]] (producer) and [[pdf-parser-app]] (consumer). This doc covers the producer side. For consumer config see the PDF parser app's tools doc with the same id under [[pdf-parser-app]].

---

## Purpose

- Decouple slow PDF parsing + LLM structuring from the HTTP request path.
- Provide retries + DLQ for ingestion failures.
- Allow batch consumption to amortise cold start / LLM init.

---

## Where Used

- [[api]] — [[apps/api/src/queue/producer.ts]] is the only `env.QUEUE_PRODUCER.send` call site, used by [[feature-upload-pdf]] and [[feature-linkedin-sync]] (when LinkedIn ingestion is routed through the queue).

---

## Setup

- Create queue: `wrangler queues create pdf-parse` and `wrangler queues create pdf-parse-dlq`.
- Producer binding in `wrangler.toml`:
  ```toml
  [[queues.producers]]
  binding = "QUEUE_PRODUCER"
  queue = "pdf-parse"
  ```

---

## Common Usage

```ts
// queue/producer.ts
export async function enqueuePdfParse(env: Env, msg: PdfParseJob) {
  PdfParseJob.parse(msg);            // Zod validate
  await env.QUEUE_PRODUCER.send(msg); // fire and propagate errors
}
```

Always validate before sending so the consumer doesn't reject a malformed message at the other end.

---

## Config

- Producer binding name: `QUEUE_PRODUCER`.
- Per-env distinct queues: `pdf-parse` and `pdf-parse-dev`.

---

## Limitations

- Message size cap (~128 KB) — never put PDFs in messages, only R2 keys.
- No FIFO guarantee.
- `send` is best-effort; errors must be surfaced.

---

## Alternatives

- **Direct sync HTTP call to the [[pdf-parser-app]] (Cloudflare-Worker-to-Cloudflare-Worker)** — couples uptime, no retries.
- **External queue (SQS, etc.)** — breaks CF-only.

---

## Notes

- The consumer side and full retry/DLQ behaviour live in the PDF parser app doc.
- Consider `sendBatch` if multiple uploads can be enqueued together.
