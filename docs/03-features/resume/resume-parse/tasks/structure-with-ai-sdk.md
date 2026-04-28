---
id: "task-structure-with-ai-sdk"
type: "task"
name: "Structure raw text via AI SDK (`generateObject`)"
status: "planned"
priority: "p0"
summary: "Call AI SDK adapter `structureResume(input)` which uses `generateObject` with the canonical Resume Zod schema."
assigned_to: ""
est: "1d"
breaking_change: false
decision: "Always go through `generateObject` with the schema — never freeform JSON parse."
keywords: ["ai-sdk", "generate-object", "zod"]
updated: "2026-04-26"
tags: ["task", "resume-parse"]
---

## Overview

Adapter wraps the AI SDK call producing a Resume-shaped object.

## Why

Schema-forced output collapses validation + parsing into one step and surfaces malformed output as a typed error rather than a runtime cast bug.

## Parent Feature

[[feature-resume-parse]]

## Implementation Plan

1. In [[apps/pdf-parser/src/adapters/ai.ts]] expose `structureResume(input: { text?: string; profile?: unknown }): Promise<ResumeJson>`.
2. Call `generateObject({ model, schema: ResumeJson, prompt: buildPrompt(input) })` from [[tool-ai-sdk-pdf-parser]].
3. On `AI_RateLimitError` → throw `TransientError`. On schema mismatch → retry once with stricter prompt; if still bad → `PermanentError('AI_SCHEMA')`.

## Subtasks

None.

## Files to Change

- [[apps/pdf-parser/src/adapters/ai.ts]]
- [[apps/pdf-parser/src/pipeline/run.ts]]

## Code References

- [[apps/pdf-parser/src/adapters/ai.ts]]

## Related Tests

- [[test-resume-parse-happy-path]]
- [[test-resume-parse-zod-rejects-invalid-ai-output]]

## Blockers

[[task-extract-text-pdf-parse]]

## Done Criteria

- Returns a Zod-valid `ResumeJson` for normal input.
- Rate limits surface as transient → retry by queue.
- Bad-shape AI output retried once then DLQ.

## Notes

Pin `LLM_MODEL` via env var.
