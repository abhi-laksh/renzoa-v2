---
id: "tool-react-pdf"
type: "tool"
name: "@react-pdf/renderer"
status: "adopted"
summary: "Client-side PDF rendering for [[web]]. Used for resume + cover-letter preview and download. Server-side render path is intentionally NOT used."
category: "library"
version: "latest"
docs: "https://react-pdf.org/"
keywords: ["react-pdf", "pdf", "preview", "download"]
updated: "2026-04-27"
tags: ["tool", "frontend", "web", "pdf"]
---

## Overview

`@react-pdf/renderer` is the PDF document engine for [[web]]. We declare resume and cover-letter documents as React components, render them to a `<PDFViewer>` for preview, and offer a download button via `<PDFDownloadLink>` (or `pdf().toBlob()` for custom button styling). Everything runs in the browser — never on the Cloudflare Worker.

---

## Purpose

- WYSIWYG preview of the user's tailored resume / cover letter as it will print.
- Client-side download with no Worker CPU cost.
- Same JSON shape feeds preview, download, and (future) server-side prints — just not via this tool.

---

## Where Used

- [[web]] — document templates at [[apps/web/lib/pdf/templates/ResumePdf.tsx]] and [[apps/web/lib/pdf/templates/CoverLetterPdf.tsx]]. Consumed by:
  - `ResumePreview` ([[apps/web/features/resumes/components/ResumePreview.tsx]])
  - `ResumeDownloadButton` ([[apps/web/features/resumes/components/ResumeDownloadButton.tsx]])
  - `CoverLetterPreview` / `CoverLetterDownloadButton` (mirror).

---

## Setup

- Install: `pnpm --filter web add @react-pdf/renderer`.
- Register fonts once (in [[apps/web/lib/pdf/templates/ResumePdf.tsx]] or a shared init file):

```ts
import { Font } from '@react-pdf/renderer';
Font.register({ family: 'Inter', src: '/fonts/Inter-Regular.ttf' });
```

---

## Common Usage

```tsx
'use client';
import dynamic from 'next/dynamic';

const PDFViewer = dynamic(
  () => import('@react-pdf/renderer').then((m) => m.PDFViewer),
  { ssr: false },
);

export function ResumePreview({ resume }: { resume: Resume }) {
  return (
    <PDFViewer className="size-full">
      <ResumePdf resume={resume} />
    </PDFViewer>
  );
}
```

Patterns:

- **Always client-only.** Either `'use client'` or `dynamic(() => ..., { ssr: false })`.
- Templates are pure functions of Resume / CoverLetter JSON.
- Custom download button: `const blob = await pdf(<ResumePdf resume={r} />).toBlob()` then create an object URL.

---

## Config

- Fonts registered once per template module.

---

## Limitations

- **Server-side render is NOT used.** It works but adds bundle weight and font-loading complexity to the Worker; we keep PDFs client-side.
- Layout is print-style (`Page`, `View`, `Text`) — not HTML; no Tailwind classes apply.
- Bundle size is non-trivial — load only on the editor / preview routes via `next/dynamic`.

---

## Alternatives

- **Server-side puppeteer** — too heavy for Workers.
- **HTML → print CSS** — loses fidelity for download artifacts.

---

## Notes

- Document templates ([[apps/web/lib/pdf/templates/]]) are the single source of visual truth for printed output. Treat them like a brand asset — review changes carefully.
