---
id: "ec-ai-rate-limited"
type: "edge-case"
name: "AI provider rate-limits the PDF parser app"
status: "open"
summary: "LLM call returns 429 / rate-limit error."
keywords: ["ai-sdk", "rate-limit"]
updated: "2026-04-26"
tags: ["edge-case", "resume-parse"]
---

## Overview

Provider throttles us mid-batch.

## Scenario

`generateObject` throws a rate-limit error.

## Why It Happens

Bursts in upload traffic.

## Expected Behavior

`TransientError` → `msg.retry()` so Cloudflare Queues backs off and retries.

## Failure Behavior

Marking as permanent loses data the user paid for.

## Impacted Feature

[[feature-resume-parse]]

## Impacted Code / Files

- [[apps/pdf-parser/src/adapters/ai.ts]]

## Test Coverage

Future — covered with mocked rate-limit error in unit tests.

## Mitigation / Handling

Map provider rate-limit errors to `TransientError`.

## Notes

Tune queue `max_retries` (see [[pdf-parser-infra]]).
