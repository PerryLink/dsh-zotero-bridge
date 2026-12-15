<div align="center">

<img src="https://raw.githubusercontent.com/PerryLink/dsh-zotero-bridge/main/docs/assets/dsh-zotero-bridge-tool-card-2026-12-13.png" width="100%" alt="dsh-zotero-bridge real tool-result card: the zotero_item call expanded in the DeepSeek Harness Web UI, showing its input arguments and the tool's real item read (zotero_item (local-api): A study of things [ABCD1234], creators Doe, Jane; Consortium, attachments: 1; the same turn also runs real zotero_status / zotero_search / zotero_to_rep calls, all read-only)">

<sub>Real screenshot (2026-12-13, DSH <code>dsh-v0.3.0-rc.1</code>): the Web UI rendering of the <code>zotero_item</code> tool result — the Zotero item key as input and the item the tool genuinely reads (A study of things [ABCD1234], creators Doe, Jane; Consortium, attachments: 1); the same turn also runs zotero_status / zotero_search / zotero_to_rep, all read-only. The session is a fixture built from the real tool outputs and loaded by the host, not a mockup.</sub>

# dsh-zotero-bridge

Current version `0.1.11`.

**Read a local Zotero library — and register the item as evidence. Never write to it.**

*Local API first, a temporary copy of `zotero.sqlite` second, and one REP evidence item per selected paper. No sync, no write, no cloud, no PDF download.*

Host compatibility: DeepSeek Harness `dsh-v0.2.2-rc.4` (verified 2026-11-18).

Last verified on DeepSeek Harness `dsh-v0.3.0-rc.1` (2026-12-12).

[简体中文](README-zh.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%5E22.19.0%20%7C%7C%20%3E%3D24.9.0-brightgreen.svg)]()
[![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

</div>

---

The README hero is now a **real tool-result-card screenshot**, `docs/assets/dsh-zotero-bridge-tool-card-2026-12-13.png`: the tool's genuine output on the repository's real input (shipped test fixtures / documents) was turned by `make-session.mjs` into a host-validated v4 session fixture, rendered by the DSH v0.3.0-rc.1 Web UI in an isolated `DSH_HOME`, and captured with Playwright (2026-12-13; capture pipeline: [`00-live/fleet-2026-12-13/assets/toolview-capture/README.md`](https://github.com/PerryLink/deepseek-community-hub/blob/main/00-live/fleet-2026-12-13/assets/toolview-capture/README.md); this batch's specs / fixtures / facts / assertions are archived under `00-live/fleet-2026-12-13/assets/toolview-capture/fixtures-u/`). The generated older hero, flow and demo images stay in `docs/assets/` for external links.

## Why read-only

Your Zotero library is the only copy of years of work. One bad write can
corrupt `zotero.sqlite` or desynchronize the desktop client. This plugin
therefore has **no write path at all**: it only performs `GET` against the
Local API and `SELECT` against a temporary copy of the database.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-zotero-bridge/main/docs/assets/dsh-zotero-bridge-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-zotero-bridge/main/docs/assets/dsh-zotero-bridge-flow-v5-light.svg" width="100%" alt="dsh-zotero-bridge structure: probe the Local API on 127.0.0.1:23119, then a temporary copy of zotero.sqlite, then unavailable with concrete steps; read with GET /api/users/0/items or SELECT FROM items, normalize into a ZoteroItem, and register one REP evidence item or items/<key>.json without downloading attachments; the labels inside the diagram are the real tool, endpoint and field names">
</picture>

*Structure: probe → read → register; a normalized `ZoteroItem` and its persistence (`rep` / `file` / `none`) are the two outputs, and there is no third path in which the library gets written. The token labels inside the diagram are the real tool, endpoint and field names, so the same picture serves all five languages.*

## Modes

| Mode | When | What happens |
|---|---|---|
| `local-api` | Zotero is running with **Settings → Advanced → “Allow other applications on this computer to communicate with Zotero”** | Reads `http://127.0.0.1:23119/api/users/0/...` (loopback only) |
| `sqlite` | Local API is down and `zotero.sqlite` exists | Copies the database to a temp directory, opens the copy read-only, extracts items, deletes the copy |
| `unavailable` | Neither | Returns concrete steps instead of an empty result |

## Tools

| Tool | Job |
|---|---|
| `zotero_status` | Probe the API, find the database, report the active mode and read-only policy |
| `zotero_search` | Query the library; returns title, creators, year, DOI, abstract, tags, collections, attachment metadata |
| `zotero_item` | Read one item by key, including its attachment children |
| `zotero_to_rep` | Capture the item as an immutable JSON snapshot + REP evidence (or `<root>/items/<key>.json`) |

`zotero_to_rep` does **not** download PDFs. When you need page-level anchors,
run `doc_anchor` on the attachment path — the bridge keeps the path in the
metadata so the two plugins can meet.

## Install

```sh
dsh plugin --profile <name> add dsh-zotero-bridge
dsh --profile <name> --dump-config | grep dsh-zotero-bridge
```

Then:

```text
Run zotero_status.
```

If it reports `unavailable`, start Zotero and enable the Local API, or set
`dataDir` to the directory that holds `zotero.sqlite`.

## Configuration

| Key | Default | Meaning |
|---|---|---|
| `enabled` | `true` | `false` mounts nothing |
| `root` | `.zotero-bridge` | item-record fallback root |
| `localApiUrl` | `http://127.0.0.1:23119` | loopback only; any other host fails validation |
| `dataDir` | auto-detect | Zotero data directory (or the `zotero.sqlite` file) |
| `timeoutMs` | `10000` | per-request deadline |
| `maxResults` | `25` | search cap (1–100) |

## What it does not do

- **No writes.** No create/update/delete, no notes, no tags, no collections, no trash.
- **No sync.** It never talks to `api.zotero.org`.
- **No PDF download or parsing.** Attachment metadata only; use `dsh-doc-anchor` for text.
- **No Web API keys.** The Local API needs no account or key.
- **No silent fallback.** If both modes fail, the tool reports `unavailable` with steps.

## Compatibility

| | |
|---|---|
| Zotero | 7+ (Local API opt-in); sqlite fallback reads Zotero 6/7 schema |
| Node | `^22.19.0 \|\| >=24.9.0` (sqlite uses `node:sqlite`) |
| DeepSeek Harness | `dsh-v0.3.0-rc.1` (verified 2026-12-12); `engines.dsh`: `>=0.2.1-0 <0.4.0-0 \|\| >=0.2.2-0 <0.4.0-0 \|\| >=0.2.3-0 <0.4.0-0`; DSH peer package ranges are in `package.json`. |
| Peers | `@perrylink/dsh-research-core ^0.1.0`, `@deepseek-ai/cordis ^4.0.5-alpha.1 || ~4.2.0-alpha.3`, `@deepseek-ai/dsh-tools`, `@deepseek-ai/schemastery ^3.18.5-alpha.1 || ~3.20.0-alpha.3` |
| Runtime dependencies | **zero** |

## Development

![dsh-zotero-bridge gates: a real run of pnpm run check:lockfile, pnpm test and pnpm verify:package — 5 test files and 16 tests against a scripted Local API and a temporary sqlite copy, read-only package surface, zero runtime dependencies](https://raw.githubusercontent.com/PerryLink/dsh-zotero-bridge/main/docs/assets/dsh-zotero-bridge-demo.gif)

*Illustrative mockup — frames rendered from the real command output; not a screenshot.*

*Animated: the real `pnpm run check:lockfile`, `pnpm test` and `pnpm verify:package` output on 2026-11-21 (5 test files, 16 tests, scripted fetch + a temporary sqlite copy — no Zotero, no network). The plugin has no CLI, so its documented gates are the run: the lockfile keeps its two-document form, the four tools and the sqlite fallback are exercised, and the package surface is verified read-only.*

```sh
pnpm install
pnpm run check:lockfile
pnpm typecheck
pnpm test          # fixture DB + mock Local API; no Zotero required
pnpm build
pnpm verify:package
```

The lockfile is committed exactly as `pnpm install --lockfile-only` writes it (two documents: pnpm's own package-manager document, then the project document), so a local install does not rewrite it. `pnpm run check:lockfile` fails when the lockfile drifts from `package.json` or loses that form.

The sqlite test creates a minimal Zotero-shaped database in a temp directory;
the Local API test uses a scripted fetch. Real-library acceptance is manual:
run `zotero_status` on a machine with Zotero.

## License

Apache-2.0. See [LICENSE](LICENSE).

## Family & thanks

<details>
<summary>Expand all plugins</summary>

| Plugin | Status |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 FROZEN — see the repo README |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 RETIRED — see the repo README |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 FROZEN — see the repo README |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 FROZEN — see the repo README |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 FROZEN — see the repo README |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 FROZEN — see the repo README |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** | 🧊 FROZEN — see the repo README |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 FROZEN — see the repo README |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 FROZEN — see the repo README |
| **[dsh-drill-script-check](https://github.com/PerryLink/dsh-drill-script-check)** |  |
| **[dsh-eia-guide-check](https://github.com/PerryLink/dsh-eia-guide-check)** |  |
| **[dsh-emergency-plan](https://github.com/PerryLink/dsh-emergency-plan)** |  |
| **[dsh-essay-rubric-check](https://github.com/PerryLink/dsh-essay-rubric-check)** |  |
| **[dsh-evidence-check](https://github.com/PerryLink/dsh-evidence-check)** |  |
| **[dsh-export-ctl-check](https://github.com/PerryLink/dsh-export-ctl-check)** |  |
| **[dsh-fast](https://github.com/PerryLink/dsh-fast)** |  |
| **[dsh-fmea-table-check](https://github.com/PerryLink/dsh-fmea-table-check)** |  |
| **[dsh-forecast-penalty](https://github.com/PerryLink/dsh-forecast-penalty)** |  |
| **[dsh-fund-research](https://github.com/PerryLink/dsh-fund-research)** |  |
| **[dsh-github-bot](https://github.com/PerryLink/dsh-github-bot)** |  |
| **[dsh-gongwen-flow-check](https://github.com/PerryLink/dsh-gongwen-flow-check)** |  |
| **[dsh-gongwen-word-check](https://github.com/PerryLink/dsh-gongwen-word-check)** |  |
| **[dsh-guard-plan-qc](https://github.com/PerryLink/dsh-guard-plan-qc)** |  |
| **[dsh-hazchem-check](https://github.com/PerryLink/dsh-hazchem-check)** |  |
| **[dsh-hazplan-check](https://github.com/PerryLink/dsh-hazplan-check)** |  |
| **[dsh-hidden-risk-map](https://github.com/PerryLink/dsh-hidden-risk-map)** |  |
| **[dsh-hs-classify](https://github.com/PerryLink/dsh-hs-classify)** |  |
| **[dsh-icd-rule-check](https://github.com/PerryLink/dsh-icd-rule-check)** |  |
| **[dsh-industry-research](https://github.com/PerryLink/dsh-industry-research)** |  |
| **[dsh-lawcite-adapter](https://github.com/PerryLink/dsh-lawcite-adapter)** |  |
| **[dsh-laya](https://github.com/PerryLink/dsh-laya)** |  |
| **[dsh-lc-doc-check](https://github.com/PerryLink/dsh-lc-doc-check)** |  |
| **[dsh-learning-gap-check](https://github.com/PerryLink/dsh-learning-gap-check)** |  |
| **[dsh-library](https://github.com/PerryLink/dsh-library)** |  |
| **[dsh-local-ai](https://github.com/PerryLink/dsh-local-ai)** |  |
| **[dsh-lsp-actions](https://github.com/PerryLink/dsh-lsp-actions)** |  |
| **[dsh-mask](https://github.com/PerryLink/dsh-mask)** |  |
| **[dsh-mcp-panel](https://github.com/PerryLink/dsh-mcp-panel)** |  |
| **[dsh-medrec-qc](https://github.com/PerryLink/dsh-medrec-qc)** |  |
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** | 🧊 FROZEN — see the repo README |
| **[dsh-nsfc-form-check](https://github.com/PerryLink/dsh-nsfc-form-check)** |  |
| **[dsh-nurse-record-check](https://github.com/PerryLink/dsh-nurse-record-check)** |  |
| **[dsh-observe](https://github.com/PerryLink/dsh-observe)** |  |
| **[dsh-origin-rvc-check](https://github.com/PerryLink/dsh-origin-rvc-check)** |  |
| **[dsh-ota-review-check](https://github.com/PerryLink/dsh-ota-review-check)** |  |
| **[dsh-output-styles](https://github.com/PerryLink/dsh-output-styles)** |  |
| **[dsh-paper-doc-adapter](https://github.com/PerryLink/dsh-paper-doc-adapter)** |  |
| **[dsh-param-repair](https://github.com/PerryLink/dsh-param-repair)** |  |
| **[dsh-permission-rules](https://github.com/PerryLink/dsh-permission-rules)** |  |
| **[dsh-permit-report-check](https://github.com/PerryLink/dsh-permit-report-check)** |  |
| **[dsh-phocinae](https://github.com/PerryLink/dsh-phocinae)** |  |
| **[dsh-phone-inbox](https://github.com/PerryLink/dsh-phone-inbox)** |  |
| **[dsh-pipeline-check](https://github.com/PerryLink/dsh-pipeline-check)** |  |
| **[dsh-pleading-draft](https://github.com/PerryLink/dsh-pleading-draft)** |  |
| **[dsh-policy-brief-draft](https://github.com/PerryLink/dsh-policy-brief-draft)** |  |
| **[dsh-power-loss-split](https://github.com/PerryLink/dsh-power-loss-split)** |  |
| **[dsh-power-ticket-check](https://github.com/PerryLink/dsh-power-ticket-check)** |  |
| **[dsh-ppap-check](https://github.com/PerryLink/dsh-ppap-check)** |  |
| **[dsh-primer](https://github.com/PerryLink/dsh-primer)** |  |
| **[dsh-protest-deadline](https://github.com/PerryLink/dsh-protest-deadline)** |  |
| **[dsh-railway-window](https://github.com/PerryLink/dsh-railway-window)** |  |
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 FROZEN — see the repo README |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** | 🧊 FROZEN — see the repo README |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 RETIRED — see the repo README |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 RETIRED — see the repo README |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>
