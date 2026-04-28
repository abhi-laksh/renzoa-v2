---
id: "tool-hono"
type: "tool"
name: "Hono"
status: "adopted"
summary: "Edge-first HTTP framework hosting the [[api]] app on its Cloudflare Worker. Mounts tRPC at /trpc/* and serves /health and /upload/* directly."
category: "library"
version: "latest"
docs: "https://hono.dev/"
keywords: ["hono", "http", "edge", "workers"]
updated: "2026-04-26"
tags: ["tool", "http", "api"]
---

## Overview

Hono is a lightweight, edge-first HTTP framework. In [[api]] it's the composition root: a single Hono app applies global middleware, exposes a few raw routes, and mounts the tRPC handler. Chosen for tiny bundle, Cloudflare-Workers-native types, and clean middleware ergonomics.

---

## Purpose

- Provide a Cloudflare-Workers-native HTTP layer with first-class TypeScript types for `Env` (bindings).
- Host raw routes that don't fit tRPC: multipart uploads, liveness, OpenAPI viewer.
- Provide a uniform middleware pipeline (CORS, error normaliser, auth, rate limit).

---

## Where Used

- [[api]] — sole HTTP framework. See [[apps/api/src/index.ts]] and [[api-arch]].
- Not used in [[pdf-parser-app]] (no HTTP there).

---

## Setup

- Install: `pnpm --filter api add hono`.
- Entrypoint: [[apps/api/src/index.ts]] exports `{ fetch }` from a Hono app.
- Wrangler `main` points at the entrypoint; bindings flow in via `c.env`.

---

## Common Usage

```ts
// apps/api/src/index.ts (illustrative)
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { trpcServer } from '@hono/trpc-server';
import { appRouter } from './trpc/router';

const app = new Hono<{ Bindings: Env }>();
app.use('*', cors({ origin: (o, c) => c.env.WEB_ORIGIN }));
app.get('/health', (c) => c.json({ ok: true, env: c.env.ENV }));
app.route('/upload', uploadRoutes);
app.use('/trpc/*', trpcServer({ router: appRouter, createContext }));
export default app;
```

Patterns:

- One Hono app per Cloudflare Worker; subroutes via `app.route('/upload', uploadRoutes)`.
- `c.env` typed via `Hono<{ Bindings: Env }>`.
- All raw routes use [[tool-hono-zod-validator]].

---

## Config

- No config file; everything in code.
- Middleware order: CORS → request-id → error-normaliser → auth → rate-limit → routes. See [[api-arch]].

---

## Limitations

- Streaming response support varies across runtimes; test on the actual Workers runtime.
- Some middleware (logger) is noisy by default — keep production logging minimal.

---

## Alternatives

- **itty-router** — lighter but lacks middleware ergonomics.
- **workers-rs / native `fetch`** — rejected; loses DX.
- **Express** — not Cloudflare-Workers-compatible.

---

## Notes

- Hono is the host; tRPC mounts under it. Don't invert this — losing `/upload/*` and `/health` would be expensive.
- Watch for Hono major bumps that change middleware signatures.
