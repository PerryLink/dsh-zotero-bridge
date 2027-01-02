# dsh-zotero-bridge

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness 向けの完全読み取り専用ローカル Zotero ブリッジプラグイン（`zotero_status`・`zotero_search`・`zotero_item`・`zotero_to_rep`）です。ループバック Local API または `zotero.sqlite` の一時コピー経由で安全に文献を検索・取得し、選択項目を不変の REP 証跡として登録します。

![dsh-zotero-bridge ツールカード](docs/assets/dsh-zotero-bridge-tool-card-2026-12-13.png)

## 概要

`dsh-zotero-bridge` は書き込み経路を一切持たずに DeepSeek Harness とローカル Zotero ライブラリを接続します。まず Zotero のループバック Local API（`127.0.0.1:23119`、`/api/users/0/...`）へ問い合わせ、オフライン時は `zotero.sqlite` を一時ディレクトリへコピーして組み込み `node:sqlite` で読み取り専用クエリを実行（直後に一時コピーを削除）し、選択項目を標準 REP 証跡へ変換してローカル添付パスを `dsh-doc-anchor` へ引き継ぎます。

## クイックスタート

`dsh-research-core` とあわせてインストールします。

```bash
dsh plugin --profile <name> add dsh-research-core dsh-zotero-bridge
```

最小ワークフロー：

1. `zotero_status` で `local-api` または `sqlite` フォールバックモードの状態を確認します。
2. `zotero_search` でタイトル・著者・識別子から文献を検索し、`zotero_item` で詳細メタデータと添付ファイルパスを取得します。
3. `zotero_to_rep` で選択項目を `.zotero-bridge` 配下の不変 REP 証跡として登録します。

## 主な機能

- **自動モード検出（`zotero_status`）**：`local-api`・`sqlite` スナップショット・`unavailable` の稼働状態と設定手順を返します。
- **完全読み取り専用の検索・詳細取得（`zotero_search`・`zotero_item`）**：タイトル・著者・識別子を検索（`maxResults` 1–100 上限）し、書誌情報とローカル添付パスを返します。
- **REP 証跡登録（`zotero_to_rep`）**：Zotero 項目を追跡可能な REP 証跡へ変換し、後段の主張検証や引用監査へ渡せます。
- **ゼロ書き込みデータベース安全性**：`zotero.sqlite` を改変せず、Zotero 同期やリモート PDF ダウンロードも行いません。

## 仕組み

![dsh-zotero-bridge ワークフロー](docs/assets/dsh-zotero-bridge-flow-v5-light.svg)

ツール実行時、まず `localApiUrl`（既定ループバック `127.0.0.1:23119`）へ読み取り専用 `GET` を送信します。Local API が応答しない場合は `dataDir`（または自動検出された Zotero ディレクトリ）から `zotero.sqlite` を一時ディレクトリへコピーし、`node:sqlite` で照会後ただちに一時ファイルを削除します。

## コマンド・ツール・UI

| ツール | 用途 | 主な出力 |
| --- | --- | --- |
| `zotero_status` | 稼働モード検出（`local-api`・`sqlite`・`unavailable`） | 稼働モード、解決済みエンドポイント／パス、設定ガイド |
| `zotero_search` | ローカル Zotero 項目の検索 | 一致項目の key、タイトル、著者、年（上限 `maxResults`） |
| `zotero_item` | 指定項目の詳細メタデータ・添付パス取得 | 著者、識別子、抄録／フィールド、添付ファイルパス |
| `zotero_to_rep` | 選択項目を REP 証跡として登録 | `.zotero-bridge` に保存された標準 REP 証跡項目 |

## 設定

主な設定項目（完全なスキーマは [docs/configuration.md](docs/configuration.md) を参照）：

| キー | 型 | 既定値 | 説明 |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | `dsh-zotero-bridge` の有効／無効。 |
| `root` | `string` | `".zotero-bridge"` | REP 証跡の相対保存先ディレクトリ。 |
| `localApiUrl` | `string` | ループバック `127.0.0.1:23119` | Zotero デスクトップ Local API エンドポイント。 |
| `dataDir` | `string` | 自動検出 | ローカル Zotero データディレクトリの任意指定。 |
| `timeoutMs` | `number` | `10000` | ローカル API タイムアウト（ミリ秒）。 |
| `maxResults` | `number` | `25` | 1 回の検索で返す最大件数（`1–100`）。 |

## セキュリティ境界・権限・既知の制限

- **厳格な読み取り専用**：Zotero への書き込み経路を持たず、ループバック `GET` または一時コピーへの `SELECT` のみ実行します。
- **ループバック限定通信**：`localApiUrl` はローカルループバック専用であり、外部クラウド API や Zotero 同期先へ接続しません。
- **PDF 非ダウンロード**：リモートファイルを取得せず、ローカル添付パスを `dsh-doc-anchor` へ渡します。
- **一時コピーの即時削除**：`sqlite` フォールバック時はクエリ直後に一時データベースを削除します。

## 互換性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC 既定モード対応）
- **Node.js**：`^24.22.3 || >=26.13.1`（フォールバック用に組み込み `node:sqlite` を使用）
- **Peer 依存**：`dsh-research-core ^0.1.0`、`@deepseek-ai/cordis`、`@deepseek-ai/schemastery`
- **実行時依存**：なし（ゼロ依存）

## 拡張と高度な使い方

- **`dsh-doc-anchor` との連携**：`zotero_item` が返すローカル PDF パスを直接渡し、ページ／段落アンカーを生成できます。
- **`dsh-claim-verify`・`dsh-sr-ledger` との連携**：`zotero_to_rep` で登録した REP 証跡を主張監査やシステマティックレビューへ活用できます。

## よくある質問

**稼働中の `zotero.sqlite` を破損・ロックする恐れはありますか？**  
ありません。`local-api` では読み取り専用 `GET` のみ、`sqlite` では一時コピーを照会して直後に削除します。

**Zotero デスクトップが閉じていても使えますか？**  
はい。Local API に接続できない場合、自動的に `zotero.sqlite` の一時コピー読み取りへ切り替わります。

**Zotero Cloud と同期したり PDF をダウンロードしたりしますか？**  
いいえ。完全にローカル完結で動作し、クラウド同期やリモート取得は一切行いません。

## エコシステムと相互運用性

`dsh-zotero-bridge` は `dsh-research-core`、`dsh-doc-anchor`、`dsh-claim-verify`、`dsh-sr-ledger`、`dsh-research-report` と連携します。全体一覧は [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

- 検証：`pnpm run check`
- ライセンス・セキュリティ：[LICENSE](LICENSE)（Apache-2.0）、[SECURITY.md](SECURITY.md)、[CHANGELOG.md](CHANGELOG.md)
