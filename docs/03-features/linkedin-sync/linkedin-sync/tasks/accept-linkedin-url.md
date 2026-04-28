---
id: "task-accept-linkedin-url"
type: "task"
name: "Validate LinkedIn URL"
status: "planned"
priority: "p1"
summary: "Zod-validate `url` shape and host (`linkedin.com/in/<handle>`)."
assigned_to: ""
est: "0.25d"
breaking_change: false
decision: "Reject anything not matching the canonical profile URL pattern."
keywords: ["linkedin", "url", "validation"]
updated: "2026-04-26"
tags: ["task", "linkedin-sync"]
---

## Overview

Strict input check.

## Why

Apify call costs money; bad URLs should never reach it.

## Parent Feature

[[feature-linkedin-sync]]

## Implementation Plan

1. Zod `url` with regex anchoring to `^https://(www\.)?linkedin\.com/in/[A-Za-z0-9-_%]+/?$`.
2. Normalise (trim trailing slash, lowercase host).

## Subtasks

None.

## Files to Change

- [[apps/api/src/features/linkedin-sync/schema.ts]]
- [[apps/api/src/features/linkedin-sync/service.ts]]

## Code References

- [[apps/api/src/features/linkedin-sync/schema.ts]]

## Related Tests

- [[test-linkedin-sync-happy-path]]

## Blockers

None.

## Done Criteria

Bad URL → BAD_REQUEST ([[ec-invalid-linkedin-url]]).

## Notes

—
