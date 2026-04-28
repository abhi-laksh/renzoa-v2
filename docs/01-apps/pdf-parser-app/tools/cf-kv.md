---
id: "tool-cf-kv-pdf-parser"
type: "tool"
name: "Cloudflare KV (PDF parser app, read-only)"
status: "adopted"
summary: "Read-only KV access in pdf-parser-app for cached LinkedIn payloads written by api during /linkedin sync."
category: "service"
version: "n/a"
docs: "https://developers.cloudflare.com/kv/"
keywords: ["kv", "cache", "cloudflare", "pdf-parser-app"]
updated: "2026-04-26"
tags: ["tool", "cache", "cloudflare", "pdf-parser"]
---

## Overview

In [[pdf-parser-app]] KV is used read-only — [[api]] writes cached Apify scrape results, the PDF parser app reads them when processing a `source = 'linkedin'` queue message. For producer-side cache writes see [[tool-cf-kv]].

---

## Purpose

- Avoid re-fetching expensive Apify scrapes when re-processing a LinkedIn sync.
- Serve the `LinkedInParsingStrategy` with a stable, decoupled payload source.

---

## Where Used

- [[pdf-parser-app]] — [[apps/pdf-parser/src/strategies/parsing/linkedin.ts]] reads `linkedin:{...}` keys; never writes.

---

## Setup

- Bind in [[apps/pdf-parser/wrangler.toml]]: `[[kv_namespaces]] binding = "KV" id = "..."` (same namespace id as [[api]]'s `CACHE` namespace per env).

---

## Common Usage

```ts
const cached = await env.KV.get(`linkedin:${normalisedUrlHash}`, 'json');
if (!cached) throw permanentError('linkedin payload not found');
```

Patterns:

- Treat KV reads as may-be-stale.
- If payload is missing, mark as permanent error (the api side should have written it before enqueueing).
- Never write from the PDF parser app — keeps producer/consumer responsibilities clean.

---

## Config

- Namespace id per env in [[apps/pdf-parser/wrangler.toml]]; must match [[apps/api/wrangler.toml]] for the cache namespace.

---

## Limitations

- Eventual consistency means a freshly written payload may not be visible immediately — the queue's small natural delay usually covers this; if not, retry once.
- Value size limits — for very large LinkedIn profiles, [[api]] should write to R2 instead and pass `payloadKey` referencing R2.

---

## Alternatives

- **R2** — used for oversized payloads; same key-as-pointer pattern.
- **Pass payload inline in the queue message** — fails because of message size limit (~128 KB).

---

## Notes

- Document KV key prefixes in [[api-arch]] / [[pdf-parser-arch]] to avoid producer/consumer drift.
