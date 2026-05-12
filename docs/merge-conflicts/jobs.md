# feat/jobs ↔ main merge conflict

## Summary

Merging `main` (MERGE_HEAD = `3510fcd`, which brings PR #7 pdf-parser-app and
PR #9 cover-letter on top of the auth/task-json work) into `feat/jobs`
(HEAD = `2781651`, the jobs CRUD feature with vitest integration tests).

The two sides touched the same shared scaffolding (db schema, trpc router /
context, drizzle migrations, package.json, vitest config, db client) plus a
handful of feature-exclusive files. On inspection of the worktree, all
text-level conflicts have already been resolved by union; every previously
conflicted file is now staged and contains no `<<<<<<<`/`=======`/`>>>>>>>`
markers (verified via `git grep <<<<<<<` returning empty).

No commit has been made — the merge remains staged for human review per
instructions.

## State

- merge in progress: yes (`.git/worktrees/renzoa-v2-jobs/MERGE_HEAD` =
  `3510fcdb0ee4f63d45256f01feed679c7eaf1a73`)
- conflicted files (now resolved + staged):
  - `apps/api/drizzle/0001_jobs.sql`
  - `apps/api/package.json`
  - `apps/api/src/db/client.ts`
  - `apps/api/src/db/schema.ts`
  - `apps/api/src/features/jobs/repository.ts`
  - `apps/api/src/features/jobs/schema.ts`
  - `apps/api/src/features/jobs/service.ts`
  - `apps/api/src/trpc/context.ts`
  - `apps/api/src/trpc/router.ts`
  - `apps/api/vitest.config.ts`
- unmerged files remaining: none (`git diff --diff-filter=U` empty)
- auto-merged / added-by-theirs files (kept as-is from main):
  - `.vscode/tasks.json`
  - `apps/api/src/adapters/ai.ts`
  - `apps/api/src/features/cover-letter/**` (router, service, repo, schema,
    strategies, tests)
  - `apps/api/src/features/resume/repository.ts`
  - `apps/api/src/features/tailor/router.ts`
  - `apps/api/src/test/{harness,sql}.ts`
  - `apps/pdf-parser/**` (entire new worker app)
  - `packages/db/**` (new shared db package)
  - `pnpm-workspace.yaml`
  - `docs/03-features/cover-letter/**`
- unstaged: `pnpm-lock.yaml` (regenerated; leave for user to refresh with
  `pnpm install`)

## Per-file analysis

### apps/api/src/db/schema.ts
- Ours (feat/jobs): exported `jobs` table locally with `users` foreign key.
- Theirs (main): refactored to re-export from new `@renzoa/db/schema`
  workspace package, which now owns `users`, `uploads`, `resumes`, `jobs`,
  `coverLetters`.
- Resolution: take theirs (re-export). The `jobs` table definition was
  hoisted verbatim into `packages/db/src/schema.ts` and includes the same
  columns + `jobs_user_created_idx` from ours. Union is preserved at the
  package level, not at this file.

### apps/api/src/db/client.ts
- Ours: local `createDb` factory for D1 + drizzle.
- Theirs: re-export from `@renzoa/db/client`.
- Resolution: take theirs. The factory was moved to the shared package; API
  consumers keep the same import path.

### apps/api/src/trpc/router.ts
- Ours: `appRouter = router({ auth, jobs })`.
- Theirs: `appRouter = router({ auth, tailor, coverLetter })`.
- Resolution: union — `{ auth, jobs, tailor, coverLetter }`. Confirmed in
  current file.

### apps/api/src/trpc/context.ts
- Ours: added `JobsRepository` (and `artifactsRepo`) to `AppContext`.
- Theirs: added `ai?: AiAdapter` and tailor/cover-letter touchpoints (via
  router only; context fields minimal).
- Resolution: union — context now wires `authRepo`, `jobsRepo`,
  `artifactsRepo`, optional `ai`, plus the `MAX_JD_BYTES` env var from jobs.
  `createContext` instantiates jobs repos; cover-letter/tailor read repos
  on demand inside their routers.

### apps/api/package.json
- Ours: added `nanoid`, `zod`, `vitest`, `better-sqlite3`, `supertest`,
  test scripts.
- Theirs: added workspace dep `@renzoa/db: workspace:*`, kept hono/trpc/
  drizzle versions.
- Resolution: union — final file has `@renzoa/db` + `nanoid` + `zod` in
  deps, and the full test devDep set + `test`/`test:watch` scripts.

### apps/api/drizzle/0001_jobs.sql
- Ours: `CREATE TABLE jobs (...)` + index.
- Theirs (main brought in cover-letter migration 0001? or no migration —
  cover-letter relies on shared package schema and presumably a different
  migration file).
- Resolution: keep ours (jobs table + index). Cover-letter table creation
  is not present in this file post-merge; if main introduces a separate
  `0001_*.sql` or `0002_*.sql` for `cover_letters`, that file is unaffected
  by this conflict. **NEEDS HUMAN REVIEW**: confirm there is no clashing
  drizzle file numbering with cover-letter's migration and that
  `cover_letters` table has a corresponding migration somewhere (otherwise
  `db:migrate` will fail). The shared schema in `packages/db` is the source
  of truth, but drizzle still needs a migration emitted. May need to run
  `pnpm --filter api db:generate` to refresh.

### apps/api/src/features/jobs/{repository,schema,service}.ts
- Ours: full implementation of jobs feature.
- Theirs: file did not exist on main (jobs is exclusive to feat/jobs).
- Resolution: keep ours. The "modification" recorded by git is just
  because main may have touched neighboring import paths — content is
  feat/jobs-owned.

### apps/api/vitest.config.ts
- Ours: introduced this file with `include: ["src/**/*.test.ts"]`,
  node env.
- Theirs: also added vitest config (cover-letter tests).
- Resolution: union — `include: ["src/**/*.test.ts"]` already catches both
  jobs and cover-letter tests; node env is compatible with both.

## Resolution plan

1. Leave all currently-staged files staged (they are already a clean union
   merge with no markers).
2. Do NOT stage `pnpm-lock.yaml`. The user should run `pnpm install` at the
   repo root to regenerate it deterministically after reviewing the merge.
3. Do NOT commit. User must verify, then run `git commit` to conclude the
   merge with the prepared `MERGE_MSG`.

## Risks / Follow-ups

- `pnpm-lock.yaml` is dirty — must be regenerated with `pnpm install`
  before pushing, otherwise CI install will drift.
- Drizzle migration coverage for the new `cover_letters` table needs
  verification — see "NEEDS HUMAN REVIEW" under `0001_jobs.sql`. Likely
  resolution: run `pnpm --filter api db:generate` to emit a new
  `0002_cover_letters.sql` (or similar) from the shared schema.
- `apps/api/src/trpc/context.ts` does not instantiate the AI adapter even
  though `ai?: AiAdapter` is part of the type. Cover-letter/tailor routers
  must construct their own or this should be wired in `createContext` —
  confirm with the cover-letter feature spec.
- `apps/api/src/db/{schema,client}.ts` are now thin re-export shims. Any
  code on feat/jobs that imported from these paths continues to work, but
  drizzle-kit config (if it points at `apps/api/src/db/schema.ts`) should
  follow through the re-export — verify `drizzle.config.ts`.
- No tests were run as part of this resolution; user should run
  `pnpm --filter api test` and `pnpm --filter pdf-parser test` after
  `pnpm install`.
