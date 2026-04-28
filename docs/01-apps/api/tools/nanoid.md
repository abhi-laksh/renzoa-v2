---
id: "tool-nanoid"
type: "tool"
name: "nanoid"
status: "adopted"
summary: "URL-safe, collision-resistant id generator used for upload ids, request ids, and entity primary keys across api and pdf-parser-app."
category: "library"
version: "latest"
docs: "https://github.com/ai/nanoid"
keywords: ["nanoid", "id", "uuid"]
updated: "2026-04-26"
tags: ["tool", "ids"]
---

## Overview

Tiny, URL-safe id generator. Used over UUIDv4 for shorter, friendlier ids in URLs and R2 keys.

---

## Purpose

- Generate primary keys for D1 rows (resumes, uploads, jobs).
- Generate `uploadId` returned to [[web]] for status polling.
- Generate `request_id` for log correlation in [[api]] middleware.

---

## Where Used

- [[api]] — upload feature, request-id middleware, all repositories that create rows.
- [[pdf-parser-app]] — internal job ids if needed (mostly inherits from message).
- See [[apps/api/src/middleware/auth.ts]] for the request-id pattern.

---

## Setup

- Install: `pnpm add nanoid`.
- Use Web-Crypto-backed default export (works in Workers).

---

## Common Usage

```ts
import { nanoid } from 'nanoid';

const uploadId = nanoid(); // 21 chars, ~149 bits
```

For D1 primary keys, use `nanoid(21)` consistently. Custom alphabets only when an external system constrains charset.

---

## Config

- Default length 21; bump for lower collision risk if needed.
- Use `customAlphabet` only when required (e.g., human-readable codes).

---

## Limitations

- Not sortable by id — use `created_at` for ordering.
- Not as universally recognisable as UUIDs — fine in our closed system.

---

## Alternatives

- **UUIDv4** — longer, hyphenated; uglier in URLs.
- **ULID** — sortable, but adds a dep with little benefit here.

---

## Notes

- Always use `nanoid` from the package, never a custom random; consistent length helps grep.
