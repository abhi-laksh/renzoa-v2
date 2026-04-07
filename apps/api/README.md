# Renzoa API

Cloudflare Worker API for Renzoa, including Better Auth 1.5 Google OAuth, D1-backed sessions, and the Phase 1 session helpers consumed by the web app.

## Local setup

Create `apps/api/.dev.vars` from `.dev.vars.example` and provide:

```txt
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:8787
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
WEB_ORIGIN=http://localhost:3000
```

Use the following Google OAuth callback URI locally:

```txt
http://localhost:8787/auth/callback/google
```

## Commands

```bash
pnpm install
pnpm dev
pnpm test
pnpm typecheck
```

Generate and apply auth/database schema changes:

```bash
pnpm auth:generate
pnpm db:generate
pnpm db:migrate:local
pnpm db:migrate:remote
```

## Manual verification

1. Start the API with `pnpm dev`.
2. Confirm `GET /health`, `GET /openapi.json`, and `GET /docs` respond.
3. Start the web app and trigger Google sign-in from `/login`.
4. Verify the browser is redirected back to `http://localhost:3000/`.
5. Refresh `/` to confirm the session cookie persists.
6. Sign out and verify `/` redirects back to `/login`.

## Deployment notes

- Run remote D1 migrations before deploying the Worker.
- Do not commit secret values to Wrangler config.
- Keep `BETTER_AUTH_URL` aligned with the deployed API origin.
- Keep `WEB_ORIGIN` aligned with the deployed web origin.
