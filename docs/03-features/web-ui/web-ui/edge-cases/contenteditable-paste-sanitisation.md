---
id: "ec-contenteditable-paste"
type: "edge-case"
name: "Contenteditable paste sanitisation"
status: "open"
summary: "Pasting from Word, Google Docs, or styled HTML into the resume/cover-letter editor must be stripped to plain semantic markup before reaching the structured patch pipeline. Unsanitised paste is an XSS vector and a layout-poisoning vector."
keywords: ["contenteditable", "paste", "xss", "sanitise", "editor"]
updated: "2026-04-27"
tags: ["edge-case", "web-ui", "security"]
---

## Overview

`contenteditable` accepts whatever the OS clipboard produces on `paste`: inline `style="..."`, `<font>`, `<o:p>`, MSO conditional comments, scripts, foreign attributes. Without sanitisation, a single paste from Word can break the editor's layout, leak unrelated styling into the react-pdf preview, or — worst case — inject executable HTML.

---

## Scenario

User copies content from one of:

- Microsoft Word / OneNote (heavy `mso-*` styles, `<o:p>` tags, smart quotes).
- Google Docs (inline `style` with computed colors, span-per-character).
- Generic webpage with embedded `<script>`, `<iframe>`, `data:` images.

…and pastes into a contenteditable section in [[apps/web/features/resumes/components/ResumeEditor.tsx]] or [[apps/web/features/cover-letters/components/CoverLetterEditor.tsx]].

---

## Why It Happens

Browsers honour the clipboard's HTML payload by default in contenteditable. The `paste` event exposes the raw string via `clipboardData.getData('text/html')`. We must intercept and rewrite, then `document.execCommand('insertHTML', ...)` (or, preferred, build a sanitised fragment + insert via Range API) the cleaned version.

---

## Expected Behavior

- Strip: `<script>`, `<style>`, `<iframe>`, `<object>`, `<embed>`, `<link>`, `<meta>`, MSO/Office-specific tags, all attributes except an allowlist (`href` on `<a>`, basic structural).
- Rewrite: `<b>` → `<strong>`, `<i>` → `<em>`, `<font>` → strip wrapper.
- Drop all inline `style`, all `class`, all `id`.
- Preserve: paragraph breaks, line breaks, `<a>` (with safe `href`), `<ul>/<ol>/<li>`, `<strong>/<em>`.
- After sanitisation, `useContentEditable` emits the same structured patches it would for typed input — the downstream pipeline can't tell paste from typing.

---

## Failure Behavior

If unhandled:

- Pasted `style="color: red"` leaks into the resume preview (fonts, colours that aren't in the template).
- Pasted `<script>` could execute on insert (XSS) — modern browsers strip script during contenteditable insertion in most cases, but `<img onerror>` and similar attribute-based vectors still apply.
- Pasted `<o:p>` and MSO comments crash the patch builder when it expects clean DOM.

---

## Impacted Feature

[[feature-web-ui]] — and via it, every editor surface ([[feature-tailor-resume]] web side, [[feature-tailor-cover-letter]] web side).

---

## Impacted Code / Files

- [[apps/web/lib/contenteditable/sanitiser.ts]] — the sanitiser module.
- [[apps/web/lib/contenteditable/patch.ts]] — DOM diff → patches; assumes sanitised input.
- [[apps/web/hooks/useContentEditable.ts]] — wires the `paste` listener.
- [[apps/web/features/resumes/components/ResumeEditor.tsx]]
- [[apps/web/features/cover-letters/components/CoverLetterEditor.tsx]]

---

## Test Coverage

Test: [[test-contenteditable-autosave]] covers the basic paste → sanitise → patch path with a Word-style payload fixture. Add specific paste-vector tests inline in the same suite.

---

## Mitigation / Handling

- Intercept `paste` in `useContentEditable`; call `e.preventDefault()`; read `clipboardData.getData('text/html')` (fallback to `'text/plain'`).
- Run through the sanitiser (DOMPurify-style allowlist; we ship our own minimal allowlist to avoid an extra dep).
- Insert sanitised fragment via `document.execCommand('insertHTML', false, cleanHtml)` or a Range-based insertion for better cursor handling.
- Always include attribute allowlist: only `href` on `<a>` (with `http:` / `https:` / `mailto:` schemes); everything else dropped.
- Add a CSP `default-src 'self'` baseline at the OpenNext layer so even if a script slips through it can't load remote.

---

## Notes

- DOMPurify is the obvious dependency; we evaluated and chose to ship a smaller in-repo allowlist sanitiser to keep the editor route light. If the allowlist outgrows ~150 lines, swap to DOMPurify.
- This is a hard PR-blocker for the editor route — review of `sanitiser.ts` requires two reviewers.
