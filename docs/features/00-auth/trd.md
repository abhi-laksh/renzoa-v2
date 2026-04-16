# TRD: Authentication

**Date:** 2026-04-16
**Status:** Implemented
**Author:** Renzoa Team
**Priority:** High

---

## 1. Problem Statement

Users need secure, low-friction authentication to access the resume builder. The system supports two auth methods: Google OAuth for convenience and passwordless OTP email login for users without Google accounts. Session management uses HTTP-only cookies.

---

## 2. Current State

**Fully implemented.** This is a retroactive document.

- Google OAuth sign-in via Better Auth
- Custom OTP email login alongside Better Auth
- Session cookie management (`better-auth.session_token`)
- User creation and lookup
- Rate limiting on OTP endpoints
- Tests covering auth routes and OTP service

---

## 3. Implementation Plan

### 3.1 Auth Provider

Better Auth library with Drizzle adapter for D1/SQLite. Configuration in `apps/api/src/lib/better-auth/options.ts`.

- Google OAuth as the primary sign-in method
- Better Auth handles the full OAuth flow: redirect → callback → create user/account/session
- BasePath: `/auth`
- Trusted origins: `WEB_ORIGIN` and `BETTER_AUTH_URL`

### 3.2 Google OAuth Flow

1. Client calls `signIn.social({ provider: "google" })` via Better Auth client SDK
2. User is redirected to Google consent screen
3. Google redirects back to `BETTER_AUTH_URL/auth/callback/google`
4. Better Auth creates/updates `user`, `account`, and `session` records
5. Session cookie (`better-auth.session_token`) is set
6. User is redirected to the web app

### 3.3 OTP Email Login Flow

Custom implementation built alongside Better Auth. Uses Cloudflare KV for OTP storage.

**Request OTP:**
1. Client sends `POST /auth/otp/request` with `{ email }`
2. Service generates a numeric code (default 6 digits) using cryptographically secure random sampling
3. Code is hashed with SHA-256 and stored in KV with TTL
4. KV record: `{ hash, createdAt, expiresAt, attempts: 0 }`
5. Code is sent to the user's email via transactional email API
6. Returns `{ sent: true }`

**Verify OTP:**
1. Client sends `POST /auth/otp/verify` with `{ email, code }`
2. Service fetches KV record for email
3. Checks: code not expired, attempts < max, hash matches
4. On success: upserts user in D1, creates session via Better Auth
5. Returns session envelope + `Set-Cookie` header
6. On failure: increments attempt count, returns appropriate error code

**Security measures:**
- Codes stored as SHA-256 hashes (never plaintext)
- Constant-time comparison to prevent timing attacks
- Max attempts per code (default: 5)
- Cooldown between re-requests (default: 60s)
- KV TTL auto-expires records (default: 300s)

### 3.4 Session Management

- Cookie: `better-auth.session_token` (HttpOnly, Secure, SameSite=Lax)
- `GET /auth/session` — Returns session + user or null. No auth required.
- `GET /auth/me` — Returns session + user or throws 401. Auth required.
- Sign-out via Better Auth catch-all (`POST /auth/sign-out`)

### 3.5 Database

Uses Better Auth's managed tables (defined in `apps/api/src/db/auth-schema.ts`):
- `user` — id, name, email, emailVerified, image, timestamps
- `session` — id, token, expiresAt, userId, ipAddress, userAgent, timestamps
- `account` — id, accountId, providerId, userId, OAuth tokens, timestamps
- `verification` — id, identifier, value, expiresAt, timestamps

### 3.6 KV Usage

| Key Pattern | Value | TTL |
| ----------- | ----- | --- |
| `otp:<email>` | `{ hash, createdAt, expiresAt, attempts }` | `OTP_TTL_SECONDS` (300s default) |

---

## 4. Files Summary

| Action | File | Change |
| ------ | ---- | ------ |
| Exists | `apps/api/src/auth/auth.route.ts` | Main auth router — session, me, OTP mount, Better Auth catch-all |
| Exists | `apps/api/src/auth/auth.service.ts` | getCurrentSession, requireCurrentSession |
| Exists | `apps/api/src/auth/auth.repository.ts` | findUserById |
| Exists | `apps/api/src/auth/auth.schema.ts` | Zod schemas: authUserSchema, authSessionSchema, authSessionEnvelopeSchema |
| Exists | `apps/api/src/auth/auth.dto.ts` | AuthUserDto, AuthSessionDto, AuthSessionEnvelopeDto |
| Exists | `apps/api/src/auth/auth.validator.ts` | Validation helpers |
| Exists | `apps/api/src/auth/auth.types.ts` | AuthRouteDependencies, AuthService, AuthRepository |
| Exists | `apps/api/src/auth/otp.route.ts` | POST /otp/request, POST /otp/verify |
| Exists | `apps/api/src/auth/otp.service.ts` | requestOtp, verifyOtp with rate-limit & hash checks |
| Exists | `apps/api/src/auth/otp.repository.ts` | KV store + DB operations for OTP flow |
| Exists | `apps/api/src/auth/otp.schema.ts` | otpRequestSchema, otpVerifySchema, otpKvRecordSchema |
| Exists | `apps/api/src/auth/otp.dto.ts` | OtpRequestDto, OtpVerifyDto, OtpKvRecord |
| Exists | `apps/api/src/auth/otp.validator.ts` | parseOtpRequest, parseOtpVerify |
| Exists | `apps/api/src/auth/otp.types.ts` | OtpService, OtpRepository, OtpConfig |
| Exists | `apps/api/src/lib/better-auth/index.ts` | Better Auth client factory |
| Exists | `apps/api/src/lib/better-auth/options.ts` | Better Auth config (Google OAuth, Drizzle adapter) |
| Exists | `apps/api/src/lib/otp/config.ts` | OTP config validator & reader |
| Exists | `apps/api/src/lib/otp/sender.ts` | Email sender abstraction + HTTP client |
| Exists | `apps/api/src/lib/otp/crypto.ts` | generateNumericCode, sha256Hex, constantTimeEqual |
| Exists | `apps/api/src/db/auth-schema.ts` | user, session, account, verification tables |
| Exists | `apps/web/src/lib/auth-client.ts` | Better Auth client SDK instance |
| Exists | `apps/web/src/components/auth/google-sign-in-button.tsx` | Google sign-in UI |
| Exists | `apps/web/src/components/auth/sign-out-button.tsx` | Sign-out UI |
| Exists | `apps/web/src/api-services/auth/` | React Query hooks and request functions |

---

## 6. Implementation Order

Already implemented. Logical order for reference:

1. DB schema (auth-schema.ts)
2. Better Auth setup (lib/better-auth/)
3. OTP crypto utilities (lib/otp/crypto.ts)
4. OTP config reader (lib/otp/config.ts)
5. OTP email sender (lib/otp/sender.ts)
6. Auth service + repository
7. OTP service + repository
8. Auth routes (session, me, OTP, catch-all)
9. Frontend: Better Auth client, sign-in button, sign-out button
10. Frontend: API hooks for session management

---

## 7. Verification Checklist

- [x] Google OAuth sign-in creates user + session
- [x] Session cookie is set after OAuth callback
- [x] `GET /auth/session` returns session when authenticated, null when not
- [x] `GET /auth/me` returns session when authenticated, 401 when not
- [x] OTP request sends email with numeric code
- [x] OTP verify with correct code creates session + sets cookie
- [x] OTP verify with wrong code returns `OTP_INVALID`
- [x] OTP verify with expired code returns `OTP_EXPIRED`
- [x] OTP re-request during cooldown returns `OTP_COOLDOWN`
- [x] OTP max attempts exceeded returns `OTP_TOO_MANY_ATTEMPTS`
- [x] Sign-out clears session
- [x] Unauthenticated access to protected resources returns 401
- [x] Frontend Google sign-in button triggers OAuth flow
- [x] Frontend session hooks manage auth state

---

## 8. Risks & Mitigations

| Risk | Impact | Mitigation |
| ---- | ------ | ---------- |
| OTP brute force | Account takeover | Max 5 attempts per code, 60s cooldown, KV TTL auto-expiry |
| Email delivery failure | User can't log in | Logging OTP sender as dev fallback; production: monitor delivery rates |
| Session fixation | Hijacked session | Better Auth generates new session token on login; HttpOnly + Secure cookies |
| CORS misconfiguration | Auth cookies not sent | Strict WEB_ORIGIN allowlist; withCredentials on client |
| Google OAuth token leakage | Compromised OAuth tokens | Tokens stored server-side in D1; never exposed to client |
| KV eventual consistency | Stale OTP record | Short TTLs minimize window; worst case: user retries |

---

## 9. References

- [Better Auth docs](https://www.better-auth.com/)
- docs/IDEA.md — "Google Sign-in"
- `apps/api/src/auth/` — Full implementation
- `apps/api/src/lib/better-auth/` — Better Auth configuration
- `apps/api/src/lib/otp/` — OTP utilities
