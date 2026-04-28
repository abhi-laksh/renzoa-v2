---
id: "tool-tanstack-react-query"
type: "tool"
name: "TanStack React Query"
status: "adopted"
summary: "Server-data cache for [[web]]. Comes via the [[tool-trpc]] React client. Default staleTime 30s; suspense opt-in for the editor pre-fetch."
category: "library"
version: "latest"
docs: "https://tanstack.com/query/latest"
keywords: ["react-query", "tanstack", "cache", "trpc"]
updated: "2026-04-27"
tags: ["tool", "frontend", "web", "state"]
---

## Overview

React Query is the cache + lifecycle layer for all server data in [[web]]. We don't use it directly — we use it through the [[tool-trpc]] React client, which exposes typed `useQuery` / `useMutation` hooks per procedure. One `QueryClient` per request on the server (via `createServerSideHelpers`), one per browser tab on the client.

---

## Purpose

- Cache, dedupe, and revalidate server data without hand-written effects.
- Mutation invalidation rules co-located with the call site.
- Suspense + error-boundary integration for routes that opt in.

---

## Where Used

- [[web]] — every tRPC call. Provider mounted in [[apps/web/lib/trpc/Provider.tsx]].

---

## Setup

- Install: `pnpm --filter web add @tanstack/react-query @trpc/react-query`.
- Provider: [[apps/web/lib/trpc/Provider.tsx]].

---

## Common Usage

```tsx
const { data, isPending } = trpc.resume.list.useQuery();

const utils = trpc.useUtils();
const remove = trpc.resume.delete.useMutation({
  onSuccess: () => utils.resume.list.invalidate(),
});
```

Patterns:

- `staleTime: 30_000`, `gcTime: 5 * 60_000` global default.
- Suspense **off** by default — render skeletons via `isPending`.
- Suspense **on** for the resume editor pre-fetch (wrapped in `<Suspense>` + `<ErrorBoundary>`).
- Mutation `onSuccess` invalidates the related list query — never refetch manually.

---

## Config

- Global defaults set in [[apps/web/lib/trpc/Provider.tsx]].
- `retry: (failureCount, err) => err.data?.code !== 'UNAUTHORIZED' && failureCount < 2` — never retry auth failures (handled globally; see [[ec-expired-session-protected]]).

---

## Limitations

- Suspense + error boundary semantics are still maturing — don't over-suspend.
- Cache leaks across tabs only if you persist; we don't (auth would leak).

---

## Alternatives

- **SWR** — simpler but lacks the mutation invalidation ergonomics and tRPC integration.
- **Redux Toolkit Query** — heavy and not Zod/tRPC-native.

---

## Notes

- A global `QueryCache` `onError` handler routes `UNAUTHORIZED` errors to `useAuth().signOut()` + redirect to `/login?next=...`. See [[ec-expired-session-protected]].
