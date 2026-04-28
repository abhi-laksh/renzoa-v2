---
id: "tool-wrangler"
type: "tool"
name: "Wrangler"
status: "adopted"
summary: "Cloudflare Workers CLI. Local dev, deploy, secrets, D1 migrations, queue management for both api and pdf-parser-app."
category: "cli"
version: "latest"
docs: "https://developers.cloudflare.com/workers/wrangler/"
keywords: ["wrangler", "cloudflare", "cli", "deploy"]
updated: "2026-04-26"
tags: ["tool", "cli", "cloudflare"]
---

## Overview

Wrangler is the only path to Cloudflare resources in this project — local dev, deploys, secret management, D1 migration application, queue inspection, log tailing.

---

## Purpose

- Single source of truth for what bindings each app's Cloudflare Worker has (`wrangler.toml`).
- Reproducible deploys per env.
- Manage secrets without touching repo.

---

## Where Used

- [[api]] — [[apps/api/wrangler.toml]], dev/deploy commands.
- [[pdf-parser-app]] — [[apps/pdf-parser/wrangler.toml]], queue consumer config.

---

## Setup

- Install: `pnpm add -D wrangler` per app.
- Login: `wrangler login` (interactive).
- Per-env config blocks in `wrangler.toml` (`[env.prod]`).

---

## Common Usage

```bash
# local dev
wrangler dev --env dev

# secrets
wrangler secret put GOOGLE_CLIENT_ID --env prod

# D1 migrations
wrangler d1 migrations apply renzoa-db --env prod

# queues
wrangler queues create pdf-parse
wrangler queues consumer add pdf-parse renzoa-pdf-parser

# logs
wrangler tail --env prod

# deploy
wrangler deploy --env prod
```

---

## Config

- `wrangler.toml` per app — see [[api-infra]] and [[pdf-parser-infra]].
- `compatibility_date` pinned per app; bump deliberately.

---

## Limitations

- Local simulation of Queues + D1 diverges subtly from prod — use [[tool-cloudflare-vitest-pool-workers]] for higher fidelity.
- Secret management is per-env, manual; no managed rotation.

---

## Alternatives

- **Cloudflare API directly** — possible, painful.
- **Terraform CF provider** — viable for org-wide infra; overkill here.

---

## Notes

- Pin Wrangler version per app; major bumps occasionally change `wrangler.toml` schema.
- Never check secrets into `wrangler.toml`.
