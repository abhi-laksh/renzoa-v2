---
id: "api-arch"
type: "architecture"
name: "API — Internal Architecture"
status: "stable"
summary: "Hono root with tRPC mounted at /trpc/*, raw /health and /upload/* routes, feature-modular folders (router/service/repository/schema/strategies), repository pattern over Drizzle, adapter layer for R2 + AI + Apify, queue producer for pdf-parse jobs."
keywords: ["api", "architecture", "hono", "trpc", "feature-modular", "repository", "strategy", "adapter"]
updated: "2026-04-26"
tags: ["architecture", "api"]
---

## Overview

Inside [[api]] the layout is uncompromisingly feature-modular. A thin composition root wires Hono, mounts tRPC, applies global middleware (auth, rate limit, error normalisation, CORS), and registers per-feature routers. Each feature is a self-contained folder. Cross-cutting I/O — R2, AI SDK, Apify, queue — lives behind adapters. D1 access lives only inside repositories. See [[arch-system]] for the system context and [[api-infra]] for bindings/env.

---

## Tech Stack

- [[tool-hono]] — root HTTP framework.
- [[tool-trpc]] — typed RPC mounted under Hono at `/trpc/*`.
- [[tool-zod]] — schema source of truth (inputs, outputs, queue messages).
- [[tool-hono-zod-validator]] — request validation for raw Hono routes.
- [[tool-hono-rate-limiter]] — KV-backed rate limiting middleware.
- [[tool-drizzle-orm]] — query builder over [[tool-cf-d1-db]].
- [[tool-ai-sdk]] — LLM calls (provider-agnostic).
- [[tool-cf-r2]] / [[tool-cf-kv]] / [[tool-cf-queues]] — bindings consumed via adapters.
- [[tool-nanoid]] — id generation for entities and uploads.

---

## Tools

See [[api]] for the full list. Architecturally important: [[tool-hono]], [[tool-trpc]], [[tool-drizzle-orm]], [[tool-zod]], [[tool-ai-sdk]], [[tool-cf-queues]].

---

## External APIs

- Google OAuth — verified in [[feature-g-auth]] auth service.
- Apify HarvestAPI — through [[apps/api/src/adapters/apify.ts]] for [[feature-linkedin-sync]].
- LLM providers — through [[apps/api/src/adapters/ai.ts]] for tailoring features.

---

## Frontend

[[web]] consumes this API via the inferred tRPC client (`AppRouter` exported from [[apps/api/src/trpc/router.ts]]) plus a small set of typed `fetch` helpers for `/upload/*`. The client lives at [[apps/web/lib/trpc/client.ts]] (with provider [[apps/web/lib/trpc/Provider.tsx]] and link config [[apps/web/lib/trpc/links.ts]]); a server-side helper at [[apps/web/lib/trpc/server.ts]] is used inside server components (notably the auth gate at [[apps/web/app/(protected)/layout.tsx]]).

Procedures consumed by [[web]]:

| Domain | Procedures | Web call site (examples) |
|---|---|---|
| auth | `auth.me`, `auth.googleSignIn`, `auth.signOut` | [[apps/web/hooks/useAuth.ts]] · [[apps/web/features/auth/components/GoogleSignInButton.tsx]] |
| resume | `resume.list`, `resume.get`, `resume.getByUploadId`, `resume.status`, `resume.update`, `resume.delete` | [[apps/web/features/resumes/components/ResumeList.tsx]] · [[apps/web/hooks/useResumeStatus.ts]] · [[apps/web/features/resumes/components/ResumeEditor.tsx]] |
| tailor | `tailor.resume` (resume router), `tailor.coverLetter` (cover-letter router) | [[apps/web/features/resumes/components/TailorDialog.tsx]] · [[apps/web/features/cover-letters/components/CoverLetterEditor.tsx]] |
| interviewQa | `interviewQa.generate`, `interviewQa.list` | [[apps/web/features/interview-qa/components/QaTabs.tsx]] |
| concepts | `concepts.extract`, `concepts.list` | [[apps/web/features/concept-topics/components/TopicList.tsx]] |
| jobs | `jobs.create`, `jobs.list`, `jobs.get`, `jobs.delete`, `jobs.attachArtifact` | [[apps/web/features/jobs/components/JobForm.tsx]] · [[apps/web/features/jobs/components/JobList.tsx]] |
| linkedin | `linkedin.sync` | [[apps/web/features/linkedin-sync/components/LinkedInUrlForm.tsx]] |

Raw `fetch` (non-tRPC):

- `POST /upload/resume` — multipart, used by [[apps/web/hooks/useUpload.ts]] for [[feature-upload-pdf]].
- `POST /upload/cover-letter` (future).

See [[web-arch]] for the client-side wiring; [[web-infra]] for the cookie / CORS coordination.

---

## Backend

### Composition root

[[apps/api/src/index.ts]] constructs:

```
Hono app
├── middleware: cors → request-id → error-normaliser → auth (optional) → rate-limit
├── /health                       (Hono GET)
├── /upload/*                     (Hono routes, multipart, auth required)
└── /trpc/*                       (tRPC fetch handler bound to context factory)
```

Exports `{ fetch, queue? }` — only `fetch` is used in [[api]]; the `queue` handler lives in [[pdf-parser-app]].

### tRPC layer

- [[apps/api/src/trpc/context.ts]] builds context: `{ env, user?, db, kv, r2, queue }`.
- [[apps/api/src/trpc/trpc.ts]] declares `t`, `publicProcedure`, `protectedProcedure` (auth check), `rateLimitedProcedure` (wraps with [[tool-hono-rate-limiter]]-equivalent KV check).
- [[apps/api/src/trpc/router.ts]] merges per-feature routers:
  - `auth` → [[feature-g-auth]]
  - `resume` → upload status, list, get, delete + tailoring entrypoints
  - `tailor` → [[feature-tailor-resume]] + [[feature-tailor-cover-letter]]
  - `interviewQa` → [[feature-interview-qa]]
  - `concepts` → [[feature-concept-topics]]
  - `jobs` → [[feature-jobs]]
  - `linkedin` → [[feature-linkedin-sync]]

### Middleware stack

| Middleware | Layer | Notes |
|---|---|---|
| CORS | Hono | Allow [[web]] origin per env. |
| Request-id | Hono | [[tool-nanoid]]-generated, propagated to logs and tRPC ctx. |
| Error normaliser | Hono | Maps thrown errors → JSON error body; tRPC has its own formatter that reads from this. |
| Auth | Hono + tRPC | Verifies session JWT (Web Crypto), attaches `user` to ctx. tRPC variant via `protectedProcedure`. See [[apps/api/src/middleware/auth.ts]]. |
| Rate limit | Hono + tRPC | [[tool-hono-rate-limiter]] for Hono routes; KV-keyed counters in tRPC for per-procedure limits. See [[apps/api/src/middleware/rate-limit.ts]]. |
| Zod validation | Hono | [[tool-hono-zod-validator]] on all `/upload/*` bodies/queries. tRPC inputs are Zod natively. |

### Feature module layout

Every feature folder under [[apps/api/src/features/]] looks like:

```
features/<name>/
├── router.ts          # tRPC router OR Hono routes (upload only)
├── service.ts         # business logic; orchestrates repo + adapters
├── repository.ts      # Drizzle queries; only place that imports schema
├── schema.ts          # Zod input/output types + Drizzle table refs
└── strategies/        # Strategy pattern impls (where applicable)
    ├── index.ts       # Strategy interface + registry
    └── *.ts           # individual strategies
```

Rules:

- Routers never import repositories. They call services.
- Services own transactions and choose strategies.
- Repositories return domain types (Zod-inferred), never Drizzle row types directly.
- Strategies are pure functions of `(input, ctx) → output`; selected by string key on a registry.

Features that use the **Builder pattern** today:

- `resume` — `ResumeBuilder` is the canonical assembly point for Resume JSON. Used by [[feature-tailor-resume]] (seed builder from base Resume, apply Strategy-produced edit set, `.build()` for a Zod-validated tailored Resume) and by [[feature-linkedin-sync]] (Apify normaliser pushes fields into the same builder so output matches [[feature-resume-parse]] byte-for-byte). Lives at [[apps/api/src/features/resume/builder.ts]] (planned; same module re-exported across [[api]] and [[pdf-parser-app]] via the shared resume package — single source of truth alongside [[apps/pdf-parser/src/features/resume/builder.ts]]).

Builder sits **alongside** Strategy + Adapter + Repository — it does not replace them. Strategy decides edits; Adapter wraps external IO; Builder assembles + validates output; Repository persists.

Features that use the **Strategy pattern** today:

- `resume` — `TailorStrategy` for [[feature-tailor-resume]] (`ats-keyword` / `narrative` / `concise`).
- `cover-letter` — `CoverLetterStrategy` for [[feature-tailor-cover-letter]].
- `interview-qa` — `InterviewQaStrategy` for [[feature-interview-qa]] (`behavioural` / `technical` / `system-design`).
- `linkedin-sync` — bridges to `ParsingStrategy` registry that lives in [[pdf-parser-app]] (the api side picks which variant to enqueue).

### Repository pattern

[[apps/api/src/db/client.ts]] returns a per-request Drizzle instance bound to `env.DB`. Repositories accept this client (for transaction composition) and a `userId` where relevant. Example shape:

```ts
export class ResumeRepository {
  constructor(private db: DrizzleD1) {}
  insert(input: NewResume): Promise<Resume> { ... }
  getById(userId: string, id: string): Promise<Resume | null> { ... }
  // No raw SQL. No exposed select query builders.
}
```

No code outside `repository.ts` imports from [[apps/api/src/db/schema.ts]] except [[apps/api/drizzle.config.ts]].

### Adapter layer

| Adapter | File | Wraps |
|---|---|---|
| R2 | [[apps/api/src/adapters/r2.ts]] | `env.R2_BUCKET` get/put/delete with key conventions. |
| AI | [[apps/api/src/adapters/ai.ts]] | [[tool-ai-sdk]] `generateText` / `generateObject` with model selection from env. |
| Apify | [[apps/api/src/adapters/apify.ts]] | HTTP client for HarvestAPI; handles polling, retries, secret. |
| Queue producer | [[apps/api/src/queue/producer.ts]] | Typed `enqueuePdfParse(msg: PdfParseJob)` — Zod-validates before `env.QUEUE_PRODUCER.send`. |

Feature code never imports `ai`, the R2 binding, or `fetch('https://api.apify.com')` directly.

### Endpoints

- `GET /health` — returns `{ ok: true, env, version }`. No auth.
- `POST /upload/resume` — multipart PDF upload. Auth required. Validates size + mime, writes to R2, inserts upload row, enqueues `PdfParseJob`. Returns `{ uploadId }`.
- `POST /upload/cover-letter` (future) — same shape for cover-letter PDFs (if user uploads existing).
- `/trpc/*` — everything else.

### Queue producer

[[apps/api/src/queue/producer.ts]] is the only place that calls `env.QUEUE_PRODUCER.send`. It validates the message against the shared Zod `PdfParseJob` schema before send. Failure to send is propagated as an error; the upload row is rolled back to `failed_to_enqueue` for visibility.

---

## Cloud / Infra

See [[api-infra]] for bindings, env vars, secrets, and deploy.

---

## Apps

This document scopes [[api]]. Sibling: [[pdf-parser-app]] (architecture: [[pdf-parser-arch]]). Consumer: [[web]].

---

## Core Features

- [[feature-g-auth]]
- [[feature-upload-pdf]]
- [[feature-tailor-resume]]
- [[feature-tailor-cover-letter]]
- [[feature-interview-qa]]
- [[feature-concept-topics]]
- [[feature-jobs]]
- [[feature-linkedin-sync]]

---

## Constraints / Decisions

1. **Hono is the host. tRPC is mounted.** Not the other way round — keeps `/upload/*`, `/health`, OpenAPI cleanly addressable.
2. **No raw SQL.** Period. PR-blocking.
3. **Feature folders are leaves.** Features never import from sibling features' internals; only via service entry points re-exported through `features/<name>/index.ts`.
4. **Strategies are registries, not switches.** Adding a tailoring mode means adding a file + registering — never editing a switch.
5. **All boundaries Zod-validated.** Including queue producer outputs (matching the consumer's Zod schema for the same message).
6. **JWT via Web Crypto.** No `jsonwebtoken` Node lib.
7. **One Cloudflare Worker per app, one bundle.** Don't split [[api]] into per-feature Workers; module-level isolation is sufficient.

---

## Risks / Gotchas

- **tRPC error formatter must serialise Zod errors** so [[web]] can render field-level messages — easy to forget.
- **Edge runtime CPU limits** — synchronous LLM calls in tailoring routes can approach the wall-clock; consider streaming responses for long tailorings.
- **Auth middleware ordering** — must run after CORS preflight handling; otherwise OPTIONS requests get 401s.
- **Queue dispatch + DB write** must be ordered carefully: insert row → enqueue → update row with queue ack? In practice: insert row as `queued`, then enqueue; on enqueue failure, mark `failed_to_enqueue` and return 500.
- **Adapter leakage.** It's tempting in a hurry to call `env.R2_BUCKET` directly from a service. Don't. Code review must catch.
- **Drizzle + D1 transactions** are limited; design repositories assuming single-statement atomicity unless explicitly using `db.batch`.
