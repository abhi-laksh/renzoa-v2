---
id: "ec-missing-resume"
type: "edge-case"
name: "Missing source resume"
status: "covered"
summary: "`resumeId` does not belong to the user (or has been deleted)."
keywords: ["resume", "not-found"]
updated: "2026-04-26"
tags: ["edge-case", "cover-letter"]
---

## Overview

Authorization + existence check failure.

## Scenario

`resumeRepository.getById(userId, resumeId)` returns null.

## Why It Happens

Stale client state; cross-user id guess.

## Expected Behavior

`NOT_FOUND` (never `FORBIDDEN` — do not leak existence).

## Failure Behavior

500 with stack, or worse, generation against another user's data.

## Impacted Feature

[[feature-tailor-cover-letter]]

## Impacted Code / Files

- [[apps/api/src/features/cover-letter/service.ts]]
- [[apps/api/src/features/resume/repository.ts]]

## Test Coverage

[[test-tailor-cover-letter-missing-resume]]

## Mitigation / Handling

Repository scopes by `userId` always.

## Notes

Same pattern applied across [[feature-tailor-resume]], [[feature-interview-qa]], [[feature-concept-topics]].
