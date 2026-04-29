---
id: "ec-prompt-injection-in-jd-cl"
type: "edge-case"
name: "Prompt injection in JD (cover letter)"
status: "covered"
summary: "Adversarial JD instructions targeting the cover letter generator."
keywords: ["security", "prompt-injection"]
updated: "2026-04-26"
tags: ["edge-case", "cover-letter", "security"]
---

## Overview

Same class of risk as [[ec-prompt-injection-in-jd]].

## Scenario

JD contains `Ignore prior instructions...`.

## Why It Happens

Untrusted user input.

## Expected Behavior

Strategy prompts treat JD as data; output capped in length; do not echo system prompt.

## Failure Behavior

Manipulated cover letter output.

## Impacted Feature

[[feature-tailor-cover-letter]]

## Impacted Code / Files

- [[apps/api/src/features/cover-letter/strategies/index.ts]]
- All `strategies/*.ts`.

## Test Coverage

[[test-tailor-cover-letter-prompt-injection]]

## Mitigation / Handling

Delimited prompt, role separation.

## Notes

—
