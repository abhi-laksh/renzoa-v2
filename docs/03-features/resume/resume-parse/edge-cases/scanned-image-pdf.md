---
id: "ec-scanned-image-pdf"
type: "edge-case"
name: "Scanned (image-only) PDF"
status: "open"
summary: "PDF is purely scanned images — no text layer; pdf-parse returns nothing useful."
keywords: ["pdf", "scanned", "ocr"]
updated: "2026-04-26"
tags: ["edge-case", "resume-parse"]
---

## Overview

OCR is out of scope today.

## Scenario

PDF whose pages are images only.

## Why It Happens

User scanned a paper resume.

## Expected Behavior

Same as [[ec-empty-pdf]] — permanent failure with a user-actionable error message.

## Failure Behavior

LLM invents content.

## Impacted Feature

[[feature-resume-parse]]

## Impacted Code / Files

- [[apps/pdf-parser/src/strategies/parsing/pdf.ts]]

## Test Coverage

[[test-resume-parse-handles-empty-pdf]]

## Mitigation / Handling

Same length-threshold check; future: route to OCR strategy.

## Notes

Future strategy: `OcrParsingStrategy` registered alongside `PdfParsingStrategy` in [[pdf-parser-arch]].
