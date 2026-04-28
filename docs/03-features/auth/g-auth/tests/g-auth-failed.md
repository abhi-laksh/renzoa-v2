---
id: "test-g-auth-failed"
type: "test"
name: "Auth middleware rejects bad / missing session tokens"
status: "draft"
test_type: "integration"
summary: "Calling a protected tRPC procedure with no / tampered / expired session token returns UNAUTHORIZED."
keywords: ["auth", "middleware", "negative"]
updated: "2026-04-26"
tags: ["test", "auth"]
---

## Overview

Verifies the middleware side of [[task-issue-session]].

## What Is Being Tested

[[apps/api/src/middleware/auth.ts]] and `protectedProcedure` in [[apps/api/src/trpc/trpc.ts]].

## Test Cases

- No `Authorization` header → `UNAUTHORIZED`.
- Tampered token → `UNAUTHORIZED`.
- Expired token → `UNAUTHORIZED`.
- Valid token → procedure runs and `ctx.user` populated.

## Pass Criteria

Only the valid case proceeds; the rest reject pre-procedure.

## Failure Criteria

Any invalid token reaches procedure code.

## Setup / Preconditions

A protected dummy tRPC procedure for the test.

## How to Run

`pnpm --filter api test -- middleware/auth`

## Related Code

- [[apps/api/src/middleware/auth.ts]]
- [[apps/api/src/trpc/trpc.ts]]

## Related Task

[[task-issue-session]]

## Notes

—
