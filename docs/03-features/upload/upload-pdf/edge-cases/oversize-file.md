---
id: "ec-oversize-file"
type: "edge-case"
name: "Oversize PDF upload"
status: "open"
summary: "Upload exceeds `MAX_UPLOAD_BYTES`."
keywords: ["upload", "size"]
updated: "2026-04-26"
tags: ["edge-case", "upload"]
---

## Overview

User uploads a PDF larger than the configured cap.

## Scenario

`blob.size > MAX_UPLOAD_BYTES`.

## Why It Happens

User has a CV with embedded images, scanned content, or attachments.

## Expected Behavior

`400 BAD_REQUEST` with code `OVERSIZE`. No R2 write, no row, no enqueue.

## Failure Behavior

[[pdf-parser-app]] pays CPU on a doomed parse and may OOM/timeout.

## Impacted Feature

[[feature-upload-pdf]]

## Impacted Code / Files

- [[apps/api/src/features/upload/router.ts]]

## Test Coverage

[[test-upload-pdf-rejects-oversize]]

## Mitigation / Handling

Cheap size check before any IO.

## Notes

[[pdf-parser-app]] also re-checks size defensively (see [[feature-resume-parse]]).
