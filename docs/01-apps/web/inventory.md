---
id: "web-inventory"
type: "index"
name: "Web — Pages, Components, Hooks, Stores, Lib, Constants Inventory"
status: "draft"
summary: "MOC of every planned file in [[web]]: routes, layouts, shared components, feature components, hooks, Zustand stores, lib utilities, constants, and forms (with Zod schema location + tRPC procedure submitted to)."
keywords: ["web", "inventory", "moc", "components", "hooks", "stores", "constants"]
updated: "2026-04-27"
tags: ["index", "web"]
---

This is the brainstormed scaffold for [[web]]. Every link is a planned file; Obsidian will resolve them once code lands. See [[web]] for the app entry, [[web-arch]] for architecture, [[web-infra]] for deploy.

---

## Pages (App Router routes)

Root + providers:

- [[apps/web/app/layout.tsx]] — root layout: `ThemeProvider`, tRPC Provider, React Query Provider, Toast provider.
- [[apps/web/app/globals.css]] — Tailwind base + theme tokens (CSS vars, light + dark).
- [[apps/web/app/robots.ts]] — robots from [[apps/web/lib/seo/constants.ts]].
- [[apps/web/app/sitemap.ts]] — sitemap (public routes only).
- [[apps/web/app/favicon.ico]] — site icon.

Public route group `(public)/`:

- [[apps/web/app/(public)/layout.tsx]] — public header + footer.
- [[apps/web/app/(public)/about/page.tsx]] — marketing about (ISR, hourly).
- [[apps/web/app/(public)/blogs/page.tsx]] — blog index (ISR, 10 min).
- [[apps/web/app/(public)/blogs/[slug]/page.tsx]] — blog post (ISR daily + on-demand). Reads MDX from [[apps/web/content/blogs/]].
- [[apps/web/content/blogs/hello-world.mdx]] — single example blog post (rest deferred to launch).
- [[apps/web/app/(public)/login/page.tsx]] — Google sign-in (`dynamic = 'force-dynamic'`; not ISR). See [[feature-g-auth]].

Protected route group `(protected)/`:

- [[apps/web/app/(protected)/layout.tsx]] — auth gate; app header + sidebar; no footer.
- [[apps/web/app/(protected)/resumes/page.tsx]] — list of user resumes.
- [[apps/web/app/(protected)/resumes/new/page.tsx]] — upload PDF + LinkedIn import + create blank.
- [[apps/web/app/(protected)/resumes/[id]/page.tsx]] — resume detail (read-only preview, tabs for [[feature-interview-qa]] / [[feature-concept-topics]]).
- [[apps/web/app/(protected)/resumes/[id]/edit/page.tsx]] — contenteditable editor + autosave + react-pdf preview pane.
- [[apps/web/app/(protected)/resumes/[id]/tailor/page.tsx]] — tailor against a stored job ([[feature-tailor-resume]]).
- [[apps/web/app/(protected)/cover-letters/page.tsx]] / [[apps/web/app/(protected)/cover-letters/new/page.tsx]] / [[apps/web/app/(protected)/cover-letters/[id]/page.tsx]] / [[apps/web/app/(protected)/cover-letters/[id]/edit/page.tsx]]
- [[apps/web/app/(protected)/jobs/page.tsx]] / [[apps/web/app/(protected)/jobs/new/page.tsx]] / [[apps/web/app/(protected)/jobs/[id]/page.tsx]]
- [[apps/web/app/(protected)/profile/page.tsx]] — user profile + LinkedIn URL sync ([[feature-linkedin-sync]]).

ISR on-demand revalidation route handler (planned):

- [[apps/web/app/api/revalidate/route.ts]] — POST `{ path, secret }` → `revalidatePath(path)`. See [[web-infra]] and [[ec-isr-stale-blog]].

---

## Layouts

- `RootLayout` — [[apps/web/app/layout.tsx]] — global providers; nothing visual.
- `PublicLayout` — [[apps/web/app/(public)/layout.tsx]] — `PublicHeader` + `SiteFooter`.
- `ProtectedLayout` — [[apps/web/app/(protected)/layout.tsx]] — auth gate (server component) + `ProtectedHeader` + `AppSidebar`. **No footer.**

Layout-only components:

- `AppSidebar` — [[apps/web/components/shared/app-sidebar/]].
- `PublicHeader` — [[apps/web/components/shared/site-header/]] (public variant).
- `ProtectedHeader` — [[apps/web/components/shared/app-header/]] (auth'd app top bar).
- `SiteFooter` — [[apps/web/components/shared/site-footer/]].

---

## Shared components

Under [[apps/web/components/shared/]]. Each has `index.ts` + `constants/` + `<Component>.tsx`:

- [[apps/web/components/shared/site-header/]] — public marketing header (nav, brand, CTA).
- [[apps/web/components/shared/site-footer/]] — link groups, social, legal.
- [[apps/web/components/shared/app-header/]] — protected top bar (breadcrumbs slot, user menu, theme toggle).
- [[apps/web/components/shared/app-sidebar/]] — protected sidebar nav (Resumes, Cover Letters, Jobs, Profile).
- [[apps/web/components/shared/theme-toggle/]] — light / dark / system, reads/writes `useUiStore`.
- [[apps/web/components/shared/logo/]] — brand mark.
- [[apps/web/components/shared/nav-link/]] — `<Link>` wrapper that knows about active state.
- [[apps/web/components/shared/user-menu/]] — avatar + dropdown (Profile, Sign out).
- [[apps/web/components/shared/file-uploader/]] — reusable drag-drop / picker; used by all upload UIs ([[feature-upload-pdf]]).
- [[apps/web/components/shared/confirm-dialog/]] — generic confirm; backed by `useConfirm`.
- [[apps/web/components/shared/empty-state/]] — illustration + title + body + CTA.
- [[apps/web/components/shared/error-boundary-fallback/]] — generic error boundary fallback.
- [[apps/web/components/shared/loading-skeletons/]] — page + list + card skeletons.
- [[apps/web/components/shared/page-header/]] — title + actions slot.
- [[apps/web/components/shared/breadcrumbs/]] — App Router-aware breadcrumbs.
- [[apps/web/components/shared/command-menu/]] — `cmdk` palette (search, jump-to, actions).
- [[apps/web/components/shared/toast-provider/]] — shadcn `Toaster` mount + `useToast` hook bridge.

---

## Feature components

Under [[apps/web/features/<f>/components/]]. Each feature folder also has `constants/`, `index.ts`, `layouts/` (if needed), `lib/`, `types/`.

- `home/` — marketing surface (rendered on `(public)/` root or as part of `about`):
  - [[apps/web/features/home/components/Hero.tsx]]
  - [[apps/web/features/home/components/FeatureGrid.tsx]]
  - [[apps/web/features/home/components/Testimonials.tsx]]
  - [[apps/web/features/home/components/CTA.tsx]]
  - [[apps/web/features/home/components/FAQ.tsx]]
  - Content via [[apps/web/features/home/constants/]] (hero copy, grid items, testimonials, FAQ entries, CTA).
- `auth/`:
  - [[apps/web/features/auth/components/GoogleSignInButton.tsx]] — uses [[tool-google-auth-client]]. See [[feature-g-auth]].
  - [[apps/web/features/auth/components/AuthGate.tsx]] — client-side guard for nested islands when needed.
- `resumes/`:
  - [[apps/web/features/resumes/components/ResumeCard.tsx]]
  - [[apps/web/features/resumes/components/ResumeList.tsx]]
  - [[apps/web/features/resumes/components/ResumeUploader.tsx]] — wraps the shared file-uploader for [[feature-upload-pdf]].
  - [[apps/web/features/resumes/components/ResumeStatusBadge.tsx]] — pending / parsing / parsed / failed.
  - [[apps/web/features/resumes/components/ResumeEditor.tsx]] — contenteditable wrapper; emits patches to `useEditorStore`.
  - [[apps/web/features/resumes/components/ResumePreview.tsx]] — react-pdf `<PDFViewer>`.
  - [[apps/web/features/resumes/components/ResumeDownloadButton.tsx]] — react-pdf `<PDFDownloadLink>`.
  - [[apps/web/features/resumes/components/TailorDialog.tsx]] — picks a job, calls [[feature-tailor-resume]].
- `cover-letters/`:
  - [[apps/web/features/cover-letters/components/CoverLetterCard.tsx]]
  - [[apps/web/features/cover-letters/components/CoverLetterList.tsx]]
  - [[apps/web/features/cover-letters/components/CoverLetterEditor.tsx]] — contenteditable.
  - [[apps/web/features/cover-letters/components/CoverLetterPreview.tsx]] — react-pdf.
  - [[apps/web/features/cover-letters/components/CoverLetterDownloadButton.tsx]]
- `jobs/`:
  - [[apps/web/features/jobs/components/JobCard.tsx]]
  - [[apps/web/features/jobs/components/JobList.tsx]]
  - [[apps/web/features/jobs/components/JobForm.tsx]]
  - [[apps/web/features/jobs/components/JobDetailView.tsx]] — shows attached tailored resume + cover letter.
- `interview-qa/`:
  - [[apps/web/features/interview-qa/components/QaTabs.tsx]]
  - [[apps/web/features/interview-qa/components/QaList.tsx]]
  - [[apps/web/features/interview-qa/components/QaItem.tsx]]
  - [[apps/web/features/interview-qa/components/GenerateQaButton.tsx]] — opens form, calls [[feature-interview-qa]].
- `concept-topics/`:
  - [[apps/web/features/concept-topics/components/TopicCloud.tsx]]
  - [[apps/web/features/concept-topics/components/TopicList.tsx]]
  - [[apps/web/features/concept-topics/components/GenerateTopicsButton.tsx]] — calls [[feature-concept-topics]].
- `linkedin-sync/`:
  - [[apps/web/features/linkedin-sync/components/LinkedInUrlForm.tsx]] — RHF + zod, submits to [[feature-linkedin-sync]].
  - [[apps/web/features/linkedin-sync/components/SyncStatus.tsx]]
- `profile/`:
  - [[apps/web/features/profile/components/ProfileForm.tsx]]
  - [[apps/web/features/profile/components/AvatarPicker.tsx]]
- `blogs/`:
  - [[apps/web/features/blogs/components/BlogList.tsx]]
  - [[apps/web/features/blogs/components/BlogCard.tsx]]
  - [[apps/web/features/blogs/components/BlogPostBody.tsx]] — MDX renderer.
  - [[apps/web/features/blogs/components/TableOfContents.tsx]]

---

## Hooks

Under [[apps/web/hooks/]]:

- [[apps/web/hooks/useAuth.ts]] — wraps `trpc.auth.me.useQuery()`; `signOut` helper; redirect helper.
- [[apps/web/hooks/useUpload.ts]] — multipart POST to `/upload/*` ([[feature-upload-pdf]]); progress + cancel via `AbortController`; updates `useUploadStore`.
- [[apps/web/hooks/useResumeStatus.ts]] — polls `trpc.resume.status.useQuery({ uploadId })` with backoff until terminal state. See [[feature-resume-parse]].
- [[apps/web/hooks/useDebounce.ts]] — generic value debounce.
- [[apps/web/hooks/useAutosave.ts]] — debounced mutation trigger; pairs with `useEditorStore` dirty flag.
- [[apps/web/hooks/useMediaQuery.ts]]
- [[apps/web/hooks/useClipboard.ts]]
- [[apps/web/hooks/useTheme.ts]] — bridge over `useUiStore.theme` + system preference.
- [[apps/web/hooks/useToast.ts]] — wraps `useToastStore`.
- [[apps/web/hooks/useConfirm.ts]] — promise-returning confirm, backed by `confirm-dialog`.
- [[apps/web/hooks/useContentEditable.ts]] — sanitises pasted HTML, emits structured patches. See [[ec-contenteditable-paste]].

---

## Stores (Zustand)

Under [[apps/web/lib/stores/]]:

- [[apps/web/lib/stores/ui.ts]] — `useUiStore` (sidebar collapsed, theme). **Persisted** to localStorage (`name: 'rz-ui'`).
- [[apps/web/lib/stores/editor.ts]] — `useEditorStore` (current draft, dirty flag, last-saved-at). **Not persisted.**
- [[apps/web/lib/stores/upload.ts]] — `useUploadStore` (in-flight uploads, progress, cancel handles). **Not persisted.**
- [[apps/web/lib/stores/toast.ts]] — `useToastStore` (queue). **Not persisted.**

Auth is **never** in Zustand. See [[tool-zustand]].

---

## Lib

Under [[apps/web/lib/]]:

- [[apps/web/lib/trpc/client.ts]] — `trpc = createTRPCReact<AppRouter>()`.
- [[apps/web/lib/trpc/Provider.tsx]] — `<QueryClientProvider><trpc.Provider>` mount.
- [[apps/web/lib/trpc/links.ts]] — `httpBatchLink` config (`url`, `credentials: 'include'`, error link).
- [[apps/web/lib/trpc/server.ts]] — server-side helper (`createServerSideHelpers`) for server components; forwards cookie.
- [[apps/web/lib/auth/cookie.ts]] — server-component reader for `rz_session` cookie + `getSessionUser()` helper.
- [[apps/web/lib/format.ts]] — dayjs setup + formatters.
- [[apps/web/lib/cn.ts]] — clsx + tailwind-merge `cn` helper.
- [[apps/web/lib/env.ts]] — typed env access (Zod-validated; throws on boot).
- [[apps/web/lib/seo/constants.ts]] — title templates, OG defaults, robots policy.
- [[apps/web/lib/pdf/templates/ResumePdf.tsx]] — react-pdf Resume document.
- [[apps/web/lib/pdf/templates/CoverLetterPdf.tsx]] — react-pdf Cover Letter document.
- [[apps/web/lib/contenteditable/sanitiser.ts]] — paste HTML sanitiser. See [[ec-contenteditable-paste]].
- [[apps/web/lib/contenteditable/patch.ts]] — DOM diff → structured field patches.

---

## Constants

All page copy, link arrays, and labels come from constants files — never inline strings in JSX:

- [[apps/web/components/shared/site-header/constants/]] — public nav array, brand label, CTA copy.
- [[apps/web/components/shared/site-footer/constants/]] — link groups, social, legal text.
- [[apps/web/components/shared/app-sidebar/constants/]] — protected nav array (Resumes, Cover Letters, Jobs, Profile + icons).
- [[apps/web/features/home/constants/]] — hero copy, feature grid items, testimonials, FAQ entries, CTA.
- [[apps/web/features/resumes/constants/]] — list empty state, status labels, dialog titles, button labels.
- [[apps/web/features/cover-letters/constants/]]
- [[apps/web/features/jobs/constants/]]
- [[apps/web/features/interview-qa/constants/]]
- [[apps/web/features/concept-topics/constants/]]
- [[apps/web/features/linkedin-sync/constants/]]
- [[apps/web/features/profile/constants/]]
- [[apps/web/features/blogs/constants/]]
- [[apps/web/lib/seo/constants.ts]] — title templates, OG defaults, twitter handle.

---

## Forms (RHF + zod)

| Form | Component | Schema | Submits to (api file) |
|---|---|---|---|
| `LoginForm` (consent + GIS button) | [[apps/web/features/auth/components/GoogleSignInButton.tsx]] | n/a (token-only) | [[apps/api/src/features/auth/router.ts]] (`auth.googleSignIn`) — see [[feature-g-auth]] |
| `LinkedInUrlForm` | [[apps/web/features/linkedin-sync/components/LinkedInUrlForm.tsx]] | [[apps/web/features/linkedin-sync/lib/linkedin-url.schema.ts]] | [[apps/api/src/features/linkedin-sync/router.ts]] (`linkedin.sync`) — see [[feature-linkedin-sync]] |
| `JobForm` | [[apps/web/features/jobs/components/JobForm.tsx]] | [[apps/web/features/jobs/lib/job.schema.ts]] | [[apps/api/src/features/jobs/router.ts]] (`jobs.create` / `jobs.update`) — see [[feature-jobs]] |
| `ProfileForm` | [[apps/web/features/profile/components/ProfileForm.tsx]] | [[apps/web/features/profile/lib/profile.schema.ts]] | [[apps/api/src/features/auth/router.ts]] (`auth.updateProfile`) |
| `TailorPromptForm` | [[apps/web/features/resumes/components/TailorDialog.tsx]] | [[apps/web/features/resumes/lib/tailor-prompt.schema.ts]] | [[apps/api/src/features/resume/router.ts]] (`tailor.resume`) — see [[feature-tailor-resume]] |
| `CoverLetterPromptForm` | [[apps/web/features/cover-letters/components/CoverLetterEditor.tsx]] | [[apps/web/features/cover-letters/lib/cover-letter-prompt.schema.ts]] | [[apps/api/src/features/cover-letter/router.ts]] (`tailor.coverLetter`) — see [[feature-tailor-cover-letter]] |
| `GenerateQaForm` | [[apps/web/features/interview-qa/components/GenerateQaButton.tsx]] | [[apps/web/features/interview-qa/lib/generate-qa.schema.ts]] | [[apps/api/src/features/interview-qa/router.ts]] (`interviewQa.generate`) — see [[feature-interview-qa]] |
| `GenerateTopicsForm` | [[apps/web/features/concept-topics/components/GenerateTopicsButton.tsx]] | [[apps/web/features/concept-topics/lib/generate-topics.schema.ts]] | [[apps/api/src/features/concepts/router.ts]] (`concepts.extract`) — see [[feature-concept-topics]] |

Re-use Zod schemas from the api workspace package wherever the shape is identical to the tRPC input — see [[tool-typescript]].

---

## Related

- [[web]] · [[web-arch]] · [[web-infra]] · [[feature-web-ui]]
- [[arch-system]] · [[api-arch]]
