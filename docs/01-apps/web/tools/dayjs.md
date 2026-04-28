---
id: "tool-dayjs"
type: "tool"
name: "Day.js"
status: "adopted"
summary: "Date library for [[web]]. UTC + locale plugins enabled in [[apps/web/lib/format.ts]]; all formatting goes through helpers there."
category: "library"
version: "latest"
docs: "https://day.js.org/"
keywords: ["dayjs", "date", "format"]
updated: "2026-04-27"
tags: ["tool", "frontend", "web", "utility"]
---

## Overview

Day.js is the date library for [[web]] — small bundle, immutable, plugin-driven. We enable UTC + locale plugins once in [[apps/web/lib/format.ts]] and expose typed formatters; raw `dayjs()` calls outside that file are PR-blocked.

---

## Purpose

- Tiny replacement for moment.js.
- Centralised formatting so locale + timezone behaviour is uniform.

---

## Where Used

- [[web]] — formatters consumed everywhere a date renders. Helper: [[apps/web/lib/format.ts]].

---

## Setup

- Install: `pnpm --filter web add dayjs`.
- Init in [[apps/web/lib/format.ts]]:

```ts
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(utc);
dayjs.extend(relativeTime);

export const formatDate = (iso: string) => dayjs.utc(iso).format('YYYY-MM-DD');
export const formatRelative = (iso: string) => dayjs.utc(iso).fromNow();
```

---

## Common Usage

```tsx
import { formatRelative } from '@/lib/format';
<span className="text-muted-foreground text-sm">{formatRelative(resume.createdAt)}</span>
```

---

## Config

- Plugins enabled in [[apps/web/lib/format.ts]].

---

## Limitations

- No native i18n — fine for now (single-locale).
- Mutating-style chains in older docs are misleading; Day.js is immutable.

---

## Alternatives

- **date-fns** — more functional, larger bundle when many fns imported.
- **Temporal** — not yet broadly supported.

---

## Notes

- Format strings should live as constants if reused — reduces drift.
