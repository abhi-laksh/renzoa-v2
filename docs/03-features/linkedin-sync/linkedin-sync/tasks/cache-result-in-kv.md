---
id: "task-cache-result-in-kv"
type: "task"
name: "Cache Apify result in KV"
status: "planned"
priority: "p1"
summary: "Cache by `linkedin:scrape:<sha256(url)>` with 24h TTL; check before calling Apify."
assigned_to: ""
est: "0.25d"
breaking_change: false
decision: "Cache the raw payload, not the normalised Resume — cheap to re-normalise."
keywords: ["kv", "cache"]
updated: "2026-04-26"
tags: ["task", "linkedin-sync"]
---

## Overview

KV cache wrapper.

## Why

Saves Apify cost on repeated syncs.

## Parent Feature

[[feature-linkedin-sync]]

## Implementation Plan

1. Add `getCachedProfile(url)` / `cacheProfile(url, raw)` in [[apps/api/src/adapters/kv.ts]].
2. Service: try cache, then Apify, then write cache.

## Subtasks

None.

## Files to Change

- [[apps/api/src/adapters/kv.ts]]
- [[apps/api/src/features/linkedin-sync/service.ts]]

## Code References

- [[apps/api/src/adapters/kv.ts]]

## Related Tests

- [[test-linkedin-sync-cache-hit]]

## Blockers

[[task-call-apify-harvest]]

## Done Criteria

Cache hit avoids Apify call.

## Notes

If payload >25KB, store raw in R2 and KV holds only the R2 key.
