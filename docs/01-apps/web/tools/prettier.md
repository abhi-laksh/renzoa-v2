---
id: "tool-prettier"
type: "tool"
name: "Prettier"
status: "adopted"
summary: "Code formatter for [[web]]. Single .prettierrc; tailwindcss plugin sorts class names. Runs on save + as a CI check."
category: "library"
version: "latest"
docs: "https://prettier.io/"
keywords: ["prettier", "format", "tailwind"]
updated: "2026-04-27"
tags: ["tool", "frontend", "web", "lint"]
---

## Overview

Prettier formats every file in [[web]]. The `prettier-plugin-tailwindcss` plugin sorts class names by Tailwind's canonical order, which keeps diffs tiny and reading consistent.

---

## Purpose

- One-and-done formatting; no debate.
- Tailwind class sort, free.

---

## Where Used

- [[web]] — config: [[apps/web/.prettierrc]].

---

## Setup

- Install: `pnpm --filter web add -D prettier prettier-plugin-tailwindcss`.
- Plugins must include `prettier-plugin-tailwindcss` **last** so it runs after others.

---

## Common Usage

```json
// apps/web/.prettierrc
{
  "semi": true,
  "singleQuote": true,
  "trailingComma": "all",
  "printWidth": 100,
  "plugins": ["prettier-plugin-tailwindcss"]
}
```

Run: `pnpm --filter web format` / `format:check`.

---

## Config

- [[apps/web/.prettierrc]].
- Ignore: [[apps/web/.prettierignore]] (covers `.open-next/`, `.next/`, generated `components/ui/` if needed).

---

## Limitations

- Doesn't lint — pair with [[tool-eslint-web]].

---

## Alternatives

- **dprint** — faster but smaller plugin ecosystem.

---

## Notes

- Plugin order matters for class sorting — keep tailwind plugin last.
