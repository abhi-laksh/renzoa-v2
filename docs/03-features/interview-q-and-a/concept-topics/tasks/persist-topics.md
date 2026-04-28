---
id: "task-persist-topics"
type: "task"
name: "Persist topic_sets row"
status: "planned"
priority: "p1"
summary: "Insert `topic_sets` row referencing resume + job."
assigned_to: ""
est: "0.25d"
breaking_change: false
decision: "Inline topics array as JSON column."
keywords: ["d1", "drizzle"]
updated: "2026-04-26"
tags: ["task", "concept-topics"]
---

## Overview

Persistence.

## Why

Reuse + history.

## Parent Feature

[[feature-concept-topics]]

## Implementation Plan

1. `topic_sets` table in [[apps/api/src/db/schema.ts]] (id, userId, resumeId, jobId, topics JSON, createdAt).
2. `insert` in [[apps/api/src/features/concepts/repository.ts]].

## Subtasks

None.

## Files to Change

- [[apps/api/src/db/schema.ts]]
- [[apps/api/src/features/concepts/repository.ts]]

## Code References

- [[apps/api/src/features/concepts/repository.ts]]

## Related Tests

- [[test-concept-topics-happy-path]]

## Blockers

[[task-extract-topics-strategy]]

## Done Criteria

Row inserted.

## Notes

—
