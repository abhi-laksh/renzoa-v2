---
id: "task-run-qa-generation-strategy"
type: "task"
name: "Run InterviewQaStrategy + AI SDK call"
status: "planned"
priority: "p1"
summary: "Strategy registry; AI adapter call returning a Zod-typed array of `QaItem`."
assigned_to: ""
est: "0.5d"
breaking_change: false
decision: "Wrap array in `{ items: QaItem[] }` so non-array AI output fails Zod, not us."
keywords: ["strategy", "ai-sdk"]
updated: "2026-04-26"
tags: ["task", "interview-qa"]
---

## Overview

Strategy + AI call.

## Why

Distinct prompts per question style.

## Parent Feature

[[feature-interview-qa]]

## Implementation Plan

1. Three strategies in [[apps/api/src/features/interview-qa/strategies/]].
2. AI adapter `generateQaItems(...)` using `generateObject` with `z.object({ items: z.array(QaItem) })`.
3. Service selects strategy and calls adapter.

## Subtasks

None.

## Files to Change

- [[apps/api/src/features/interview-qa/strategies/index.ts]]
- [[apps/api/src/features/interview-qa/strategies/behavioural.ts]]
- [[apps/api/src/features/interview-qa/strategies/technical.ts]]
- [[apps/api/src/features/interview-qa/strategies/system-design.ts]]
- [[apps/api/src/adapters/ai.ts]]

## Code References

- [[apps/api/src/features/interview-qa/strategies/index.ts]]

## Related Tests

- [[test-interview-qa-happy-path]]

## Blockers

[[task-accept-resume-and-jd]]

## Done Criteria

Returns N items.

## Notes

Covers [[ec-ai-returns-non-array]] via Zod-forced shape.
