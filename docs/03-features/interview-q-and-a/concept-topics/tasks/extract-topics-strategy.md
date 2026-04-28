---
id: "task-extract-topics-strategy"
type: "task"
name: "Extract topics via strategy + AI SDK"
status: "planned"
priority: "p1"
summary: "Implement `taxonomy-grounded` strategy and AI adapter call returning a deduped string array."
assigned_to: ""
est: "0.5d"
breaking_change: false
decision: "Output capped to N (default 30); deduped server-side."
keywords: ["strategy", "ai-sdk", "topics"]
updated: "2026-04-26"
tags: ["task", "concept-topics"]
---

## Overview

Strategy implementation.

## Why

Bounded, queryable list.

## Parent Feature

[[feature-concept-topics]]

## Implementation Plan

1. Strategy in [[apps/api/src/features/concepts/strategies/taxonomy-grounded.ts]].
2. AI adapter `extractTopics(...)` with `z.object({ topics: z.array(z.string()) })`.
3. Service: dedupe + cap.

## Subtasks

None.

## Files to Change

- [[apps/api/src/features/concepts/strategies/index.ts]]
- [[apps/api/src/features/concepts/strategies/taxonomy-grounded.ts]]
- [[apps/api/src/adapters/ai.ts]]

## Code References

- [[apps/api/src/features/concepts/strategies/taxonomy-grounded.ts]]

## Related Tests

- [[test-concept-topics-happy-path]]

## Blockers

None.

## Done Criteria

Returns deduped string[].

## Notes

—
