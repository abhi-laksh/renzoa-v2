# Edge Cases: LinkedIn Profile Sync

---

## Upload & Validation

| # | Scenario | Expected Behavior |
|---|----------|-------------------|
| 1 | User uploads a non-ZIP file (PDF, DOCX, etc.) | Validate MIME type + magic bytes. Return 400 `INVALID_FILE_TYPE`. |
| 2 | User uploads a regular ZIP (not from LinkedIn) | Check for expected CSV files (Profile.csv, Positions.csv, etc.). If none found, return 400 `INVALID_LINKEDIN_EXPORT` with helpful message. |
| 3 | User uploads a very old LinkedIn export (different format) | Attempt to parse with flexible column matching. If columns don't map, return 400 `PARSE_FAILED` with suggestion to re-export. |
| 4 | ZIP file is corrupted | ZIP extraction fails. Return 400 `PARSE_FAILED`. |
| 5 | ZIP is very large (>50MB) | Reject before processing. Return 400 `FILE_TOO_LARGE`. |
| 6 | ZIP contains only some expected CSVs (e.g., no Education.csv) | Process available files. Skip missing sections. Include warnings in response: "Education.csv not found — education section skipped." |

---

## CSV Parsing

| # | Scenario | Expected Behavior |
|---|----------|-------------------|
| 7 | Positions.csv has no Description column (or it's empty for all rows) | Create experience items without bullets. Warning: "Position descriptions are empty — add bullets in the editor." |
| 8 | Date fields in unexpected format ("2020", "Jan 2020", "01/2020", "January 2020") | Parse flexibly. Try multiple formats. If all fail, store raw string and let user fix in editor. |
| 9 | Position has no end date (current role) | Set `current: true`, `endDate: null`. LinkedIn marks current roles with empty "Finished On". |
| 10 | CSV contains Unicode/emoji characters | Parse correctly with UTF-8 decoding. Pass through to resume sections. |
| 11 | CSV has extra columns not in expected schema | Ignore unknown columns. Parse only known columns. |
| 12 | CSV has duplicate header names | Use first occurrence. Log warning. |
| 13 | Skills.csv has hundreds of skills | Import all. User can trim in editor. Group into single "Skills" category. |
| 14 | Profile.csv has no summary | Skip summary section. Not all LinkedIn users write a summary. |

---

## Data Mapping

| # | Scenario | Expected Behavior |
|---|----------|-------------------|
| 15 | LinkedIn position spans multiple roles at same company | Each row in Positions.csv is a separate experience item. User can consolidate in editor. |
| 16 | Education entry has no degree (e.g., bootcamp, online course) | Create education item with available fields. `degree` can be empty. |
| 17 | Certification has no expiry date | Set `date` to start date. No end date needed. |
| 18 | Name in Profile.csv has special characters or Unicode | Preserve as-is. |
| 19 | User has 50+ positions (long career history) | Import all. Resume will be long but user can trim in editor. |

---

## Authorization & State

| # | Scenario | Expected Behavior |
|---|----------|-------------------|
| 20 | User imports LinkedIn data twice | Creates two separate resumes. No overwrite or merge. User can delete duplicates. |
| 21 | User imports LinkedIn then uploads a PDF | Both resumes coexist. Different `sourceType` values. |
| 22 | Import succeeds but user wants to re-import (updated LinkedIn profile) | Upload new export. Creates a new resume. Post-MVP: diff/merge with existing. |
