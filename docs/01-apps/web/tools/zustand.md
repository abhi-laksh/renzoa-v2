---
id: "tool-zustand"
type: "tool"
name: "Zustand"
status: "adopted"
summary: "Local UI state for [[web]]. Slice pattern; persist middleware only for theme + UI prefs (never auth or server data)."
category: "library"
version: "latest"
docs: "https://zustand.docs.pmnd.rs/"
keywords: ["zustand", "state", "ui-state", "persist"]
updated: "2026-04-27"
tags: ["tool", "frontend", "web", "state"]
---

## Overview

Zustand handles **local UI state** in [[web]] — sidebar collapsed flag, theme preference, in-flight uploads, editor draft + dirty flag, toast queue. Server data lives in React Query (via tRPC). Auth lives in cookies. Zustand never holds either.

---

## Purpose

- Tiny, hook-based store with no boilerplate.
- Slice pattern keeps stores cohesive.
- `persist` middleware for the small set of values that should survive a reload (theme, sidebar state).

---

## Where Used

- [[web]] — stores at [[apps/web/lib/stores/]]:
  - `useUiStore` — sidebar collapsed, theme.
  - `useEditorStore` — current draft, dirty flag, last-saved-at.
  - `useUploadStore` — in-flight uploads, progress, cancel handles.
  - `useToastStore` — toast queue (also exposed via `useToast` hook).

---

## Setup

- Install: `pnpm --filter web add zustand`.

---

## Common Usage

```ts
// apps/web/lib/stores/ui.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type UiState = {
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  theme: 'light' | 'dark' | 'system';
  setTheme: (t: UiState['theme']) => void;
};

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      theme: 'system',
      setTheme: (theme) => set({ theme }),
    }),
    { name: 'rz-ui' },
  ),
);
```

Patterns:

- One store per concern (slice). Never one mega-store.
- Persist only `useUiStore`. **Never** persist `useEditorStore` (avoid stale drafts across tabs), `useUploadStore` (cancel handles are not serialisable), `useToastStore` (transient).
- Auth state is **never** in Zustand. Use the `useAuth` hook backed by `auth.me` query.

---

## Config

- Per-store, in-file.

---

## Limitations

- No devtools by default — opt in per store via `devtools` middleware in dev only.
- SSR hydration: `persist` with localStorage runs only on the client; gate any persisted state UI behind a mount check.

---

## Alternatives

- **Jotai** — atom-based, finer granularity but more wiring.
- **Redux Toolkit** — heavy for the surface area we have.

---

## Notes

- If you find yourself reaching for Zustand to hold a server response, you want React Query instead.
