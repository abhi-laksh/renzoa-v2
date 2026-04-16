# Edge Cases: Resume PDF Preview & Export

---

## Rendering

| # | Scenario | Expected Behavior |
|---|----------|-------------------|
| 1 | Resume content exceeds 1 page | Auto page-break between sections. Never break mid-bullet. Header (name/contact) only on page 1. |
| 2 | Resume has 0 sections (all deleted in editor) | Show empty state: "Add sections to your resume before exporting." Disable download button. |
| 3 | Section has very long bullet point (300+ chars) | Wrap text within margins. Don't truncate — user controls content in editor. |
| 4 | Personal info has no phone or no LinkedIn | Render only available fields. No blank placeholders or dangling separators. |
| 5 | Experience has 10+ items | Render all. Rely on page-break logic. User should trim in editor for best results. |
| 6 | Skills section has 20+ categories | Render in multi-column layout within the section to save vertical space. |
| 7 | Non-Latin characters (Chinese, Arabic, Cyrillic) | Standard PDF fonts may not support all glyphs. Show warning if characters can't render. Future: embed Unicode font. |
| 8 | Resume has only personal_info section | Render it — PDF with just a header is valid. User may want to preview layout before adding content. |

---

## Browser Compatibility

| # | Scenario | Expected Behavior |
|---|----------|-------------------|
| 9 | Safari: PDFViewer iframe rendering | @react-pdf/renderer uses iframe for preview. Test that Safari renders correctly; if not, fall back to blob URL in `<object>` tag. |
| 10 | Mobile browser (small screen) | Hide live preview on mobile. Show download-only mode with template picker. Preview requires desktop viewport. |
| 11 | Mobile Safari: blob download | iOS Safari handles blob downloads differently. Use `<a download>` with blob URL. If that fails, show "Open in new tab" fallback. |
| 12 | Old browser missing required APIs | @react-pdf/renderer requires modern JS. Show "Please update your browser" message if it fails to load. |

---

## Client-Side Performance

| # | Scenario | Expected Behavior |
|---|----------|-------------------|
| 13 | Very large resume causes slow preview render | Show loading spinner during PDF compilation. Set a 10s timeout — if exceeded, show error with "Try reducing your resume content." |
| 14 | Font loading delays | @react-pdf/renderer embeds standard fonts. No external font loading. If custom fonts are added later, show fallback text during load. |
| 15 | Dynamic import fails (network error) | The export page uses `ssr: false` dynamic import. If the chunk fails to load, show "Failed to load export tools. Please refresh." |
| 16 | Rapid template switching | Debounce template changes (300ms). Cancel previous render if a new template is selected before it completes. |

---

## Download

| # | Scenario | Expected Behavior |
|---|----------|-------------------|
| 17 | Browser popup blocker prevents download | Use `<a>` element with `download` attribute and blob URL — not `window.open`. This bypasses popup blockers. |
| 18 | Download filename has special characters | Sanitize filename: replace non-alphanumeric chars (except hyphens/underscores) with underscores. Pattern: `{title}_{template}.pdf`. |
| 19 | User clicks download while PDF is still compiling | Disable download button during compilation. Show "Preparing PDF..." state. Enable once blob is ready. |
| 20 | User downloads same resume multiple times | Each download re-generates the blob from current data. No caching — ensures the download always reflects latest edits. |
| 21 | Blob creation fails (out of memory) | Catch error, show toast: "Failed to generate PDF. Try reducing resume content." |

---

## Data Freshness

| # | Scenario | Expected Behavior |
|---|----------|-------------------|
| 22 | User edits resume in another tab, then downloads from export page | Export page fetches data on mount. If stale, user must refresh the page. Post-MVP: listen for invalidation via React Query. |
| 23 | Resume is in `parsing` status when user visits export page | Show message: "Your resume is still being processed. Export will be available once parsing completes." Disable preview and download. |
| 24 | Resume is in `failed` status | Show message: "Resume parsing failed. Please re-upload your resume." Disable preview and download. |
