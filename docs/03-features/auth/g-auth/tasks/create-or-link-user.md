---
id: "task-create-or-link-user"
type: "task"
name: "Upsert user by Google sub"
status: "planned"
priority: "p0"
summary: "On successful Google verification, find or create a `users` row keyed by `googleSub`. Surfaces an email-mismatch error if a different email is reused for the same sub."
assigned_to: ""
est: "0.5d"
breaking_change: false
decision: "Match on `googleSub`, not email — email can change on the Google side."
keywords: ["users", "upsert", "drizzle"]
updated: "2026-04-26"
tags: ["task", "auth"]
---

## Overview

Implement `upsertByGoogleSub({ sub, email, name, picture })` in the auth repository.

---

## Why

Without upsert each sign-in would either fail (no row) or duplicate (insert). Required for stable userId identity.

---

## Parent Feature

[[feature-g-auth]]

---

## Implementation Plan

1. `SELECT` from `users` where `google_sub = ?`.
2. If found: update `email`, `name`, `picture` if changed; return row.
3. If not found: `INSERT` with [[tool-nanoid]] id; return row.
4. Track `[[ec-email-mismatch-on-link]]` when email changes (info log, not an error).

---

## Subtasks

None.

---

## Files to Change

- [[apps/api/src/features/auth/repository.ts]]
- [[apps/api/src/db/schema.ts]] — `users` table (id, googleSub UNIQUE, email, name, picture, createdAt).

---

## Code References

- [[apps/api/src/features/auth/repository.ts]]

---

## Related Tests

- [[test-g-auth-succeeded]]

---

## Blockers

- [[task-verify-google-id-token]]

---

## Done Criteria

- New sub creates a row.
- Same sub returns existing row.
- Email change updates row but does not error.

---

## Notes

- `googleSub` UNIQUE index is mandatory.
