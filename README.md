# dsh-zotero-bridge

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![Node](https://img.shields.io/badge/node-%5E24.22.3%20%7C%7C%20%3E%3D26.13.1-339933?style=flat-square&labelColor=2B3245)](package.json) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

**Read a local Zotero library safely via Local API or a temporary SQLite copy and register selected items as REP evidence — strictly read-only.**

![dsh-zotero-bridge tool-result card in DeepSeek Harness Web UI](docs/assets/dsh-zotero-bridge-tool-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Zero runtime dependencies
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**2,777**（2026-11-10 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-11-10:2026-12-21/dsh-zotero-bridge)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->


### Try This First

> Run `zotero_status` to check the local Zotero connection, search papers with `zotero_search`, and register a record as REP evidence via `zotero_to_rep`.

## Overview

`dsh-zotero-bridge` connects DeepSeek Harness to your local Zotero desktop library without any write path. It queries Zotero's loopback Local API first (`http://127.0.0.1:23119/api/users/0/...`), falls back to copying `zotero.sqlite` into a temporary directory and querying it read-only via `node:sqlite` (deleting the temporary copy immediately afterward), and converts any selected Zotero item into a standardized REP evidence record while handing off local attachment paths to `dsh-doc-anchor`.

## Quick Start

Install the plugin alongside `dsh-research-core`:

```bash
dsh plugin --profile <name> add dsh-research-core dsh-zotero-bridge
```

Enable it in your DeepSeek Harness configuration:

```yaml
plugins:
  "dsh-zotero-bridge":
    enabled: true
    root: ".zotero-bridge"
    localApiUrl: "http://127.0.0.1:23119"
    maxResults: 25
```

Try a first prompt in chat: `Run zotero_status to check my local Zotero connection, then use zotero_search to find papers on "transformer"`. Inspect full metadata and attachment paths via `zotero_item` and register an item as REP evidence using `zotero_to_rep`.

## Core Capabilities

- **Automatic mode detection (`zotero_status`)**: Reports whether the bridge is operating in `local-api` mode, `sqlite` snapshot mode, or `unavailable` mode with concrete setup steps.
- **Strictly read-only search & inspection (`zotero_search`, `zotero_item`)**: Searches titles, creators, and identifiers (capped by `maxResults`, 1–100) and retrieves full bibliographic metadata and local attachment paths.
- **REP evidence registration (`zotero_to_rep`)**: Turns a Zotero item into a traceable REP evidence object for downstream claim auditing and citation verification.
- **Zero-write database safety**: Never modifies `zotero.sqlite`, never triggers Zotero sync, and never downloads remote PDFs.

## How It Works

![dsh-zotero-bridge read-only Local API and temporary SQLite workflow](docs/assets/dsh-zotero-bridge-flow-v5-light.svg)

When a tool runs, the bridge first issues a loopback-only `GET` request against `localApiUrl` (default `http://127.0.0.1:23119`). If the Zotero desktop Local API is offline, it locates `zotero.sqlite` inside `dataDir` (or auto-detected Zotero profile directories), copies the database to a temporary directory, reads it via Node's built-in `node:sqlite`, and removes the temporary copy so the live Zotero database is never locked or mutated.

## Commands, Tools & UI

| Tool | Purpose | Key Output |
|---|---|---|
| `zotero_status` | Detect active access mode (`local-api`, `sqlite`, or `unavailable`) | Active mode, resolved endpoint/path, actionable setup guidance |
| `zotero_search` | Search local Zotero items by query | Matching item keys, titles, creators, years (up to `maxResults`) |
| `zotero_item` | Fetch full metadata and local attachment paths for an item key | Creators, identifiers, abstract/fields, attachment paths |
| `zotero_to_rep` | Register a selected Zotero item as a REP evidence record | Standardized REP evidence item persisted under `.zotero-bridge` |

## Configuration

Configurable options include `enabled` (`true`), `root` (`.zotero-bridge`), `localApiUrl` (`http://127.0.0.1:23119`), `dataDir` (auto-detected if omitted), `timeoutMs` (`10000`), and `maxResults` (`25`, range `1–100`). See [docs/configuration.md](docs/configuration.md) for the complete schema.

## Security Boundaries, Permissions & Known Limitations

- **Strictly read-only**: Contains no write path to Zotero; performs only loopback `GET` requests or `SELECT` queries against a temporary copy of `zotero.sqlite`.
- **Loopback-only network**: `localApiUrl` is restricted to local loopback access; no external cloud APIs or Zotero web sync endpoints are contacted.
- **No PDF downloads**: Never fetches remote files; local attachment paths are returned so `dsh-doc-anchor` can index and anchor them locally.
- **Temporary copy cleanup**: When falling back to `sqlite` mode, the temporary database copy is deleted immediately after querying.

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode)
- **Node.js**: `^24.22.3 || >=26.13.1` (built-in `node:sqlite` for fallback mode)
- **Peer dependencies**: `dsh-research-core ^0.1.0`, `@deepseek-ai/cordis`, `@deepseek-ai/schemastery`
- **Runtime dependencies**: None (zero dependencies)

## Extensions & Advanced Usage

- **Pair with `dsh-doc-anchor`**: Pass local PDF attachment paths returned by `zotero_item` directly to `dsh-doc-anchor` for page/span anchoring.
- **Pair with `dsh-claim-verify` and `dsh-sr-ledger`**: Register Zotero entries via `zotero_to_rep` to feed verified bibliographic evidence into claim audits and systematic reviews.

## FAQ

**Can `dsh-zotero-bridge` corrupt or lock my live `zotero.sqlite` database?**
No. In `local-api` mode it only sends read-only `GET` requests to Zotero's Local API; in `sqlite` fallback mode it copies `zotero.sqlite` to a temporary directory, queries the copy, and deletes it afterward.

**Does it work if Zotero desktop is closed?**
Yes. When the Local API is unreachable, the plugin automatically falls back to reading a temporary copy of `zotero.sqlite` from your Zotero data directory.

**Does it sync with Zotero Cloud or download PDFs?**
No. It operates strictly locally and never triggers cloud sync or remote PDF downloads.

## Ecosystem & Interoperability

`dsh-zotero-bridge` connects local Zotero libraries to `dsh-research-core`, `dsh-doc-anchor`, `dsh-claim-verify`, `dsh-sr-ledger`, and `dsh-research-report`. Browse the full PerryLink catalog in [docs/family.md](docs/family.md).

## Development & License

```bash
pnpm install
pnpm test
pnpm run build
```

Licensed under the [Apache-2.0](LICENSE) license.

<!-- automd:footer -->
<!-- /automd:footer -->

### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。
