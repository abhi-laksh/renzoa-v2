---
id: "tool-zod"
type: "tool"
name: "Zod"
status: "adopted"
summary: "Schema validation library used at every system boundary: tRPC inputs, Hono bodies, queue messages, AI SDK generateObject outputs, external API responses."
category: "library"
version: "latest"
docs: "https://zod.dev/"
keywords: ["zod", "validation", "schema", "typescript"]
updated: "2026-04-26"
tags: ["tool", "validation"]
---

## Overview

Zod is the schema source of truth for runtime validation across [[api]] and [[pdf-parser-app]]. Every wire boundary uses it: tRPC inputs, Hono bodies (via [[tool-hono-zod-validator]]), queue messages (producer + consumer), AI SDK structured outputs, and external API responses (Apify, Google).

---

## Purpose

- Single, runtime-enforced contract for every boundary.
- Type inference (`z.infer<typeof Schema>`) keeps TS types and runtime checks aligned.
- Drive [[tool-ai-sdk]] `generateObject` to produce schema-conformant LLM outputs.

---

## Where Used

- [[api]] — every `features/*/schema.ts`; [[apps/api/src/queue/producer.ts]]; AI adapter.
- [[pdf-parser-app]] — `schema/queue-message.ts`, `schema/resume.ts`, AI adapter.
- Shared types: `PdfParseJob` schema is shared between producer ([[api]]) and consumer ([[pdf-parser-app]]).

---

## Setup

- Install: `pnpm add zod`.
- Co-locate schemas next to their usage site (feature folder).

---

## Common Usage

```ts
export const PdfParseJob = z.object({
  uploadId: z.string(),
  r2Key: z.string(),
  userId: z.string(),
  source: z.enum(['pdf', 'linkedin']),
  payloadKey: z.string().optional(),
});
export type PdfParseJob = z.infer<typeof PdfParseJob>;
```

Patterns:

- `z.object({...}).strict()` for queue messages so unknown fields fail fast.
- Branded types (`z.string().brand('UserId')`) for ids passed across modules.
- Output schemas for `generateObject` — never trust an LLM payload.

---

## Config

- No config file; usage is per-schema.
- Avoid `.passthrough()` on inputs from the outside world.

---

## Limitations

- Bundle size grows with many schemas; tree-shaking handles most of it.
- Discriminated unions are powerful but error messages can be opaque — wrap in helpful messages.

---

## Alternatives

- **Valibot** — smaller bundle but ecosystem (tRPC, AI SDK) leans Zod.
- **TypeBox** — JSON-Schema-first; less DX-friendly.

---

## Notes

- Schemas shared between [[api]] and [[pdf-parser-app]] should live in a shared package or shared path import — never duplicated.
- Treat Zod schemas as part of the public contract; bumping a schema is a breaking change.
