---
id: "test-resume-parse-zod-rejects-invalid-ai-output"
type: "test"
name: "Resume parse — Zod rejects invalid AI output"
status: "draft"
test_type: "unit"
summary: "AI adapter returns malformed Resume; pipeline retries once with stricter prompt then fails permanently."
keywords: ["ai-sdk", "zod", "negative"]
updated: "2026-04-26"
tags: ["test", "resume-parse"]
---

## Overview

Validates the retry-then-DLQ behaviour for [[ec-ai-returns-invalid-json]].

## What Is Being Tested

[[apps/pdf-parser/src/adapters/ai.ts]] retry behaviour + pipeline mapping to `PermanentError`.

## Test Cases

- AI returns an object missing `experience` → first attempt fails Zod.
- Retry with stricter prompt also fails → throws `PermanentError('AI_SCHEMA')`.
- `uploads.status='failed'` with `AI_SCHEMA` reason.
- AI was called exactly twice.

## Pass Criteria

All four.

## Failure Criteria

More than two AI calls or row not failed.

## Setup / Preconditions

AI adapter spy returning bad shape twice.

## How to Run

`pnpm --filter pdf-parser test -- adapters`

## Related Code

- [[apps/pdf-parser/src/adapters/ai.ts]]

## Related Task

[[task-structure-with-ai-sdk]], [[task-validate-resume-zod]]

## Notes

—
