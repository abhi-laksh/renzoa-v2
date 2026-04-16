# Database Schema

**Date:** 2026-04-16
**Status:** Current (auth tables exist, all others planned)
**ORM:** Drizzle ORM with SQLite (Cloudflare D1)
**Source:** `apps/api/src/db/`

---

## Storage Map

| Data | Service | Binding | Purpose |
| ---- | ------- | ------- | ------- |
| Users, resumes, sections, analyses, JDs | Cloudflare D1 (SQLite) | `DB` | Primary relational data |
| OTP codes, session cache, rate limits | Cloudflare KV | `CACHE` | Short-lived key-value data with TTL |
| Uploaded PDFs, profile images | Cloudflare R2 | `FILES` | Object/file storage |
| Async jobs (parsing, analysis, LLM) | Cloudflare Queues | `TASK_QUEUE` | Message queue |

---

## Column Conventions

| Convention | Rule |
| ---------- | ---- |
| Primary keys | `id` — TEXT, nanoid with entity prefix (e.g., `res_`, `sec_`) |
| Foreign keys | `<entity>_id` — TEXT, references parent `id`, ON DELETE CASCADE |
| Timestamps | INTEGER in `timestamp_ms` mode (epoch milliseconds). Converted to ISO strings in DTOs |
| Booleans | INTEGER in `boolean` mode (0/1) |
| JSON blobs | TEXT column storing serialized JSON. Validated with Zod on read/write |
| Enums | TEXT column with constrained values. Validated with Zod |
| Nullable fields | Explicitly marked. Non-nullable by default |

---

## Existing Tables (Auth)

Defined in `apps/api/src/db/auth-schema.ts`. Managed by Better Auth.

### `user`

| Column | Type | Constraints | Notes |
| ------ | ---- | ----------- | ----- |
| `id` | TEXT | PK | Better Auth generated |
| `name` | TEXT | NOT NULL | |
| `email` | TEXT | NOT NULL, UNIQUE | |
| `emailVerified` | INTEGER | NOT NULL, boolean mode | |
| `image` | TEXT | nullable | Profile image URL |
| `createdAt` | INTEGER | NOT NULL, timestamp_ms | |
| `updatedAt` | INTEGER | NOT NULL, timestamp_ms | |

### `session`

| Column | Type | Constraints | Notes |
| ------ | ---- | ----------- | ----- |
| `id` | TEXT | PK | |
| `expiresAt` | INTEGER | NOT NULL, timestamp_ms | |
| `token` | TEXT | NOT NULL, UNIQUE | Session token (cookie value) |
| `createdAt` | INTEGER | NOT NULL, timestamp_ms | |
| `updatedAt` | INTEGER | NOT NULL, timestamp_ms | |
| `ipAddress` | TEXT | nullable | |
| `userAgent` | TEXT | nullable | |
| `userId` | TEXT | NOT NULL, FK → user.id CASCADE | |

### `account`

| Column | Type | Constraints | Notes |
| ------ | ---- | ----------- | ----- |
| `id` | TEXT | PK | |
| `accountId` | TEXT | NOT NULL | Provider-specific account ID |
| `providerId` | TEXT | NOT NULL | e.g., `google` |
| `userId` | TEXT | NOT NULL, FK → user.id CASCADE | |
| `accessToken` | TEXT | nullable | |
| `refreshToken` | TEXT | nullable | |
| `idToken` | TEXT | nullable | |
| `accessTokenExpiresAt` | INTEGER | nullable, timestamp_ms | |
| `refreshTokenExpiresAt` | INTEGER | nullable, timestamp_ms | |
| `scope` | TEXT | nullable | |
| `password` | TEXT | nullable | Not used (no password auth) |
| `createdAt` | INTEGER | NOT NULL, timestamp_ms | |
| `updatedAt` | INTEGER | NOT NULL, timestamp_ms | |

### `verification`

| Column | Type | Constraints | Notes |
| ------ | ---- | ----------- | ----- |
| `id` | TEXT | PK | |
| `identifier` | TEXT | NOT NULL | e.g., email address |
| `value` | TEXT | NOT NULL | Verification token/code |
| `expiresAt` | INTEGER | NOT NULL, timestamp_ms | |
| `createdAt` | INTEGER | nullable, timestamp_ms | |
| `updatedAt` | INTEGER | nullable, timestamp_ms | |

### `healthcheck`

Defined in `apps/api/src/db/schema.ts`. Simple connectivity check.

| Column | Type | Constraints |
| ------ | ---- | ----------- |
| `id` | TEXT | PK |

---

## Planned Tables (Features 01–09)

### `resumes` (Feature 01)

| Column | Type | Constraints | Notes |
| ------ | ---- | ----------- | ----- |
| `id` | TEXT | PK | Prefix: `res_` |
| `userId` | TEXT | NOT NULL, FK → user.id CASCADE | |
| `title` | TEXT | NOT NULL | Auto-derived from parsed name or filename |
| `status` | TEXT | NOT NULL | `uploading` \| `parsing` \| `parsed` \| `failed` |
| `sourceType` | TEXT | NOT NULL | `upload` \| `linkedin` \| `manual` |
| `originalFileKey` | TEXT | nullable | R2 object key |
| `originalFileName` | TEXT | nullable | |
| `rawText` | TEXT | nullable | Extracted plain text from PDF |
| `createdAt` | INTEGER | NOT NULL, timestamp_ms | |
| `updatedAt` | INTEGER | NOT NULL, timestamp_ms | |

**Indexes:** `userId` (list by user), `status` (filter/polling)

### `resume_sections` (Feature 01)

| Column | Type | Constraints | Notes |
| ------ | ---- | ----------- | ----- |
| `id` | TEXT | PK | Prefix: `sec_` |
| `resumeId` | TEXT | NOT NULL, FK → resumes.id CASCADE | |
| `type` | TEXT | NOT NULL | `personal_info` \| `summary` \| `experience` \| `education` \| `skills` \| `projects` \| `certifications` \| `languages` \| `awards` |
| `order` | INTEGER | NOT NULL | Display order (0-indexed) |
| `data` | TEXT | NOT NULL | JSON blob — schema varies by `type` |
| `createdAt` | INTEGER | NOT NULL, timestamp_ms | |
| `updatedAt` | INTEGER | NOT NULL, timestamp_ms | |

**Indexes:** `resumeId` (fetch sections for resume)

### `resume_analyses` (Feature 03)

| Column | Type | Constraints | Notes |
| ------ | ---- | ----------- | ----- |
| `id` | TEXT | PK | Prefix: `anl_` |
| `resumeId` | TEXT | NOT NULL, FK → resumes.id CASCADE | |
| `atsScore` | INTEGER | nullable | 0–100 |
| `completenessScore` | INTEGER | nullable | 0–100 |
| `impactScore` | INTEGER | nullable | 0–100 |
| `overallScore` | INTEGER | nullable | 0–100 |
| `issues` | TEXT | nullable | JSON array of `{ id, type, severity, sectionId, sectionType, message, suggestion }` |
| `suggestions` | TEXT | nullable | JSON array of `{ id, sectionId, sectionType, itemIndex, field, original, improved, reason }` |
| `status` | TEXT | NOT NULL | `pending` \| `analyzing` \| `completed` \| `failed` |
| `createdAt` | INTEGER | NOT NULL, timestamp_ms | |

**Indexes:** `resumeId` (fetch analyses for resume), `status` (polling)

### `job_descriptions` (Feature 05)

| Column | Type | Constraints | Notes |
| ------ | ---- | ----------- | ----- |
| `id` | TEXT | PK | Prefix: `jd_` |
| `userId` | TEXT | NOT NULL, FK → user.id CASCADE | |
| `title` | TEXT | NOT NULL | Job title |
| `company` | TEXT | nullable | |
| `rawText` | TEXT | NOT NULL | Full JD text |
| `sourceUrl` | TEXT | nullable | If pasted from URL |
| `parsedData` | TEXT | nullable | JSON: `{ requirements, responsibilities, keywords, experienceLevel, skills }` |
| `keyConcepts` | TEXT | nullable | JSON array of concepts (Feature 08). Added later |
| `createdAt` | INTEGER | NOT NULL, timestamp_ms | |

**Indexes:** `userId` (list by user)

### `tailored_resumes` (Feature 05)

| Column | Type | Constraints | Notes |
| ------ | ---- | ----------- | ----- |
| `id` | TEXT | PK | Prefix: `tlr_` |
| `resumeId` | TEXT | NOT NULL, FK → resumes.id CASCADE | Source resume |
| `jobDescriptionId` | TEXT | NOT NULL, FK → job_descriptions.id CASCADE | |
| `status` | TEXT | NOT NULL | `pending` \| `tailoring` \| `completed` \| `failed` |
| `matchScore` | INTEGER | nullable | 0–100 |
| `changes` | TEXT | nullable | JSON array of `{ id, sectionId, type, field, original, tailored, reason }` |
| `createdAt` | INTEGER | NOT NULL, timestamp_ms | |

**Indexes:** `resumeId`, `jobDescriptionId`, `status`

### `cover_letters` (Feature 06)

| Column | Type | Constraints | Notes |
| ------ | ---- | ----------- | ----- |
| `id` | TEXT | PK | Prefix: `cvl_` |
| `userId` | TEXT | NOT NULL, FK → user.id CASCADE | |
| `resumeId` | TEXT | NOT NULL, FK → resumes.id CASCADE | |
| `jobDescriptionId` | TEXT | NOT NULL, FK → job_descriptions.id CASCADE | |
| `status` | TEXT | NOT NULL | `pending` \| `generating` \| `completed` \| `failed` |
| `tone` | TEXT | NOT NULL | `professional` \| `friendly` \| `formal` |
| `content` | TEXT | nullable | JSON: structured cover letter sections |
| `createdAt` | INTEGER | NOT NULL, timestamp_ms | |
| `updatedAt` | INTEGER | NOT NULL, timestamp_ms | |

**Indexes:** `userId`, `resumeId`

### `interview_preps` (Feature 07)

| Column | Type | Constraints | Notes |
| ------ | ---- | ----------- | ----- |
| `id` | TEXT | PK | Prefix: `itp_` |
| `userId` | TEXT | NOT NULL, FK → user.id CASCADE | |
| `resumeId` | TEXT | NOT NULL, FK → resumes.id CASCADE | |
| `jobDescriptionId` | TEXT | NOT NULL, FK → job_descriptions.id CASCADE | |
| `status` | TEXT | NOT NULL | `pending` \| `generating` \| `completed` \| `failed` |
| `questions` | TEXT | nullable | JSON array of `{ id, category, question, suggestedAnswer, tips }` |
| `createdAt` | INTEGER | NOT NULL, timestamp_ms | |

**Indexes:** `userId`, `resumeId`

---

## FK Relationship Map

```
user
 ├── session (userId)
 ├── account (userId)
 ├── resumes (userId)
 │    ├── resume_sections (resumeId)
 │    ├── resume_analyses (resumeId)
 │    ├── tailored_resumes (resumeId)
 │    └── cover_letters (resumeId)
 │         └── interview_preps (resumeId)
 ├── job_descriptions (userId)
 │    ├── tailored_resumes (jobDescriptionId)
 │    ├── cover_letters (jobDescriptionId)
 │    └── interview_preps (jobDescriptionId)
 └── cover_letters (userId)
      └── interview_preps (userId)
```

All FKs use `ON DELETE CASCADE` — deleting a user removes all their data.

---

## KV Storage (Non-Relational)

| Key Pattern | Value | TTL | Feature |
| ----------- | ----- | --- | ------- |
| `otp:<email>` | `{ hash, attempts, createdAt }` | `OTP_TTL_SECONDS` (300s) | Auth (OTP) |

---

## Migration Naming

- Convention: `NNNN_description.sql` (e.g., `0001_add_resumes.sql`)
- Sequential numbering
- Current: `0000_quiet_power_pack.sql` (initial auth schema)
- Tool: `pnpm drizzle-kit generate` to create from schema changes

---

## Notes

- **No `resume_exports` table.** PDF export is client-side via @react-pdf/renderer. No server-side state needed.
- **No generic `generations` table.** Each LLM-powered feature has its own table (`resume_analyses`, `tailored_resumes`, `cover_letters`, `interview_preps`) for type-safe schemas and independent status tracking.
- **Feature 08 (Key Concepts)** stores data in the `keyConcepts` column on `job_descriptions` rather than a separate table, since concepts are derived from and tightly coupled to the JD.
