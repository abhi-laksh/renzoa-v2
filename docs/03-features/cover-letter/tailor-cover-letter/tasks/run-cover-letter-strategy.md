---
id: "task-run-cover-letter-strategy"
type: "task"
name: "Run CoverLetterStrategy and call AI SDK"
status: "planned"
priority: "p1"
summary: "Pick strategy from registry; call AI adapter `generateCoverLetter({ resume, jd, tone })`."
assigned_to: ""
est: "0.5d"
breaking_change: false
decision: "Strategy registry parallel to TailorStrategy."
keywords: ["strategy", "ai-sdk"]
updated: "2026-04-26"
tags: ["task", "cover-letter"]
---

## Overview

Strategy selection + AI call.

## Why

Pluggable tones.

## Parent Feature

[[feature-tailor-cover-letter]]

## Implementation Plan

1. `CoverLetterStrategy { buildPrompt(resume, jd, tone): string }` in [[apps/api/src/features/cover-letter/strategies/index.ts]].
2. Three strategies (`professional`, `enthusiastic`, `concise`).
3. Service: `strategies[tone]` → AI adapter call.

## Subtasks

None.

## Files to Change

- [[apps/api/src/features/cover-letter/strategies/index.ts]]
- [[apps/api/src/features/cover-letter/strategies/professional.ts]]
- [[apps/api/src/features/cover-letter/strategies/enthusiastic.ts]]
- [[apps/api/src/features/cover-letter/strategies/concise.ts]]
- [[apps/api/src/adapters/ai.ts]]

## Code References

- [[apps/api/src/features/cover-letter/strategies/index.ts]]

## Related Tests

- [[test-tailor-cover-letter-happy-path]]

## Blockers

[[task-accept-jd-and-resume-id]]

## Done Criteria

Returns text body.

## Notes

—
