---
id: "task-call-ai-sdk"
type: "task"
name: "Call AI SDK adapter to generate tailored Resume"
status: "planned"
priority: "p0"
summary: "Use [[apps/api/src/adapters/ai.ts]] `generateObject` with the canonical `ResumeJson` schema and the chosen strategy's prompt."
assigned_to: ""
est: "0.5d"
breaking_change: false
decision: "Always `generateObject` — no freeform parse."
keywords: ["ai-sdk", "generate-object"]
updated: "2026-04-26"
tags: ["task", "tailor-resume"]
---

## Overview

Adapter call from the service.

## Why

Forced-shape output; reuses canonical schema.

## Parent Feature

[[feature-tailor-resume]]

## Implementation Plan

1. Add `tailorResume({ resume, jd, prompt }): Promise<ResumeJson>` in [[apps/api/src/adapters/ai.ts]].
2. Service composes: `const out = await ai.tailorResume({ resume, jd: job.jdText, prompt: strat.buildPrompt(resume, job) })`.
3. On rate-limit / 5xx → typed `INTERNAL_SERVER_ERROR`.

## Subtasks

None.

## Files to Change

- [[apps/api/src/adapters/ai.ts]]
- [[apps/api/src/features/resume/service.ts]]

## Code References

- [[apps/api/src/adapters/ai.ts]]

## Related Tests

- [[test-tailor-resume-happy-path]]

## Blockers

[[task-select-prompt-strategy]]

## Done Criteria

- Returns Zod-valid Resume.

## Notes

Pin `LLM_MODEL`.
