---
id: "tool-eslint-web"
type: "tool"
name: "ESLint — web"
status: "adopted"
summary: "Flat ESLint config for [[web]]. next/core-web-vitals + a custom rule blocking arbitrary Tailwind values. Distinct from any future api-side eslint config."
category: "library"
version: "latest"
docs: "https://eslint.org/"
keywords: ["eslint", "lint", "tailwind", "next"]
updated: "2026-04-27"
tags: ["tool", "frontend", "web", "lint"]
---

## Overview

ESLint enforces code-style and a set of project-specific rules in [[web]]. Flat config at [[apps/web/eslint.config.mjs]]. Built on `next/core-web-vitals`, with a custom rule that bans arbitrary Tailwind values (`text-[13px]`, `bg-[#fafafa]`, etc.) per the strict guidelines in [[tool-shadcn-ui]].

---

## Purpose

- Catch React + Next.js anti-patterns at PR time.
- Enforce the "no arbitrary Tailwind values" rule mechanically.
- Keep import order and unused-imports tidy.

---

## Where Used

- [[web]] — config: [[apps/web/eslint.config.mjs]].

---

## Setup

- Install: `pnpm --filter web add -D eslint @next/eslint-plugin-next eslint-plugin-tailwindcss eslint-plugin-import eslint-plugin-unused-imports`.

---

## Common Usage

```js
// apps/web/eslint.config.mjs (illustrative)
import next from '@next/eslint-plugin-next';
import tw from 'eslint-plugin-tailwindcss';

export default [
  { plugins: { '@next/next': next }, rules: next.configs['core-web-vitals'].rules },
  {
    plugins: { tailwindcss: tw },
    rules: {
      'tailwindcss/no-custom-classname': 'off',
      // custom: forbid arbitrary class values like text-[13px], bg-[#fafafa]
      'no-restricted-syntax': [
        'error',
        {
          selector:
            "Literal[value=/\\b(?:text|mt|mb|ml|mr|m|p|pt|pb|pl|pr|gap|w|h|bg|border|rounded)-\\[/]",
          message: 'No arbitrary Tailwind values. Use theme tokens / spacing scale. See [[tool-shadcn-ui]].',
        },
      ],
    },
  },
];
```

---

## Config

- [[apps/web/eslint.config.mjs]].
- Run: `pnpm --filter web lint`.

---

## Limitations

- The arbitrary-value rule uses regex matching on string literals — false positives possible in non-className strings; suppress per-line with a comment.
- Some shadcn-generated files use patterns we'd otherwise lint — `components/ui/` is in an override block with relaxed rules.

---

## Alternatives

- **Biome** — faster but less plugin coverage for Next + Tailwind today.

---

## Notes

- See [[tool-shadcn-ui]] strict guidelines for the rule's intent.
