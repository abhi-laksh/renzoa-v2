---
id: "task-validate-and-persist-tailored"
type: "task"
name: "Validate output and persist `tailored_resumes` row"
status: "planned"
priority: "p0"
summary: "Defensive `ResumeJson.parse(out)` then insert a `tailored_resumes` row referencing source resume + job + strategy."
assigned_to: ""
est: "0.5d"
breaking_change: false
decision: "Each tailoring is a new row — never overwrite the source."
keywords: ["d1", "drizzle", "validate"]
updated: "2026-04-26"
tags: ["task", "tailor-resume"]
---

## Overview

Persistence layer for tailored output.

## Why

Provenance + history; users can compare tailorings.

## Parent Feature

[[feature-tailor-resume]]

## Implementation Plan

1. `tailored_resumes` table in [[apps/api/src/db/schema.ts]] (id, userId, sourceResumeId, jobId, strategy, json, createdAt).
2. `insertTailored` in [[apps/api/src/features/resume/repository.ts]].
3. Service: validate, insert, return.

## Subtasks

None.

## Files to Change

- [[apps/api/src/db/schema.ts]]
- [[apps/api/src/features/resume/repository.ts]]
- [[apps/api/src/features/resume/service.ts]]

## Code References

- [[apps/api/src/features/resume/repository.ts]]

## Related Tests

- [[test-tailor-resume-happy-path]]

## Blockers

[[task-call-ai-sdk]]

## Done Criteria

- Row inserted; returned to client.

## Notes

—
