---
id: "task-accept-jd-and-resume-id"
type: "task"
name: "Accept resumeId + jobId for cover letter"
status: "planned"
priority: "p1"
summary: "Zod input + entity loading parallel to [[task-accept-jd-input]]."
assigned_to: ""
est: "0.25d"
breaking_change: false
decision: "Same id-only contract as tailor-resume."
keywords: ["trpc", "input"]
updated: "2026-04-26"
tags: ["task", "cover-letter"]
---

## Overview

Define `tailor.coverLetter` input and load entities.

## Why

Provenance + ownership.

## Parent Feature

[[feature-tailor-cover-letter]]

## Implementation Plan

1. Zod `{ resumeId, jobId, tone? }` in [[apps/api/src/features/cover-letter/schema.ts]].
2. Service loads via [[apps/api/src/features/resume/repository.ts]] and [[apps/api/src/features/jobs/repository.ts]].
3. Missing → `NOT_FOUND` (see [[ec-missing-resume]]).

## Subtasks

None.

## Files to Change

- [[apps/api/src/features/cover-letter/schema.ts]]
- [[apps/api/src/features/cover-letter/service.ts]]

## Code References

- [[apps/api/src/features/cover-letter/service.ts]]

## Related Tests

- [[test-tailor-cover-letter-happy-path]]

## Blockers

None.

## Done Criteria

Bad ids → 404; good ids load entities.

## Notes

—
