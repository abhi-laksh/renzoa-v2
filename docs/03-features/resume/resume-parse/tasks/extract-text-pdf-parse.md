---
id: "task-extract-text-pdf-parse"
type: "task"
name: "Extract text via pdf-parse (PdfParsingStrategy)"
status: "planned"
priority: "p0"
summary: "Implement `PdfParsingStrategy.extract` using the [[tool-pdf-parse]] adapter. Defensive size short-circuit; empty text → permanent failure."
assigned_to: ""
est: "0.5d"
breaking_change: false
decision: "Empty text → permanent (no point retrying a scan)."
keywords: ["pdf-parse", "strategy", "extract"]
updated: "2026-04-26"
tags: ["task", "resume-parse"]
---

## Overview

Strategy implementation that turns PDF bytes into raw text.

## Why

Decoupling extraction lets us swap engines (e.g., add OCR later) without touching the pipeline.

## Parent Feature

[[feature-resume-parse]]

## Implementation Plan

1. Implement [[apps/pdf-parser/src/adapters/pdf.ts]] `extractText(bytes): Promise<string>`.
2. In [[apps/pdf-parser/src/strategies/parsing/pdf.ts]] read R2 bytes, call adapter, return `{ text }`.
3. If `text.trim().length < 20` throw `PermanentError('EMPTY_PDF')` (see [[ec-empty-pdf]], [[ec-scanned-image-pdf]]).

## Subtasks

None.

## Files to Change

- [[apps/pdf-parser/src/adapters/pdf.ts]]
- [[apps/pdf-parser/src/strategies/parsing/pdf.ts]]

## Code References

- [[apps/pdf-parser/src/strategies/parsing/pdf.ts]]

## Related Tests

- [[test-resume-parse-happy-path]]
- [[test-resume-parse-handles-empty-pdf]]

## Blockers

[[task-fetch-pdf-from-r2]]

## Done Criteria

- Valid PDF → non-empty text.
- Scanned/empty PDF → permanent error and `uploads.status='failed'`.

## Notes

[[tool-pdf-parse]] is large; tree-shake; consider dynamic import.
