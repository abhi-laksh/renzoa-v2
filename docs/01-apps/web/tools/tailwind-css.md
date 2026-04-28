---
id: "tool-tailwind-css"
type: "tool"
name: "Tailwind CSS"
status: "adopted"
summary: "Utility-first CSS for [[web]]. Theme tokens via CSS variables in globals.css; spacing scale and theme colors only — arbitrary values blocked by ESLint."
category: "library"
version: "latest"
docs: "https://tailwindcss.com/"
keywords: ["tailwind", "css", "utility", "theme"]
updated: "2026-04-27"
tags: ["tool", "frontend", "web", "styling"]
---

## Overview

Tailwind is the only styling system in [[web]]. All component CSS is utilities; theme tokens (colors, radii, spacing extensions) live in [[apps/web/app/globals.css]] as CSS variables and are surfaced through the Tailwind config. Combined with [[tool-shadcn-ui]], it provides a consistent visual language across public and protected layouts.

---

## Purpose

- One styling primitive across all components.
- Theme switching (light/dark) via CSS variables, no JS-driven re-styling.
- Cheap composition with [[tool-clsx]] + `tailwind-merge` (`cn` helper at [[apps/web/lib/cn.ts]]).

---

## Where Used

- [[web]] everywhere. shadcn primitives ([[tool-shadcn-ui]]) are Tailwind-styled.

---

## Setup

- Install: `pnpm --filter web add -D tailwindcss postcss autoprefixer`.
- PostCSS config: [[apps/web/postcss.config.mjs]].
- Theme tokens: [[apps/web/app/globals.css]] (CSS vars) + Tailwind config.

---

## Common Usage

```tsx
import { cn } from '@/lib/cn';

<button className={cn('inline-flex h-9 items-center rounded-md bg-primary px-3 text-sm', className)} />
```

Patterns:

- Use `cn()` to merge user-passed `className` last (tailwind-merge resolves conflicts).
- Theme colors: `bg-background`, `text-foreground`, `border-border`, `bg-primary`, etc. — never hex.
- Spacing: scale (`p-2`, `gap-4`, `mt-6`) — never `mt-[7px]`.
- Sizes: `text-sm`, `text-base`, `text-lg` — never `text-[13px]`.

---

## Config

- Theme extensions only (radii + a few semantic colors). No utility plugins beyond `tailwindcss-animate`.
- Dark mode: `class` strategy, toggled by [[apps/web/components/shared/theme-toggle/]].

---

## Limitations

- Long class strings hurt readability — extract repeated patterns into a wrapper component, not into `@apply`.
- Arbitrary value escape hatches (`text-[13px]`) are tempting and forbidden — see [[tool-shadcn-ui]] strict guidelines and [[tool-eslint-web]].

---

## Alternatives

- **CSS Modules** — viable but loses the design-system enforcement Tailwind provides.
- **Vanilla Extract** — heavier build chain, less DX.

---

## Notes

- Token changes go through `globals.css`; never inline a hex code in JSX.
- When extending shadcn, add classes via `cn()` on the wrapper — don't edit the generated primitive.
