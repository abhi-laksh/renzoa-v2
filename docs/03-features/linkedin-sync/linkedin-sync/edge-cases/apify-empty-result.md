---
id: "ec-apify-empty-result"
type: "edge-case"
name: "Apify returns empty dataset"
status: "open"
summary: "Run completes but dataset is empty."
keywords: ["apify", "empty"]
updated: "2026-04-26"
tags: ["edge-case", "linkedin-sync"]
---

## Overview

Profile scraped but no useful fields.

## Scenario

Empty items array.

## Why It Happens

Apify actor failure mode; profile changed mid-scrape.

## Expected Behavior

`UNPROCESSABLE_ENTITY` with code `EMPTY_PROFILE`. Do not cache.

## Failure Behavior

We persist an empty Resume that breaks every downstream feature.

## Impacted Feature

[[feature-linkedin-sync]]

## Impacted Code / Files

- [[apps/api/src/adapters/apify.ts]]
- [[apps/api/src/features/linkedin-sync/service.ts]]

## Test Coverage

Covered by [[apps/api/tests/linkedin-sync.e2e.test.ts]] ("empty dataset → UNPROCESSABLE_CONTENT(422)" and "missing core fields → EMPTY_PROFILE").

## Mitigation / Handling

Check items length; type the error.

## Notes

—
