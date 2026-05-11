---
id: "test-coverletter-list-get-update"
type: "test"
name: "coverLetter.list / get / update — auth-scoped CRUD"
status: "ready"
test_type: "e2e"
summary: "Read + update procedures honor userId scoping; cross-user access returns NOT_FOUND."
keywords: ["cover-letter", "list", "get", "update", "auth-scoping"]
updated: "2026-04-29"
tags: ["test", "cover-letter"]
---

## Overview

Asserts `coverLetter.{list,get,update}` enforce per-user isolation and Zod constraints.

## What Is Being Tested

Procedures in [[apps/api/src/features/cover-letter/router.ts]] backed by [[apps/api/src/features/cover-letter/repository.ts]].

## Test Cases

- `list` returns only rows owned by the calling user; second user sees `[]`.
- `get` with another user's id → 404 `NOT_FOUND`.
- `update` rewrites `body` for the owner.
- `update` from a different user → 404 `NOT_FOUND` (no row mutated).
- `update` with `body` length > `MAX_BODY_CHARS` (8000) → 400 `BAD_REQUEST` (Zod).

## Pass Criteria

All assertions hold.

## Failure Criteria

Cross-user read or write succeeds; oversized body accepted.

## Setup / Preconditions

`startHarness()` seeds two distinct users with their own session cookies.

## How to Run

`pnpm --filter api test -- features/cover-letter`

## Related Code

- [[apps/api/src/features/cover-letter/router.ts]]
- [[apps/api/src/features/cover-letter/repository.ts]]

## Related Task

[[task-persist-cover-letter]]

## Notes

—
