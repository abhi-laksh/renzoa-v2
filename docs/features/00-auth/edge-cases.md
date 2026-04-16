# Edge Cases: Authentication

---

## OTP Flow

| # | Scenario | Expected Behavior |
|---|----------|-------------------|
| 1 | User enters wrong OTP code | Return `OTP_INVALID`. Increment attempt counter. |
| 2 | User exceeds max attempts (5) on a single code | Return `OTP_TOO_MANY_ATTEMPTS`. Code is effectively locked. User must request a new code (after cooldown). |
| 3 | User submits OTP after code has expired (>5 min) | Return `OTP_EXPIRED`. KV record has been auto-deleted by TTL or checked against `expiresAt`. |
| 4 | User requests new OTP during cooldown period (<60s) | Return `OTP_COOLDOWN`. Previous code remains valid until it expires. |
| 5 | User requests new OTP after cooldown | New code generated and stored. Previous code is overwritten in KV (latest code wins). |
| 6 | Email delivery fails silently | User never receives code. No retry from backend. User can re-request after cooldown. Monitor delivery rates in production. |
| 7 | User submits email with different casing (John@Example.com vs john@example.com) | Zod validates email format. Comparison should be case-insensitive — normalize to lowercase before KV lookup and DB upsert. |
| 8 | User submits code for a different email than they requested | KV lookup uses the submitted email as key. If no record exists for that email, return `OTP_EXPIRED` (no record found). |
| 9 | Multiple OTP requests from different IPs for the same email | All overwrite the same KV key. Only the latest code is valid. This prevents concurrent brute force from multiple sources. |

---

## Google OAuth

| # | Scenario | Expected Behavior |
|---|----------|-------------------|
| 10 | User signs in with Google for the first time | Better Auth creates `user` + `account` + `session` records. Redirects to web app with session cookie. |
| 11 | User signs in with Google again (returning user) | Better Auth finds existing account. Creates new session. No duplicate user records. |
| 12 | User has both Google and OTP accounts with the same email | Better Auth links them via the `account` table (same userId, different providerId). Both methods create sessions for the same user. |
| 13 | Google OAuth callback URL doesn't match configured redirect | Google rejects the flow with an error. User sees Google's error page. Ensure `BETTER_AUTH_URL` is correctly set. |
| 14 | User revokes Google access after signing in | Existing session remains valid until it expires. Next sign-in attempt via Google will fail until re-authorized. |
| 15 | Google returns no email (rare, misconfigured scope) | Better Auth should reject the auth — email is required. Catch and show user-friendly error. |

---

## Session Management

| # | Scenario | Expected Behavior |
|---|----------|-------------------|
| 16 | Session cookie expires while user is on the page | Next API call returns 401. Frontend detects 401, redirects to login. No data loss if edits auto-save before redirect. |
| 17 | User opens app in two browser tabs | Both tabs share the same session cookie. Sign-out in one tab invalidates the session — other tab gets 401 on next request. |
| 18 | User signs in on multiple devices | Each device gets its own session. Sign-out on one device only affects that device's session. |
| 19 | User clears cookies manually | Session is lost. Functionally equivalent to sign-out. User must re-authenticate. |
| 20 | Session cookie sent cross-origin | `SameSite=Lax` prevents cookies from being sent on cross-origin POST requests. Only same-site and top-level navigations include the cookie. |

---

## Security

| # | Scenario | Expected Behavior |
|---|----------|-------------------|
| 21 | Attacker brute-forces OTP codes | Rate limited: max 5 attempts per code, 60s cooldown between requests. Codes are 6 digits (1M combinations). |
| 22 | Attacker intercepts OTP email | Codes are short-lived (5 min TTL). User should verify they are on HTTPS. Future: detect suspicious logins. |
| 23 | Timing attack on OTP verification | SHA-256 hash comparison uses `constantTimeEqual()` — no timing leakage from comparison. |
| 24 | Session cookie stolen (XSS) | Cookies are HttpOnly — not accessible via JavaScript. CSP headers should prevent XSS. |
| 25 | CSRF attack on auth endpoints | `SameSite=Lax` on cookies + CORS restricted to `WEB_ORIGIN`. Better Auth has built-in CSRF protection. |
