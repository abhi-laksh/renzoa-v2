---
id: "tool-trpc"
type: "tool"
name: "tRPC"
status: "adopted"
summary: "End-to-end typed RPC mounted under Hono at /trpc/*. Primary API surface for the web client; Zod-native inputs."
category: "library"
version: "latest"
docs: "https://trpc.io/"
keywords: ["trpc", "rpc", "typed-api", "zod"]
updated: "2026-04-26"
tags: ["tool", "api", "rpc"]
---

## Overview

tRPC provides typed RPC over HTTP without code generation. The [[api]] app (running on a Cloudflare Worker) exports an `AppRouter` type; [[web]] imports it and gets a fully typed client. All inputs are Zod-validated natively.

---

## Purpose

- Eliminate the API contract drift problem between [[api]] and [[web]].
- Make adding endpoints cheap — one procedure, one Zod input, one return type.
- Co-locate auth/rate-limit/error semantics with procedure definitions.

---

## Where Used

- [[api]] — root router at [[apps/api/src/trpc/router.ts]], context at [[apps/api/src/trpc/context.ts]], procedure builders at [[apps/api/src/trpc/trpc.ts]].
- Per-feature routers under [[apps/api/src/features/]]:
  - [[feature-g-auth]] (`auth.*`)
  - [[feature-tailor-resume]] / [[feature-tailor-cover-letter]] (`tailor.*`)
  - [[feature-interview-qa]] (`interviewQa.*`)
  - [[feature-concept-topics]] (`concepts.*`)
  - [[feature-jobs]] (`jobs.*`)
  - [[feature-linkedin-sync]] (`linkedin.*`)
  - resume status/list/get (`resume.*`)

---

## Setup

- Install: `pnpm --filter api add @trpc/server` + `@hono/trpc-server`.
- Mount under Hono: `app.use('/trpc/*', trpcServer({ router: appRouter, createContext }))`.
- Export `type AppRouter = typeof appRouter` for [[web]] consumption.

---

## Common Usage

```ts
// trpc.ts
const t = initTRPC.context<Ctx>().create();
export const publicProcedure = t.procedure;
export const protectedProcedure = t.procedure.use(authMiddleware);
export const rateLimitedProcedure = (key: string, limit: number) =>
  protectedProcedure.use(rateLimitMiddleware(key, limit));

// features/resume/router.ts
export const resumeRouter = t.router({
  getByUploadId: protectedProcedure
    .input(z.object({ uploadId: z.string() }))
    .query(({ ctx, input }) => ctx.services.resume.getByUploadId(ctx.user.id, input.uploadId)),
});
```

---

## Config

- Error formatter must serialise Zod errors so [[web]] can render field-level messages.
- Batching: enabled (default) for fewer round-trips.
- Context shape: `{ env, user?, db, services }`.

---

## Limitations

- Streaming subscriptions on Workers are awkward — for upload status, [[web]] polls (or uses WebSockets via Durable Objects later).
- Binary payloads don't fit; use Hono `/upload/*` instead.
- Bundle size of the tRPC client matters for [[web]].

---

## Alternatives

- **REST + OpenAPI codegen** — possible (Hono can do it) but loses live type-safety.
- **GraphQL** — heavier, schema duplication, no clear win here.

---

## Notes

- `AppRouter` is the public type contract — treat it like a published API.
- Don't put cross-cutting concerns in procedure bodies; use middlewares (`authMiddleware`, `rateLimitMiddleware`).
