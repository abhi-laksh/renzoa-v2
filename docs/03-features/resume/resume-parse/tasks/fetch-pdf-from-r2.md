---
id: "task-fetch-pdf-from-r2"
type: "task"
name: "Fetch PDF bytes from R2 (PDF parser app)"
status: "planned"
priority: "p0"
summary: "Add `getUpload(r2Key)` to the [[pdf-parser-app]] R2 adapter; pipeline reads bytes before extraction. Treat 404 as permanent failure."
assigned_to: ""
est: "0.25d"
breaking_change: false
decision: "404 → permanent (ack to DLQ); 5xx/transient → retry."
keywords: ["r2", "pdf-parser-app", "adapter"]
updated: "2026-04-26"
tags: ["task", "resume-parse"]
---

## Overview

[[pdf-parser-app]] reads from R2 by the same key written by [[feature-upload-pdf]].

## Why

Pipeline needs the raw bytes to feed [[tool-pdf-parse]].

## Parent Feature

[[feature-resume-parse]]

## Implementation Plan

1. Implement `getUpload(env, r2Key): Promise<ArrayBuffer>` in [[apps/pdf-parser/src/adapters/r2.ts]].
2. Throw a typed `PermanentError('R2_NOT_FOUND')` on null.
3. Return `await obj.arrayBuffer()` otherwise.

## Subtasks

None.

## Files to Change

- [[apps/pdf-parser/src/adapters/r2.ts]]
- [[apps/pdf-parser/src/pipeline/run.ts]]

## Code References

- [[apps/pdf-parser/src/adapters/r2.ts]]

## Related Tests

- [[test-resume-parse-happy-path]]

## Blockers

[[task-consume-pdf-parse-job]]

## Done Criteria

- Pipeline obtains bytes for valid keys.
- Missing object → permanent error → DLQ.

## Notes

—
