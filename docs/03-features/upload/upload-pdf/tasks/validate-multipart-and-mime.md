---
id: "task-validate-multipart-and-mime"
type: "task"
name: "Validate multipart, mime, and size"
status: "planned"
priority: "p0"
summary: "Parse multipart in the Hono `/upload/resume` route, validate `Content-Type=application/pdf`, magic-byte sniff `%PDF`, and reject above `MAX_UPLOAD_BYTES` before any R2 write."
assigned_to: ""
est: "0.5d"
breaking_change: false
decision: "Reject early, before R2; trust mime header AND sniff magic bytes."
keywords: ["multipart", "mime", "size", "validation"]
updated: "2026-04-26"
tags: ["task", "upload"]
---

## Overview

Implement validation guards at the top of the `POST /upload/resume` handler.

## Why

Touching R2 before validation wastes IO and makes [[ec-oversize-file]] cost real bandwidth.

## Parent Feature

[[feature-upload-pdf]]

## Implementation Plan

1. Use Hono's `c.req.parseBody()` (web Request multipart) to get the file blob.
2. Check `blob.size <= MAX_UPLOAD_BYTES` (env var).
3. Check `blob.type === 'application/pdf'`.
4. Read first 5 bytes; verify `%PDF-`.
5. On any failure throw a typed `BadRequestError` with a stable code (`OVERSIZE`, `WRONG_MIME`).

## Subtasks

None.

## Files to Change

- [[apps/api/src/features/upload/router.ts]]
- [[apps/api/src/features/upload/schema.ts]] — Zod for query string + error codes.

## Code References

- [[apps/api/src/features/upload/router.ts]]

## Related Tests

- [[test-upload-pdf-rejects-oversize]]
- [[test-upload-pdf-happy-path]]

## Blockers

None.

## Done Criteria

- Oversize / wrong-mime requests rejected without R2 write.
- Magic-byte mismatch rejected.

## Notes

Covers [[ec-oversize-file]] and [[ec-wrong-mime]].
