---
id: "tool-typescript"
type: "tool"
name: "TypeScript — web"
status: "adopted"
summary: "Strict TypeScript for [[web]]. Path aliases, type-only import of AppRouter from the api workspace package, no enums in app code."
category: "library"
version: "latest"
docs: "https://www.typescriptlang.org/"
keywords: ["typescript", "tsconfig", "strict", "path-alias"]
updated: "2026-04-27"
tags: ["tool", "frontend", "web"]
---

## Overview

TypeScript is the only language used in [[web]]. Strict mode on; path aliases configured (`@/*` → `apps/web/*`). The api `AppRouter` is imported **type-only** from a pnpm workspace package — no runtime code crosses the boundary.

---

## Purpose

- Catch errors at compile time.
- Share types with [[api]] via workspace packages without bundling api code.
- Drive editor DX for tRPC procedures, Zod schemas, RHF forms.

---

## Where Used

- [[web]] — config: [[apps/web/tsconfig.json]].

---

## Setup

- Install: `pnpm --filter web add -D typescript @types/react @types/react-dom @types/node`.

---

## Common Usage

```jsonc
// apps/web/tsconfig.json (illustrative)
{
  "compilerOptions": {
    "strict": true,
    "moduleResolution": "bundler",
    "module": "ESNext",
    "target": "ES2022",
    "jsx": "preserve",
    "baseUrl": ".",
    "paths": { "@/*": ["./*"] },
    "noEmit": true,
    "skipLibCheck": true
  },
  "include": ["**/*.ts", "**/*.tsx", "next-env.d.ts"]
}
```

```ts
// type-only import — no runtime code from api ships in the web bundle
import type { AppRouter } from '@renzoa/api/router';
```

Patterns:

- `import type` for cross-package types.
- No `enum` — use `as const` literal unions.
- `noUncheckedIndexedAccess` planned (currently off).

---

## Config

- [[apps/web/tsconfig.json]].
- Type-check command: `pnpm --filter web typecheck` (`tsc --noEmit`).

---

## Limitations

- Bundler mode requires Next 13+; we're fine.
- `skipLibCheck` hides issues in deps — accept the tradeoff.

---

## Alternatives

- None — TypeScript is the project standard.

---

## Notes

- Shared Zod schemas: import `z.infer<typeof X>` from the api workspace package; don't redeclare.
