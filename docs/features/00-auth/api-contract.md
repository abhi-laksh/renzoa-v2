# API Contract: Authentication

All auth endpoints are mounted under `/auth`.

---

## 1. Get Current Session

**GET** `/auth/session`

| Field | Value |
| ----- | ----- |
| Auth | Not required |

**Response — 200 OK (authenticated):**

```json
{
  "data": {
    "user": {
      "id": "abc123",
      "name": "John Doe",
      "email": "john@example.com",
      "emailVerified": true,
      "image": "https://lh3.googleusercontent.com/...",
      "createdAt": "2026-04-16T10:00:00.000Z",
      "updatedAt": "2026-04-16T10:00:00.000Z"
    },
    "session": {
      "id": "sess_xyz",
      "expiresAt": "2026-04-23T10:00:00.000Z"
    }
  }
}
```

**Response — 200 OK (not authenticated):**

```json
{
  "data": null
}
```

---

## 2. Get Current User (Protected)

**GET** `/auth/me`

| Field | Value |
| ----- | ----- |
| Auth | Required — `Cookie: better-auth.session_token` |

**Response — 200 OK:**

Same shape as endpoint 1 (authenticated response).

**Errors:**

| Status | Code | When |
| ------ | ---- | ---- |
| 401 | `UNAUTHORIZED` | No valid session |

---

## 3. Request OTP

**POST** `/auth/otp/request`

| Field | Value |
| ----- | ----- |
| Auth | Not required |
| Content-Type | `application/json` |

**Request Body:**

```json
{
  "email": "john@example.com"
}
```

| Field | Type | Required | Constraints |
| ----- | ---- | -------- | ----------- |
| email | string | Yes | Valid email, max 254 chars |

**Response — 200 OK:**

```json
{
  "data": { "sent": true }
}
```

**Errors:**

| Status | Code | When |
| ------ | ---- | ---- |
| 400 | `INTERNAL_ERROR` | Invalid JSON body |
| 400 | Zod error | Invalid email format |
| 429 | `OTP_COOLDOWN` | Requested too soon after previous request |

---

## 4. Verify OTP

**POST** `/auth/otp/verify`

| Field | Value |
| ----- | ----- |
| Auth | Not required |
| Content-Type | `application/json` |

**Request Body:**

```json
{
  "email": "john@example.com",
  "code": "482917"
}
```

| Field | Type | Required | Constraints |
| ----- | ---- | -------- | ----------- |
| email | string | Yes | Valid email, max 254 chars |
| code | string | Yes | Numeric only, 4–12 chars |

**Response — 200 OK:**

```json
{
  "data": {
    "user": {
      "id": "abc123",
      "name": "john",
      "email": "john@example.com",
      "emailVerified": true,
      "image": null,
      "createdAt": "2026-04-16T10:00:00.000Z",
      "updatedAt": "2026-04-16T10:00:00.000Z"
    },
    "session": {
      "id": "sess_xyz",
      "expiresAt": "2026-04-23T10:00:00.000Z"
    }
  }
}
```

**Response headers:** `Set-Cookie: better-auth.session_token=<token>; HttpOnly; Secure; SameSite=Lax; Path=/`

**Errors:**

| Status | Code | When |
| ------ | ---- | ---- |
| 400 | `OTP_INVALID` | Wrong code |
| 400 | `OTP_EXPIRED` | Code has expired |
| 429 | `OTP_TOO_MANY_ATTEMPTS` | Exceeded max verification attempts |

---

## 5. Better Auth Catch-All

**ALL** `/auth/*`

Handles all other Better Auth operations:

- `POST /auth/sign-out` — Clears session, removes cookie
- `GET /auth/callback/google` — OAuth callback (handled by Better Auth)
- Other Better Auth-managed routes

These are passed directly to Better Auth's handler. Response format follows Better Auth conventions (not the app's `ApiResponse` envelope).

---

## 6. OTP Configuration

Default values (configurable via wrangler.jsonc vars or .dev.vars):

| Setting | Default | Description |
| ------- | ------- | ----------- |
| `OTP_LENGTH` | 6 | Number of digits |
| `OTP_TTL_SECONDS` | 300 | Code expiry (5 minutes) |
| `OTP_RESEND_COOLDOWN_SECONDS` | 60 | Min time between requests |
| `OTP_MAX_ATTEMPTS` | 5 | Max wrong codes before lockout |
| `OTP_SESSION_TTL_SECONDS` | 604800 | Session duration (7 days) |
