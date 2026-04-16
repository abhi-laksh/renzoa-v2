# Tech Stack

**Date:** 2026-04-16
**Status:** Current

---

## Frontend (apps/web)

| Category | Technology | Version | Purpose |
| -------- | ---------- | ------- | ------- |
| Framework | Next.js | 16.x | App router, SSR, server components |
| UI Library | React | 19.x | Component model |
| Component Kit | Mantine UI | 8.x | Pre-built accessible components |
| Styling | Tailwind CSS | 4.x | Utility-first CSS |
| Icons | Tabler Icons | 3.x | Icon set |
| State | Zustand | 5.x | Client-side global state |
| Server State | TanStack React Query | 5.x | API caching, mutations, optimistic updates |
| Forms | React Hook Form + Zod | 7.x / 4.x | Validation, schema-driven forms |
| HTTP | Axios | 1.x | API requests with interceptors |
| Auth Client | Better Auth (client) | 1.x | Session management, OAuth flows |
| Deployment | OpenNextJS Cloudflare | 1.x | Deploy Next.js to Cloudflare Pages |

| PDF Export | @react-pdf/renderer | 4.x | Client-side PDF preview & download (Feature 04) |

### To Add (MVP)

| Technology | Purpose |
| ---------- | ------- |
| react-beautiful-dnd or dnd-kit | Drag-and-drop section reordering in editor |
| Monaco Editor or Tiptap | Rich inline text editing for resume bullets |

---

## Backend (apps/api)

| Category | Technology | Version | Purpose |
| -------- | ---------- | ------- | ------- |
| Framework | Hono | 4.x | Lightweight edge-first web framework |
| Runtime | Cloudflare Workers | — | Serverless compute at the edge |
| Auth | Better Auth | 1.x | OAuth (Google), session management |
| ORM | Drizzle ORM | 0.44.x | Type-safe SQL queries, migrations |
| Validation | Zod + @hono/zod-openapi | 4.x | Request/response validation, OpenAPI spec |
| API Docs | Scalar | 0.9.x | Interactive API reference from OpenAPI |
| Rate Limiting | hono-rate-limiter | 0.4.x | Per-route rate limiting |
| Testing | Vitest + @cloudflare/vitest-pool-workers | 3.x | Unit & integration tests in Workers runtime |

### To Add (MVP)

| Technology | Purpose |
| ---------- | ------- |
| OpenAI / Anthropic SDK | LLM-powered resume improvement, JD tailoring, cover letters, interview prep |
| pdf-parse / pdf2json | Parse uploaded PDF resumes into raw text |
| linkedom or cheerio | HTML parsing for LinkedIn profile scraping / JD URL scraping |
| nanoid | Short unique IDs for resumes, documents |

---

## Database & Storage

| Service | Technology | Purpose |
| ------- | ---------- | ------- |
| Primary DB | Cloudflare D1 (SQLite) | Users, resumes, structured data, analyses, JDs |
| Cache | Cloudflare KV | OTP codes, session cache, rate limit counters |
| File Storage | Cloudflare R2 | Uploaded PDFs, profile images |
| Task Queue | Cloudflare Queues | Async resume parsing, LLM calls (analysis, tailoring, generation) |

### Data Model (Planned)

```
users (exists)          → id, name, email, image, timestamps
resumes                 → id, userId, title, status, sourceType, createdAt, updatedAt
resume_sections         → id, resumeId, type, order, data (JSON)
resume_analyses         → id, resumeId, atsScore, issues (JSON), suggestions (JSON)
job_descriptions        → id, userId, title, company, rawText, sourceUrl, parsedData (JSON), keyConcepts (JSON)
tailored_resumes        → id, resumeId, jobDescriptionId, status, matchScore, changes (JSON)
cover_letters           → id, userId, resumeId, jobDescriptionId, status, tone, content (JSON)
interview_preps         → id, userId, resumeId, jobDescriptionId, status, questions (JSON)
```

See `docs/db-schema.md` for the full canonical schema reference.

**Section types:** personal_info, summary, experience, education, skills, projects, certifications, languages, awards

---

## Infrastructure

| Layer | Service | Purpose |
| ----- | ------- | ------- |
| Compute | Cloudflare Workers | API + queue consumers |
| Frontend Hosting | Cloudflare Pages | Next.js via OpenNextJS adapter |
| Database | Cloudflare D1 | Managed SQLite (auto-replicated) |
| Object Storage | Cloudflare R2 | S3-compatible, zero egress fees |
| KV Store | Cloudflare KV | Global low-latency key-value |
| Queue | Cloudflare Queues | At-least-once message delivery |
| DNS / CDN | Cloudflare | Edge caching, DDoS protection |
| CI/CD | GitHub Actions (planned) | Lint, test, deploy on push |
| Monitoring | Cloudflare Analytics + Workers Logs | Observability (enabled in wrangler) |

---

## Dev Tooling

| Tool | Purpose |
| ---- | ------- |
| pnpm 10.x | Package manager (monorepo workspaces) |
| Turbo | Monorepo task orchestration |
| TypeScript 5.x | Type safety across FE + BE |
| ESLint 9 | Linting |
| Husky + lint-staged | Pre-commit hooks |
| Commitizen + gitmoji | Conventional commits |
| Wrangler | Local Cloudflare dev + deploy CLI |

---

## Architecture Decisions

1. **All-Cloudflare stack** — Single vendor for compute, DB, storage, queues, CDN. Simplifies ops, keeps costs low at scale, zero egress on R2.

2. **SQLite (D1) over Postgres** — Sufficient for MVP. Resume data is per-user (no complex joins across users). D1 is serverless and auto-replicated.

3. **LLM calls via queue** — Resume parsing, improvement, and tailoring are async. Queue consumers handle retries and prevent API timeouts.

4. **Structured resume as JSON sections** — Each section stored as a typed JSON blob in `resume_sections`. Enables flexible ordering, partial updates, and easy serialization for LLM prompts.

5. **PDF generation client-side** — @react-pdf/renderer renders PDFs in the browser. No server infrastructure needed for export. Live preview updates as the user edits. Trade-off: slight browser-to-browser rendering variation, but eliminates queue/R2 complexity for exports.
