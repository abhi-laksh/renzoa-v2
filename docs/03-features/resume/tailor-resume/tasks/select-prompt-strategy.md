---
id: "task-select-prompt-strategy"
type: "task"
name: "Select TailorStrategy from registry"
status: "planned"
priority: "p0"
summary: "Implement `TailorStrategy` interface + registry; three initial strategies (`ats-keyword`, `narrative`, `concise`)."
assigned_to: ""
est: "0.5d"
breaking_change: false
decision: "Registry, not switch."
keywords: ["strategy", "registry"]
updated: "2026-04-26"
tags: ["task", "tailor-resume"]
---

## Overview

Pluggable prompt-builder strategy.

## Why

Adding tailoring styles must not require service edits.

## Parent Feature

[[feature-tailor-resume]]

## Implementation Plan

1. `TailorStrategy { buildPrompt(resume, jd): string }` in [[apps/api/src/features/resume/strategies/index.ts]].
2. Three files in `strategies/` registered in `Record<string, TailorStrategy>`.
3. Service: `const strat = strategies[input.strategy] ?? throw BAD_REQUEST`.

## Subtasks

None.

## Files to Change

- [[apps/api/src/features/resume/strategies/index.ts]]
- [[apps/api/src/features/resume/strategies/ats-keyword.ts]]
- [[apps/api/src/features/resume/strategies/narrative.ts]]
- [[apps/api/src/features/resume/strategies/concise.ts]]

## Code References

- [[apps/api/src/features/resume/strategies/index.ts]]

## Related Tests

- [[test-tailor-resume-strategy-switch]]

## Blockers

[[task-accept-jd-input]]

## Done Criteria

- All three strategies selectable; unknown key → BAD_REQUEST.

## Notes

—
