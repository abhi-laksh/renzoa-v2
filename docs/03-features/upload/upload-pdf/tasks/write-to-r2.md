---
id: "task-write-to-r2"
type: "task"
name: "Write PDF bytes to R2"
status: "planned"
priority: "p0"
summary: "Use the R2 adapter to write the validated PDF blob at `uploads/<userId>/<uploadId>.pdf` with `httpMetadata.contentType='application/pdf'`."
assigned_to: ""
est: "0.25d"
breaking_change: false
decision: "Key convention is part of the public contract with [[feature-resume-parse]]."
keywords: ["r2", "adapter"]
updated: "2026-04-26"
tags: ["task", "upload"]
---

## Overview

Add `putUpload(userId, uploadId, bytes)` to the R2 adapter; call from upload service.

## Why

R2 is the canonical source-of-truth for the original PDF; the PDF parser app fetches by the same key.

## Parent Feature

[[feature-upload-pdf]]

## Implementation Plan

1. In [[apps/api/src/adapters/r2.ts]] add `putUpload(userId, uploadId, body)`.
2. Set key `uploads/${userId}/${uploadId}.pdf`, `httpMetadata: { contentType: 'application/pdf' }`, `customMetadata: { userId, uploadId }`.
3. Service generates `uploadId` via [[tool-nanoid]] before calling.

## Subtasks

None.

## Files to Change

- [[apps/api/src/adapters/r2.ts]]
- [[apps/api/src/features/upload/service.ts]]

## Code References

- [[apps/api/src/adapters/r2.ts]]

## Related Tests

- [[test-upload-pdf-happy-path]]

## Blockers

[[task-validate-multipart-and-mime]]

## Done Criteria

- R2 object exists at the documented key after a successful upload.
- Failure path covered by [[ec-r2-write-failure]].

## Notes

Service never calls `env.R2_BUCKET.put` directly — Adapter pattern enforced by [[api-arch]].
