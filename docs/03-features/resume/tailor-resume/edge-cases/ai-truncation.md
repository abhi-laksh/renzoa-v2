---
id: "ec-ai-truncation"
type: "edge-case"
name: "AI output truncated mid-Resume"
status: "open"
summary: "Model hits `max_tokens` mid-output; Zod parse fails."
keywords: ["ai-sdk", "truncation"]
updated: "2026-04-26"
tags: ["edge-case", "tailor-resume"]
---

## Overview

Output cut off → invalid JSON → Zod parse fails.

## Scenario

`finishReason === 'length'`.

## Why It Happens

Default max_tokens too low for verbose tailorings.

## Expected Behavior

Detect `finishReason='length'`, retry with higher `max_tokens` once, then fail.

## Failure Behavior

User sees a generic error instead of the specific cause.

## Impacted Feature

[[feature-tailor-resume]]

## Impacted Code / Files

- [[apps/api/src/adapters/ai.ts]]

## Test Coverage

Future.

## Mitigation / Handling

Tune default `max_tokens` per strategy; retry-on-length.

## Notes

—
