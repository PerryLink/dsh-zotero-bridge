# dsh-zotero-bridge Screenshot Storyboard

Purpose: Capture clean, sanitized, market-ready visuals for `dsh-zotero-bridge` showing read-only status detection, local library search, and REP evidence registration.

## Shot List

1. **Shot 1 — Access Mode Detection (`zotero_status`)**
   - **Viewport**: 1440x900 light theme using synthetic local Zotero profile.
   - **Focus**: Status card showing `local-api` loopback mode active (and fallback `sqlite` snapshot mode note) with zero-write safety badge.
   - **Existing Asset Reference**: `docs/assets/dsh-zotero-bridge-tool-card-2026-12-13.png`

2. **Shot 2 — Read-Only Search & Metadata (`zotero_search` + `zotero_item`)**
   - **Viewport**: 1440x900 light theme.
   - **Focus**: Search results for `"transformer"` returning synthetic item keys, authors, publication years, and sanitized local PDF attachment paths ready for `dsh-doc-anchor`.

3. **Shot 3 — REP Evidence Registration (`zotero_to_rep`)**
   - **Viewport**: 1440x900 light theme.
   - **Focus**: Standardized REP evidence payload saved under `.zotero-bridge` linking bibliographic metadata to downstream citation/claim audits.
   - **Existing Asset Reference**: `docs/assets/dsh-zotero-bridge-flow-v5-light.svg`

## Sanitization Checklist

- Use only synthetic Zotero library entries and anonymized attachment paths.
- Strip host machine usernames, personal Zotero user IDs, and local absolute paths.
- Verify crisp rendering at 1440x900 and 1280x640 (`docs/social-preview.png`).
