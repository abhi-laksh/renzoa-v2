---
id: "tool-cf-kv"
type: "tool"
name: "Cloudflare KV"
status: "adopted"
summary: "Eventually-consistent key-value store used in api for rate-limit counters and cached LinkedIn scrapes / parsed resume snapshots."
category: "service"
version: "n/a"
docs: "https://developers.cloudflare.com/kv/"
keywords: ["kv", "cache", "cloudflare", "rate-limit"]
updated: "2026-04-26"
tags: ["tool", "cache", "cloudflare"]
---

## Overview

Workers KV is a globally distributed, eventually consistent KV store. In [[api]] it backs [[tool-hono-rate-limiter]] and short-TTL caches; in [[pdf-parser-app]] it's read-only for cached LinkedIn payloads.

---

## Purpose

- Cache expensive results (Apify LinkedIn scrapes) keyed by normalised URL.
- Hold transient rate-limit counters with TTL.
- Optionally cache parsed resume snapshots for fast reads.

---

## Where Used

- [[api]] — rate-limit middleware, [[feature-linkedin-sync]] cache, optional read cache for resume status.
- [[pdf-parser-app]] — read cached LinkedIn payloads when message `source = 'linkedin'`.

---

## Setup

- `wrangler kv:namespace create CACHE` and `RATE_LIMIT` per env.
- Bind in `wrangler.toml`: `[[kv_namespaces]] binding = "KV" id = "..."`.

---

## Common Usage

```ts
await env.KV.put(`linkedin:${url}`, JSON.stringify(profile), { expirationTtl: 3600 });
const cached = await env.KV.get(`linkedin:${url}`, 'json');
```

Patterns:

- Always set `expirationTtl` on cache entries.
- Namespace keys with a string prefix (`linkedin:`, `rate:`, `resume:`).
- Treat reads as may-be-stale.

---

## Config

- Per-env namespace ids in `wrangler.toml` (see [[api-infra]]).

---

## Limitations

- Eventual consistency (~60s globally).
- Value size limit (25 MB) and key-count limits per namespace.
- Not suitable as source of truth — cache only.

---

## Alternatives

- **Durable Objects** — strongly consistent, costs more ops complexity.
- **D1** — relational; wrong fit for ephemeral cache.

---

## Notes

- Don't store secrets in KV; use Wrangler secrets.
- Document key prefixes in [[api-arch]] / [[pdf-parser-arch]] to avoid collisions.
