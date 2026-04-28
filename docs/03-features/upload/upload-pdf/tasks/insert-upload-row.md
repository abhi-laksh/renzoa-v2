---
id: "task-insert-upload-row"
type: "task"
name: "Insert uploads row as `queued`"
status: "planned"
priority: "p0"
summary: "Insert the `uploads` row before enqueueing so [[feature-resume-parse]] always finds a row to update status against."
assigned_to: ""
est: "0.25d"
breaking_change: false
decision: "Insert before enqueue; on enqueue failure flip to `failed_to_enqueue`."
keywords: ["d1", "drizzle", "uploads"]
updated: "2026-04-26"
tags: ["task", "upload"]
---

## Overview

Add `insertUpload({ id, userId, r2Key, status:'queued' })` and `markFailedToEnqueue(id, error)` to the upload repository.

## Why

The PDF parser app pipeline relies on `uploads` rows existing. Inserting after enqueue would race.

## Parent Feature

[[feature-upload-pdf]]

## Implementation Plan

1. In [[apps/api/src/db/schema.ts]] add `uploads` table: `id`, `userId`, `r2Key`, `status` (`queued | processing | parsed | failed | failed_to_enqueue`), `error`, `createdAt`, `updatedAt`.
2. Implement repo methods.
3. Service: insert row, then call R2 put, then enqueue (next task).

## Subtasks

None.

## Files to Change

- [[apps/api/src/db/schema.ts]]
- [[apps/api/src/features/upload/repository.ts]]

## Code References

- [[apps/api/src/features/upload/repository.ts]]

## Related Tests

- [[test-upload-pdf-happy-path]]
- [[test-upload-pdf-enqueues-job]]

## Blockers

[[task-write-to-r2]]

## Done Criteria

- After upload, `uploads` row exists with `status='queued'` and matches R2 key.

## Notes

—
