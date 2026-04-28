---
id: "moc-root"
type: "index"
name: "Renzoa v2 — Map of Content"
status: "stable"
summary: "Top-level vault index for Renzoa v2 docs. Phase 1 (system architecture), Phase 2 (API app + tools), Phase 3 (PDF parser app + tools)."
keywords: ["moc", "index", "vault", "renzoa"]
updated: "2026-04-26"
tags: ["moc", "index"]
---

# Renzoa v2 — Map of Content

Resume builder. Three apps, Cloudflare-native infra. This index links every doc in the vault.

## 00 — System Architecture

- [[arch-system]] — three-app topology, data flows (PDF, auth, tailoring, LinkedIn), constraints, decisions.
- [[arch-infra]] — Cloudflare infra footprint: Workers, R2, KV, D1, Queues, Wrangler envs/secrets.

## 01 — Apps

### API ([[api]])

- [[api]] — app entry; Hono + tRPC edge API.
- [[api-arch]] — internal architecture: Hono root, tRPC mount, feature-modular layout, repository / strategy / adapter patterns.
- [[api-infra]] — Wrangler config, bindings, env vars, secrets, deploy.

API tools:

- [[tool-hono]]
- [[tool-trpc]]
- [[tool-hono-zod-validator]]
- [[tool-hono-rate-limiter]]
- [[tool-zod]]
- [[tool-drizzle-orm]]
- [[tool-cf-d1-db]]
- [[tool-cf-kv]]
- [[tool-cf-r2]]
- [[tool-cf-queues]]
- [[tool-nanoid]]
- [[tool-wrangler]]
- [[tool-vitest]]
- [[tool-cloudflare-vitest-pool-workers]]

### PDF Parser App ([[pdf-parser-app]])

- [[pdf-parser-app]] — app entry; Cloudflare Queue consumer running on Cloudflare Workers.
- [[pdf-parser-arch]] — internal architecture: queue handler, pipeline, ParsingStrategy registry, adapters, retries / DLQ.
- [[pdf-parser-infra]] — Wrangler queue consumer config, bindings, batch sizes, DLQ.

PDF parser app tools:

- [[tool-cf-queues-pdf-parser]]
- [[tool-cf-kv-pdf-parser]]
- [[tool-cf-d1-db-pdf-parser]]
- [[tool-cf-r2-pdf-parser]]
- [[tool-pdf-parse]]
- [[tool-ai-sdk-pdf-parser]]

### Web ([[web]])

- [[web]] — app entry; Next.js (App Router) + TypeScript on Cloudflare Workers via OpenNext.
- [[web-arch]] — internal architecture: route group split (`(public)` vs `(protected)`), layout trees, ISR strategy, auth gate, tRPC client setup, contenteditable editor, react-pdf preview.
- [[web-infra]] — OpenNext + Wrangler config, R2 ISR cache, env vars, cookie domain crossing, custom domain, preview deploys.
- [[web-inventory]] — every planned page, layout, shared/feature component, hook, store, lib utility, constants location, and form (Zod schema + tRPC procedure submitted to).
- [[feature-web-ui]] — web-only cross-cutting feature (theme, layouts, route groups, contenteditable editor, react-pdf preview, ISR policy).

Web tools:

- [[tool-nextjs]]
- [[tool-tailwind-css]]
- [[tool-shadcn-ui]]
- [[tool-tabler-icons]]
- [[tool-tanstack-react-query]]
- [[tool-react-hook-form]]
- [[tool-zustand]]
- [[tool-clsx]]
- [[tool-dayjs]]
- [[tool-react-pdf]]
- [[tool-google-auth-client]]
- [[tool-opennextjs]]
- [[tool-vitest-web]]
- [[tool-eslint-web]]
- [[tool-prettier]]
- [[tool-typescript]]

Shared tools also used by web (no duplicate doc): [[tool-zod]], [[tool-trpc]] (client-side usage documented in [[web-arch]]), [[tool-wrangler]] (web-side notes in [[web-infra]]).

## 03 — Features (phase 4)

Top-level: [[features-moc]].

By domain:

- Auth — [[auth-moc]] · [[feature-g-auth]]
- Upload — [[upload-moc]] · [[feature-upload-pdf]]
- Resume — [[resume-moc]] · [[feature-resume-parse]] · [[feature-tailor-resume]]
- Cover Letter — [[cover-letter-moc]] · [[feature-tailor-cover-letter]]
- Interview Q&A — [[interview-qa-moc]] · [[feature-interview-qa]] · [[feature-concept-topics]]
- LinkedIn Sync — [[linkedin-sync-moc]] · [[feature-linkedin-sync]]
- Jobs — [[jobs-moc]] · [[feature-jobs]]
- Web UI — [[feature-web-ui]] (cross-cutting; edge cases [[ec-contenteditable-paste]], [[ec-expired-session-protected]], [[ec-isr-stale-blog]]; tests [[test-login-flow-web]], [[test-upload-and-poll]], [[test-contenteditable-autosave]])

## Conventions

- **App ids:** `[[api]]`, `[[pdf-parser-app]]`, `[[web]]`.
- **Architecture ids:** `[[arch-system]]`, `[[arch-infra]]`, `[[api-arch]]`, `[[api-infra]]`, `[[pdf-parser-arch]]`, `[[pdf-parser-infra]]`, `[[web-arch]]`, `[[web-infra]]`.
- **Tool ids:** `[[tool-<name>]]` for API / shared tools; `[[tool-<name>-pdf-parser]]` for PDF-parser-app-specific tool docs (cf-queues, cf-kv, cf-d1-db, cf-r2, ai-sdk); `[[tool-<name>-web]]` for web-side tool docs that need a separate web-perspective entry (currently `[[tool-vitest-web]]` and `[[tool-eslint-web]]` — others reuse the canonical id).
- **Source files:** linked as `[[apps/api/src/...]]`, `[[apps/pdf-parser/src/...]]`, or `[[apps/web/...]]` planned paths.
- **Frontmatter:** every doc has `id`, `type`, `name`, `status`, `summary`, `keywords`, `updated`, `tags`. `updated: 2026-04-27` for the web batch; earlier batches at `2026-04-26`.

## Legacy (do not edit)

- `docs/IDEA.md`, `docs/architecture.md` — earlier scratch; user will scrap separately.
