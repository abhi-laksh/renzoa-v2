---
id: "task-persist-qa-set"
type: "task"
name: "Persist qa_sets row"
status: "planned"
priority: "p1"
summary: "Insert `qa_sets` row with the items array as JSON column."
assigned_to: ""
est: "0.25d"
breaking_change: false
decision: "Items inline as JSON; do not normalise to a child table yet."
keywords: ["d1", "drizzle"]
updated: "2026-04-26"
tags: ["task", "interview-qa"]
---

## Overview

Persistence.

## Why

History + reuse.

## Parent Feature

[[feature-interview-qa]]

## Implementation Plan

1. `qa_sets` table in [[apps/api/src/db/schema.ts]] (id, userId, resumeId, jobId, strategy, items JSON, createdAt).
2. `insert` in [[apps/api/src/features/interview-qa/repository.ts]].

## Subtasks

None.

## Files to Change

- [[apps/api/src/db/schema.ts]]
- [[apps/api/src/features/interview-qa/repository.ts]]

## Code References

- [[apps/api/src/features/interview-qa/repository.ts]]

## Related Tests

- [[test-interview-qa-happy-path]]

## Blockers

[[task-run-qa-generation-strategy]]

## Done Criteria

Row inserted.

## Notes

—
