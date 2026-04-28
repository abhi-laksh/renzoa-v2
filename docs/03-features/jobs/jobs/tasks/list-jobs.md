---
id: "task-list-jobs"
type: "task"
name: "List jobs"
status: "planned"
priority: "p1"
summary: "Implement `jobs.list` returning user's jobs ordered by createdAt desc; cursor pagination."
assigned_to: ""
est: "0.5d"
breaking_change: false
decision: "Cursor pagination from day 1."
keywords: ["jobs", "list", "pagination"]
updated: "2026-04-26"
tags: ["task", "jobs"]
---

## Overview

Listing endpoint.

## Why

UI needs a job picker.

## Parent Feature

[[feature-jobs]]

## Implementation Plan

1. `list({ cursor?, limit })` in [[apps/api/src/features/jobs/repository.ts]].
2. Service returns `{ items, nextCursor }`.

## Subtasks

None.

## Files to Change

- [[apps/api/src/features/jobs/repository.ts]]
- [[apps/api/src/features/jobs/router.ts]]

## Code References

- [[apps/api/src/features/jobs/repository.ts]]

## Related Tests

- [[test-jobs-crud-happy-path]]

## Blockers

[[task-create-job]]

## Done Criteria

Returns paginated rows scoped to user.

## Notes

—
