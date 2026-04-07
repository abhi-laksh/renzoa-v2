# OTP Login — Design Spec

- **Date:** 2026-04-07
- **Owner:** auth module (`apps/api/src/auth`)
- **Status:** Approved for implementation

## Summary

Add passwordless OTP (email) login to the existing `auth` module. Codes are
numeric, hashed with SHA-256 before storage, and kept in the Cloudflare KV
`CACHE` namespace with a TTL. On successful verification we upsert the user in
D1 and create a session row that better-auth's `getSession` can read, so the
rest of the application is unaware OTP exists.

All tunable parameters — OTP length, TTL, resend cooldown, max attempts,
session lifetime, and email-provider wiring — are driven by Workers env vars.

## Goals

- Passwordless sign-in **and** sign-up in a single flow.
- KV-backed OTP storage (not the better-auth `verification` table).
- Slot cleanly into the existing route→service→repository pattern with DI.
- Coexists with Google social login; both issue standard better-auth sessions.
- Fully tunable via env; sensible defaults.
- Pluggable email sender so the real provider can be swapped without touching
  the service.

## Non-goals

- SMS delivery.
- MFA / step-up auth.
- Magic links (link-based verification).
- Custom better-auth plugin.

## Endpoints

Both mounted under the existing auth base path (`/auth`).

### `POST /auth/otp/request`

- **Body:** `{ email: string }`
- **Behavior:**
  1. Validate email.
  2. Enforce resend cooldown per email.
  3. Generate a numeric code of length `OTP_LENGTH`.
  4. Store `{ hash, createdAt, expiresAt, attempts: 0 }` in KV under
     `otp:<email>` with `expirationTtl = OTP_TTL_SECONDS`.
  5. Call `OtpSender.send(email, code)`.
  6. On sender failure, delete the KV entry and surface `INTERNAL_ERROR`.
- **Response:** always `ok({ sent: true })` for unknown / known emails alike
  (prevents account enumeration). Cooldown violations surface as
  `OTP_COOLDOWN` (HTTP 429).

### `POST /auth/otp/verify`

- **Body:** `{ email: string, code: string }`
- **Behavior:**
  1. Read `otp:<email>` from KV. Missing or `expiresAt < now` → `OTP_EXPIRED`.
  2. Hash the submitted code and constant-time compare to the stored hash.
  3. On mismatch: increment `attempts`; if `>= OTP_MAX_ATTEMPTS`, delete the
     KV entry and throw `OTP_TOO_MANY_ATTEMPTS`; otherwise write attempts
     back and throw `OTP_INVALID`.
  4. On match: delete the KV entry immediately (single-use).
  5. Upsert user by email in D1 (`users` table, `emailVerified: true`).
  6. Create a session row in D1 (`sessions` table) with a freshly generated
     token and `expiresAt = now + OTP_SESSION_TTL_SECONDS`.
  7. Set the better-auth session cookie on the HTTP response.
- **Response:** `ok({ user, session })` using the existing
  `authSessionEnvelopeSchema`.

### New error codes

Added to `ERROR_CODES` in `src/common/constants.ts`:

| Code | HTTP | Meaning |
|---|---|---|
| `OTP_INVALID` | 400 | Hash mismatch, still under attempt limit |
| `OTP_EXPIRED` | 400 | KV miss or `expiresAt < now` |
| `OTP_COOLDOWN` | 429 | Resend too soon |
| `OTP_TOO_MANY_ATTEMPTS` | 429 | Attempt counter exceeded — entry destroyed |

All are thrown as better-auth `APIError` instances so the existing
`authRouter.onError` handler emits them through the standard `fail()` envelope.

## Files

```
apps/api/src/auth/
  otp.schema.ts         # zod schemas: otpRequestSchema, otpVerifySchema, otpKvRecordSchema
  otp.dto.ts            # z.infer types
  otp.validator.ts      # parse helpers (mirrors auth.validator.ts)
  otp.repository.ts     # KV read/write/delete + D1 user upsert + session insert
  otp.service.ts        # request + verify business logic
  otp.types.ts          # OtpRepository, OtpService, OtpSender interfaces, OtpConfig
  otp.route.ts          # POST /otp/request, POST /otp/verify
  tests/
    otp.service.test.ts
    otp.route.test.ts

apps/api/src/lib/otp/
  crypto.ts             # generateNumericCode, sha256Hex, constantTimeEqual
  sender.ts             # createEmailOtpSender (fetch to provider); default stub for dev
  config.ts             # readOtpConfig(env) → parsed & validated OtpConfig

apps/api/src/auth/auth.route.ts   # extended: mount otp subrouter, inject otpService via DI
apps/api/src/auth/auth.types.ts   # extended: AuthRouteDependencies.otpService
apps/api/src/common/constants.ts  # extended: ERROR_CODES + ENV_KEYS entries
apps/api/src/common/types.ts      # extended: AppEnv.Bindings OTP_* + CACHE (already present)
apps/api/wrangler.jsonc           # vars block for OTP defaults; secrets set via wrangler secret put
```

## Interfaces

```ts
// otp.types.ts
export interface OtpConfig {
  length: number;              // OTP_LENGTH
  ttlSeconds: number;          // OTP_TTL_SECONDS
  resendCooldownSeconds: number; // OTP_RESEND_COOLDOWN_SECONDS
  maxAttempts: number;         // OTP_MAX_ATTEMPTS
  sessionTtlSeconds: number;   // OTP_SESSION_TTL_SECONDS
}

export interface OtpSender {
  send(email: string, code: string): Promise<void>;
}

export interface OtpRepository {
  readKvRecord(email: string): Promise<OtpKvRecord | null>;
  writeKvRecord(email: string, record: OtpKvRecord, ttlSeconds: number): Promise<void>;
  deleteKvRecord(email: string): Promise<void>;
  upsertUserByEmail(email: string): Promise<AuthUserDto>;
  createSession(input: {
    userId: string;
    ipAddress: string | null;
    userAgent: string | null;
    expiresAt: Date;
  }): Promise<AuthSessionDto & { token: string }>;
}

export interface OtpService {
  requestOtp(input: { email: string }): Promise<void>;
  verifyOtp(input: {
    email: string;
    code: string;
    ipAddress: string | null;
    userAgent: string | null;
  }): Promise<{ envelope: AuthSessionEnvelopeDto; cookie: string }>;
}
```

The service returns the `Set-Cookie` value rather than mutating a response, so
it is pure and easily unit-testable; the route attaches the cookie header.

## Data flow

### Request flow

```
client → POST /auth/otp/request
  route.parse(otpRequestSchema)
  → otpService.requestOtp
      → repository.readKvRecord
      → if within cooldown → throw OTP_COOLDOWN
      → generateNumericCode(length)
      → sha256Hex(code)
      → repository.writeKvRecord({hash, createdAt, expiresAt, attempts: 0}, ttl)
      → sender.send(email, code)
      → on send error: repository.deleteKvRecord; throw INTERNAL_ERROR
  → return ok({ sent: true })
```

### Verify flow

```
client → POST /auth/otp/verify
  route.parse(otpVerifySchema)
  → otpService.verifyOtp
      → repository.readKvRecord
      → if null or expired → throw OTP_EXPIRED
      → hash input, constantTimeEqual
      → mismatch:
          attempts += 1
          if attempts >= maxAttempts → deleteKvRecord; throw OTP_TOO_MANY_ATTEMPTS
          else writeKvRecord(updated); throw OTP_INVALID
      → match:
          deleteKvRecord
          user = repository.upsertUserByEmail(email)
          session = repository.createSession({userId: user.id, ipAddress, userAgent, expiresAt})
          cookie = formatBetterAuthSessionCookie(session.token, expiresAt)
          envelope = validateAuthSessionEnvelope({ user, session })
          return { envelope, cookie }
  → c.header("Set-Cookie", cookie); return ok(envelope)
```

## Storage

### KV record shape (`otp:<email>`)

```ts
{
  hash: string;        // sha-256 hex of the code
  createdAt: string;   // ISO
  expiresAt: string;   // ISO — checked in code as belt-and-braces alongside KV TTL
  attempts: number;
}
```

- Key namespace: `otp:<lowercased-email>`.
- KV `expirationTtl = OTP_TTL_SECONDS` so abandoned entries self-clean.
- Always delete on success or lockout (don't rely on TTL alone).

### D1 writes

- `users`: upsert by email. If inserting, generate id via `crypto.randomUUID()`,
  set `emailVerified: true`, `name` defaulting to the local-part of the email,
  `image: null`, `createdAt`/`updatedAt` to `now`.
- `sessions`: insert a new row with generated `id`, `token`
  (`crypto.randomUUID()` or 32-byte random hex), `userId`, `expiresAt`,
  `ipAddress`, `userAgent`, `createdAt`, `updatedAt`. Schema must match what
  better-auth's drizzle adapter expects (already defined in
  `src/db/auth-schema.ts`).

### Session cookie

- Name and attributes must match better-auth's default cookie so
  `auth.api.getSession(headers)` reads it transparently. We introspect the
  running better-auth instance at boot to determine the exact cookie name
  (`auth.options?.advanced?.cookiePrefix` etc.) and fall back to
  `better-auth.session_token`.
- Attributes: `HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=<ttl>`.

## Configuration

### New env bindings (`AppEnv.Bindings`)

| Env | Type | Default | Required | Notes |
|---|---|---|---|---|
| `OTP_LENGTH` | string→number | `6` | no | Coerced & validated |
| `OTP_TTL_SECONDS` | string→number | `300` | no | Also KV TTL |
| `OTP_RESEND_COOLDOWN_SECONDS` | string→number | `60` | no | |
| `OTP_MAX_ATTEMPTS` | string→number | `5` | no | |
| `OTP_SESSION_TTL_SECONDS` | string→number | `604800` | no | 7d default |
| `OTP_EMAIL_FROM` | string | — | yes | Sender address |
| `OTP_EMAIL_PROVIDER_URL` | string | — | yes | Transactional endpoint |
| `OTP_EMAIL_PROVIDER_KEY` | string | — | yes | `wrangler secret put` |

`src/lib/otp/config.ts` exposes `readOtpConfig(env)` which zod-coerces strings
and throws a clear error at service-factory time (cold start) if required
values are missing. `ENV_KEYS` in `common/constants.ts` is extended.

### wrangler.jsonc

Non-secret defaults go into a `vars` block. `OTP_EMAIL_PROVIDER_KEY` is a
secret and is set via `wrangler secret put OTP_EMAIL_PROVIDER_KEY`. The
existing `CACHE` KV namespace is reused — no new bindings required.

## Error handling

- OTP service throws `APIError` (`better-auth/api`) with a `code` matching the
  new `ERROR_CODES` entries and an appropriate better-auth status
  (`TOO_MANY_REQUESTS`, `BAD_REQUEST`, etc.).
- The existing `authRouter.onError` mapping is extended to translate
  `TOO_MANY_REQUESTS` → 429 (currently only 401/403/400/500 are mapped).
- Sender failures log via `requestLogger` and surface as `INTERNAL_ERROR`
  (500). The KV entry is removed so the client can retry after the cooldown.
- Enumeration safety: the request endpoint never distinguishes between
  "unknown email" and "sent"; both yield `ok({ sent: true })`.

## Testing

Vitest, following the dependency-injection pattern in
`auth/tests/auth.service.test.ts`.

### `otp.service.test.ts`

- Happy path: `requestOtp` writes KV, calls sender, returns void.
- Cooldown: second request inside window → `OTP_COOLDOWN`.
- Sender failure rolls back KV.
- `verifyOtp` happy path: deletes KV, upserts user, creates session, returns
  envelope + cookie.
- Expired KV record → `OTP_EXPIRED`.
- Wrong code increments attempts; final wrong attempt deletes KV and throws
  `OTP_TOO_MANY_ATTEMPTS`.
- Code length / shape validation is enforced by zod at the route layer
  (covered in the route test).

### `otp.route.test.ts`

- Request endpoint returns the same envelope for known and unknown emails.
- Verify endpoint attaches `Set-Cookie` on success.
- Each error code surfaces through the standard `fail()` envelope with the
  expected HTTP status.

### Fakes

- In-memory `KVNamespace` fake implementing `get`/`put`/`delete` with TTL.
- In-memory `OtpRepository` fake (separate from the real drizzle one) for
  service tests.
- Mock `OtpSender` asserting arguments.

No real D1 or KV is used in unit tests.

## Security notes

- Codes are numeric for UX but are hashed at rest; a KV snapshot cannot reveal
  a live OTP.
- Constant-time comparison on verify.
- Single-use: KV entry is deleted on match, lockout, or successful send
  rollback.
- Per-email cooldown is the primary abuse bound; the existing global
  IP-based rate limiter (`src/common/middlewares.ts`) still applies.
- Email local-part is used only as a default display name and has no
  authorization meaning.

## Rollout

1. Land schema + crypto + config + sender stub + service + tests.
2. Land route wiring + DI updates.
3. Set env defaults in `wrangler.jsonc`, document secret commands in
   `README.md` (only if the existing README lists auth envs).
4. Real email provider is configured via secrets; no code change needed.
