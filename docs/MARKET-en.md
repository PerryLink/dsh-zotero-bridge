# dsh-zotero-bridge — Market Details

**One-line summary**: Strictly read-only local Zotero bridge for DeepSeek Harness (`zotero_status`, `zotero_search`, `zotero_item`, `zotero_to_rep`) that queries Zotero's loopback Local API or a temporary copy of `zotero.sqlite` and registers selected items as immutable REP evidence.

![dsh-zotero-bridge tool card](assets/dsh-zotero-bridge-tool-card-2026-12-13.png)

## Key Highlights

- **Automatic Dual-Mode Detection (`zotero_status`)**: Connects to Zotero's loopback Local API (`127.0.0.1:23119`) first and automatically falls back to reading a temporary copy of `zotero.sqlite` via built-in `node:sqlite` (deleted immediately afterward).
- **Strictly Read-Only Search & Inspection (`zotero_search`, `zotero_item`)**: Queries titles, creators, and identifiers (capped by `maxResults`, 1–100) and returns full bibliographic metadata plus local attachment paths.
- **Immutable REP Registration (`zotero_to_rep`)**: Persists selected Zotero entries as standardized REP evidence under `.zotero-bridge` for downstream anchoring (`dsh-doc-anchor`), claim verification (`dsh-claim-verify`), and systematic reviews (`dsh-sr-ledger`).
- **Zero-Write & Loopback-Only Safety**: Never mutates `zotero.sqlite`, never triggers Zotero Cloud sync, and never downloads remote PDFs.

## Quick Install

```bash
dsh plugin --profile <name> add dsh-research-core dsh-zotero-bridge
```

## Key Configuration

| Key | Type | Default | Description |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Enable or disable the plugin. |
| `root` | `string` | `".zotero-bridge"` | Relative store directory for REP evidence. |
| `localApiUrl` | `string` | loopback `127.0.0.1:23119` | Zotero desktop Local API loopback endpoint. |
| `dataDir` | `string` | auto-detected | Optional override for the local Zotero data directory. |
| `timeoutMs` | `number` | `10000` | Loopback Local API timeout in milliseconds. |
| `maxResults` | `number` | `25` | Maximum search results per query (`1–100`). |

See [docs/configuration.md](configuration.md) for the full schema and [docs/family.md](family.md) for ecosystem interoperability.
