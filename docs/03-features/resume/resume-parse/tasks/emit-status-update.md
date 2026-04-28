---
id: "task-emit-status-update"
type: "task"
name: "Emit upload status updates"
status: "planned"
priority: "p0"
summary: "Update `uploads.status` at each lifecycle step (`processing` → `parsed` | `failed`) so api can surface state to the user."
assigned_to: ""
est: "0.25d"
breaking_change: false
decision: "Status table is the only feedback channel — [[pdf-parser-app]] has no HTTP."
keywords: ["status", "uploads", "drizzle"]
updated: "2026-04-26"
tags: ["task", "resume-parse"]
---

## Overview

Implement `uploadRepository.markStatus(id, status, error?)` and call at each pipeline boundary.

## Why

The web client polls / subscribes via [[api]] to learn parse outcome.

## Parent Feature

[[feature-resume-parse]]

## Implementation Plan

1. `markStatus` in [[apps/pdf-parser/src/db/repositories/upload.ts]].
2. Pipeline calls: `processing` at start, `parsed` after persist, `failed` on permanent error with message.

## Subtasks

None.

## Files to Change

- [[apps/pdf-parser/src/db/repositories/upload.ts]]
- [[apps/pdf-parser/src/pipeline/run.ts]]

## Code References

- [[apps/pdf-parser/src/pipeline/run.ts]]

## Related Tests

- [[test-resume-parse-happy-path]]
- [[test-resume-parse-handles-empty-pdf]]

## Blockers

[[task-persist-resume-json]]

## Done Criteria

- Lifecycle reflected accurately for happy + failure paths.

## Notes

Skip `processing` write if status is already `parsed` (idempotency).
