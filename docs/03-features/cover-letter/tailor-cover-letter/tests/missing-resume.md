---
id: "test-tailor-cover-letter-missing-resume"
type: "test"
name: "Tailor cover letter — missing/cross-user resume"
status: "ready"
test_type: "e2e"
summary: "Resume id absent or owned by a different user → NOT_FOUND, never FORBIDDEN. No row persisted."
keywords: ["cover-letter", "auth-scoping", "not-found", "edge-case"]
updated: "2026-04-29"
tags: ["test", "cover-letter", "edge-case"]
---

## Overview

Verifies the existence + authorization gate from [[ec-missing-resume]].

## What Is Being Tested

`tailor.coverLetter` resume lookup path in [[apps/api/src/features/cover-letter/service.ts]] using [[apps/api/src/features/resume/repository.ts]].

## Test Cases

- Unknown `resumeId` → 404, `code: "NOT_FOUND"`.
- `resumeId` owned by another user → 404, `code: "NOT_FOUND"` (no `FORBIDDEN`, no existence leak).
- Missing `jobId` similarly → 404 `NOT_FOUND`.

## Pass Criteria

Status 404 + `NOT_FOUND` for all three; no `cover_letters` row inserted.

## Failure Criteria

`FORBIDDEN`, 200 response, or row inserted.

## Setup / Preconditions

`startHarness()` seeds two users with separate resumes; tests use the primary user's session cookie against the other user's resume id.

## How to Run

`pnpm --filter api test -- features/cover-letter`

## Related Code

- [[apps/api/src/features/cover-letter/service.ts]]
- [[apps/api/src/features/resume/repository.ts]]
- [[apps/api/src/features/jobs/repository.ts]]

## Related Edge Case

[[ec-missing-resume]]

## Notes

Same auth-scoping pattern is reused by [[feature-tailor-resume]], [[feature-interview-qa]], [[feature-concept-topics]].
