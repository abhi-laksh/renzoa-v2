---
id: "ec-wrong-mime"
type: "edge-case"
name: "Wrong mime / non-PDF upload"
status: "open"
summary: "File is not a PDF (image, doc, html)."
keywords: ["upload", "mime"]
updated: "2026-04-26"
tags: ["edge-case", "upload"]
---

## Overview

Header lies or user genuinely picks the wrong file.

## Scenario

`Content-Type` not `application/pdf`, or magic bytes not `%PDF-`.

## Why It Happens

Wrong file picked, browser mislabels, malicious payload.

## Expected Behavior

`400 BAD_REQUEST` code `WRONG_MIME`.

## Failure Behavior

[[tool-pdf-parse]] errors deep in the PDF parser app; `uploads` row stuck.

## Impacted Feature

[[feature-upload-pdf]]

## Impacted Code / Files

- [[apps/api/src/features/upload/router.ts]]

## Test Coverage

Covered indirectly by [[test-upload-pdf-happy-path]] and a negative case in the same suite.

## Mitigation / Handling

Both header check and magic-byte sniff.

## Notes

—
