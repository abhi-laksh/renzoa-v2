---
title: Auth e2e test plan
feature: auth
type: qa
status: active
updated: 2026-05-12
---

# Auth e2e test plan

Test file: `apps/api/src/features/auth/__tests__/auth.e2e.test.ts`

Pattern: canonical `startHarness` (real `better-sqlite3` `:memory:` DB, real
Hono server via `@hono/node-server`, real tRPC over HTTP). No DB mocks.

## Test groups

### `auth.me` — without credentials (`user: null` harness)

- **returns UNAUTHORIZED when no cookie or token is present**
  No `Cookie` / `Authorization` header. Expect `error.code === "UNAUTHORIZED"`.

- **returns UNAUTHORIZED when cookie is missing (raw HTTP)**
  Same as above but asserted against the raw tRPC batched body
  (`body[0].error.json.data.code`).

### `auth.me` — with valid session

- **returns the user when a valid session cookie is present**
  Sends `Cookie: rz_session=<token>` (the token produced by the harness via
  `signSession`). Expects `200` and `data.id === harness.user.id`.

- **returns the user when a Bearer token (Authorization header) is present**
  Strips the cookie prefix and sends as `Authorization: Bearer <token>`.
  Verifies the `extractToken` fallback path in `trpc/context.ts`.

### `auth.signOut`

- **clears the session cookie (Max-Age=0 / past-dated expiry)**
  Asserts the response `Set-Cookie` header contains the session cookie name
  and an expiry that invalidates it.

- **is callable without a session (publicProcedure)**
  Confirms the procedure does not require auth and returns `{ok: true}`.

### `auth.googleSignIn` (callback flow)

- **`it.todo` — new user creates users row + sets session cookie**
- **`it.todo` — existing googleSub returns same userId; picture/name update**

  Blocked on intra-module seam: `signInWithGoogle` (in `auth/service.ts`)
  calls `exchangeGoogleCode` and `verifyGoogleIdToken` via local bindings, so
  `vi.mock` cannot intercept them without a small DI refactor or a triple
  network double (mock `globalThis.fetch` for `oauth2.googleapis.com/token`,
  mock `./google-jwks`, and craft a real RSA-signed JWT). The constraint not
  to modify production code rules out the refactor for now.

- **repository upsert (proxy for callback persistence)** — exercises the
  same persistence code path the callback ultimately hits, end-to-end through
  the real Drizzle SQLite DB.
  - new googleSub inserts a new users row (verifies INSERT path).
  - existing googleSub returns same userId and updates picture/name
    (verifies the "changed → UPDATE" branch in `upsertByGoogleSub`).

### auth — session rejection (`user: null` harness)

- **rejects a tampered session token**
  Sends `Cookie: rz_session=not.a.valid.jwt`. With `user: null` the harness's
  `resolveUser` returns `null` regardless of the token, so the protected
  procedure 401s. (Note: this asserts the contract; the production
  `verifySession` rejection path is covered by unit-level tests of
  `verifySession` itself.)

- **rejects a malformed bearer token** — same as above via Authorization
  header.

### auth — custom resolveUser plumbing

- **`opts.user` injects an arbitrary user into protected procedures**
  Sanity check that the harness's auth injection works for tests in other
  features that depend on it.

## Known seam limitations

The harness `resolveUser` (see `apps/api/src/test/harness.ts`) catches
`verifySession` failures and falls back to the seeded user. This means:

- A tampered token presented to a default harness (`opts.user` unset) will
  still resolve to the seeded user.
- Therefore the "tampered token" e2e test runs against a `user: null` harness,
  which asserts the contract rather than directly exercising the production
  `verifySession` rejection path.

If/when this matters, change the harness's `resolveUser` catch to return
`null` (matching production `trpc/context.ts` behaviour) or expose a
`strictAuth` flag.
