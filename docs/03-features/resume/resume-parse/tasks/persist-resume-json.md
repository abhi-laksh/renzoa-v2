---
id: "task-persist-resume-json"
type: "task"
name: "Persist Resume JSON via upsert"
status: "planned"
priority: "p0"
summary: "Upsert into `resumes` keyed by `(userId, uploadId)` so re-delivered messages are idempotent."
assigned_to: ""
est: "0.5d"
breaking_change: false
decision: "Upsert is the dedupe primitive."
keywords: ["d1", "upsert", "idempotency"]
updated: "2026-04-26"
tags: ["task", "resume-parse"]
---

## Overview

Implement `resumeRepository.upsert(userId, uploadId, ResumeJson)`.

## Why

Queue redelivery (and pipeline retries) can fire multiple times — see [[ec-message-redelivery-idempotency]].

## Parent Feature

[[feature-resume-parse]]

## Implementation Plan

1. In [[apps/api/src/db/schema.ts]] define `resumes` (id, userId, uploadId UNIQUE per userId, json, source, createdAt, updatedAt).
2. Implement `upsert` in [[apps/pdf-parser/src/db/repositories/resume.ts]] using Drizzle `onConflictDoUpdate`.

## Subtasks

None.

## Files to Change

- [[apps/api/src/db/schema.ts]]
- [[apps/pdf-parser/src/db/repositories/resume.ts]]

## Code References

- [[apps/pdf-parser/src/db/repositories/resume.ts]]

## Related Tests

- [[test-resume-parse-happy-path]]

## Blockers

[[task-validate-resume-zod]]

## Done Criteria

- First delivery inserts; redelivery updates same row.

## Notes

Compound unique index `(userId, uploadId)`.
