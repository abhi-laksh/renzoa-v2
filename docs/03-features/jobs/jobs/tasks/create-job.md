---
id: "task-create-job"
type: "task"
name: "Create job"
status: "planned"
priority: "p1"
summary: "Implement `jobs.create` tRPC procedure with Zod-validated input and a JD size cap."
assigned_to: ""
est: "0.25d"
breaking_change: false
decision: "Cap `jdText` length server-side regardless of client validation."
keywords: ["jobs", "trpc", "create"]
updated: "2026-04-26"
tags: ["task", "jobs"]
---

## Overview

Insert a new `jobs` row.

## Why

Required input for every AI feature.

## Parent Feature

[[feature-jobs]]

## Implementation Plan

1. Zod `{ title, company, jdText, url? }` with max-length on `jdText` in [[apps/api/src/features/jobs/schema.ts]].
2. `insert` in [[apps/api/src/features/jobs/repository.ts]].
3. Reject oversize ([[ec-oversize-jd]]) before insert.

## Subtasks

None.

## Files to Change

- [[apps/api/src/features/jobs/schema.ts]]
- [[apps/api/src/features/jobs/service.ts]]
- [[apps/api/src/features/jobs/repository.ts]]
- [[apps/api/src/db/schema.ts]]

## Code References

- [[apps/api/src/features/jobs/repository.ts]]

## Related Tests

- [[test-jobs-crud-happy-path]]

## Blockers

None.

## Done Criteria

Insert returns `{ jobId }`; oversize → 400.

## Notes

—
