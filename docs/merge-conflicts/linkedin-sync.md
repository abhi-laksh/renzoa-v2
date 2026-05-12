---
created: 2026-05-11
branch: feat/linkedin-sync
base: main
status: resolved
---

# feat/linkedin-sync ↔ main merge conflict

## Summary

Merge of `main` into `feat/linkedin-sync`. `main` had advanced significantly
since the branch forked, picking up two large feature merges:

- `feat/pdf-parser-app` (PR #7): new `apps/pdf-parser` Cloudflare Worker, plus
  a new shared `packages/db` workspace package and a redesigned `resumes`
  table (drops `source` column, renames `data`→`json`, uniqueness on
  `uploadId` instead of `(userId,uploadId)`).
- `feat/cover-letter` (PR #9): new `apps/api/src/features/cover-letter` and
  `apps/api/src/features/tailor` trees, new tRPC routers, an `AiAdapter`
  context field, a shared `src/test/harness.ts`, and the vitest `include`
  glob widened to `src/**/*.test.ts`.

`feat/linkedin-sync` (2 commits: `c6ac62b` linkedin sync impl + `c8cb7c2`
pnpm workspace tweak) only touched the linkedin-sync feature, plus the
inevitable shared scaffolding (db schema, tRPC router, drizzle migration,
package.json, vitest config, db/client).

All conflicts were resolved before this doc was written. `git status`
reports "All conflicts fixed but you are still merging" and
`git diff --name-only --diff-filter=U` is empty.

## State (conflicted / auto-merged files)

### Resolved & staged (shared scaffolding — UNION / refactored)

- `apps/api/src/db/schema.ts` — replaced with `export * from "@renzoa/db/schema"`.
- `apps/api/src/db/client.ts` — replaced with `export { createDb, type DrizzleD1 } from "@renzoa/db/client"`.
- `apps/api/drizzle/0001_resumes.sql` — took `main`'s new shape (drops `source`,
  renames `data`→`json`, switches unique index to `uploadId`).
- `apps/api/src/trpc/router.ts` — UNION: `auth`, `linkedin`, `tailor`, `coverLetter`.
- `apps/api/src/trpc/context.ts` — additive: adds optional `ai?: AiAdapter`.
- `apps/api/package.json` — adds `"@renzoa/db": "workspace:*"`.
- `apps/api/vitest.config.ts` — UNION of include globs: `["src/**/*.test.ts", "tests/**/*.test.ts"]`.

### Resolved & staged (linkedin-sync adapted to new schema)

- `apps/api/src/features/linkedin-sync/repository.ts` — `syntheticUploadIdFromHash`
  now takes `userId` and returns `linkedin:${userId}:${hash}` (required because
  `uploads.uploadId` is now globally unique, not per-user).
- `apps/api/src/features/linkedin-sync/service.ts` — passes `userId` to the
  synthetic id helper; drops the now-removed `source` argument from
  `resumeRepo.upsert`.
- `apps/api/tests/linkedin-sync.e2e.test.ts` — asserts new uploadId shape
  (`linkedin:${userId}:${hash}`), reads `rows[0].json` (not `.data`), drops
  the `source` assertion.

### Resolved & staged (main's resume repo refactor kept)

- `apps/api/src/features/resume/repository.ts` — kept `main`'s simpler shape
  where `ResumeRow` is the raw DB row type; `toResumeRow()` helper deleted;
  `findById` renamed to `getById`; `source` field dropped.

### Added from main (no conflict, kept as-is)

- `apps/api/src/adapters/ai.ts`
- `apps/api/src/features/cover-letter/**` (router, service, repository, schema, strategies, tests)
- `apps/api/src/features/jobs/repository.ts`
- `apps/api/src/features/tailor/router.ts`
- `apps/api/src/test/harness.ts`, `apps/api/src/test/sql.ts`
- `apps/pdf-parser/**` (whole new worker app)
- `packages/db/**` (new shared workspace package: `client.ts`, `schema.ts`, `index.ts`, `package.json`)
- `pnpm-workspace.yaml` (new — workspace globs `apps/*`, `packages/*`)
- `.vscode/tasks.json`
- `docs/03-features/cover-letter/**`

## Per-file analysis

### `apps/api/src/db/schema.ts`
- **Ours**: full inline drizzle definitions for `users` and `resumes`
  (with `source`, `data`, `(userId,uploadId)` unique).
- **Theirs**: re-export from `@renzoa/db/schema` (new shared package adds
  `uploads`, drops `source`, renames `data`→`json`, uniqueness on `uploadId`).
- **Resolution**: take theirs (`export * from "@renzoa/db/schema"`).
- **Rationale**: `main` introduces a shared `packages/db` consumed by both
  `apps/api` and `apps/pdf-parser`. Duplicating definitions would diverge
  the two consumers. linkedin-sync code is adapted instead.

### `apps/api/src/db/client.ts`
- **Ours**: local `drizzle(d1, { schema })` factory.
- **Theirs**: re-export from `@renzoa/db/client`.
- **Resolution**: take theirs.
- **Rationale**: matches the shared-package refactor above.

### `apps/api/drizzle/0001_resumes.sql`
- **Ours**: `source` column + `(user_id, upload_id)` unique.
- **Theirs**: no `source`, `json` column, `(upload_id)` unique.
- **Resolution**: take theirs.
- **Rationale**: must match `packages/db` schema for drizzle to behave.

### `apps/api/src/trpc/router.ts`
- **Ours**: `{ auth, linkedin }`.
- **Theirs**: `{ auth, tailor, coverLetter }` (no linkedin — branch never had it).
- **Resolution**: UNION → `{ auth, linkedin, tailor, coverLetter }`.
- **Rationale**: all four routers are independent surface area.

### `apps/api/src/trpc/context.ts`
- **Ours**: no `ai` field.
- **Theirs**: adds `ai?: AiAdapter` import + optional context field.
- **Resolution**: keep theirs (additive). linkedin-sync does not need it.
- **Rationale**: optional field, no impact on linkedin-sync.

### `apps/api/package.json`
- **Ours**: no `@renzoa/db`.
- **Theirs**: adds `"@renzoa/db": "workspace:*"`.
- **Resolution**: keep theirs.
- **Rationale**: required by the schema/client re-export.

### `apps/api/vitest.config.ts`
- **Ours**: `include: ["tests/**/*.test.ts"]`.
- **Theirs**: `include: ["src/**/*.test.ts", "tests/**/*.test.ts"]`.
- **Resolution**: take theirs (UNION).
- **Rationale**: cover-letter and pdf-parser tests live next to their source.

### `apps/api/src/features/linkedin-sync/repository.ts`
- **Ours**: `syntheticUploadIdFromHash(hash)` → `linkedin:${hash}`.
- **Theirs**: file does not exist on main.
- **Resolution**: adapted ours → `syntheticUploadIdFromHash(hash, userId)` returns `linkedin:${userId}:${hash}`.
- **Rationale**: under new schema, `uploads.uploadId` is globally unique
  (not per-user). Two users syncing the same LinkedIn URL would collide
  without namespacing by `userId`.

### `apps/api/src/features/linkedin-sync/service.ts`
- **Ours**: `upsert(userId, uploadId, resumeJson, "linkedin")`.
- **Theirs**: not present.
- **Resolution**: drop the `"linkedin"` source arg (column removed); pass
  `userId` into the synthetic id helper.
- **Rationale**: forced by new `ResumeRepository.upsert` signature and the
  removal of `resumes.source`.

### `apps/api/src/features/resume/repository.ts`
- **Ours**: had `toResumeRow()` JSON-decode helper, `findById`, `upsert` with
  `source`, conflict target `[userId, uploadId]`.
- **Theirs**: simpler — `ResumeRow` is raw DB row, `getById` (renamed), no
  `source`, conflict target `uploadId`.
- **Resolution**: take theirs.
- **Rationale**: matches new schema. Anything still calling `findById` or
  needing the old `ResumeRow` shape (with parsed `data`) on `feat/linkedin-sync`
  must be updated — see Risks below.

### `apps/api/tests/linkedin-sync.e2e.test.ts`
- **Ours**: asserts `rows[0].source === "linkedin"`, reads `rows[0].data`,
  expects `uploadId === "linkedin:${hash}"`.
- **Theirs**: file does not exist on main.
- **Resolution**: drop `source` assertion, read `rows[0].json`, assert
  `uploadId === "linkedin:${userId}:${hash}"`.
- **Rationale**: forced by schema rename and the new synthetic id format.

### `pnpm-workspace.yaml`
- **Ours**: (branch commit `c8cb7c2` adjusted pnpm workspace — content matched theirs).
- **Theirs**: new file with `apps/*`, `packages/*` globs.
- **Resolution**: kept (identical).
- **Rationale**: trivially compatible.

## Resolution plan

Already applied. All files staged via `git add`. No commit has been made —
left as a clean staged merge for human review.

If anything needs to change:

1. Re-open the conflicted file in the worktree.
2. Edit, then `git -C /Users/user/Personal/renzoa-v2-linkedin-sync add <file>`.
3. `git -C ... commit --no-edit` to complete the merge (only when the
   reviewer is happy — agent instruction was NOT to commit).

## Risks / Follow-ups

- **`ResumeRow` shape change**: on `feat/linkedin-sync` the old `ResumeRow`
  carried a parsed `data: ResumeJson` field. After merge, `ResumeRow` is the
  raw DB row (`json: string`). Any callsite that destructured `.data` or
  `.source` on a `ResumeRow` will break. linkedin-sync's own callsites were
  updated. Any future feature work on this branch must `JSON.parse(row.json)`
  explicitly. Grep for `\.data` and `\.source` on resume rows when touching
  this code.
- **Synthetic uploadId backfill**: if any rows were already written on a
  preview/dev environment with the old `linkedin:${hash}` shape, they will
  no longer be looked up by the new helper. Safe to ignore for fresh
  envs; otherwise a one-off migration is needed.
- **`@renzoa/db` install**: after checkout, run `pnpm install` so the new
  workspace symlink resolves. Otherwise TS will fail on the new
  `from "@renzoa/db/client"` re-exports.
- **No remaining conflict markers**: `git diff --name-only --diff-filter=U`
  is empty; `git ls-files -u` is empty. All 74 files staged cleanly.
- **Not committed**: per task instructions, the merge has not been
  concluded. `MERGE_HEAD` is still present.

---

## 2026-05-12 — Second merge: main (jobs PR #6) into feat/linkedin-sync

After PR #6 (`feat/jobs`) merged into `main`, `main` was merged into
`feat/linkedin-sync` again. Three conflicts, all resolved as UNION.

### Conflicts

- `apps/api/src/trpc/router.ts` — UNION:
  `{ auth, linkedin, jobs, tailor, coverLetter }`.
- `apps/api/src/trpc/context.ts` — UNION:
  - `Env`: keeps both `APIFY_TOKEN` (ours) and `MAX_JD_BYTES?` (theirs).
  - `AppContext`: adds `jobsRepo: JobsRepository` and
    `artifactsRepo: ArtifactsRepository` (from theirs) on top of ours.
  - Preserves `createContextFactory` + `ContextOverrides` (linkedin-sync's
    test-injection pattern); factory now instantiates the new jobs repos.
- `apps/api/tsconfig.json` — UNION of `compilerOptions.types`:
  `["@cloudflare/workers-types", "@cloudflare/vitest-pool-workers", "node", "vitest/globals"]`.

### Verification

- `pnpm install` from worktree root — OK (existing peer warnings, unchanged).
- `pnpm test` in `apps/api` — 4 files pass, 1 file (cover-letter e2e)
  reports 14 pre-existing failures (`Cannot read properties of undefined
  (reading 'data')`). These match the failure pattern flagged in the task
  as pre-existing; jobs tests pass.

### Commit & push

- Commit: `131c0d3` —
  `:twisted_rightwards_arrows: chore(api): merge main into feat/linkedin-sync (jobs)`.
- Pushed to `origin/feat/linkedin-sync` (`5a5bb3e..131c0d3`).
