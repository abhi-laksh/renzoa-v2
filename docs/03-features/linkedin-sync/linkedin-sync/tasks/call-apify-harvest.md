---
id: "task-call-apify-harvest"
type: "task"
name: "Call Apify HarvestAPI for profile"
status: "planned"
priority: "p1"
summary: "Use [[apps/api/src/adapters/apify.ts]] to start a HarvestAPI run, poll for completion, return raw payload."
assigned_to: ""
est: "1d"
breaking_change: false
decision: "Adapter handles polling + retries; service is unaware of HTTP."
keywords: ["apify", "linkedin", "adapter"]
updated: "2026-04-26"
tags: ["task", "linkedin-sync"]
---

## Overview

Apify integration.

## Why

Source of truth for LinkedIn data when no PDF.

## Parent Feature

[[feature-linkedin-sync]]

## Implementation Plan

1. `getProfile(url): Promise<unknown>` in [[apps/api/src/adapters/apify.ts]].
2. POST to start actor run; poll status; fetch dataset.
3. Map provider 429 → typed `RATE_LIMITED`; empty result → `EMPTY`; private → `PRIVATE`.

## Subtasks

None.

## Files to Change

- [[apps/api/src/adapters/apify.ts]]
- [[apps/api/src/features/linkedin-sync/service.ts]]

## Code References

- [[apps/api/src/adapters/apify.ts]]

## Related Tests

- [[test-linkedin-sync-happy-path]]

## Blockers

[[task-accept-linkedin-url]]

## Done Criteria

Returns raw payload on cache miss.

## Notes

Covers [[ec-apify-rate-limit]], [[ec-apify-empty-result]], [[ec-private-profile]].
