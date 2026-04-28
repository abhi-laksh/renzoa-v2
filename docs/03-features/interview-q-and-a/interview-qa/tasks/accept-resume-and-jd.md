---
id: "task-accept-resume-and-jd"
type: "task"
name: "Accept resumeId + jobId for Q&A"
status: "planned"
priority: "p1"
summary: "Input validation + entity loading."
assigned_to: ""
est: "0.25d"
breaking_change: false
decision: "Id-only contract."
keywords: ["trpc", "input"]
updated: "2026-04-26"
tags: ["task", "interview-qa"]
---

## Overview

Input + load.

## Why

Ownership + provenance.

## Parent Feature

[[feature-interview-qa]]

## Implementation Plan

1. Zod `{ resumeId, jobId, strategy, count? }` in [[apps/api/src/features/interview-qa/schema.ts]].
2. Service loads from [[apps/api/src/features/resume/repository.ts]] + [[apps/api/src/features/jobs/repository.ts]].

## Subtasks

None.

## Files to Change

- [[apps/api/src/features/interview-qa/schema.ts]]
- [[apps/api/src/features/interview-qa/service.ts]]

## Code References

- [[apps/api/src/features/interview-qa/service.ts]]

## Related Tests

- [[test-interview-qa-happy-path]]

## Blockers

None.

## Done Criteria

Bad → 404; good → loaded.

## Notes

—
