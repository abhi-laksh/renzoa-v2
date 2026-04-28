---
id: "task-attach-tailored-artifacts"
type: "task"
name: "Attach tailored artifacts to a job"
status: "planned"
priority: "p1"
summary: "Provide a `jobs.get` view that hydrates tailored resumes, cover letters, qa sets, topic sets keyed by jobId."
assigned_to: ""
est: "0.5d"
breaking_change: false
decision: "Server-side join to keep the client simple."
keywords: ["jobs", "join", "hydration"]
updated: "2026-04-26"
tags: ["task", "jobs"]
---

## Overview

Hydrated detail endpoint.

## Why

UI for a single job page needs everything attached.

## Parent Feature

[[feature-jobs]]

## Implementation Plan

1. `getWithArtifacts(userId, jobId)` in [[apps/api/src/features/jobs/repository.ts]] joining/SELECTing from `tailored_resumes`, `cover_letters`, `qa_sets`, `topic_sets`.
2. Expose via `jobs.get` tRPC procedure.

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

Returns job with arrays of attached artifacts.

## Notes

D1 has limited JOIN performance; consider parallel SELECTs via `db.batch`.
