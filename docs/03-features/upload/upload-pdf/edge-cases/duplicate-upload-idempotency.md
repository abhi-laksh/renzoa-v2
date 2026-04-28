---
id: "ec-duplicate-upload-idempotency"
type: "edge-case"
name: "Duplicate upload (same file content)"
status: "open"
summary: "User uploads the same PDF twice — currently we accept both."
keywords: ["upload", "idempotency", "dedupe"]
updated: "2026-04-26"
tags: ["edge-case", "upload"]
---

## Overview

We do not dedupe by content hash today. Each upload is a distinct `uploadId`.

## Scenario

Same PDF posted twice.

## Why It Happens

User clicks twice; user re-uploads after editing.

## Expected Behavior

Accept both. Each gets its own row, R2 object, queue message, and parsed Resume row.

## Failure Behavior

If we silently coalesced we would surprise users who genuinely re-uploaded after editing.

## Impacted Feature

[[feature-upload-pdf]]

## Impacted Code / Files

- [[apps/api/src/features/upload/service.ts]]

## Test Coverage

Future — explicit "two uploads → two rows" test.

## Mitigation / Handling

None now. Future: optional `If-Match` content-hash to opt into dedupe.

## Notes

[[pdf-parser-app]] idempotency is per `uploadId`, not per content hash — see [[ec-message-redelivery-idempotency]] for the PDF parser app side.
