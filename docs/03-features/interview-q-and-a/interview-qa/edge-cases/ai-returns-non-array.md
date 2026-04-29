---
id: "ec-ai-returns-non-array"
type: "edge-case"
name: "AI returns a non-array Q&A blob"
status: "covered"
summary: "Model returns object/string instead of array."
keywords: ["ai-sdk", "zod", "vitest"]
updated: "2026-04-29"
tags: ["edge-case", "interview-qa"]
---

## Overview

Output shape mismatch.

## Scenario

Model returns `{ qa: ... }` or markdown.

## Why It Happens

Prompt drift; model nondeterminism.

## Expected Behavior

`generateObject` with `z.object({ items: z.array(QaItem) })` makes this a Zod failure; retry once with stricter prompt then `INTERNAL_SERVER_ERROR`.

## Failure Behavior

Persisting bad shape.

## Impacted Feature

[[feature-interview-qa]]

## Impacted Code / Files

- [[apps/api/src/adapters/ai.ts]]
- [[apps/api/src/features/interview-qa/service.ts]]

## Test Coverage

[[apps/api/src/features/interview-qa/interview-qa.test.ts]] — case `"ai-returns-non-array → INTERNAL_SERVER_ERROR"`. Adapter throw simulates Zod failure after retry; asserts `INTERNAL_SERVER_ERROR` and no `qa_sets` row.

## Mitigation / Handling

Schema-forced output + retry.

## Notes

—
