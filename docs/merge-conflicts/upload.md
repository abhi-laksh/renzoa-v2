---
title: feat/upload rebase onto main
status: RESOLVED (Option B applied — staged, not committed)
updated: 2026-05-11
tags: [merge-conflict, rebase, upload, api]
---

# feat/upload rebase onto main

## Summary

`feat/upload` (commit `1279bf3 :sparkles: feat(api): add upload feature`) was branched
from `bc41cec` (":sparkles: feat(root): added auth, otp"). At that base, the API used
**OpenAPIHono + better-auth + a richly-structured tree** (`auth/`, `resume/`, `queue/`,
`common/constants.ts`, `db/index.ts`, `db/auth-schema.ts`, `lib/storage/r2.ts`,
`lib/better-auth/`, `lib/parser/`, `lib/otp/`, `docs/`, `health/`, etc.).

Main has since moved to a **completely different architecture** at `eb98e05`:

- tRPC (`trpc/router.ts`, `trpc/context.ts`, `trpc/trpc.ts`) instead of OpenAPIHono.
- `features/auth/` (Google OAuth + JWT) instead of `auth/` (better-auth + OTP).
- `db/client.ts` + minimal `users`-only schema instead of `db/index.ts` +
  `auth-schema.ts` + resume/section tables.
- `adapters/kv.ts`, `middleware/{auth,error}.ts` are new.
- The entire `auth/`, `resume/`, `queue/`, `common/`, `lib/storage/`, `lib/better-auth/`,
  `lib/otp/`, `lib/parser/`, `docs/`, `health/`, `db/index.ts`, `db/auth-schema.ts`
  trees have been **removed** on main.

The upload feature commit modifies seven files that no longer exist (or have been
totally rewritten) on main, and depends on dozens more (auth service, better-auth,
common constants/utils/middlewares/openapi, queue consumer, resume service, etc.)
that have all been deleted on main.

**This is not a mechanical conflict — it is an architectural divergence.**
A safe automated resolution is not possible. Decision required from the user
before any conflict markers are touched.

## State (rebase, conflicted files)

Rebase in progress in worktree `/Users/user/Personal/renzoa-v2-upload`:

```
pick 1279bf3 :sparkles: feat(api): add upload feature   ← REBASE_HEAD
onto eb98e05 :sparkles: feat(root): added task json     ← HEAD (new base)
```

In rebase semantics here, "ours" = new base (main / `eb98e05`), "theirs" =
upload commit being replayed.

Unmerged paths:

| Status | File |
| ------ | ---- |
| DU | `apps/api/src/common/constants.ts` |
| DU | `apps/api/src/db/index.ts` |
| UU | `apps/api/src/db/schema.ts` |
| UU | `apps/api/src/index.ts` |
| DU | `apps/api/src/lib/storage/r2.ts` |
| DU | `apps/api/src/queue/consumer.ts` |
| DU | `apps/api/src/resume/resume.service.ts` |

`DU` = deleted by us (main deleted it), modified by them (upload commit edited it).

Already staged as new from the upload commit (no conflict):

- `apps/api/src/upload/{upload.dto,upload.repository,upload.route,upload.schema,upload.service}.ts`
- `apps/api/src/upload/tests/{upload.route.test,upload.service.test}.ts`
- `apps/api/src/lib/pdf.ts`
- `apps/api/src/queue/handlers/pdf-parse.ts`
- `apps/api/src/queue/schema.ts`

## Per-file analysis

### apps/api/src/common/constants.ts

- **Ours (main `eb98e05`)**: file deleted (entire `common/` tree removed; main uses
  per-feature constants or none).
- **Theirs (upload commit)**: added `UPLOAD_PATHS` and `UPLOAD_LIMITS` exports
  (+11 lines) to an existing constants file that defined `RESUME_LIMITS`,
  `AUTH_PATHS`, `ERROR_CODES`, etc.
- **Resolution**: NEEDS HUMAN REVIEW.
  - Option A — adopt upload stack: restore the full `common/constants.ts` from
    `bc41cec` and apply the upload patch on top. Requires bringing back the
    surrounding constants the file references (`RESUME_LIMITS`, `AUTH_PATHS`,
    `ERROR_CODES`) and the consumers (auth, resume, middlewares).
  - Option B — port upload to main: create a new minimal constants file holding
    only `UPLOAD_PATHS`, `UPLOAD_LIMITS`, and any `ERROR_CODES` the upload code
    references, and rewrite upload code to no longer import unrelated constants.

### apps/api/src/db/index.ts

- **Ours (main)**: deleted. Main uses `apps/api/src/db/client.ts` with
  `createDb(d1: D1Database): DrizzleD1` and `schema` is imported as `* as schema`.
- **Theirs (upload commit)**: 3-line edit — added `uploads` to the
  `import { ... } from "./schema"` and registered it in the drizzle `schema`
  object. Existing file also imports `auth-schema` (`accounts, sessions, users,
  verifications`) which does not exist on main.
- **Resolution**: NEEDS HUMAN REVIEW.
  - Option A — adopt upload stack: restore `db/index.ts` from `bc41cec` and apply
    the upload patch; either remove `db/client.ts` or reconcile both APIs.
  - Option B — port upload to main: route the new `uploads` table through
    `db/client.ts` (it auto-picks up exports from `db/schema.ts`, so no code
    change to `db/client.ts` is needed) and update upload code to import from
    `../db/client` instead of `../db/index`.

### apps/api/src/db/schema.ts (UU)

- **Ours (main)**: defines only a `users` table (custom shape: `googleSub`, `email`,
  `name`, `picture`, `createdAt`/`updatedAt` as plain integer epoch). Exports
  `UserRow`, `NewUserRow`. No `auth-schema.ts` import.
- **Theirs (upload commit, atop bc41cec)**: defines `healthcheck`,
  `resumeSections`, `resumes` tables that reference `users` imported from
  `./auth-schema`. The upload patch adds a new `uploads` table that also
  references `users` from `./auth-schema` with `onDelete: "cascade"`,
  `created_at`/`updated_at` as `timestamp_ms`, and a CHECK constraint on `status`.
- **Resolution**: NEEDS HUMAN REVIEW.
  - The `users` table identity is incompatible: main owns the `users` table with
    a different schema and via a different file (no `auth-schema.ts`). The
    upload `uploads.userId` FK should point at main's `users.id`.
  - Mechanical "union" is unsafe: pulling in `resumes`/`resumeSections`/`healthcheck`
    would silently re-introduce the resume feature with no service code on main
    to back it. Either pull the full resume feature in (Option A) or include only
    the `uploads` table and rewire the FK (Option B).

### apps/api/src/index.ts (UU)

- **Ours (main)**: `Hono<{Bindings: Env}>` with `errorMiddleware`, CORS, a
  `/health` handler, and a single `/trpc/*` catch-all using
  `fetchRequestHandler` with `appRouter`.
- **Theirs (upload commit)**: `OpenAPIHono<AppEnv>` with CORS, `createRateLimiter`,
  `globalErrorHandler`, `globalNotFoundHandler`, `queueConsumer` export, and
  `app.route()` calls for `createAuthRouter()`, `createResumeRouter()`,
  `createDocsRouter()`, `createHealthRouter()`, plus the new
  `app.route(UPLOAD_PATHS.basePath, createUploadRouter())` and an addition to
  the rate-limiter `skip` predicate for `UPLOAD_PATHS.basePath`.
- **Resolution**: NEEDS HUMAN REVIEW.
  - A simple union is not possible — the two `index.ts` files use different Hono
    factories (`Hono` vs `OpenAPIHono`), different env types (`Env` vs `AppEnv`),
    different router registration conventions, and different middleware stacks.
  - Option A — adopt upload stack: replace main's `index.ts` with the bc41cec+upload
    version. Drops tRPC entirely.
  - Option B — port upload to main: expose upload as a tRPC procedure
    (`uploads.create`) instead of an OpenAPIHono `/upload/resume` route. Multipart
    upload is awkward over tRPC; alternative is to keep `index.ts` on Hono and
    add `app.route("/upload", createUploadRouter())` *alongside* the `/trpc/*`
    handler, but then `createUploadRouter` needs to be rewritten to not depend on
    better-auth / common constants / `createDb(env)` (use `createDb(env.DB)` and
    main's `verifySession`/JWT auth instead).

### apps/api/src/lib/storage/r2.ts

- **Ours (main)**: deleted. Main has no R2 helper module.
- **Theirs (upload commit)**: added `uploadFileKey(userId, uploadId)` to an
  existing file that also defines `resumeFileKey` and the upload/download/delete
  helpers used by the resume feature.
- **Resolution**: NEEDS HUMAN REVIEW.
  - Option A — adopt upload stack: restore the file from `bc41cec` and apply the
    patch.
  - Option B — port upload to main: create a new minimal `lib/storage/r2.ts`
    that exports only the helpers upload code actually needs
    (`uploadFileKey`, `uploadFile`, etc.).

### apps/api/src/queue/consumer.ts

- **Ours (main)**: deleted. Main has no Cloudflare Queue consumer wiring.
- **Theirs (upload commit)**: edits the existing consumer to add a `pdf-parse`
  variant to `QueueJob`, a type guard `isPdfParseJob`, and a dispatch arm
  calling `handlePdfParse`. Also keeps the existing `parse-resume` arm.
- **Resolution**: NEEDS HUMAN REVIEW.
  - Option A — adopt upload stack: restore consumer from `bc41cec` and apply
    the patch (also requires re-adding the queue binding wiring in `index.ts`
    and `wrangler.toml`).
  - Option B — port upload to main: create a new minimal consumer with only
    the `pdf-parse` arm. Will also need queue binding configured in `wrangler.toml`.

### apps/api/src/resume/resume.service.ts

- **Ours (main)**: deleted. Main has no resume feature.
- **Theirs (upload commit)**: 9-line edit — moves `sniffPdf` out of
  `resume.service.ts` and imports it from the new `../lib/pdf` module instead.
- **Resolution**: NEEDS HUMAN REVIEW.
  - Option A — adopt upload stack: restore the resume service from `bc41cec`
    and apply the patch.
  - Option B — port upload to main: **drop this change entirely** (`git rm` it).
    The `lib/pdf.ts` `sniffPdf` is already staged as a new file and the upload
    code uses it directly — the resume.service.ts edit is only relevant if
    resume.service.ts exists.

## Resolution plan

**No automatic resolution applied.** Conflicts left in place pending the user's
direction on the architectural question:

> Q: Should `main` adopt the entire OpenAPIHono + better-auth + resume + queue
> stack from `bc41cec` (and the upload feature on top of it), discarding the
> current tRPC + features/auth architecture? Or should the upload feature be
> ported to fit main's tRPC + minimal-Hono architecture?

### If Option A (adopt upload stack onto main)

1. `git rebase --abort`.
2. Either: (a) re-do main on top of `bc41cec`, or (b) merge `bc41cec` into main
   first as a separate commit (and reconcile `db/schema.ts`, `index.ts`, etc.
   to keep tRPC alongside or drop it).
3. Then replay `1279bf3` cleanly (will apply without conflicts).

### If Option B (port upload to main's architecture)

1. Stay in this rebase. Treat `1279bf3` as the source of *intent*; rewrite as
   needed for main's architecture:
   - `git rm` the DU files we are not bringing back:
     `apps/api/src/common/constants.ts`, `apps/api/src/db/index.ts`,
     `apps/api/src/lib/storage/r2.ts`, `apps/api/src/queue/consumer.ts`,
     `apps/api/src/resume/resume.service.ts`.
   - Rewrite `apps/api/src/db/schema.ts` as the union of main's `users` table
     + the new `uploads` table (rewire FK to main's `users.id`).
   - Rewrite `apps/api/src/index.ts` to keep main's tRPC + Hono setup and add
     either a tRPC `uploads` router or a Hono `/upload` route — with auth
     coming from main's `verifySession`, not better-auth.
   - Rewrite the staged upload files (`upload.route.ts`, `upload.service.ts`,
     `upload.repository.ts`, `upload.dto.ts`, `upload.schema.ts`) to:
     - import from `../db/client` (not `../db/index`),
     - drop better-auth / `common/constants` / `common/openapi` /
       `common/middlewares` / `common/utils` imports,
     - use main's auth/session shape,
     - use main's error response conventions.
   - Rewrite `apps/api/src/queue/handlers/pdf-parse.ts` and
     `apps/api/src/queue/schema.ts` for main's queue wiring (or `git rm` them
     if queue wiring is out of scope for this PR — then upload becomes a
     synchronous PDF parse).
   - Add queue/R2 bindings to `wrangler.toml` if not already present.
3. Stage everything and `git rebase --continue`.

## Risks / Follow-ups

- Whichever option is chosen, `wrangler.toml` will need updates: the upload
  feature requires `FILES` (R2 bucket) and `TASK_QUEUE` (Queue producer)
  bindings on `env.Bindings`. Not yet checked.
- The upload tests (`apps/api/src/upload/tests/*.test.ts`) are staged as-is and
  reference better-auth / common constants. They will fail under Option B until
  rewritten.
- `apps/api/src/lib/pdf.ts` exports `sniffPdf` — verify Option B doesn't need
  additional helpers from the old `lib/parser/pdf-parser.ts`.
- Migrations: a new `uploads` table requires a Drizzle migration. None is staged.
  Will need `pnpm db:generate` after schema resolution.
- `apps/api/src/upload/upload.route.ts` registers a rate limiter via
  `createRateLimiter` from `common/middlewares` — that module is deleted on
  main. Under Option B, rate limiting must be reimplemented or dropped.

## Status

**NEEDS HUMAN REVIEW — no files modified or staged for resolution.**
The rebase remains paused with the seven conflicts unresolved. Run
`git -C /Users/user/Personal/renzoa-v2-upload status` to see current state.

## Resolution applied

**Decision: Option B** — ported upload feature to main's tRPC + JWT + Google OAuth
architecture. The OpenAPIHono / better-auth / `common/` / `lib/{better-auth,otp,parser,storage}` /
`resume/` stack stays dropped on main. All conflicts resolved; changes staged
on the rebase but **not committed** (rebase still paused — do not
`git rebase --continue` without review).

Note: this worktree branched from `bc41cec` and main here does NOT use the
`@renzoa/db` package (no `packages/db` directory). Schema lives in
`apps/api/src/db/schema.ts` locally — uploads table was added there.

### Conflict resolutions

| File | Resolution |
| ---- | ---------- |
| `apps/api/src/db/schema.ts` | Rewritten — keeps main's `users` table; adds `uploads` table with FK to `users.id` (`onDelete: cascade`) and CHECK constraint on `status`. No `auth-schema.ts`, no `resumes`/`healthcheck`. |
| `apps/api/src/index.ts` | Took main's tRPC entry. Added `queue` export wired to new `queueConsumer`. CORS / single `/trpc/*` handler kept verbatim. |
| `apps/api/src/common/constants.ts` | `git rm`. UPLOAD constants inlined as `UPLOAD_MAX_FILE_SIZE_BYTES` in `features/upload/schema.ts`. ERROR_CODES dropped — TRPCError carries codes/messages directly. |
| `apps/api/src/db/index.ts` | `git rm`. Replaced by main's `db/client.ts` which exposes `createDb`/`DrizzleD1`. |
| `apps/api/src/lib/storage/r2.ts` | `git rm`. Minimal `apps/api/src/adapters/r2.ts` created with only the helpers upload needs (`uploadFileKey`, `uploadFile`, `downloadFile`, `deleteFile`) — matches main's `adapters/` convention. `resumeFileKey` dropped (no resume feature). |
| `apps/api/src/queue/consumer.ts` | Rewritten as a minimal pdf-parse-only consumer (no `parse-resume`, no `common/types`); uses `Env` from `trpc/context`. |
| `apps/api/src/resume/resume.service.ts` | `git rm`. Resume feature absent from main; `sniffPdf` already lives in `lib/pdf.ts` and is consumed directly by the upload service. |

### Files written (new feature, tRPC arch)

- `apps/api/src/features/upload/router.ts` — tRPC router with `upload.resume` `protectedProcedure`. Multipart not possible over tRPC; payload is a `fileBase64` field plus `fileName` / `contentType`. Pre-decodes base64 in the procedure, applies the size guard before calling the service.
- `apps/api/src/features/upload/service.ts` — pure function `uploadResumePdf(args, deps)` using `TRPCError` instead of `APIError`. Same H3 sniff-first / FILE_TOO_LARGE / INVALID_FILE_TYPE / queue-fail (`failed_to_enqueue` + R2 cleanup) semantics. Codes are carried as the `message` (BAD_REQUEST / INTERNAL_SERVER_ERROR is the tRPC code).
- `apps/api/src/features/upload/repository.ts` — class-based `UploadRepository` over `DrizzleD1`, mirrors `JobsRepository` style.
- `apps/api/src/features/upload/schema.ts` — zod input/output schemas + `UPLOAD_MAX_FILE_SIZE_BYTES`.
- `apps/api/src/features/upload/__tests__/service.test.ts` — rewritten ports of the original 16 service tests, asserting on `TRPCError` / `message` codes.
- `apps/api/src/features/upload/__tests__/router.test.ts` — new tests using `appRouter.createCaller(ctx)` (the canonical tRPC pattern, matches sibling `features/cover-letter/__tests__/*`). Covers happy path, userId propagation, UNAUTHORIZED, FILE_TOO_LARGE, INVALID_FILE_TYPE.

### Other changes

- `apps/api/src/trpc/context.ts` — extended `Env` with `FILES: R2Bucket` and `TASK_QUEUE: Queue<unknown>`; added `uploadRepo: UploadRepository` to `AppContext`; instantiates it in `createContext`.
- `apps/api/src/trpc/router.ts` — registered `upload: uploadRouter`.
- `apps/api/src/queue/handlers/pdf-parse.ts` — imports rewritten: `createDb` from `../../db/client`, `UploadRepository` from upload feature, `Env` from `trpc/context`. No more `common/types`.
- `apps/api/src/queue/schema.ts` — unchanged (no deps to fix).
- `apps/api/src/lib/pdf.ts` — unchanged (no deps).
- `apps/api/wrangler.jsonc` — added `r2_buckets[FILES]` and `queues.producers[TASK_QUEUE]` + `queues.consumers[renzoa-queue]` bindings.
- `apps/api/drizzle/0001_uploads.sql` — new migration for the `uploads` table (FK + CHECK + index).

### Rate limiting

The original route used `createRateLimiter` from the deleted `common/middlewares`.
This is **dropped**, not reimplemented. Re-introducing a rate limiter is a
follow-up; main has no rate limiter for any other procedure either.

### Things to verify before `git rebase --continue`

- [ ] `pnpm typecheck` / `pnpm test` on the worktree.
- [ ] R2 bucket name (`renzoa-files`) and queue name (`renzoa-queue`) match what's actually provisioned.
- [ ] Migration `0001_uploads.sql` is what `pnpm db:generate` would produce (regenerate if drift).
- [ ] Whether the API surface should be `upload.resume` (chosen) or `uploads.create` / `upload.create`.
- [ ] Whether base64 over tRPC is acceptable, or if a separate `/upload` Hono multipart route should be added alongside `/trpc/*`. (Base64 is ~33% bandwidth overhead; for 5MB cap → ~6.7MB wire size.)
- [ ] The DU `auth-schema.ts` import in `theirs` schema.ts is *not* restored — `users` is owned by main's `db/schema.ts` directly. Confirm this is intended.
- [ ] No commit was made; rebase is still paused at the `pick 1279bf3` step. The user should `git rebase --continue` (or amend the rebase ToDo) themselves.
