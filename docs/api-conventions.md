# API Conventions

**Date:** 2026-04-16
**Status:** Current
**Source of truth:** `apps/api/src/common/`

---

## 1. Response Envelope

Every API response uses a consistent envelope defined in `apps/api/src/common/types.ts`:

```typescript
interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  error: ApiError | null;
  meta: ApiMeta;
}

interface ApiError {
  code: string;
  message: string;
  details?: unknown;
}

interface ApiMeta {
  requestId?: string;
  timestamp: string;
}
```

**Success response:**

```json
{
  "success": true,
  "data": { "id": "res_abc123", "title": "My Resume" },
  "error": null,
  "meta": { "requestId": "cf-ray-xxx", "timestamp": "2026-04-16T10:00:00.000Z" }
}
```

**Error response:**

```json
{
  "success": false,
  "data": null,
  "error": { "code": "NOT_FOUND", "message": "Resume not found." },
  "meta": { "requestId": "cf-ray-xxx", "timestamp": "2026-04-16T10:00:00.000Z" }
}
```

---

## 2. Response Helpers

From `apps/api/src/common/utils.ts`:

```typescript
ok<T>(data: T, requestId?: string): ApiResponse<T>
fail(code: string, message: string, details?: unknown, requestId?: string): ApiResponse<null>
```

Usage in routes:

```typescript
return c.json(ok(data));          // 200 success
return c.json(ok(data), 201);     // 201 created
return c.json(fail("NOT_FOUND", "Resume not found."), 404);
```

---

## 3. Error Codes

Defined in `apps/api/src/common/constants.ts`. All codes are SCREAMING_SNAKE_CASE.

### Global Codes

| Code | HTTP Status | When |
| ---- | ----------- | ---- |
| `UNAUTHORIZED` | 401 | No valid session cookie |
| `FORBIDDEN` | 403 | Accessing another user's resource |
| `NOT_FOUND` | 404 | Resource does not exist |
| `RATE_LIMITED` | 429 | Too many requests |
| `INTERNAL_ERROR` | 500 | Unhandled server error |

### Auth-Specific Codes

| Code | HTTP Status | When |
| ---- | ----------- | ---- |
| `OTP_INVALID` | 400 | Wrong OTP code |
| `OTP_EXPIRED` | 400 | OTP code has expired |
| `OTP_COOLDOWN` | 429 | Requested OTP too soon |
| `OTP_TOO_MANY_ATTEMPTS` | 429 | Exceeded max verification attempts |

### Feature-Specific Codes (Planned)

New features should add codes to `ERROR_CODES` in constants.ts. Follow the pattern:

| Code | Feature | When |
| ---- | ------- | ---- |
| `INVALID_FILE_TYPE` | Upload | Not a PDF |
| `FILE_TOO_LARGE` | Upload | Exceeds 5MB |
| `RESUME_NOT_PARSED` | Analysis/Export/Tailoring | Resume status is not `parsed` |
| `INVALID_TEMPLATE` | Export | Unknown template name |
| `DUPLICATE_SECTION` | Editor | Singleton section already exists |
| `VALIDATION_ERROR` | Editor | Section data doesn't match type schema |
| `JD_TOO_SHORT` | Tailoring | JD text under 100 chars |
| `JD_TOO_LONG` | Tailoring | JD text over 20,000 chars |
| `SCRAPE_FAILED` | Tailoring | Could not extract JD from URL |

---

## 4. Authentication

All protected endpoints require a session cookie: `Cookie: better-auth.session_token`

- **401** — Missing or expired session
- **403** — Valid session but accessing another user's resource (never return 404 for wrong-user access to avoid leaking resource existence)

Auth is handled via Better Auth with the catch-all route at `ALL /auth/*`. Custom session endpoints:

- `GET /auth/session` — Returns session or null (no auth required)
- `GET /auth/me` — Returns session or throws 401 (auth required)

---

## 5. Layered Architecture

Each feature module follows this structure (auth module as reference):

```
apps/api/src/<module>/
├── <module>.route.ts         # Hono router — HTTP layer, no business logic
├── <module>.service.ts       # Business logic — orchestration, validation
├── <module>.repository.ts    # Data access — Drizzle ORM queries
├── <module>.schema.ts        # Zod schemas — runtime validators
├── <module>.dto.ts           # TypeScript types — z.infer<typeof schema>
├── <module>.validator.ts     # Parsing helpers — thin wrappers over Zod
├── <module>.types.ts         # Interfaces — service/repository/dependency types
└── tests/
    └── <module>.*.test.ts    # Vitest tests
```

**Rules:**
- Routes call services, services call repositories. Never skip layers.
- Routes handle HTTP concerns (status codes, headers). Services handle business rules. Repositories handle queries.
- Zod schemas in `*.schema.ts` are the single source of truth for types. DTOs are inferred: `type FooDto = z.infer<typeof fooSchema>`.
- Validators parse and throw — routes catch.

---

## 6. Dependency Injection

Routes use a factory pattern with environment-based resolution:

```typescript
function getDependencies(env: AppEnv["Bindings"]): ModuleDependencies {
  const db = createDb(env);
  const repository = createRepository(db);
  const service = createService(repository);
  return { service };
}

export function createModuleRouter(
  resolveDependencies = getDependencies,
) {
  const router = new Hono<AppEnv>();
  router.get("/", async (c) => {
    const { service } = resolveDependencies(c.env);
    // ...
  });
  return router;
}
```

This makes routes testable by passing mock dependencies.

---

## 7. Request Validation

- Zod schemas define the expected shape
- Validator functions parse input and throw `ZodError` on failure
- Route-level `onError` catches `ZodError` and returns 400 with field-level details
- Validation errors use `VALIDATION_ERROR` code with `details` containing Zod issues

---

## 8. Pagination

Paginated list endpoints use this pattern:

**Query params:**

| Param | Type | Default | Constraints |
| ----- | ---- | ------- | ----------- |
| `page` | number | 1 | Min 1 |
| `limit` | number | 20 | Max 50 |

**Response shape:**

```json
{
  "data": [ ... ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 47,
    "totalPages": 3
  }
}
```

Note: `pagination` sits alongside `data` inside the envelope, not inside `meta`.

---

## 9. Rate Limiting

From `apps/api/src/common/middlewares.ts`:

```typescript
createRateLimiter({ windowMs, limit, skip? })
```

- Per-IP using `cf-connecting-ip` or `x-forwarded-for` headers
- In-memory store (resets on worker restart — acceptable for edge workers)
- Response headers on every request: `RateLimit-Policy`, `RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset`
- When exceeded: 429 with `Retry-After` header
- Skip function for health/docs routes

---

## 10. File Upload

- Content-Type: `multipart/form-data`
- Max file size: 5MB for PDFs
- Storage: Cloudflare R2 via `FILES` binding
- R2 key pattern: `<userId>/<resumeId>/<filename>`
- Validate MIME type from file header, not just extension

---

## 11. Queue Messages

All async jobs go through `TASK_QUEUE` (Cloudflare Queues). Standard message shape:

```typescript
interface QueueMessage {
  type: string;       // e.g., "parse-resume", "analyze-resume", "tailor-resume"
  payload: {
    [key: string]: unknown;
  };
  metadata: {
    userId: string;
    createdAt: string; // ISO timestamp
  };
}
```

Queue consumer dispatches by `type` to the appropriate handler.

---

## 12. ID Generation

Entity IDs use nanoid with a 3-character entity prefix:

| Entity | Prefix | Example |
| ------ | ------ | ------- |
| Resume | `res_` | `res_V1StGXR8` |
| Section | `sec_` | `sec_kT3p9oAq` |
| Analysis | `anl_` | `anl_xyz789` |
| Job Description | `jd_` | `jd_abc123` |
| Tailored Resume | `tlr_` | `tlr_xyz789` |
| Cover Letter | `cvl_` | `cvl_abc123` |
| Interview Prep | `itp_` | `itp_abc123` |
| Export | `exp_` | `exp_001` |

---

## 13. Logging

Structured JSON logging via `console.info` / `console.error`:

```json
// Request log (via requestLogger middleware)
{ "method": "GET", "path": "/auth/session", "status": 200, "durationMs": 12 }

// Error log (via globalErrorHandler)
{ "requestId": "cf-ray-xxx", "path": "/resumes/abc", "message": "Not found" }
```

---

## 14. CORS

CORS is configured to allow requests from `WEB_ORIGIN` (set in environment). Credentials (cookies) are included via `withCredentials: true` on the client.
