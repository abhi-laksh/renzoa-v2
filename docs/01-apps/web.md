---
id: "web"
type: "app"
name: "Web (Next.js on Cloudflare Workers via OpenNext)"
status: "planned"
summary: "Next.js App Router client for Renzoa v2. Deploys to Cloudflare Workers via OpenNext + Wrangler. Public ISR pages under (public)/, auth-gated client/SSR pages under (protected)/. Consumes [[api]] over tRPC; uploads via raw multipart."
kind: "web"
repo: "apps/web"
owner: "platform"
keywords: ["web", "nextjs", "app-router", "cloudflare-workers", "opennext", "trpc-client", "shadcn", "tailwind"]
updated: "2026-04-27"
tags: ["app", "web", "frontend"]
---

## Overview

`web` is the only user-facing surface in Renzoa v2. It is a Next.js (App Router) TypeScript app that ships to Cloudflare Workers through [[tool-opennextjs]] and [[tool-wrangler]]. It splits its routes into two trees: `(public)` for marketing/blog/login (ISR-friendly, public header + footer) and `(protected)` for the authenticated app (resumes, cover letters, jobs, profile — auth-gated, app header + sidebar, no footer). It consumes [[api]] via a typed tRPC client built off the inferred `AppRouter` exported from [[apps/api/src/trpc/router.ts]], and falls back to raw `fetch` only for `/upload/*` multipart and the Google OAuth callback when needed.

---

## Purpose

- Deliver the Renzoa product UI: resume editor, cover-letter editor, jobs CRUD, interview Q&A view, concept topics, LinkedIn import, profile.
- Render fast, cacheable public pages (marketing, blog) at the edge with ISR.
- Enforce auth on protected routes via the session cookie set by [[feature-g-auth]] on [[api]].
- Provide a contenteditable editor + react-pdf preview/download for resumes and cover letters.
- Stay strictly typed end-to-end against [[api]] via tRPC inference.

---

## Stack

- **Framework:** Next.js (App Router), TypeScript.
- **Runtime / deploy:** Cloudflare Workers via [[tool-opennextjs]] + [[tool-wrangler]].
- **UI:** [[tool-shadcn-ui]] + [[tool-tailwind-css]] + [[tool-tabler-icons]].
- **State:** [[tool-zustand]] (client islands), [[tool-tanstack-react-query]] via tRPC client cache (server data).
- **Forms:** [[tool-react-hook-form]] + [[tool-zod]] resolver.
- **API client:** [[tool-trpc]] client consuming `AppRouter` from [[apps/api/src/trpc/router.ts]] via a pnpm workspace package; raw `fetch` for `/upload/*`.
- **Auth:** [[tool-google-auth-client]] (`@react-oauth/google`) → ID token → POST to [[feature-g-auth]] → api sets httpOnly session cookie.
- **PDF render/download:** [[tool-react-pdf]] (`@react-pdf/renderer`) on the client.
- **Date/format:** [[tool-dayjs]], [[tool-clsx]] + tailwind-merge.
- **Tests:** [[tool-vitest-web]] (Vitest browser mode).
- **Lint/format:** [[tool-eslint-web]], [[tool-prettier]], [[tool-typescript]].

Architecture detail: [[web-arch]]. Infra detail: [[web-infra]]. Component/page inventory: [[web-inventory]].

---

## Tools

- [[tool-nextjs]]
- [[tool-tailwind-css]]
- [[tool-shadcn-ui]]
- [[tool-tabler-icons]]
- [[tool-tanstack-react-query]]
- [[tool-react-hook-form]]
- [[tool-zod]] (shared with [[api]])
- [[tool-zustand]]
- [[tool-clsx]]
- [[tool-dayjs]]
- [[tool-react-pdf]]
- [[tool-google-auth-client]]
- [[tool-trpc]] (client-side usage; see [[web-arch]])
- [[tool-opennextjs]]
- [[tool-wrangler]] (shared)
- [[tool-vitest-web]]
- [[tool-eslint-web]]
- [[tool-prettier]]
- [[tool-typescript]]

---

## External Services

- **Google Identity Services** — in-browser Google sign-in popup. ID token forwarded to [[api]] via [[feature-g-auth]].
- **Cloudflare** (Workers, R2 cache, custom domain) — see [[web-infra]] and [[arch-infra]].
- **[[api]]** — only backend dependency.

---

## Features

Surfaced by `web` (each existing feature has a "Web Surface" section linking back here):

- [[feature-g-auth]] — `app/(public)/login/page.tsx` Google sign-in.
- [[feature-upload-pdf]] — reusable uploader in `components/shared/file-uploader/`; used in resume + cover-letter creation.
- [[feature-resume-parse]] — upload UI + status polling on `(protected)/resumes/new/page.tsx`.
- [[feature-tailor-resume]] — editor + tailor flow at `(protected)/resumes/[id]/edit` and `[id]/tailor`.
- [[feature-tailor-cover-letter]] — editor at `(protected)/cover-letters/[id]/edit`.
- [[feature-interview-qa]] — tab inside resume detail view.
- [[feature-concept-topics]] — tab inside resume detail view.
- [[feature-linkedin-sync]] — form on `(protected)/profile/page.tsx`.
- [[feature-jobs]] — CRUD UI under `(protected)/jobs/`.

Web-only feature surface:

- [[feature-web-ui]] — cross-cutting web concerns (layout, theming, route groups, contenteditable editor, react-pdf preview, ISR strategy).

---

## Sub-Features

- Public layout vs protected layout (different headers; protected has no footer) — see [[web-arch]].
- Contenteditable autosave editor — see [[feature-web-ui]] and [[ec-contenteditable-paste]].
- Client-side PDF preview/download via [[tool-react-pdf]].

---

## Key Files

Planned source layout — links resolve when files are created:

- [[apps/web/app/layout.tsx]] — root layout: ThemeProvider + tRPC/React Query/Toast providers.
- [[apps/web/app/(public)/layout.tsx]] — public header + footer.
- [[apps/web/app/(public)/about/page.tsx]]
- [[apps/web/app/(public)/blogs/page.tsx]] / [[apps/web/app/(public)/blogs/[slug]/page.tsx]]
- [[apps/web/app/(public)/login/page.tsx]] — Google sign-in.
- [[apps/web/app/(protected)/layout.tsx]] — protected header + sidebar; auth gate; no footer.
- [[apps/web/app/(protected)/resumes/page.tsx]] / `new/page.tsx` / `[id]/page.tsx` / `[id]/edit/page.tsx` / `[id]/tailor/page.tsx`
- [[apps/web/app/(protected)/cover-letters/page.tsx]] / `new/page.tsx` / `[id]/page.tsx` / `[id]/edit/page.tsx`
- [[apps/web/app/(protected)/jobs/page.tsx]] / `new/page.tsx` / `[id]/page.tsx`
- [[apps/web/app/(protected)/profile/page.tsx]]
- [[apps/web/app/robots.ts]] / [[apps/web/app/sitemap.ts]]
- [[apps/web/lib/trpc/client.ts]] / [[apps/web/lib/trpc/Provider.tsx]] / [[apps/web/lib/trpc/links.ts]]
- [[apps/web/lib/auth/cookie.ts]] — server-component reader for session cookie set by [[api]].
- [[apps/web/lib/env.ts]] — Zod-validated typed env.
- [[apps/web/lib/cn.ts]] — clsx + tailwind-merge.
- [[apps/web/lib/format.ts]] — dayjs setup + formatters.
- [[apps/web/lib/pdf/templates/ResumePdf.tsx]] / [[apps/web/lib/pdf/templates/CoverLetterPdf.tsx]] — react-pdf documents.
- [[apps/web/lib/contenteditable/sanitiser.ts]] / [[apps/web/lib/contenteditable/patch.ts]]
- [[apps/web/components/ui/]] — shadcn-generated primitives (never hand-edit; see [[tool-shadcn-ui]]).
- [[apps/web/components/shared/site-header/]] / `site-footer/` / `app-header/` / `app-sidebar/` / `file-uploader/` / `theme-toggle/` / `user-menu/` / `command-menu/` / `confirm-dialog/` / `empty-state/` / `error-boundary-fallback/` / `loading-skeletons/` / `page-header/` / `breadcrumbs/` / `nav-link/` / `logo/` / `toast-provider/`
- [[apps/web/features/]] — per-feature UI islands; see [[web-inventory]].
- [[apps/web/hooks/]] — `useAuth`, `useUpload`, `useResumeStatus`, `useDebounce`, `useAutosave`, `useMediaQuery`, `useClipboard`, `useTheme`, `useToast`, `useConfirm`, `useContentEditable`.
- [[apps/web/next.config.mjs]] / [[apps/web/open-next.config.ts]] / [[apps/web/wrangler.jsonc]] / [[apps/web/components.json]] / [[apps/web/eslint.config.mjs]] / [[apps/web/postcss.config.mjs]] / [[apps/web/tsconfig.json]] / [[apps/web/.prettierrc]]

Full inventory: [[web-inventory]].

---

## Config / Env

Public (browser-readable, prefixed `NEXT_PUBLIC_`):

- `NEXT_PUBLIC_API_BASE_URL` — base URL of [[api]] (e.g. `https://api.renzoa.app`).
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID` — same value as [[api]] `GOOGLE_CLIENT_ID`; used by [[tool-google-auth-client]].
- `NEXT_PUBLIC_R2_PUBLIC_URL` — base URL for any public R2 assets (blog images, etc).
- `NEXT_PUBLIC_APP_ENV` — `dev` | `prod` (toggles dev-only UI).

Server-only (read in server components / route handlers):

- `API_BASE_URL` — server-side base URL (may differ when calling from inside Cloudflare for low-latency).
- `REVALIDATE_SECRET` — ISR on-demand revalidation token (matches the api endpoint that pushes it).

Secrets: there are **no app-side secrets** in `web` — the session JWT lives in an httpOnly cookie set by [[api]], inaccessible to JS. Google client id is public.

All env access goes through [[apps/web/lib/env.ts]] (Zod-validated).

---

## Run / Deploy Notes

- **Local dev:** `pnpm --filter web dev` → `next dev`. tRPC client points at local [[api]] (`http://localhost:8787`). Google sign-in works against the dev OAuth client.
- **Build:** `pnpm --filter web build` → `next build` → `pnpm opennextjs-cloudflare build` to produce the Worker bundle.
- **Deploy:** `wrangler deploy --env <env>` from `apps/web` (config: [[apps/web/wrangler.jsonc]]).
- **Tests:** `pnpm --filter web test` → [[tool-vitest-web]] (Vitest browser mode, Playwright provider).
- **CI:** typecheck + test + OpenNext build on PR; deploy `dev` on merge to `main`; deploy `prod` on tag `web-vX.Y.Z`.

See [[web-infra]] for full deploy/bindings detail.

---

## Gotchas

- **App Router + Workers runtime:** server components run on the edge — no Node `Buffer`, no `fs`. Use Web APIs only. [[tool-opennextjs]] handles most adaptation but not all libraries.
- **react-pdf is client-only:** never import `@react-pdf/renderer` from a server component; gate with `'use client'` or dynamic import with `{ ssr: false }`.
- **ISR + R2 cache caveats:** OpenNext stores ISR caches in R2; the cache key includes the route + locale. On-demand revalidation is via `REVALIDATE_SECRET` HTTP push — not yet wired (TBD).
- **Auth cookie domain:** the session cookie is set by [[api]] (`api.renzoa.app`); for it to be readable from [[apps/web/lib/auth/cookie.ts]] in server components, both apps must share a parent domain (`renzoa.app`) and the cookie must use `Domain=.renzoa.app; Secure; HttpOnly; SameSite=Lax`. See [[web-infra]].
- **CORS:** [[api]] reads `WEB_ORIGIN` env (see [[api-infra]]); preview deploys need their own origin allowlist.
- **shadcn discipline:** components added strictly via `pnpm dlx shadcn@latest add <component>`; arbitrary Tailwind values (`text-[13px]`, `bg-[#fafafa]`) are blocked by ESLint. See [[tool-shadcn-ui]].
- **Public/protected layout swap:** moving a route between `(public)` and `(protected)` changes the layout tree and ISR semantics — review with care.
- **Login is public but not ISR:** keep `app/(public)/login/page.tsx` as a dynamic route — Google client id rotation should not require a redeploy of cached HTML.
