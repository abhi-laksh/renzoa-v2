---
id: "tool-clsx"
type: "tool"
name: "clsx (+ tailwind-merge)"
status: "adopted"
summary: "Class name composition utility, paired with tailwind-merge to resolve conflicting Tailwind classes. Exposed as the cn() helper at [[apps/web/lib/cn.ts]]."
category: "library"
version: "latest"
docs: "https://github.com/lukeed/clsx"
keywords: ["clsx", "tailwind-merge", "cn"]
updated: "2026-04-27"
tags: ["tool", "frontend", "web", "styling"]
---

## Overview

`clsx` joins truthy class names cheaply; `tailwind-merge` then resolves conflicting Tailwind utilities (so a wrapper's `p-2` overrides a base `p-4`). Together they form `cn(...)`, the only class composition function used in [[web]].

---

## Purpose

- One canonical way to compose classes.
- Predictable override behaviour when extending [[tool-shadcn-ui]] primitives.

---

## Where Used

- [[web]] — every component that takes a `className` prop. Helper at [[apps/web/lib/cn.ts]].

---

## Setup

- Install: `pnpm --filter web add clsx tailwind-merge`.
- Helper:

```ts
// apps/web/lib/cn.ts
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
```

---

## Common Usage

```tsx
<button className={cn('inline-flex items-center gap-2', isPrimary && 'bg-primary', className)} />
```

---

## Config

- None.

---

## Limitations

- `tailwind-merge` doesn't understand custom utilities — keep them out of conflict-prone groups.

---

## Alternatives

- **classnames** — older, slower, no tree-shake win.
- **cva (class-variance-authority)** — used internally by some shadcn primitives; we keep `cn` as the user-facing helper.

---

## Notes

- Always pass user `className` **last** to `cn()` so callers can override.
