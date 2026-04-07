# Renzoa Web

Next.js web client for Renzoa. Phase 1 adds a public `/login` page, a protected `/` route, Better Auth client actions, and server-side session redirects against the API.

## Local setup

Create `apps/web/.env.local` from `.env.local.example`:

```txt
NEXT_PUBLIC_API_URL=http://localhost:8787
NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:8787
```

## Commands

```bash
pnpm install
pnpm dev
pnpm test
pnpm build
```

## Manual verification

1. Start the API on `http://localhost:8787`.
2. Start the web app on `http://localhost:3000`.
3. Open `/login` and sign in with Google.
4. Verify successful sign-in redirects to `/`.
5. Refresh `/` to confirm server-side session protection still allows access.
6. Sign out and verify the app returns to `/login`.
