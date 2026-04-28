---
id: "tool-hono-rate-limiter"
type: "tool"
name: "hono-rate-limiter"
status: "adopted"
summary: "Rate-limiting middleware for Hono, backed by Cloudflare KV in this project. Applied globally and per-route on expensive endpoints."
category: "library"
version: "latest"
docs: "https://github.com/rhinobase/hono-rate-limiter"
keywords: ["hono", "rate-limit", "kv", "throttling"]
updated: "2026-04-26"
tags: ["tool", "api", "rate-limit"]
---

## Overview

Provides token-bucket / fixed-window rate limiting for [[tool-hono]] handlers. In Renzoa v2, the store is a [[tool-cf-kv]] namespace (`RATE_LIMIT`), keyed by user id (when authed) or client IP otherwise.

---

## Purpose

- Protect expensive endpoints — uploads, LLM-backed tailoring, Apify-backed LinkedIn sync — from abuse.
- Provide a single, consistent 429 response shape.

---

## Where Used

- [[api]] — global middleware in [[apps/api/src/middleware/rate-limit.ts]].
- Per-route stricter limits on `/upload/*`, `linkedin.sync`, `tailor.*`.

---

## Setup

- Install: `pnpm --filter api add hono-rate-limiter`.
- KV-backed store: small adapter implementing increment + TTL using `env.KV`.

---

## Common Usage

```ts
import { rateLimiter } from 'hono-rate-limiter';

const upload = rateLimiter({
  windowMs: 60_000,
  limit: 5,
  keyGenerator: (c) => c.get('user')?.id ?? c.req.header('cf-connecting-ip') ?? 'anon',
  store: kvStore(c.env.KV, 'upload'),
});
uploadRoutes.use('*', upload);
```

For tRPC procedures, the same KV-backed counter is invoked from `rateLimitedProcedure` (see [[api-arch]]).

---

## Config

- KV namespace binding: `KV` (see [[api-infra]]).
- Per-route limits live next to the route definition.

---

## Limitations

- KV is eventually consistent (~60s) — not suitable for hard security limits, only for soft throttling.
- No bursting/leaky-bucket out of the box; fixed window only.

---

## Alternatives

- **Cloudflare Rate Limiting (zone-level)** — works, but less per-user granularity than middleware.
- **Durable Objects-backed limiter** — strongly consistent but heavier; revisit if KV inconsistency causes real problems.

---

## Notes

- Always set `keyGenerator` to user id when authed; IP-only is too coarse on shared NATs.
- Document and version the per-route limit table in repo README.
