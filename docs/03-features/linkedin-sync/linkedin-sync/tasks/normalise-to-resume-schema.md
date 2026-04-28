---
id: "task-normalise-to-resume-schema"
type: "task"
name: "Normalise Apify payload to canonical Resume schema"
status: "planned"
priority: "p1"
summary: "Use the shared `LinkedInParsingStrategy` to map Apify fields to `ResumeJson`. Same strategy as [[pdf-parser-app]]."
assigned_to: ""
est: "0.5d"
breaking_change: false
decision: "Single strategy implementation shared between [[api]] and [[pdf-parser-app]]."
keywords: ["strategy", "normalise", "resume"]
updated: "2026-04-26"
tags: ["task", "linkedin-sync"]
---

## Overview

Convert Apify shape to `ResumeJson`.

## Why

Downstream features must be source-agnostic.

## Parent Feature

[[feature-linkedin-sync]]

## Implementation Plan

1. Implement [[apps/pdf-parser/src/strategies/parsing/linkedin.ts]] mapping function (also exported for use in api).
2. Service: `LinkedInParsingStrategy.normalise(rawPayload) → ResumeJson`.
3. Validate via `ResumeJson.parse`.

## Subtasks

None.

## Files to Change

- [[apps/pdf-parser/src/strategies/parsing/linkedin.ts]]
- [[apps/api/src/features/linkedin-sync/service.ts]]

## Code References

- [[apps/pdf-parser/src/strategies/parsing/linkedin.ts]]
- [[apps/api/src/features/resume/schema.ts]]

## Related Tests

- [[test-linkedin-sync-happy-path]]

## Blockers

[[task-cache-result-in-kv]]

## Done Criteria

Output validates against `ResumeJson` for sample fixtures.

## Notes

This task defines the **field mapping** (Apify field → which `ResumeBuilder` setter to call). The actual assembly + validation is performed by [[task-normalise-via-resume-builder]] which threads this mapping through the shared `ResumeBuilder` ([[apps/api/src/features/resume/builder.ts]] / [[apps/pdf-parser/src/features/resume/builder.ts]]). The two are chained: this task lands the pure mapping; the builder task wires the mapping into the canonical assembly path so output matches [[feature-resume-parse]].
