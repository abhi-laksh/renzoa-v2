---
id: "ec-very-long-jd"
type: "edge-case"
name: "Very long JD blows context window"
status: "open"
summary: "JD exceeds model context after concatenating Resume + prompt."
keywords: ["jd", "context", "ai-sdk"]
updated: "2026-04-26"
tags: ["edge-case", "tailor-resume"]
---

## Overview

Even with [[feature-jobs]] size cap, combined Resume+JD+prompt can blow the window for some models.

## Scenario

Long JD pushes total tokens over `LLM_MODEL` context.

## Why It Happens

Verbose enterprise JDs.

## Expected Behavior

Truncate JD to a configured token budget before prompt build; warn in response metadata.

## Failure Behavior

Provider error, opaque to user.

## Impacted Feature

[[feature-tailor-resume]]

## Impacted Code / Files

- [[apps/api/src/features/resume/strategies/index.ts]]
- [[apps/api/src/features/resume/service.ts]]

## Test Coverage

Future.

## Mitigation / Handling

Token-counting helper; truncate keeping the lead + tail.

## Notes

—
