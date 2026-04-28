---
id: "ec-d1-write-conflict"
type: "edge-case"
name: "D1 write conflict on resume upsert"
status: "open"
summary: "Concurrent retries of the same `uploadId` collide on the unique index."
keywords: ["d1", "drizzle", "conflict"]
updated: "2026-04-26"
tags: ["edge-case", "resume-parse"]
---

## Overview

Two pipeline runs for the same message race on resume upsert.

## Scenario

Two retries run concurrently or near-concurrently on the same `(userId, uploadId)`.

## Why It Happens

Queue redelivery during a slow run.

## Expected Behavior

`onConflictDoUpdate` makes both succeed; final state is the last writer's resume JSON.

## Failure Behavior

Without ON CONFLICT, one run errors and the message retries pointlessly.

## Impacted Feature

[[feature-resume-parse]]

## Impacted Code / Files

- [[apps/pdf-parser/src/db/repositories/resume.ts]]

## Test Coverage

Future.

## Mitigation / Handling

Compound unique `(userId, uploadId)` + `onConflictDoUpdate`.

## Notes

—
