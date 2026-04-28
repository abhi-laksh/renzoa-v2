---
id: "tool-tabler-icons"
type: "tool"
name: "Tabler Icons (React)"
status: "adopted"
summary: "Icon set for [[web]] via @tabler/icons-react. Tree-shaken named imports; sizing via Tailwind size-N classes, not width/height props."
category: "library"
version: "latest"
docs: "https://tabler.io/icons"
keywords: ["icons", "tabler", "react"]
updated: "2026-04-27"
tags: ["tool", "frontend", "web", "ui"]
---

## Overview

`@tabler/icons-react` is the icon library for [[web]]. Each icon is a React component imported by name (`IconUser`, `IconUpload`, ...). Tree-shaking keeps the bundle small as long as imports are named, not glob.

---

## Purpose

- Consistent, modern icon set across the app.
- Tree-shakeable named imports.
- Visual fit with [[tool-shadcn-ui]] primitives.

---

## Where Used

- [[web]] — used in headers, sidebars, buttons, empty states, command menu. See [[web-inventory]].

---

## Setup

- Install: `pnpm --filter web add @tabler/icons-react`.

---

## Common Usage

```tsx
import { IconUpload } from '@tabler/icons-react';

<button className="inline-flex items-center gap-2">
  <IconUpload className="size-4" />
  Upload PDF
</button>
```

Patterns:

- **Always named imports** — `import { IconUpload } from '@tabler/icons-react'`. Never `import * as Icons`.
- **Sizing via Tailwind `size-N`** — `size-4` (16px), `size-5` (20px). Never `width={16} height={16}`.
- Color via `currentColor` (default) — set on parent text color (`text-foreground`, `text-muted-foreground`, etc.).

---

## Config

- None.

---

## Limitations

- Bundle bloat if accidentally imported via barrel or glob.
- Some icons have nearly-identical visual variants — pick one and stick with it across the app.

---

## Alternatives

- **lucide-react** — same idea; tabler is the chosen one for visual consistency.
- **Heroicons** — smaller set, less coverage for app actions.

---

## Notes

- If you need an icon not in tabler, request inclusion before adding a second icon library.
