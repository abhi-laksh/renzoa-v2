---
id: "tool-shadcn-ui"
type: "tool"
name: "shadcn/ui"
status: "adopted"
summary: "Primitive component library for [[web]]. Components are generated into components/ui/ via the shadcn CLI — never hand-rolled. Strict guidelines: theme tokens only, no arbitrary Tailwind values, wrap-don't-fork when extending."
category: "library"
version: "latest"
docs: "https://ui.shadcn.com/"
keywords: ["shadcn", "ui", "primitives", "tailwind", "radix"]
updated: "2026-04-27"
tags: ["tool", "frontend", "web", "ui"]
---

## Overview

shadcn/ui is not a runtime library — it's a CLI that copies Radix-based, Tailwind-styled component primitives into [[apps/web/components/ui/]]. We use it as our component substrate. Customisation happens through the Tailwind theme tokens and through *wrapping* primitives in feature components, never by editing the generated files.

---

## Purpose

- High-quality accessible primitives (Dialog, Popover, Form, Select, Tabs, Sheet, Toast, etc.) without a runtime dependency lock.
- Owned, in-repo source we can audit and bump deliberately.
- Native fit with [[tool-tailwind-css]] tokens.

---

## Where Used

- [[web]] — all UI primitives at [[apps/web/components/ui/]].
- Wrapped/composed everywhere under [[apps/web/components/shared/]] and [[apps/web/features/]] — see [[web-inventory]].

---

## Setup

- Install once: `pnpm --filter web dlx shadcn@latest init`.
- Config: [[apps/web/components.json]] (style: `default`; aliases: `@/components`, `@/lib`).
- Add a component: `pnpm --filter web dlx shadcn@latest add <component>` (e.g. `button`, `dialog`, `form`, `tabs`).

---

## Common Usage

```tsx
// features/jobs/components/JobCard.tsx — WRAP, don't fork
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/cn';

export function JobCard({ className, children, ...props }) {
  return (
    <Card className={cn('hover:bg-accent/40 transition-colors', className)} {...props}>
      {children}
    </Card>
  );
}
```

---

## Strict Guidelines (PR-blocking)

These rules are enforced in code review and (where possible) by [[tool-eslint-web]]:

### 1. Components added strictly via the CLI

- New primitive: `pnpm --filter web dlx shadcn@latest add <component>`.
- **Never** hand-author a file inside [[apps/web/components/ui/]].
- **Never** copy a primitive's JSX out into a feature folder and "tweak" — wrap it.

### 2. No custom Tailwind values when an equivalent class exists

Forbidden:

```tsx
// BAD
<p className="text-[13px] mt-[7px] bg-[#fafafa] text-[#374151]" />
```

Required:

```tsx
// GOOD
<p className="text-sm mt-2 bg-muted text-muted-foreground" />
```

Concrete bans:

- `text-[Npx]` → use `text-xs` / `text-sm` / `text-base` / `text-lg`.
- `mt-[Npx]`, `gap-[Npx]`, `p-[Npx]` → use the spacing scale.
- `bg-[#xxx]`, `text-[#xxx]`, `border-[#xxx]` → use theme tokens (`bg-background`, `text-foreground`, `border-border`, `bg-primary`, `bg-muted`, `text-muted-foreground`, `bg-accent`, etc.).
- `w-[Npx]`, `h-[Npx]` → use the size scale or `size-N`.

The lone exception is true one-offs like `min-h-[100dvh]` for dynamic viewport units that have no scale value. These need a code-review nod.

ESLint rule plan: configure `eslint-plugin-tailwindcss` (or a custom rule) to flag class strings matching `/\b(?:text|mt|mb|ml|mr|m|p|pt|pb|pl|pr|gap|w|h|bg|border|rounded)-\[/`. See [[tool-eslint-web]].

### 3. Theme tokens go through globals.css + Tailwind config

- Add a new color: declare CSS var in [[apps/web/app/globals.css]] under both `:root` and `.dark`, then surface in `tailwind.config.*` `theme.extend.colors`.
- Never inline a hex in JSX.

### 4. Wrap, don't fork, when extending

- Extension lives at [[apps/web/features/<feature>/components/Foo.tsx]] (or under shared) and **composes** the primitive from `components/ui/foo.tsx`.
- Wrappers add semantics (icon, label, default sizing, behaviour) — not visual divergence.

---

## Config

- [[apps/web/components.json]] — CLI config (style, base color, aliases).
- Tailwind config + [[apps/web/app/globals.css]] — theme tokens.

---

## Limitations

- CLI churn — shadcn occasionally restructures primitives between versions; bumping is a manual review.
- Form primitive is opinionated about react-hook-form; we accept this — see [[tool-react-hook-form]].

---

## Alternatives

- **Radix UI directly** — viable but loses the styled defaults.
- **MUI / Mantine** — heavier, opinionated visuals.

---

## Notes

- Treat `components/ui/` as **owned vendor code** — review on bump, but don't refactor.
- Custom feature components live under `features/<f>/components/`; shared cross-feature wrappers under [[apps/web/components/shared/]].
