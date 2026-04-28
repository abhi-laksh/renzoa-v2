---
id: "tool-vitest"
type: "tool"
name: "Vitest"
status: "adopted"
summary: "Test runner for both api and pdf-parser-app. Combined with @cloudflare/vitest-pool-workers for Workers-runtime fidelity."
category: "library"
version: "latest"
docs: "https://vitest.dev/"
keywords: ["vitest", "testing", "workers"]
updated: "2026-04-26"
tags: ["tool", "test"]
---

## Overview

Vitest is the project's test runner. Paired with [[tool-cloudflare-vitest-pool-workers]] so tests run in a real Workers runtime with bindings.

---

## Purpose

- Unit + integration tests with native ESM, TS, and fast watch mode.
- Boundary tests on bindings (D1, KV, R2, Queues) using the workers pool.

---

## Where Used

- [[api]] — services, repositories, adapters, routers.
- [[pdf-parser-app]] — pipeline + strategies.

---

## Setup

- Install: `pnpm add -D vitest @cloudflare/vitest-pool-workers`.
- `vitest.config.ts` per app, `pool: '@cloudflare/vitest-pool-workers'`.

---

## Common Usage

```ts
import { describe, it, expect } from 'vitest';

describe('ResumeRepository', () => {
  it('inserts and reads back', async () => {
    // db is a per-test isolated D1 from the pool
  });
});
```

Patterns:

- Mock LLM calls at the [[tool-ai-sdk]] adapter boundary, not inside the SDK.
- Use real D1 (in-memory via pool) for repository tests.
- Snapshot Zod-parsed outputs for prompt regression.

---

## Config

- `vitest.config.ts` per app.
- Wrangler config referenced for bindings.

---

## Limitations

- Workers pool is heavier than node; keep test files small for parallelism.
- Some Node testing libs don't work — use Workers-compatible alternatives.

---

## Alternatives

- **Jest** — heavier, slower, no Workers pool.
- **Bun test** — possible but moves off the Wrangler-recommended stack.

---

## Notes

- Run tests in CI on PR; gate deploys on green tests.
