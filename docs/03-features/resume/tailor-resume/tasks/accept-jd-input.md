---
id: "task-accept-jd-input"
type: "task"
name: "Accept resumeId + jobId input"
status: "planned"
priority: "p0"
summary: "Define Zod input for `tailor.resume`. Load Resume + Job from repositories; 404 if either missing."
assigned_to: ""
est: "0.25d"
breaking_change: false
decision: "Reference by ids only — never accept inline Resume/JD payloads."
keywords: ["trpc", "input", "zod"]
updated: "2026-04-26"
tags: ["task", "tailor-resume"]
---

## Overview

Input validation + entity loading for the tailoring procedure.

## Why

Forces persistence of artifacts (provenance, replays) and enforces ownership.

## Parent Feature

[[feature-tailor-resume]]

## Implementation Plan

1. Zod input `{ resumeId, jobId, strategy: z.enum([...]) }` in [[apps/api/src/features/resume/schema.ts]].
2. Service loads Resume via [[apps/api/src/features/resume/repository.ts]] and Job via [[apps/api/src/features/jobs/repository.ts]] scoped to `ctx.user.id`.
3. Missing → throw `NOT_FOUND`.

## Subtasks

None.

## Files to Change

- [[apps/api/src/features/resume/schema.ts]]
- [[apps/api/src/features/resume/service.ts]]

## Code References

- [[apps/api/src/features/resume/service.ts]]

## Related Tests

- [[test-tailor-resume-happy-path]]

## Blockers

None.

## Done Criteria

- Bad ids → 404; good ids load entities.

## Notes

—
