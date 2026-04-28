---
id: "tool-pdf-parse"
type: "tool"
name: "pdf-parse"
status: "adopted"
summary: "Library that extracts text from PDF bytes. Used in pdf-parser-app's PdfParsingStrategy as the first step before LLM structuring."
category: "library"
version: "latest"
docs: "https://www.npmjs.com/package/pdf-parse"
keywords: ["pdf", "parsing", "text-extraction", "pdf-parser-app"]
updated: "2026-04-26"
tags: ["tool", "pdf", "pdf-parser"]
---

## Overview

`pdf-parse` extracts plain text from PDF byte streams. Used inside [[pdf-parser-app]] to produce the raw text that [[tool-ai-sdk-pdf-parser]] structures via `generateObject`.

---

## Purpose

- Reliable text extraction from arbitrary user-uploaded PDFs.
- Cheap pre-processing step before paying for an LLM call.

---

## Where Used

- [[pdf-parser-app]] — [[apps/pdf-parser/src/adapters/pdf.ts]] wraps the library; [[apps/pdf-parser/src/strategies/parsing/pdf.ts]] is the only caller.

---

## Setup

- Install: `pnpm --filter pdf-parser add pdf-parse`.
- Wrap behind an adapter — never import directly from pipeline code.
- May require `nodejs_compat` Wrangler flag depending on version.

---

## Common Usage

```ts
// adapters/pdf.ts
import pdfParse from 'pdf-parse';
export async function extractText(bytes: Uint8Array): Promise<string> {
  const result = await pdfParse(bytes);
  return result.text;
}
```

Patterns:

- Defensive size check before calling — large PDFs can blow the CPU budget.
- Trim + normalise whitespace before handing to LLM.
- On parse error, mark as permanent failure.

---

## Config

- No config; pass bytes in.

---

## Limitations

- CPU-heavy on large PDFs; can exceed Cloudflare Workers CPU limits.
- Bundle size is significant — affects Cloudflare Workers upload size.
- Doesn't handle scanned PDFs (image-only) — would need OCR (out of scope).
- Some PDF features (forms, annotations) are not surfaced as text.

---

## Alternatives

- **pdfjs-dist** — heavier, more capable, harder to bundle for Cloudflare Workers.
- **Cloud OCR APIs (Google Document AI, AWS Textract)** — better for scanned PDFs; breaks CF-only.

---

## Notes

- Track Cloudflare Workers bundle size after each version bump.
- Consider chunking very large PDFs and running multiple LLM passes (future work).
