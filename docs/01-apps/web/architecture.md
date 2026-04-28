---
id: "web-arch"
type: "architecture"
name: "Web — Internal Architecture"
status: "draft"
summary: "Next.js App Router app split into (public) and (protected) route groups with separate layout trees. Public routes ISR; protected routes auth-gated and dynamic. tRPC client consumes [[api]] AppRouter; raw fetch only for /upload/*. UI = shadcn/ui + Tailwind + tabler-icons. State = Zustand + React Query. Forms = react-hook-form + zod. Editor = contenteditable + react-pdf preview."
keywords: ["web", "architecture", "nextjs", "app-router", "trpc-client", "shadcn", "isr", "contenteditable"]
updated: "2026-04-27"
tags: ["architecture", "web", "frontend"]
---

## Overview

Inside [[web]] the App Router tree is sliced into two route groups with their own layout chains: `(public)` for the marketing site, blog, and login (ISR-friendly, public header + footer); `(protected)` for the authenticated product surface (auth-gated, app header + sidebar, no footer). One root layout supplies global providers (Theme, tRPC, React Query, Toast). Server data is fetched via a typed tRPC client built off the inferred `AppRouter` exported from [[apps/api/src/trpc/router.ts]]; binary uploads bypass tRPC and go through `POST /upload/*` on [[api]]. UI is shadcn/ui primitives + Tailwind tokens + tabler-icons. Local UI state is Zustand; server data state is React Query (via tRPC). Forms are react-hook-form + zod. The resume / cover-letter editor is contenteditable with sanitised paste + structured patches; preview/download is `@react-pdf/renderer` on the client. See [[web]] for the app-level entry, [[web-infra]] for deploy, [[arch-system]] for system context.

---

## Tech Stack

- [[tool-nextjs]] — App Router, server components, route groups, ISR.
- [[tool-typescript]] — strict; path aliases; `AppRouter` types from the api workspace package.
- [[tool-tailwind-css]] — utility CSS, theme tokens via CSS variables in `globals.css`.
- [[tool-shadcn-ui]] — primitive component library (generated into `components/ui/`, never hand-edited).
- [[tool-tabler-icons]] — `@tabler/icons-react` icon set.
- [[tool-tanstack-react-query]] — provides the cache layer for [[tool-trpc]] client.
- [[tool-trpc]] — typed RPC client (server-side import of `AppRouter` only — no runtime code from [[api]]).
- [[tool-zustand]] — local UI state slices.
- [[tool-react-hook-form]] + [[tool-zod]] — forms + resolvers.
- [[tool-react-pdf]] — client-only PDF documents and preview.
- [[tool-google-auth-client]] — `@react-oauth/google` for Google Identity Services.
- [[tool-dayjs]] / [[tool-clsx]] — utilities.
- [[tool-opennextjs]] / [[tool-wrangler]] — build + deploy.
- [[tool-vitest-web]] / [[tool-eslint-web]] / [[tool-prettier]] — test + lint + format.

---

## Tools

See [[web]] for the full list. Architecturally important: [[tool-nextjs]], [[tool-trpc]], [[tool-shadcn-ui]], [[tool-tailwind-css]], [[tool-zustand]], [[tool-react-hook-form]], [[tool-react-pdf]], [[tool-opennextjs]].

---

## External APIs

- **Google Identity Services** — in-browser Google sign-in via [[tool-google-auth-client]]; ID token shipped to [[feature-g-auth]] on [[api]].
- **[[api]]** — only backend dependency. Consumed via tRPC client + raw multipart for `/upload/*`.

---

## Frontend

This whole document is the frontend. Key sub-systems:

### Route group split

```
app/
├── layout.tsx                # RootLayout — providers
├── (public)/
│   ├── layout.tsx            # PublicLayout — site-header (public) + site-footer
│   ├── about/page.tsx        # ISR
│   ├── blogs/page.tsx        # ISR
│   ├── blogs/[slug]/page.tsx # ISR (per-slug)
│   └── login/page.tsx        # dynamic (NOT ISR)
└── (protected)/
    ├── layout.tsx            # ProtectedLayout — auth gate + app-header + app-sidebar; NO footer
    ├── resumes/...
    ├── cover-letters/...
    ├── jobs/...
    └── profile/page.tsx
```

The `(public)` and `(protected)` segments are **route groups** (parens), so they don't appear in the URL. They exist purely to give each subtree its own layout chain and rendering policy.

### Layout strategy

| Layout | File | Header | Footer | Auth | Render |
|---|---|---|---|---|---|
| Root | [[apps/web/app/layout.tsx]] | n/a | n/a | n/a | server, providers only |
| Public | [[apps/web/app/(public)/layout.tsx]] | `PublicHeader` | `SiteFooter` | none | static / ISR |
| Protected | [[apps/web/app/(protected)/layout.tsx]] | `ProtectedHeader` | none | required | dynamic (per-request) |

The two header variants are deliberately separate components (`components/shared/site-header/` for public marketing nav; `components/shared/app-header/` for the authed app top bar with user menu). Mixing variants is forbidden — easier to evolve in isolation.

### ISR strategy per public route

| Route | Revalidate | Notes |
|---|---|---|
| `/about` | `revalidate = 3600` | hourly |
| `/blogs` | `revalidate = 600` | 10 min — index updates with new posts |
| `/blogs/[slug]` | `revalidate = 86400` + on-demand | daily; on-demand revalidation via `REVALIDATE_SECRET` push from a future blog-publish webhook |
| `/login` | `dynamic = 'force-dynamic'` | never cached publicly — Google client id should be cheap to rotate |

OpenNext stores ISR caches in R2; details in [[web-infra]].

### Auth gating in (protected)/layout.tsx

The protected layout is a **server component** that:

1. Reads the session cookie via [[apps/web/lib/auth/cookie.ts]] (`cookies().get('rz_session')`).
2. If absent → `redirect('/login?next=<currentPath>')`.
3. If present → calls a server-side tRPC `auth.me` query (using a server-side tRPC client that forwards the cookie) to resolve the user.
4. On 401 → `redirect('/login')`. On success → renders children.

The same cookie is sent on every subsequent client tRPC call (httpOnly cookie, included automatically when `credentials: 'include'` is set on the tRPC link). See [[ec-expired-session-protected]] for the expired-during-session case.

### tRPC client setup

- [[apps/web/lib/trpc/client.ts]] — `createTRPCReact<AppRouter>()`. `AppRouter` is a **type-only import** from a pnpm workspace package re-exporting `apps/api/src/trpc/router.ts`. No runtime code from [[api]] ships in the web bundle.
- [[apps/web/lib/trpc/links.ts]] — `httpBatchLink({ url, fetch, headers, credentials: 'include' })`.
- [[apps/web/lib/trpc/Provider.tsx]] — wraps `<QueryClientProvider><trpc.Provider>` for client islands. Mounted in the root layout.
- A **server-side** tRPC caller variant (`createServerSideHelpers`) is used in server components for `auth.me` and any pre-fetch.

Procedures consumed (each links to its api file):

| Domain | Procedures | Api file |
|---|---|---|
| auth | `auth.me`, `auth.googleSignIn`, `auth.signOut` | [[apps/api/src/features/auth/router.ts]] |
| resume | `resume.list`, `resume.get`, `resume.getByUploadId`, `resume.delete`, `resume.status` | [[apps/api/src/features/resume/router.ts]] |
| tailor | `tailor.resume`, `tailor.coverLetter` | [[apps/api/src/features/resume/router.ts]] / [[apps/api/src/features/cover-letter/router.ts]] |
| interviewQa | `interviewQa.generate`, `interviewQa.list` | [[apps/api/src/features/interview-qa/router.ts]] |
| concepts | `concepts.extract`, `concepts.list` | [[apps/api/src/features/concepts/router.ts]] |
| jobs | `jobs.create`, `jobs.list`, `jobs.get`, `jobs.delete`, `jobs.attachArtifact` | [[apps/api/src/features/jobs/router.ts]] |
| linkedin | `linkedin.sync` | [[apps/api/src/features/linkedin-sync/router.ts]] |

Raw `fetch` (non-tRPC):

- `POST /upload/resume` — multipart, used by `useUpload` hook → [[apps/api/src/features/upload/router.ts]].
- `POST /upload/cover-letter` (future) — same shape.

### React Query config

- Default `staleTime: 30_000`, `gcTime: 5 * 60_000`.
- Suspense disabled by default (we render skeletons via `isPending`); opt-in suspense for the editor pre-fetch.
- One shared `QueryClient` per request (server-side helper) and one per browser (client provider).
- Mutation cache invalidation rules co-located with each mutation: e.g. `resume.delete` invalidates `resume.list`.

### Zustand stores

Slice files under [[apps/web/lib/stores/]]:

| Store | Purpose | Persisted? |
|---|---|---|
| `useUiStore` | sidebar collapsed state, theme preference | yes (localStorage; theme + UI prefs only — never auth) |
| `useEditorStore` | current draft content, dirty flag, last-saved-at | no |
| `useUploadStore` | in-flight uploads, progress, cancel handles | no |
| `useToastStore` | toast queue | no |

Auth lives in cookies + React Query cache for `auth.me` — never in Zustand.

### Forms (react-hook-form + zod)

- Uncontrolled by default (`register`); switch to `Controller` only for shadcn `Select`/`Combobox`.
- Schemas live next to forms in `features/<f>/lib/<form>.schema.ts` and re-use shared Zod where possible.
- Integration with shadcn `Form` (which wraps RHF context).

### UI = shadcn/ui + Tailwind + tabler-icons

- All primitives generated by `pnpm dlx shadcn@latest add <component>` into [[apps/web/components/ui/]]. Never hand-roll into that folder.
- No arbitrary Tailwind values — `text-[13px]`, `mt-[7px]`, `bg-[#fafafa]` are forbidden. Use `text-sm`, the spacing scale, and theme tokens (CSS vars in `globals.css`). ESLint blocks the bracketed form. See [[tool-shadcn-ui]] and [[tool-eslint-web]].
- Icons via `@tabler/icons-react` with `size-4` etc., not `width=16`. See [[tool-tabler-icons]].
- Extending shadcn primitives: **wrap, don't fork**. Compose `components/ui/foo.tsx` inside a `features/<f>/components/Foo.tsx` wrapper.

### Contenteditable strategy (resume / cover letter editor)

Resume and cover letter editing happens in a contenteditable surface, not a rich text framework, because:

- Output is structured Resume JSON, not HTML — we need a one-way mapping from edits → field patches.
- The DOM is small (a single document) and we control the schema.

Pipeline:

1. User edits a section. `useContentEditable` hook listens to `input` + `paste`.
2. Paste handler runs the sanitiser at [[apps/web/lib/contenteditable/sanitiser.ts]] (strips style, `script`, unsupported tags). See [[ec-contenteditable-paste]].
3. Each input emits a structured patch via [[apps/web/lib/contenteditable/patch.ts]] (e.g. `{ path: 'work.0.summary', value: '...' }`).
4. Patches feed `useEditorStore` (dirty flag set) and `useAutosave` debounces a tRPC `resume.update` mutation.
5. The right-hand pane re-renders the [[tool-react-pdf]] preview from the in-memory Resume JSON.

### react-pdf preview + download

- `apps/web/lib/pdf/templates/ResumePdf.tsx` and `CoverLetterPdf.tsx` are `@react-pdf/renderer` documents — pure functions of Resume/CoverLetter JSON.
- Preview pane uses `<PDFViewer>` (client-only, dynamic import with `{ ssr: false }`).
- Download button uses `<PDFDownloadLink>` or `pdf(<Doc/>).toBlob()` for a custom button.
- Server-side render path is **not** used — keeps the Workers bundle small and avoids font loading server-side.

### File upload flow

1. User picks a PDF in `ResumeUploader` ([[apps/web/features/resumes/components/ResumeUploader.tsx]]).
2. `useUpload` POSTs multipart to `[[apps/api/src/features/upload/router.ts]]` `/upload/resume`.
3. Api returns `{ uploadId }`.
4. `useResumeStatus(uploadId)` polls `resume.status` (tRPC) every 2s with backoff until `status === 'parsed'` or `'failed'`.
5. On parsed → optimistic insert into `resume.list` cache + redirect to `/resumes/[id]/edit`.

---

## Backend

N/A — `web` is purely frontend. The backend it consumes is [[api]] via the procedures listed above. See [[api-arch]].

---

## Cloud / Infra

See [[web-infra]] for OpenNext bindings, R2 ISR cache, env vars, custom domain, CORS, preview deploys, ISR cache invalidation.

---

## Apps

This document scopes [[web]]. Backend consumed: [[api]] (architecture: [[api-arch]]). Sibling backend: [[pdf-parser-app]] — invisible to web (only its outputs surface via [[api]]).

---

## Core Features

Surfaced by web (each existing feature has a "Web Surface" section):

- [[feature-g-auth]] · [[feature-upload-pdf]] · [[feature-resume-parse]] · [[feature-tailor-resume]] · [[feature-tailor-cover-letter]] · [[feature-interview-qa]] · [[feature-concept-topics]] · [[feature-linkedin-sync]] · [[feature-jobs]]
- [[feature-web-ui]] — web-only cross-cutting UI concerns.

---

## Constraints / Decisions

1. **Two route groups, two layout trees.** `(public)` vs `(protected)`. Never mix layouts. Moving a route between groups is a deliberate decision, not a refactor.
2. **Public routes ISR; login is dynamic; protected routes never publicly cached.** Auth cookie alone is enough to skip cache, but the explicit `dynamic` declaration is still required on `(protected)` segments.
3. **tRPC for everything except `/upload/*`.** No ad-hoc REST clients. Type-only import of `AppRouter` from the api workspace package.
4. **Session cookie is httpOnly, set by [[api]].** Web never touches the JWT. Logout is a tRPC mutation that asks api to clear the cookie.
5. **shadcn primitives are generated, not authored.** Hand-edits to `components/ui/` are PR-blocking.
6. **No arbitrary Tailwind values.** Theme tokens or spacing scale only. ESLint enforces.
7. **react-pdf is client-only.** Never import `@react-pdf/renderer` from a server component.
8. **Forms = react-hook-form + zod.** No raw `useState`-driven forms in feature code.
9. **State separation:** Zustand for local UI; React Query (via tRPC) for server data; cookies for auth. Never persist auth in Zustand.
10. **Workspace-shared types only.** No copy-pasting types from api into web.

---

## Risks / Gotchas

- **OpenNext + edge runtime drift.** Some npm packages assume Node — pin OpenNext version and watch the compat list.
- **Hydration mismatches** from theme provider on first render — gate dark-mode-aware UI behind `useEffect` mount checks.
- **tRPC error formatter** must match what api emits (Zod field errors). If api changes its formatter, web must too.
- **ISR stale window** for blog updates — see [[ec-isr-stale-blog]].
- **Session expiry mid-session** — see [[ec-expired-session-protected]]. Need a global mutation/query error handler that detects `UNAUTHORIZED` and triggers a soft re-login.
- **Contenteditable paste** is a notorious source of XSS / style leakage — the sanitiser at [[apps/web/lib/contenteditable/sanitiser.ts]] is load-bearing; see [[ec-contenteditable-paste]].
- **Bundle size** for the editor route — react-pdf + `@tabler/icons-react` (when not tree-shaken) can balloon. Use `next/dynamic` for the preview pane and per-icon imports.
- **Cookie domain pinning.** Web (`renzoa.app`) and api (`api.renzoa.app`) must share the parent domain so the session cookie is sent on tRPC calls. See [[web-infra]].
