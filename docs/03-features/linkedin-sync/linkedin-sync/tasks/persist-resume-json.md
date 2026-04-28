---
id: "task-persist-resume-json-linkedin"
type: "task"
name: "Persist normalised Resume (LinkedIn source)"
status: "planned"
priority: "p1"
summary: "Upsert `resumes` row with `source='linkedin'` and a synthetic uploadId derived from the URL hash."
assigned_to: ""
est: "0.25d"
breaking_change: false
decision: "Reuse the same `resumes` table as [[feature-resume-parse]]; `source` column distinguishes."
keywords: ["d1", "drizzle", "resume"]
updated: "2026-04-26"
tags: ["task", "linkedin-sync"]
---

## Overview

Persistence path mirroring the PDF parser app's resume upsert.

## Why

Single canonical resumes table → all downstream features work uniformly.

## Parent Feature

[[feature-linkedin-sync]]

## Implementation Plan

1. Use `resumeRepository.upsert(userId, syntheticUploadId, ResumeJson, 'linkedin')` — synthetic id is `linkedin:<sha256(url)>`.
2. No `uploads` row required for linkedin source.

## Subtasks

None.

## Files to Change

- [[apps/api/src/features/resume/repository.ts]]
- [[apps/api/src/features/linkedin-sync/service.ts]]

## Code References

- [[apps/api/src/features/resume/repository.ts]]

## Related Tests

- [[test-linkedin-sync-happy-path]]

## Blockers

[[task-normalise-to-resume-schema]]

## Done Criteria

Re-sync of same URL updates the same row, not a new one.

## Notes

—
