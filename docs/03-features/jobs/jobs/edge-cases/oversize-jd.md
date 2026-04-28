---
id: "ec-oversize-jd"
type: "edge-case"
name: "Oversize JD text"
status: "open"
summary: "JD exceeds the configured size cap (default 32 KB)."
keywords: ["jd", "size"]
updated: "2026-04-26"
tags: ["edge-case", "jobs"]
---

## Overview

Cap input to protect downstream LLM costs and avoid context-window blowups in [[feature-tailor-resume]] / [[feature-tailor-cover-letter]] / [[feature-interview-qa]] / [[feature-concept-topics]].

## Scenario

`jdText.length > MAX_JD_BYTES`.

## Why It Happens

Pasted full company handbook.

## Expected Behavior

`BAD_REQUEST` code `OVERSIZE`. No insert.

## Failure Behavior

Downstream features either fail late or burn unbounded LLM tokens.

## Impacted Feature

[[feature-jobs]]

## Impacted Code / Files

- [[apps/api/src/features/jobs/schema.ts]]
- [[apps/api/src/features/jobs/service.ts]]

## Test Coverage

[[test-jobs-crud-happy-path]] (negative case included).

## Mitigation / Handling

Zod `.max(MAX_JD_BYTES)` and a server-side recheck.

## Notes

See also [[ec-very-long-jd]] for downstream tailoring handling.
