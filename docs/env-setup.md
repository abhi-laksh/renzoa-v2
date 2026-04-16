# Environment Setup

**Date:** 2026-04-16
**Status:** Current

---

## Prerequisites

| Tool | Version | Install |
| ---- | ------- | ------- |
| Node.js | 20+ | [nodejs.org](https://nodejs.org) |
| pnpm | 10.x | `corepack enable && corepack prepare pnpm@10 --activate` |
| Wrangler | Latest | Installed via pnpm (dev dependency in `apps/api`) |

---

## Clone & Install

```bash
git clone <repo-url> renzoa-v2
cd renzoa-v2
pnpm install
```

---

## Environment Variables

### API (`apps/api/.dev.vars`)

Copy the example file and fill in values:

```bash
cp apps/api/.dev.vars.example apps/api/.dev.vars
```

| Variable | Required | Description |
| -------- | -------- | ----------- |
| `BETTER_AUTH_SECRET` | Yes | Random secret for signing sessions. Generate with `openssl rand -base64 32` |
| `BETTER_AUTH_URL` | Yes | API base URL. Default: `http://localhost:8787` |
| `GOOGLE_CLIENT_ID` | Yes | Google OAuth client ID from [Google Cloud Console](https://console.cloud.google.com) |
| `GOOGLE_CLIENT_SECRET` | Yes | Google OAuth client secret |
| `WEB_ORIGIN` | Yes | Frontend URL for CORS. Default: `http://localhost:3000` |
| `OTP_EMAIL_FROM` | Yes | Sender email address for OTP emails |
| `OTP_EMAIL_PROVIDER_URL` | Yes | Transactional email API endpoint |
| `OTP_EMAIL_PROVIDER_KEY` | Yes | API key for email provider |
| `OTP_LENGTH` | No | OTP code length. Default: `6` (set in wrangler.jsonc) |
| `OTP_TTL_SECONDS` | No | OTP expiry. Default: `300` |
| `OTP_RESEND_COOLDOWN_SECONDS` | No | Cooldown between OTP requests. Default: `60` |
| `OTP_MAX_ATTEMPTS` | No | Max verification attempts. Default: `5` |
| `OTP_SESSION_TTL_SECONDS` | No | Session duration after OTP login. Default: `604800` (7 days) |

### Web (`apps/web/.env.local`)

```bash
NEXT_PUBLIC_API_URL=http://localhost:8787
NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:8787/auth
```

---

## Cloudflare Resources (Local Dev)

For local development, Wrangler simulates D1, KV, R2, and Queues automatically. The placeholder IDs in `wrangler.jsonc` work for local dev.

To create real resources for staging/production:

```bash
# From apps/api/
wrangler d1 create renzoa-db
wrangler kv namespace create CACHE
wrangler r2 bucket create renzoa-files
wrangler queues create renzoa-queue
```

Then update the IDs in `apps/api/wrangler.jsonc` with the returned values.

---

## Running Locally

```bash
# From repo root — starts both API and Web
pnpm dev

# Or individually:
pnpm --filter api dev          # API on http://localhost:8787
pnpm --filter web dev          # Web on http://localhost:3000
```

---

## Database Migrations

```bash
# Apply migrations locally
cd apps/api
wrangler d1 migrations apply renzoa-db --local

# Apply to production
wrangler d1 migrations apply renzoa-db --remote

# Generate a new migration
pnpm drizzle-kit generate
```

Migration files live in `apps/api/migrations/`. Naming convention: `NNNN_description.sql`.

---

## Running Tests

```bash
# API tests (Vitest + Cloudflare Workers pool)
cd apps/api
pnpm test

# Web tests
cd apps/web
pnpm test
```

API tests run in the `@cloudflare/vitest-pool-workers` environment, which simulates Workers runtime bindings (D1, KV, R2, Queues).

---

## Linting

```bash
# From repo root
pnpm lint:all        # Lint all apps in parallel
pnpm lint:api        # API only
pnpm lint:web        # Web only
```

---

## Commits

```bash
pnpm cm              # Interactive commit with Commitizen + gitmoji
```

Pre-commit hooks (Husky + lint-staged) run automatically on `git commit`.

---

## Common Gotchas

1. **Missing `.dev.vars`** — The API will fail to start if required env vars are missing. Copy `.dev.vars.example` first.

2. **D1 not initialized** — If you get DB errors locally, run `wrangler d1 migrations apply renzoa-db --local` to create tables.

3. **CORS errors** — Ensure `WEB_ORIGIN` in `.dev.vars` matches the exact frontend URL (including port). Default: `http://localhost:3000`.

4. **Port conflicts** — API defaults to 8787, Web to 3000. If either is in use, Wrangler/Next.js will pick a different port — update the other app's env vars to match.

5. **Cloudflare bindings in dev** — Wrangler simulates D1/KV/R2/Queues locally. Some behaviors may differ from production (e.g., KV eventual consistency, Queue delivery timing).

6. **`@cloudflare/vitest-pool-workers`** — Tests require the vitest pool plugin. If tests fail with binding errors, ensure `vitest.config.ts` is configured with the pool plugin.
