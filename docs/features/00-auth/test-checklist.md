# Test Checklist: Authentication

---

## Backend

### Session Endpoints
- [x] `GET /auth/session` returns session envelope when authenticated
- [x] `GET /auth/session` returns `{ data: null }` when not authenticated
- [x] `GET /auth/me` returns session envelope when authenticated
- [x] `GET /auth/me` returns 401 when not authenticated
- [x] Session envelope contains user and session objects with correct shapes

### OTP Request
- [x] Valid email sends OTP and returns `{ sent: true }`
- [x] Invalid email format returns 400 with Zod validation error
- [x] Re-request during cooldown returns 429 `OTP_COOLDOWN`
- [x] Re-request after cooldown succeeds and overwrites previous code
- [x] OTP code stored as SHA-256 hash in KV (never plaintext)

### OTP Verify
- [x] Correct code creates/finds user and returns session envelope
- [x] Correct code sets `Set-Cookie` header with session token
- [x] Wrong code returns 400 `OTP_INVALID`
- [x] Wrong code increments attempt counter
- [x] Expired code returns 400 `OTP_EXPIRED`
- [x] Max attempts exceeded returns 429 `OTP_TOO_MANY_ATTEMPTS`
- [x] First-time email creates new user record
- [x] Returning email finds existing user (no duplicate)
- [x] IP address and user agent stored on session

### Google OAuth
- [ ] Sign-in redirects to Google consent screen
- [ ] Callback creates user + account + session records
- [ ] Returning user creates new session, no duplicate user
- [ ] Session cookie set after callback

### Sign-Out
- [ ] `POST /auth/sign-out` clears session from DB
- [ ] Session cookie is cleared from response

### Error Handling
- [x] Invalid JSON body returns 400
- [x] Auth route errors return correct `ApiResponse` envelope
- [x] `APIError` from Better Auth mapped to correct HTTP status
- [x] Unknown errors caught by global error handler → 500

### Rate Limiting
- [ ] Rate limiter active on OTP endpoints
- [ ] Returns 429 with correct headers when limit exceeded
- [ ] `RateLimit-*` headers present on every response

---

## Frontend

### Login Page
- [ ] Shows Google sign-in button
- [ ] Shows OTP email input form
- [ ] Google button triggers OAuth redirect
- [ ] OTP form: enter email → submit → shows code input
- [ ] OTP form: enter code → submit → redirects to dashboard on success
- [ ] Error states: invalid email, wrong code, expired code, cooldown, max attempts
- [ ] Loading states during OAuth redirect and OTP verification

### Session Management
- [ ] `useSession` hook returns current user when authenticated
- [ ] `useSession` hook returns null when not authenticated
- [ ] Protected pages redirect to login when unauthenticated
- [ ] Sign-out button clears session and redirects to login
- [ ] Session persists across page refreshes (cookie-based)

### Auth State
- [ ] App shell shows user info (name, avatar) when authenticated
- [ ] App shell shows login prompt when not authenticated
- [ ] React Query invalidates session cache on sign-out
