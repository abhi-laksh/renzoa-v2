---
id: "tool-cloudflare-vitest-pool-workers"
type: "tool"
name: "@cloudflare/vitest-pool-workers"
status: "adopted"
summary: "Vitest pool that runs tests inside the Cloudflare Workers runtime with real bindings (D1, KV, R2, Queues). High-fidelity integration tests without deploying."
category: "library"
version: "latest"
docs: "https://developers.cloudflare.com/workers/testing/vitest-integration/"
keywords: ["vitest", "cloudflare", "workers", "integration-test"]
updated: "2026-04-26"
tags: ["tool", "test", "cloudflare"]
---

## Overview

A Vitest pool that boots the Workers runtime per worker thread, with simulated bindings backed by miniflare. Lets [[api]] and [[pdf-parser-app]] tests exercise real D1 + KV + R2 + Queues without deploying.

---

## Purpose

- Run integration tests against a runtime that mirrors production semantics.
- Avoid the divergence between `wrangler dev`'s simulators and real production behaviour for testing.

---

## Where Used

- [[api]] — repository + router integration tests.
- [[pdf-parser-app]] — full pipeline tests (`fetch → parse → structure → save`) with mocked LLM adapter and real R2/D1.

---

## Setup

- Install: `pnpm add -D @cloudflare/vitest-pool-workers`.
- `vitest.config.ts`: `pool: '@cloudflare/vitest-pool-workers'`, `poolOptions.workers.wrangler.configPath`.

---

## Common Usage

```ts
// vitest.config.ts (illustrative)
export default defineWorkersConfig({
  test: {
    poolOptions: {
      workers: {
        wrangler: { configPath: './wrangler.toml' },
      },
    },
  },
});
```

In tests, import `env` and bindings via the pool's helpers; assertion side uses the same Drizzle client repositories use in production code.

---

## Config

- Wrangler config referenced for bindings.
- Per-test isolated D1 via miniflare.

---

## Limitations

- Slower startup than node tests; group integration tests together.
- LLM calls + external HTTP must still be mocked at the adapter layer.
- Queue producer/consumer interactions need explicit message simulation.

---

## Alternatives

- **Plain Vitest + manual binding mocks** — fast but low fidelity.
- **End-to-end against `wrangler dev`** — slow, flaky, hard to assert state.

---

## Notes

- Keep one `wrangler.toml` per app to avoid divergence between dev and test bindings.
- Document required env vars for tests (mock provider keys etc.) in the app README.
