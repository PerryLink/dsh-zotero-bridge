# Configuration & Tool Reference (`dsh-zotero-bridge`)

## Plugin Configuration

| Key | Type | Default | Description |
|---|---|---|---|
| `enabled` | `boolean` | `true` | Set to `false` to disable mounting all tools. |
| `root` | `string` | `.zotero-bridge` | Fallback root for stored item JSON snapshots (`<root>/items/<key>.json`). |
| `localApiUrl` | `string` | `http://127.0.0.1:23119` | Loopback-only Zotero Local API URL (non-loopback hosts fail validation). |
| `dataDir` | `string` | auto-detect | Path to the Zotero data directory or `zotero.sqlite` file for read-only fallback. |
| `timeoutMs` | `number` | `10000` | Per-request timeout in milliseconds. |
| `maxResults` | `number` | `25` | Search result cap (range `1–100`). |

## Access Modes

| Mode | Condition | Behavior |
|---|---|---|
| `local-api` | Zotero 7+ running with Local API enabled | Sends `GET` requests to `http://127.0.0.1:23119/api/users/0/...` (loopback only). |
| `sqlite` | Local API unavailable and `zotero.sqlite` exists | Copies database to a temporary directory, runs `SELECT` via `node:sqlite`, deletes temporary copy. |
| `unavailable` | Neither source reachable | Returns actionable setup steps instead of silent empty results. |

## Tools

| Tool | Purpose |
|---|---|
| `zotero_status` | Probes Local API and `zotero.sqlite`, reporting active mode and read-only policy. |
| `zotero_search` | Searches local library and returns title, creators, year, DOI, abstract, tags, collections, and attachment metadata. |
| `zotero_item` | Reads a single Zotero item by key, including attachment children. |
| `zotero_to_rep` | Captures an item as an immutable JSON snapshot + REP evidence (or `<root>/items/<key>.json`). |
