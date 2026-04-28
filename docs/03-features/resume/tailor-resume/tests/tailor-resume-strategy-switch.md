---
id: "test-tailor-resume-strategy-switch"
type: "test"
name: "Tailor resume — strategy registry switch"
status: "draft"
test_type: "unit"
summary: "Asserts each registered strategy builds a distinct prompt and unknown keys 400."
keywords: ["strategy", "registry"]
updated: "2026-04-26"
tags: ["test", "tailor-resume"]
---

## Overview

Unit-tests the registry.

## What Is Being Tested

[[apps/api/src/features/resume/strategies/index.ts]] + service selection.

## Test Cases

- Each of `ats-keyword`, `narrative`, `concise` calls AI adapter with a distinct prompt prefix.
- Unknown strategy key → tRPC `BAD_REQUEST`.

## Pass Criteria

Distinct prompts + 400 on unknown.

## Failure Criteria

Same prompt or 500 on unknown.

## Setup / Preconditions

AI adapter spy.

## How to Run

`pnpm --filter api test -- features/resume`

## Related Code

- [[apps/api/src/features/resume/strategies/index.ts]]
- [[apps/api/src/features/resume/service.ts]]

## Related Task

[[task-select-prompt-strategy]]

## Notes

—
