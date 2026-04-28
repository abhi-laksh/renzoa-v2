---
id: "task-persist-cover-letter"
type: "task"
name: "Persist cover_letters row"
status: "planned"
priority: "p1"
summary: "Insert `cover_letters` row referencing source resume + job + tone."
assigned_to: ""
est: "0.25d"
breaking_change: false
decision: "Each generation is a row."
keywords: ["d1", "drizzle"]
updated: "2026-04-26"
tags: ["task", "cover-letter"]
---

## Overview

Persistence.

## Why

Provenance + history.

## Parent Feature

[[feature-tailor-cover-letter]]

## Implementation Plan

1. `cover_letters` table in [[apps/api/src/db/schema.ts]] (id, userId, resumeId, jobId, tone, body, createdAt).
2. `insert` in [[apps/api/src/features/cover-letter/repository.ts]].

## Subtasks

None.

## Files to Change

- [[apps/api/src/db/schema.ts]]
- [[apps/api/src/features/cover-letter/repository.ts]]

## Code References

- [[apps/api/src/features/cover-letter/repository.ts]]

## Related Tests

- [[test-tailor-cover-letter-happy-path]]

## Blockers

[[task-run-cover-letter-strategy]]

## Done Criteria

Row inserted; id returned.

## Notes

—
