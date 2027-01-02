# dsh-zotero-bridge

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向 DeepSeek Harness 的 Zotero 本機唯讀橋接外掛（`zotero_status`、`zotero_search`、`zotero_item`、`zotero_to_rep`）：透過本機回環 Local API 或臨時副本 `zotero.sqlite` 安全檢索文獻，並將選定條目註冊為不可變 REP 證據。

![dsh-zotero-bridge 工具卡片](docs/assets/dsh-zotero-bridge-tool-card-2026-12-13.png)

## 概覽

`dsh-zotero-bridge` 以零寫入路徑連接 DeepSeek Harness 與本機 Zotero 桌面文獻庫。優先透過本機回環 Local API（`127.0.0.1:23119`、`/api/users/0/...`）查詢；若 Zotero 未開啟，則自動將 `zotero.sqlite` 複製到臨時目錄並以內建 `node:sqlite` 唯讀查詢（查詢後立即刪除臨時副本），再將選定條目轉為標準 REP 證據並把本機附件路徑交接給 `dsh-doc-anchor`。

## 快速開始

連同 `dsh-research-core` 一併安裝：

```bash
dsh plugin --profile <name> add dsh-research-core dsh-zotero-bridge
```

最小工作流程：

1. 執行 `zotero_status` 檢查目前運作模式（`local-api` 或 `sqlite` 回退模式）。
2. 執行 `zotero_search` 依標題、作者或識別碼檢索條目，並以 `zotero_item` 讀取完整書目與本機附件路徑。
3. 執行 `zotero_to_rep` 將選定條目註冊為 `.zotero-bridge` 下的不可變 REP 證據紀錄。

## 核心能力

- **自動模式偵測（`zotero_status`）**：回報目前處於 `local-api`、`sqlite` 快照或 `unavailable` 模式並提供設定指引。
- **嚴格唯讀檢索與詳情查詢（`zotero_search`、`zotero_item`）**：依關鍵字搜尋標題、作者與識別碼（受 `maxResults` 1–100 上限約束），並回傳完整中繼資料與本機附件路徑。
- **REP 證據註冊（`zotero_to_rep`）**：將 Zotero 條目轉換為可追溯的 REP 證據物件，供下游斷言核對與引用稽核使用。
- **零寫入資料庫安全**：絕不修改 `zotero.sqlite`、不觸發 Zotero 同步，也不下載遠端 PDF。

## 工作原理

![dsh-zotero-bridge 流程圖](docs/assets/dsh-zotero-bridge-flow-v5-light.svg)

工具呼叫時先向 `localApiUrl`（預設本機回環 `127.0.0.1:23119`）發出唯讀 `GET` 請求；若本機 API 離線，則在 `dataDir`（或自動偵測的 Zotero 設定檔目錄）定位 `zotero.sqlite`，複製至臨時目錄並以 `node:sqlite` 唯讀查詢，完成後立即清除臨時檔，避免鎖死或改動線上資料庫。

## 指令、工具與介面

| 工具 | 用途 | 主要輸出 |
| --- | --- | --- |
| `zotero_status` | 偵測目前存取模式（`local-api`、`sqlite`、`unavailable`） | 目前模式、解析後端點／路徑與設定指引 |
| `zotero_search` | 依關鍵字檢索本機 Zotero 條目 | 符合條目的 key、標題、作者、年份（最多 `maxResults` 筆） |
| `zotero_item` | 查詢指定條目的完整中繼資料與本機附件路徑 | 作者、識別碼、摘要／欄位與附件路徑 |
| `zotero_to_rep` | 將選定條目註冊為 REP 證據紀錄 | 寫入 `.zotero-bridge` 的標準 REP 證據項目 |

## 設定說明

主要設定項（完整 schema 請見 [docs/configuration.md](docs/configuration.md)）：

| 鍵名 | 型別 | 預設值 | 說明 |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | 啟用或停用 `dsh-zotero-bridge`。 |
| `root` | `string` | `".zotero-bridge"` | REP 證據紀錄的相對儲存目錄。 |
| `localApiUrl` | `string` | 回環 `127.0.0.1:23119` | Zotero 桌面版 Local API 回環端點。 |
| `dataDir` | `string` | 自動偵測 | 選填，手動指定 Zotero 資料目錄。 |
| `timeoutMs` | `number` | `10000` | 本機回環 API 請求逾時毫秒數。 |
| `maxResults` | `number` | `25` | 單次檢索回傳上限（範圍 `1–100`）。 |

## 安全邊界、權限與已知限制

- **嚴格唯讀**：無任何寫回 Zotero 的路徑；僅執行回環 `GET` 或對 `zotero.sqlite` 臨時副本執行 `SELECT`。
- **僅限本機回環網路**：`localApiUrl` 僅限本機回環存取，不連線任何雲端 API 或 Zotero 同步端點。
- **不下載 PDF**：不抓取遠端檔案，僅回傳本機附件路徑交由 `dsh-doc-anchor` 本機索引錨定。
- **臨時副本即時清理**：`sqlite` 模式查詢結束後立即刪除臨時副本。

## 相容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（適配 `0.4.1-alpha.1` PTC 預設模式）
- **Node.js**：`^24.22.3 || >=26.13.1`（內建 `node:sqlite` 供回退模式使用）
- **Peer 依賴**：`dsh-research-core ^0.1.0`、`@deepseek-ai/cordis`、`@deepseek-ai/schemastery`
- **執行期依賴**：無（零依賴）

## 擴充與進階用法

- **搭配 `dsh-doc-anchor`**：將 `zotero_item` 回傳的本機 PDF 路徑直接送入 `dsh-doc-anchor` 進行頁碼／段落錨定。
- **搭配 `dsh-claim-verify` 與 `dsh-sr-ledger`**：透過 `zotero_to_rep` 將 Zotero 文獻納入斷言核對與系統性文獻回顧。

## 常見問題

**會損壞或鎖住執行中的 `zotero.sqlite` 嗎？**  
不會。`local-api` 模式僅發送唯讀 `GET`；`sqlite` 模式先複製到臨時目錄再查詢並立即刪除副本。

**Zotero 桌面版未開啟也能用嗎？**  
可以。當 Local API 無法連線時會自動回退至讀取 `zotero.sqlite` 臨時副本。

**會觸發 Zotero 雲端同步或下載 PDF 嗎？**  
不會。全程本機唯讀運作，不觸發同步亦不下載遠端檔案。

## 生態系統與互通性

`dsh-zotero-bridge` 可與 `dsh-research-core`、`dsh-doc-anchor`、`dsh-claim-verify`、`dsh-sr-ledger` 與 `dsh-research-report` 銜接，完整目錄見 [docs/family.md](docs/family.md)。

## 開發與授權

- 驗證指令：`pnpm run check`
- 授權與安全政策：[LICENSE](LICENSE)（Apache-2.0）、[SECURITY.md](SECURITY.md)、[CHANGELOG.md](CHANGELOG.md)
