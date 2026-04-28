---
id: "tool-vitest-web"
type: "tool"
name: "Vitest (browser mode) — web"
status: "adopted"
summary: "Vitest with @vitest/browser for [[web]] component tests. Runs in a real browser via the Playwright provider. Distinct from [[tool-vitest]] in [[api]] which uses the Workers pool."
category: "library"
version: "latest"
docs: "https://vitest.dev/guide/browser/"
keywords: ["vitest", "browser", "playwright", "component-tests"]
updated: "2026-04-27"
tags: ["tool", "frontend", "web", "testing"]
---

## Overview

Vitest in browser mode runs [[web]] component tests in a real browser via the Playwright provider. Real DOM, real layout, real event handlers — no jsdom approximations. This is intentionally different from the Workers pool flavour ([[tool-vitest]]) used by [[api]] / [[pdf-parser-app]].

---

## Purpose

- Test React components against a real browser engine.
- Catch CSS / layout / event regressions that jsdom misses.
- Run alongside Playwright e2e (future) using the same provider.

---

## Where Used

- [[web]] — all component, hook, and form tests. Test files co-located: `Foo.test.tsx` next to `Foo.tsx`. Browser mode tests under [[apps/web/]] tree.

---

## Setup

- Install: `pnpm --filter web add -D vitest @vitest/browser playwright @testing-library/react @testing-library/user-event`.
- Install browsers once: `pnpm --filter web playwright install chromium`.
- Config:

```ts
// apps/web/vitest.config.ts
import { defineConfig } from 'vitest/config';
export default defineConfig({
  test: {
    browser: {
      enabled: true,
      provider: 'playwright',
      instances: [{ browser: 'chromium' }],
    },
    setupFiles: ['./test/setup.ts'],
  },
});
```

---

## Common Usage

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LinkedInUrlForm } from './LinkedInUrlForm';

test('submits a valid URL', async () => {
  render(<LinkedInUrlForm />);
  await userEvent.type(screen.getByLabelText(/linkedin url/i), 'https://linkedin.com/in/x');
  await userEvent.click(screen.getByRole('button', { name: /sync/i }));
  await screen.findByText(/syncing/i);
});
```

---

## Config

- `vitest.config.ts` per the snippet above.
- `test/setup.ts` — global mocks (tRPC client mock, `next/navigation` mock).

---

## Limitations

- Slower than jsdom — use sparingly for cheap unit tests if pure logic.
- Browser binaries must be installed in CI.

---

## Alternatives

- **Vitest + jsdom** — faster but lies about layout.
- **Playwright Component Testing** — overlapping; we standardise on Vitest browser for one runner.

---

## Notes

- Naming: see [[test-login-flow-web]], [[test-upload-and-poll]], [[test-contenteditable-autosave]] for the initial set.
