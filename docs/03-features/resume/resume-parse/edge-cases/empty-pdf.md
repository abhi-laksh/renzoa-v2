---
id: "ec-empty-pdf"
type: "edge-case"
name: "PDF with no extractable text"
status: "open"
summary: "pdf-parse returns an empty string."
keywords: ["pdf", "empty"]
updated: "2026-04-26"
tags: ["edge-case", "resume-parse"]
---

## Overview

A valid PDF with no text layer (often blank pages or stripped fonts).

## Scenario

`extractText(bytes)` returns `''` or whitespace-only.

## Why It Happens

User uploaded the wrong file or a corrupted export.

## Expected Behavior

`PermanentError('EMPTY_PDF')` → `uploads.status='failed'` with explicit message → DLQ.

## Failure Behavior

LLM hallucinates a Resume from nothing.

## Impacted Feature

[[feature-resume-parse]]

## Impacted Code / Files

- [[apps/pdf-parser/src/strategies/parsing/pdf.ts]]

## Test Coverage

[[test-resume-parse-handles-empty-pdf]]

## Mitigation / Handling

Length threshold guard before AI call.

## Notes

—
