---
id: "ec-isr-stale-blog"
type: "edge-case"
name: "ISR stale window after blog update"
status: "open"
summary: "A published or edited blog post can serve stale HTML for up to one revalidate window (24h for [[apps/web/app/(public)/blogs/[slug]/page.tsx]]) unless on-demand revalidation is wired. Documents the worst case and the planned fix."
keywords: ["isr", "stale", "blog", "revalidate", "r2-cache"]
updated: "2026-04-27"
tags: ["edge-case", "web-ui", "isr"]
---

## Overview

Blog posts under `(public)/blogs/[slug]` are ISR'd with `revalidate = 86400` (24h). If a post is edited or unpublished, readers can see stale HTML until the cache expires or an on-demand revalidation is triggered. The on-demand path exists in design ([[apps/web/app/api/revalidate/route.ts]] + `REVALIDATE_SECRET`) but the publish webhook is TBD.

---

## Scenario

- Author edits `hello-world.mdx`, redeploys (or pushes content via a future blog admin path).
- Reader hits `/blogs/hello-world`.
- Cloudflare Worker serves the cached version from R2 (via [[tool-opennextjs]] R2 incremental cache).
- Reader sees old content for up to 24h.

---

## Why It Happens

- ISR is time-based by default. `revalidate = 86400` means the first request after the window triggers a regeneration; until then, the cached version is served.
- OpenNext stores the cache in the R2 bucket bound as `NEXT_INC_CACHE_R2_BUCKET` (see [[web-infra]]). The cache key is route + params, not content hash.

---

## Expected Behavior

- After publish: a webhook on [[api]] (future) POSTs to [[apps/web/app/api/revalidate/route.ts]] `{ path: '/blogs/<slug>', secret: REVALIDATE_SECRET }`.
- Route handler verifies the secret and calls `revalidatePath('/blogs/<slug>')` (and `/blogs` for the index).
- Next request triggers regeneration; cached entry is replaced within seconds.

---

## Failure Behavior

If on-demand revalidation isn't wired (current state):

- Worst case: 24h of stale content for individual posts; 10 min for the blog index.
- For unpublishes: the post stays accessible until the window expires — if it must be removed immediately, a deploy is required.

---

## Impacted Feature

[[feature-web-ui]] (ISR policy); content surfaces under [[web]] blogs routes.

---

## Impacted Code / Files

- [[apps/web/app/(public)/blogs/page.tsx]] — index ISR.
- [[apps/web/app/(public)/blogs/[slug]/page.tsx]] — per-slug ISR.
- [[apps/web/app/api/revalidate/route.ts]] — planned revalidation handler.
- [[apps/web/lib/env.ts]] — `REVALIDATE_SECRET`.
- [[apps/web/wrangler.jsonc]] — R2 binding for the cache.

---

## Test Coverage

No automated test today. Manual smoke: edit a blog post, watch the cache age.

---

## Mitigation / Handling

- **Short-term:** Document the stale window. Operators can force a deploy to bust the R2 cache (deploys clear/version the cache namespace).
- **Medium-term:** Implement the planned revalidation handler:

```ts
// apps/web/app/api/revalidate/route.ts
import { revalidatePath } from 'next/cache';
import { env } from '@/lib/env';

export async function POST(req: Request) {
  const { path, secret } = await req.json();
  if (secret !== env.REVALIDATE_SECRET) return new Response('forbidden', { status: 403 });
  revalidatePath(path);
  return Response.json({ ok: true });
}
```

- **Long-term:** Wire a publish webhook from a future blog admin in [[api]] to call this endpoint on every publish/edit/unpublish.

---

## Notes

- For removal-required-immediately scenarios (legal takedown, etc.), the only guaranteed fast path is a deploy until the webhook lands.
- R2 cache costs scale with revalidation frequency; 24h is the right starting point for blog posts.
