---
id: "test-contenteditable-autosave"
type: "test"
name: "Contenteditable editor — paste sanitisation + autosave"
status: "draft"
test_type: "integration"
summary: "Browser-mode test for the resume editor: pasted styled HTML is sanitised, structured patches are emitted to useEditorStore, useAutosave debounces a single resume.update mutation, react-pdf preview re-renders from the in-memory Resume."
keywords: ["contenteditable", "paste", "autosave", "editor", "vitest-browser"]
updated: "2026-04-27"
tags: ["test", "web-ui", "editor"]
---

## Overview

Verifies the editor's three load-bearing behaviours: paste sanitisation strips style + script + unsupported tags; user input emits structured patches; autosave debounces N patches into one mutation call.

---

## What Is Being Tested

- [[apps/web/hooks/useContentEditable.ts]] — paste interceptor + input → patch.
- [[apps/web/lib/contenteditable/sanitiser.ts]] — HTML sanitiser (allowlist).
- [[apps/web/lib/contenteditable/patch.ts]] — DOM diff → structured patch.
- [[apps/web/hooks/useAutosave.ts]] — debouncing + dirty-flag handling.
- [[apps/web/lib/stores/editor.ts]] — store updates.
- [[apps/web/features/resumes/components/ResumeEditor.tsx]] — wrapper.
- [[apps/web/features/resumes/components/ResumePreview.tsx]] — preview re-render trigger (smoke check).

---

## Test Cases

- **Paste from Word:** paste a fixture HTML containing `<o:p>`, inline `style`, MSO conditional comments. Resulting DOM contains only allowed tags; patch reflects plain text content. See [[ec-contenteditable-paste]].
- **Paste with `<script>`:** script tag is stripped; no execution.
- **Paste with `<a href="javascript:...">`:** the unsafe scheme is dropped; the anchor is removed (or its `href` cleared).
- **Type a few characters:** each input emits a patch; `useEditorStore.dirty` becomes `true`.
- **Autosave debounce:** rapidly type 10 characters within 500ms → exactly one `resume.update` mutation fires after the debounce window (default 800ms).
- **No autosave when not dirty:** mounting the editor with prefilled content but no edits does not call `resume.update`.
- **Preview re-render:** after a patch, the react-pdf preview component re-renders with the updated Resume JSON (smoke: assert prop change, do not assert pixel output).

---

## Pass Criteria

- Sanitiser output matches expected allowlist for each fixture.
- Exactly one mutation per debounce window.
- `dirty` flag toggles correctly (true after edit, false after successful save).
- Preview renders the latest in-memory Resume.

---

## Failure Criteria

- Any forbidden tag survives sanitisation → security regression.
- Multiple mutations per debounce → write storm risk.
- `dirty` stuck true → unbounded autosave.

---

## Setup / Preconditions

- Mock the tRPC `resume.update` mutation; resolve immediately with the input echoed.
- Provide HTML paste fixtures under `apps/web/features/resumes/__fixtures__/` (Word, Google Docs, malicious).
- Use `userEvent.paste()` from `@testing-library/user-event` (works in browser mode).
- Use fake timers (`vi.useFakeTimers()`) to advance the autosave debounce.

---

## How to Run

```
pnpm --filter web test --run apps/web/features/resumes/components/ResumeEditor.test.tsx
```

---

## Related Code

- [[apps/web/features/resumes/components/ResumeEditor.tsx]]
- [[apps/web/hooks/useContentEditable.ts]]
- [[apps/web/hooks/useAutosave.ts]]
- [[apps/web/lib/contenteditable/sanitiser.ts]]
- [[apps/web/lib/contenteditable/patch.ts]]
- [[apps/web/lib/stores/editor.ts]]

---

## Related Task

n/a — feature-level test for [[feature-web-ui]] / [[feature-tailor-resume]] web surface.

---

## Notes

- Sanitiser fixtures should grow over time as we encounter new clipboard payloads in production.
- Debounce window is configurable (default 800ms); test asserts behaviour, not the exact timing constant.
