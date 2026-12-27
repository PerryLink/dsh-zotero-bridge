# dsh-zotero-bridge

[![npm version](https://img.shields.io/npm/v/dsh-zotero-bridge?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-zotero-bridge)
[![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![dshfind downloads](https://dshfind.com/api/badge/PerryLink/dsh-zotero-bridge?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-zotero-bridge?ref=badge)

[简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

**Read-only local Zotero bridge for DeepSeek Harness: searches and reads a local Zotero library via the loopback Local API or a temporary copy of zotero.sqlite, and captures selected items as immutable REP evidence.**

<!-- automd:compat -->
> Compatibility: DSH `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · License `Apache-2.0`
<!-- /automd:compat -->

> Community plugin maintained by PerryLink (not affiliated with DeepSeek).

## Quick Start

1. Install in your DSH profile:

```bash
dsh plugin --profile <name> add dsh-zotero-bridge
```

2. Verify the plugin is mounted:

```bash
# macOS / Linux
dsh --profile <name> --dump-config | grep -A4 'perrylink-zotero-bridge'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'perrylink-zotero-bridge' -Context 0,4
```

3. Uninstall anytime:

```bash
dsh plugin --profile <name> remove dsh-zotero-bridge
```

### Try this first after install

> Use dsh-zotero-bridge to run a quick dry-run check on my current workspace and summarize the results.

### Install from DSH Desktop Marketplace

Browse all PerryLink plugins inside DSH Desktop: **Marketplace -> Sources -> Add Source -> paste** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **-> Select**. Installation still goes through npm identity verification and your confirmation.

## Tools & Capabilities

| Tool | Permission / Risk | Purpose |
| --- | --- | --- |
| `zotero_status` | Detect active access mode (`local-api`, `sqlite`, or `unavailable`) | Active mode, resolved endpoint/path, actionable setup guidance |
| `zotero_search` | Search local Zotero items by query | Matching item keys, titles, creators, years (up to `maxResults`) |
| `zotero_item` | Fetch full metadata and local attachment paths for an item key | Creators, identifiers, abstract/fields, attachment paths |
| `zotero_to_rep` | Register a selected Zotero item as a REP evidence record | Standardized REP evidence item persisted under `.zotero-bridge` |

## Permissions & Security Boundary

- **Declared Capabilities**: `tools:register`
- **Local-First Execution**: Runs inside your local DeepSeek Harness runtime with zero telemetry sent to PerryLink.
- **Compatibility**: DeepSeek Harness `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0`, Node.js `>=24.9.0 <25 || >=26.13.1`.

## Development & License

```bash
pnpm install
pnpm test
```

Released under the Apache-2.0 License.

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0`).
