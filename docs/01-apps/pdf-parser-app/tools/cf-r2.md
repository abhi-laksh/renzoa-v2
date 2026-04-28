---
id: "tool-cf-r2-pdf-parser"
type: "tool"
name: "Cloudflare R2 (PDF parser app, read)"
status: "adopted"
summary: "Read-only R2 access in pdf-parser-app to fetch the uploaded PDF (and oversized LinkedIn payloads) referenced by queue messages."
category: "service"
version: "n/a"
docs: "https://developers.cloudflare.com/r2/"
keywords: ["r2", "storage", "cloudflare", "pdf-parser-app"]
updated: "2026-04-26"
tags: ["tool", "storage", "cloudflare", "pdf-parser"]
---

## Overview

In [[pdf-parser-app]] R2 is the source of binary input — uploaded PDFs at `uploads/{userId}/{uploadId}.pdf`, and (occasionally) oversized LinkedIn payloads at `linkedin/{...}.json`. Always read-only; writes go through [[tool-cf-r2]] in [[api]].

---

## Purpose

- Fetch PDF bytes for [[tool-pdf-parse]] extraction.
- Fetch oversized LinkedIn JSON payloads when KV isn't enough.

---

## Where Used

- [[pdf-parser-app]] — [[apps/pdf-parser/src/adapters/r2.ts]]; consumed by [[apps/pdf-parser/src/strategies/parsing/pdf.ts]] and (occasionally) the LinkedIn strategy.

---

## Setup

- Bind in [[apps/pdf-parser/wrangler.toml]]: `[[r2_buckets]] binding = "R2_BUCKET" bucket_name = "..."` — same bucket as [[api]].

---

## Common Usage

```ts
const obj = await env.R2_BUCKET.get(job.r2Key);
if (!obj) throw permanentError('r2 object missing');
const bytes = new Uint8Array(await obj.arrayBuffer());
```

Patterns:

- If object missing → permanent error (don't retry forever).
- Always read into `Uint8Array`, not `Buffer`.

---

## Config

- Bucket name per env (matches [[api-infra]]).

---

## Limitations

- Egress to outside Cloudflare is metered; the PDF parser app reads R2 → memory only, never re-uploads.
- Large objects can exhaust the Cloudflare Workers memory budget; size cap enforced.

---

## Alternatives

- **Pass bytes inline in the queue message** — fails due to message size limit.

---

## Notes

- Always go through the R2 adapter. Direct binding usage in pipeline code is a code-review block.
