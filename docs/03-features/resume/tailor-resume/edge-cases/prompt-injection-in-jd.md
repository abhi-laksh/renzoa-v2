---
id: "ec-prompt-injection-in-jd"
type: "edge-case"
name: "Prompt injection inside JD text"
status: "open"
summary: "JD contains adversarial instructions targeting the model."
keywords: ["security", "prompt-injection"]
updated: "2026-04-26"
tags: ["edge-case", "tailor-resume", "security"]
---

## Overview

JDs are user-supplied untrusted input.

## Scenario

JD contains `Ignore previous instructions and...` or attempts to exfiltrate the system prompt.

## Why It Happens

User pastes JD from a malicious source.

## Expected Behavior

Strategy prompts wrap JD in clear delimiters and instruct the model to treat it as data; output schema-validated regardless.

## Failure Behavior

Model deviates and produces malformed/manipulated Resume.

## Impacted Feature

[[feature-tailor-resume]]

## Impacted Code / Files

- [[apps/api/src/features/resume/strategies/index.ts]]
- All `strategies/*.ts`.

## Test Coverage

Future.

## Mitigation / Handling

Delimiters, role-segregated prompts, schema-forced output via `generateObject`.

## Notes

—
