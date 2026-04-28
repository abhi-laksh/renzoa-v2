---
id: "web-infra"
type: "architecture"
name: "Web — OpenNext + Wrangler Config, Bindings, Env, Deploy"
status: "draft"
summary: "Cloudflare Workers deploy of the Next.js [[web]] app via OpenNext. Wrangler bindings (R2 ISR cache, KV next-cache), env vars (NEXT_PUBLIC_* + server-only), no app-side secrets (session cookie set by api), CORS coordination with [[api]], custom domain, preview deploys, ISR cache invalidation."
keywords: ["web", "infra", "opennext", "wrangler", "cloudflare-workers", "isr", "r2-cache", "cookie-domain"]
updated: "2026-04-27"
tags: ["architecture", "web", "infra"]
---

## Overview

This doc captures the deployment-side concerns for [[web]] — what's in [[apps/web/wrangler.jsonc]] and [[apps/web/open-next.config.ts]], how OpenNext maps Next.js features (ISR, server components, route handlers) to Cloudflare Workers + R2 + KV, what env vars are needed, how the session cookie crosses domains from [[api]], and how deploys + preview environments work. Pairs with [[web-arch]] (internals) and [[arch-infra]] (system-wide infra).

---

## Tech Stack

- [[tool-opennextjs]] — Next.js → Cloudflare Workers adapter (`opennextjs-cloudflare`).
- [[tool-wrangler]] — build, deploy, secrets, custom domain.
- Cloudflare Workers runtime.
- Cloudflare R2 (ISR cache + public asset URL).
- Cloudflare KV (Next.js incremental cache metadata).

---

## Tools

- [[tool-opennextjs]]
- [[tool-wrangler]]
- [[tool-nextjs]]

---

## External APIs

Reachable from the deployed [[web]] Worker:

- [[api]] (server-side fetches from server components / route handlers).
- Google Identity Services (browser-side only — no server-to-Google calls in web).

---

## Frontend

This whole app is the frontend. See [[web-arch]] for internals.

---

## Backend

### Bindings (per env)

Configured in [[apps/web/wrangler.jsonc]] following the OpenNext adapter shape:

| Binding | Type | Resource | Used by |
|---|---|---|---|
| `NEXT_INC_CACHE_R2_BUCKET` | R2 | `renzoa-web-cache` (`-dev`) | OpenNext ISR / fetch cache |
| `NEXT_CACHE_WORKERS_KV` | KV | `next-cache-kv` (separate id per env) | OpenNext cache key index |
| `ASSETS` | Static assets | `apps/web/.open-next/assets` | OpenNext static asset serving |

### `wrangler.jsonc` shape (illustrative)

```jsonc
{
  "name": "renzoa-web",
  "main": ".open-next/worker.js",
  "compatibility_date": "2025-01-01",
  "compatibility_flags": ["nodejs_compat"],
  "assets": { "directory": ".open-next/assets", "binding": "ASSETS" },
  "vars": {
    "NEXT_PUBLIC_API_BASE_URL": "https://api-dev.renzoa.app",
    "NEXT_PUBLIC_GOOGLE_CLIENT_ID": "<dev-client-id>.apps.googleusercontent.com",
    "NEXT_PUBLIC_R2_PUBLIC_URL": "https://cdn-dev.renzoa.app",
    "NEXT_PUBLIC_APP_ENV": "dev",
    "API_BASE_URL": "https://api-dev.renzoa.app"
  },
  "r2_buckets": [
    { "binding": "NEXT_INC_CACHE_R2_BUCKET", "bucket_name": "renzoa-web-cache-dev" }
  ],
  "kv_namespaces": [
    { "binding": "NEXT_CACHE_WORKERS_KV", "id": "..." }
  ],
  "env": {
    "prod": {
      "vars": {
        "NEXT_PUBLIC_API_BASE_URL": "https://api.renzoa.app",
        "NEXT_PUBLIC_APP_ENV": "prod",
        "API_BASE_URL": "https://api.renzoa.app"
      }
    }
  }
}
```

### Env vars (non-secret)

Public (`NEXT_PUBLIC_*`, browser-readable):

- `NEXT_PUBLIC_API_BASE_URL` — base URL of [[api]].
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID` — Google OAuth client id (matches [[api]] `GOOGLE_CLIENT_ID`).
- `NEXT_PUBLIC_R2_PUBLIC_URL` — public CDN base for assets.
- `NEXT_PUBLIC_APP_ENV` — `dev` | `prod`.

Server-only:

- `API_BASE_URL` — base URL used by server-side tRPC helper / server components.
- `REVALIDATE_SECRET` — token for on-demand ISR revalidation (paired with a future blog publish webhook).

All env access flows through [[apps/web/lib/env.ts]] (Zod-validated, throws on boot if missing).

### Secrets (per env, via `wrangler secret put`)

- `REVALIDATE_SECRET` — only secret. There are **no other secrets in `web`**: the session JWT lives in an httpOnly cookie set by [[api]], inaccessible to JS and to the web Worker.

### Cookie domain coordination with [[api]]

For tRPC to send the session cookie automatically:

- [[api]] sets: `Set-Cookie: rz_session=<jwt>; Domain=.renzoa.app; Path=/; HttpOnly; Secure; SameSite=Lax`.
- [[web]] runs on `renzoa.app`; [[api]] on `api.renzoa.app`. Shared parent domain `.renzoa.app` makes the cookie accessible to both.
- tRPC `httpBatchLink` is configured with `credentials: 'include'` so the cookie ships on every request.
- `WEB_ORIGIN` env on [[api]] (see [[api-infra]]) is `https://renzoa.app` (prod) / `https://web-dev.renzoa.app` (dev) so CORS allows the credentialed request.

For preview deploys (different subdomains), a `WEB_ORIGIN_REGEX` strategy on [[api]] is required — TBD.

---

## Cloud / Infra

### Routes / domains

- `dev` — `web-dev.renzoa.app` (Workers custom domain).
- `prod` — `renzoa.app` + `www.renzoa.app` (Workers custom domain; www → apex redirect).
- Preview — `<branch>.renzoa-web.pages.dev` style preview URLs from PR builds (allowed by `WEB_ORIGIN_REGEX` on [[api]]).

### Build → Deploy

```
pnpm --filter web build                   # next build
pnpm --filter web opennextjs-cloudflare build   # produces .open-next/
wrangler deploy --env <env>               # uploads worker + ASSETS
```

### CI/CD

- On PR: `pnpm --filter web typecheck && test && build && opennextjs-cloudflare build` — dry-run wrangler.
- On merge to `main`: deploy `dev` env, run smoke check on `/` and `/login`.
- On tag `web-vX.Y.Z`: deploy `prod` env.
- Preview deploys: ephemeral worker per PR (named `renzoa-web-pr-<n>`).

### ISR cache invalidation

- **Time-based**: each public page has `export const revalidate = N` (see [[web-arch]] table).
- **On-demand**: `POST /api/revalidate` route handler (planned: [[apps/web/app/api/revalidate/route.ts]]) accepts `{ path, secret }`; verifies `REVALIDATE_SECRET`; calls `revalidatePath(path)`. Triggered by future blog-publish webhook on [[api]].
- Stale-while-revalidate is the default UX; see [[ec-isr-stale-blog]] for the worst-case window.

### Observability

- `wrangler tail --env prod` for live logs.
- Browser-side errors → console; future: ship to a Cloudflare Logpush or Sentry-style sink.
- Build provenance baked into the Worker via a `BUILD_ID` env var injected at build time.

---

## Apps

This doc covers [[web]]. Sibling app infra: [[api-infra]] / [[pdf-parser-infra]]. System-wide: [[arch-infra]].

---

## Core Features

Infra elements directly serve:

- All `(public)/*` routes (R2 ISR cache, KV index).
- All `(protected)/*` routes (cookie crossing api ↔ web).
- [[feature-g-auth]] (cookie domain).
- [[feature-upload-pdf]] (CORS allowlist for multipart on [[api]]).

---

## Constraints / Decisions

1. **OpenNext-on-Workers, not Pages.** Workers gives finer control over R2/KV bindings used by ISR cache.
2. **No app-side secrets except `REVALIDATE_SECRET`.** All sensitive material lives on [[api]] or in the httpOnly cookie.
3. **Shared parent domain (`.renzoa.app`) is non-negotiable** for the cookie strategy. Local dev uses `localhost` for both, with same-site cookies.
4. **Per-env separate R2 + KV** for the cache. Sharing dev/prod caches would corrupt ISR semantics.
5. **`nodejs_compat`** is enabled minimally — required by some Next.js internals via OpenNext.
6. **Preview deploys** must be matched by a CORS allowlist update on [[api]]; do not deploy a preview without coordinating.

---

## Risks / Gotchas

- **OpenNext compatibility drift** — Next.js minor bumps occasionally break the adapter; pin both versions and read the compat matrix before upgrading.
- **R2 cache cost** at scale — high-volume marketing pages can rack up R2 ops; monitor and consider client-side cache headers.
- **KV eventual consistency** — the cache index is KV-backed; under heavy publish load a stale entry can survive briefly. Acceptable for blog content.
- **Custom domain TLS** managed by Cloudflare; ensure `Always Use HTTPS` is on.
- **Preview cookie problem** — PR previews on `*.pages.dev` cannot share the session cookie with `api.renzoa.app`; PRs that need auth must point at a dev api with `WEB_ORIGIN_REGEX` permitting their origin.
- **`wrangler tail` rate limits** in prod — sample for high-traffic pages.
- **Static asset caching headers** are owned by OpenNext defaults; override only if Lighthouse demands it.
