---
id: "task-validate-resume-zod"
type: "task"
name: "Validate Resume JSON against canonical Zod schema"
status: "planned"
priority: "p0"
summary: "Single source-of-truth schema in [[apps/api/src/features/resume/schema.ts]]. [[pdf-parser-app]] imports it for `generateObject` + post-validation."
assigned_to: ""
est: "0.5d"
breaking_change: false
decision: "Schema lives with [[feature-tailor-resume]] in api features/resume; [[pdf-parser-app]] imports — never duplicates."
keywords: ["zod", "resume", "schema"]
updated: "2026-04-26"
tags: ["task", "resume-parse"]
---

## Overview

Author the canonical Zod and ensure both producers ([[feature-resume-parse]], [[feature-linkedin-sync]]) and consumers ([[feature-tailor-resume]] et al) import the same module.

## Why

Schema duplication is the most likely future bug. Centralise.

## Parent Feature

[[feature-resume-parse]]

## Implementation Plan

1. Define `ResumeJson` Zod (basics, summary, experience[], education[], skills[], links[]) in [[apps/api/src/features/resume/schema.ts]].
2. [[pdf-parser-app]] re-exports/imports via shared package or path import.
3. After `generateObject` call, also run `ResumeJson.parse(out)` defensively.

## Subtasks

None.

## Files to Change

- [[apps/api/src/features/resume/schema.ts]]
- [[apps/pdf-parser/src/schema/resume.ts]] — re-export.

## Code References

- [[apps/api/src/features/resume/schema.ts]]

## Related Tests

- [[test-resume-parse-zod-rejects-invalid-ai-output]]

## Blockers

[[task-structure-with-ai-sdk]]

## Done Criteria

- One schema file. Both apps import it.
- Invalid output rejected.

## Notes

—
