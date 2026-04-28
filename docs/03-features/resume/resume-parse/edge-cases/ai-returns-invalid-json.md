---
id: "ec-ai-returns-invalid-json"
type: "edge-case"
name: "AI returns Resume that fails Zod validation"
status: "open"
summary: "`generateObject` output does not satisfy `ResumeJson`."
keywords: ["ai-sdk", "zod", "validation"]
updated: "2026-04-26"
tags: ["edge-case", "resume-parse"]
---

## Overview

LLM produces a shape that the canonical schema rejects.

## Scenario

Missing required fields, wrong types, extra keys (if `.strict()`).

## Why It Happens

Model drift, prompt drift, schema evolution.

## Expected Behavior

Retry once with stricter system prompt; on second failure, `PermanentError('AI_SCHEMA')` → DLQ.

## Failure Behavior

Persisting bad data corrupts every downstream feature.

## Impacted Feature

[[feature-resume-parse]]

## Impacted Code / Files

- [[apps/pdf-parser/src/adapters/ai.ts]]
- [[apps/pdf-parser/src/pipeline/run.ts]]

## Test Coverage

[[test-resume-parse-zod-rejects-invalid-ai-output]]

## Mitigation / Handling

`generateObject` enforces schema; defensive `ResumeJson.parse` after.

## Notes

Log a redacted snapshot of the bad output for prompt-tuning.
