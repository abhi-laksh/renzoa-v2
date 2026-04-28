---
id: "tool-opennextjs"
type: "tool"
name: "OpenNext.js (Cloudflare adapter)"
status: "adopted"
summary: "Adapter that compiles a Next.js App Router app into a Cloudflare Worker bundle. Configured via [[apps/web/open-next.config.ts]]; deploys via [[tool-wrangler]]."
category: "library"
version: "latest"
docs: "https://opennext.js.org/cloudflare"
keywords: ["opennext", "nextjs", "cloudflare-workers", "isr-cache"]
updated: "2026-04-27"
tags: ["tool", "frontend", "web", "deploy"]
---

## Overview

OpenNext is the adapter that takes a built Next.js app (server components, route handlers, ISR caches) and emits a Cloudflare Workers entry. It also wires the ISR / fetch cache to R2 + KV bindings. Without OpenNext, [[web]] can't ship to Workers in a way that supports App Router server features.

---

## Purpose

- Run Next.js App Router on Cloudflare Workers.
- Bind R2 + KV for incremental cache.
- Adapt Node-shaped Next internals to the Workers runtime.

---

## Where Used

- [[web]] — sole deployment path. Config: [[apps/web/open-next.config.ts]]. Output: `apps/web/.open-next/`. Deployed via [[tool-wrangler]] using [[apps/web/wrangler.jsonc]]. See [[web-infra]].

---

## Setup

- Install: `pnpm --filter web add -D @opennextjs/cloudflare`.
- Build commands:

```bash
pnpm --filter web build                          # next build
pnpm --filter web opennextjs-cloudflare build    # adapter
wrangler deploy --env <env>                      # ship
```

---

## Common Usage

```ts
// apps/web/open-next.config.ts
import { defineCloudflareConfig } from '@opennextjs/cloudflare';
import r2IncrementalCache from '@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache';

export default defineCloudflareConfig({
  incrementalCache: r2IncrementalCache,
});
```

Bindings expected by the adapter (set in [[apps/web/wrangler.jsonc]]):

- `NEXT_INC_CACHE_R2_BUCKET` — R2 bucket for ISR cache.
- `NEXT_CACHE_WORKERS_KV` — KV namespace for cache index.
- `ASSETS` — Workers static assets binding pointed at `.open-next/assets`.

---

## Config

- [[apps/web/open-next.config.ts]] — adapter config.
- [[apps/web/wrangler.jsonc]] — Workers bindings.
- `compatibility_flags = ["nodejs_compat"]` is required by some Next internals.

---

## Limitations

- **Edge incompatibilities:** any package using Node `fs`, `child_process`, native bindings, or long-lived sockets won't run. Audit deps before adding.
- **Image optimization** is limited on Workers — prefer pre-optimised assets or a CDN transform.
- **Middleware + edge runtime cookies:** subtle; test on the deployed Worker, not just `next dev`.
- **OpenNext version pinning:** must track Next.js version closely; bumping is a coordinated upgrade.

---

## Alternatives

- **Cloudflare Pages with Functions** — viable but with worse control over ISR cache bindings.
- **Vercel** — easiest path; we're choosing Cloudflare for cost + locality.
- **Self-host Node** — defeats the Cloudflare-only constraint of [[arch-system]].

---

## Notes

- Treat the OpenNext + Next.js pair as a single version-locked unit. Read the compat matrix before any bump.
- ISR on-demand revalidation is a `revalidatePath()` call inside a route handler; the wiring lives in [[web-infra]].
