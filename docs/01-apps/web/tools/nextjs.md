---
id: "tool-nextjs"
type: "tool"
name: "Next.js (App Router)"
status: "adopted"
summary: "Framework powering [[web]]. App Router, server components, route groups, ISR. Deploys to Cloudflare Workers via [[tool-opennextjs]]."
category: "library"
version: "latest"
docs: "https://nextjs.org/docs"
keywords: ["nextjs", "app-router", "server-components", "isr"]
updated: "2026-04-27"
tags: ["tool", "frontend", "web"]
---

## Overview

Next.js is the framework hosting [[web]]. We use the App Router exclusively — server components by default, client islands marked with `'use client'`, route groups for layout splits, and ISR for public pages. Production deploys go through [[tool-opennextjs]] to Cloudflare Workers; local dev is `next dev`.

---

## Purpose

- File-system routed React app with server components on the edge.
- Layout composition via nested layouts (root + `(public)` + `(protected)`).
- Built-in ISR for marketing/blog pages.
- Native `Metadata` / `sitemap` / `robots` APIs.

---

## Where Used

- [[web]] — sole framework. Entry: [[apps/web/app/layout.tsx]]. Route trees: `[[apps/web/app/(public)/]]` and `[[apps/web/app/(protected)/]]`. See [[web-arch]].
- Not used in [[api]] or [[pdf-parser-app]].

---

## Setup

- Install: `pnpm --filter web add next react react-dom`.
- Config: [[apps/web/next.config.mjs]].
- TS config: [[apps/web/tsconfig.json]] (`moduleResolution: bundler`, path aliases).

---

## Common Usage

```tsx
// apps/web/app/(public)/about/page.tsx
export const revalidate = 3600;
export default async function AboutPage() {
  return <main>...</main>;
}
```

```tsx
// apps/web/app/(protected)/layout.tsx — server component, auth gate
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth/cookie';

export default async function ProtectedLayout({ children }) {
  const user = await getSessionUser();
  if (!user) redirect('/login');
  return <ProtectedShell>{children}</ProtectedShell>;
}
```

Patterns:

- Route groups (`(public)`, `(protected)`) for layout splits. See [[web-arch]].
- `revalidate` for ISR; `dynamic = 'force-dynamic'` to opt out (login).
- Server components for data fetching where possible; client islands for interactivity.

---

## Config

- [[apps/web/next.config.mjs]] — minimal; OpenNext takes over for build output.
- `experimental.reactCompiler`: off for now.
- `images`: configured for the R2 public domain.

---

## Limitations

- Some Node-only APIs unavailable on the Workers runtime (handled by [[tool-opennextjs]] but not all libraries adapt).
- Streaming + edge runtime have subtle cookie/header semantics — test on the deployed Worker.

---

## Alternatives

- **Remix** — capable, but its Workers story is less polished than Next + OpenNext.
- **Astro** — static-leaning, weaker for the authed app surface.

---

## Notes

- App Router conventions are load-bearing across [[web-arch]] — don't switch parts of the tree to Pages Router.
- Pin Next + OpenNext versions together; compat matrix at [[tool-opennextjs]].
