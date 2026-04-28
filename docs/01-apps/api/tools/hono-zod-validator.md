---
id: "tool-hono-zod-validator"
type: "tool"
name: "@hono/zod-validator"
status: "adopted"
summary: "Hono middleware that validates request bodies, queries, params, headers using Zod schemas. Used on all raw Hono routes (/upload/*)."
category: "library"
version: "latest"
docs: "https://hono.dev/middleware/third-party/zod-validator"
keywords: ["hono", "zod", "validation", "middleware"]
updated: "2026-04-26"
tags: ["tool", "validation", "api"]
---

## Overview

Adapter binding [[tool-zod]] to [[tool-hono]] middleware. Used on every non-tRPC route, since tRPC has its own Zod-native input validation.

---

## Purpose

- Enforce Zod-validated inputs on raw Hono routes consistently.
- Surface 400-level errors with structured field info for [[web]].

---

## Where Used

- [[api]] — `/upload/*` routes in [[apps/api/src/features/upload/router.ts]] (validates multipart metadata + query params; the binary body is handled separately).
- Any future Hono webhook routes.

---

## Setup

- Install: `pnpm --filter api add @hono/zod-validator`.
- Use per-route: `app.post('/upload/resume', zValidator('query', UploadQuerySchema), handler)`.

---

## Common Usage

```ts
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';

const UploadQuerySchema = z.object({ source: z.enum(['pdf']).default('pdf') });

uploadRoutes.post('/resume',
  zValidator('query', UploadQuerySchema),
  async (c) => {
    const { source } = c.req.valid('query');
    // ...
  }
);
```

---

## Config

- None beyond per-route usage.
- Custom error hook: pass `{ result, c }` callback to map Zod errors into the standard error envelope used by [[api-arch]] error normaliser.

---

## Limitations

- Doesn't validate raw binary bodies — only structured forms.
- Error format defaults to Zod's flatten output; almost always wrap with a custom hook for consistency.

---

## Alternatives

- **Manual `schema.parse(c.req.json())`** — fine but verbose and easy to forget.
- **Valibot adapter** — possible but Zod is the project standard.

---

## Notes

- Keep schemas next to the route in `features/<name>/schema.ts` so tRPC and Hono share types.
