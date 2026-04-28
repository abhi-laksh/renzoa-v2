---
id: "feature-web-ui"
type: "feature"
name: "Web UI (theme, layouts, route groups, editor, preview)"
status: "planned"
priority: "p0"
summary: "Cross-cutting web-only feature: theme system, route group layout split (public vs protected), header variants, ISR strategy per public route, contenteditable resume/cover-letter editor with paste sanitisation + autosave, react-pdf preview/download. The connective tissue every other web surface depends on."
domain: "web-ui"
owner: "platform"
parent: ""
impact: "Every page in [[web]] inherits from this — layouts, theme, auth gate, editor primitives, PDF preview. Regressions here surface everywhere."
decision: "Two route groups with separate layout chains; no shared header/footer between public and protected; auth gating in the protected server-component layout; contenteditable + structured patches over a rich-text framework; react-pdf strictly client-side."
keywords: ["web-ui", "layout", "theme", "isr", "contenteditable", "react-pdf", "auth-gate"]
updated: "2026-04-27"
tags: ["feature", "web-ui", "frontend"]
---

## Overview

`web-ui` is the bag of cross-cutting concerns specific to [[web]] that don't belong to any single domain feature: the dual layout tree (`(public)` vs `(protected)`), header variants, theme tokens, ISR policy per public route, the auth gate in the protected layout, the contenteditable editor + paste sanitiser used by both resume and cover-letter editing, the client-only react-pdf preview/download path, and the global toast / error-boundary plumbing. It's the connective tissue every other web surface ([[feature-resume-parse]] UI, [[feature-tailor-resume]] UI, etc.) sits on.

---

## Problem

Without a single coordinated web-UI doc, layout decisions, theme tokens, editor strategy, and ISR rules drift across feature folders. The contenteditable editor in particular is non-trivial enough (paste sanitisation, structured patches, autosave) that it needs to be designed once and reused — not re-invented per feature.

---

## Goal

- One layout per route group, shared via [[apps/web/app/(public)/layout.tsx]] and [[apps/web/app/(protected)/layout.tsx]]; mixing forbidden.
- Theme tokens centralised in [[apps/web/app/globals.css]]; never inline hex.
- Auth gate lives in the protected server-component layout — feature pages don't re-check.
- One contenteditable editor primitive (`useContentEditable` + `ResumeEditor`) reused by resume and cover-letter editing.
- One react-pdf preview/download path (`<PDFViewer>` + `<PDFDownloadLink>`); always client-only.
- ISR policy per public route documented and consistent.

---

## Scope

In:

- Root layout + providers (theme, tRPC, React Query, toast).
- `(public)` and `(protected)` layout trees, header variants, sidebar.
- Theme system (CSS vars + `useTheme` + `theme-toggle`).
- Auth gate in [[apps/web/app/(protected)/layout.tsx]].
- ISR policy declarations on public pages.
- Contenteditable editor primitives (`useContentEditable`, sanitiser, patch builder, `useAutosave`).
- React-pdf preview/download primitives.
- Global toast + error boundary fallback.

Out:

- Feature-specific business logic (lives in each feature's "Web Surface").
- API contracts (lives on [[api]] — see [[api-arch]]).
- Server-side rendering of PDFs (see [[tool-react-pdf]] notes).

---

## Parent App

[[web]]

---

## Sub-Features

- Public layout (header + footer).
- Protected layout (header + sidebar; auth gate; no footer).
- Theme system (light / dark / system).
- Contenteditable editor + paste sanitiser + autosave.
- React-pdf preview + download.
- Global toast + error boundary.

---

## Tasks

This feature is intentionally not decomposed into per-task docs (each child surface has its own work). The high-level work items live as sections in [[web-arch]] and as planned files in [[web-inventory]].

---

## Code / File References

Layouts + providers:

- [[apps/web/app/layout.tsx]] — root providers.
- [[apps/web/app/(public)/layout.tsx]] — public header + footer.
- [[apps/web/app/(protected)/layout.tsx]] — auth gate + app header + sidebar.
- [[apps/web/components/shared/site-header/]] / `site-footer/` / `app-header/` / `app-sidebar/`

Theme:

- [[apps/web/app/globals.css]] — CSS vars (`:root` + `.dark`).
- [[apps/web/components/theme-provider.tsx]] — class-strategy theme provider.
- [[apps/web/components/shared/theme-toggle/]] — UI control.
- [[apps/web/lib/stores/ui.ts]] — `useUiStore.theme`.
- [[apps/web/hooks/useTheme.ts]] — bridge.

Auth gate:

- [[apps/web/lib/auth/cookie.ts]] — `getSessionUser()` (server component).
- [[apps/web/hooks/useAuth.ts]] — client hook.
- See [[feature-g-auth]] for the api side.

Contenteditable editor:

- [[apps/web/hooks/useContentEditable.ts]]
- [[apps/web/lib/contenteditable/sanitiser.ts]] — paste HTML sanitiser. See [[ec-contenteditable-paste]].
- [[apps/web/lib/contenteditable/patch.ts]] — DOM diff → structured patches.
- [[apps/web/hooks/useAutosave.ts]]
- [[apps/web/lib/stores/editor.ts]] — draft + dirty flag.
- [[apps/web/features/resumes/components/ResumeEditor.tsx]] — wrapper.
- [[apps/web/features/cover-letters/components/CoverLetterEditor.tsx]] — wrapper.

React-pdf preview/download:

- [[apps/web/lib/pdf/templates/ResumePdf.tsx]] / [[apps/web/lib/pdf/templates/CoverLetterPdf.tsx]]
- [[apps/web/features/resumes/components/ResumePreview.tsx]] / `ResumeDownloadButton.tsx`
- [[apps/web/features/cover-letters/components/CoverLetterPreview.tsx]] / `CoverLetterDownloadButton.tsx`

Global toast + error boundary:

- [[apps/web/components/shared/toast-provider/]]
- [[apps/web/components/shared/error-boundary-fallback/]]
- [[apps/web/lib/stores/toast.ts]] / [[apps/web/hooks/useToast.ts]]

ISR:

- Each `(public)/<route>/page.tsx` declares `export const revalidate = N`.
- On-demand revalidation route handler: [[apps/web/app/api/revalidate/route.ts]] (planned).

---

## Dependencies

- [[web]], [[web-arch]], [[web-infra]], [[web-inventory]]
- [[feature-g-auth]] (auth gate consumes the cookie set by api)
- Tools: [[tool-nextjs]], [[tool-tailwind-css]], [[tool-shadcn-ui]], [[tool-tabler-icons]], [[tool-zustand]], [[tool-tanstack-react-query]], [[tool-trpc]], [[tool-react-pdf]], [[tool-react-hook-form]], [[tool-zod]], [[tool-google-auth-client]], [[tool-opennextjs]]

---

## Done Criteria

- Public route renders with public header + footer; protected route renders with app header + sidebar (no footer); switching is impossible without moving the file between groups.
- Theme toggle persists across reload (via `useUiStore` persist) and survives SSR without hydration mismatch.
- Visiting a `(protected)` URL while signed out redirects to `/login?next=<path>`.
- Pasting styled HTML into the resume editor strips style + script + unsupported tags ([[ec-contenteditable-paste]]).
- Editor autosaves a debounced patch to `resume.update` and updates the react-pdf preview within ~1s.
- Public ISR routes serve from R2 cache; on-demand revalidation invalidates within seconds ([[ec-isr-stale-blog]] worst-case window documented).
- Expired session mid-call surfaces a single toast + redirect to `/login` ([[ec-expired-session-protected]]).
- Tests [[test-login-flow-web]], [[test-upload-and-poll]], [[test-contenteditable-autosave]] pass.

---

## Notes

- This feature is the "vault for things that don't have a home elsewhere" — keep it tightly scoped. If a concern grows past a section, promote it to its own feature.
- The contenteditable choice is deliberate: a rich-text framework would force us to either round-trip HTML or implement a schema bridge anyway. Going straight to structured patches keeps the model honest.
- The react-pdf decision is also deliberate — see [[tool-react-pdf]]. Server-side render adds Worker bundle weight for no UX win.
