---
id: "ec-invalid-linkedin-url"
type: "edge-case"
name: "Invalid LinkedIn URL"
status: "open"
summary: "URL doesn't match the canonical profile pattern."
keywords: ["linkedin", "url"]
updated: "2026-04-26"
tags: ["edge-case", "linkedin-sync"]
---

## Overview

Caller posts a non-profile URL.

## Scenario

Bad host or path.

## Why It Happens

User pastes a search URL or company page.

## Expected Behavior

`BAD_REQUEST` — never call Apify.

## Failure Behavior

Apify run runs and burns budget on a doomed scrape.

## Impacted Feature

[[feature-linkedin-sync]]

## Impacted Code / Files

- [[apps/api/src/features/linkedin-sync/schema.ts]]

## Test Coverage

Covered by [[apps/api/tests/linkedin-url.test.ts]] (regex unit) and [[apps/api/tests/linkedin-sync.e2e.test.ts]] ("rejects non-profile URL with BAD_REQUEST").

## Mitigation / Handling

Strict regex.

## Notes

—
