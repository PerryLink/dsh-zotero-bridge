# dsh-zotero-bridge — 市场详情

**一句话定位**：面向 DeepSeek Harness 的 Zotero 本地只读桥接插件，提供 `zotero_status`、`zotero_search`、`zotero_item` 与 `zotero_to_rep` 四个零写入、零依赖工具，通过本地回环 Local API 或 `zotero.sqlite` 临时副本检索文献并注册不可变 REP 证据。

![dsh-zotero-bridge 工具卡片](assets/dsh-zotero-bridge-tool-card-2026-12-13.png)

## 核心价值

- **自动双模式探测（`zotero_status`）**：优先连接 Zotero 桌面版回环 Local API（`127.0.0.1:23119`）；离线时自动回退至复制 `zotero.sqlite` 到临时目录并以内置 `node:sqlite` 只读查询，查完即删。
- **严格只读检索与详情读取（`zotero_search`、`zotero_item`）**：按标题、作者与标识符检索条目（上限 `maxResults` 1–100），返回完整书目元数据与本地附件路径。
- **REP 证据标准化注册（`zotero_to_rep`）**：将选中 Zotero 条目写入 `.zotero-bridge` 作为不可变 REP 证据，无缝对接 `dsh-doc-anchor`、`dsh-claim-verify` 与 `dsh-sr-ledger`。
- **零写入与零外联**：永不修改 `zotero.sqlite`，不触发 Zotero 云同步，也不下载远程 PDF。

## 快速安装

```bash
dsh plugin --profile <name> add dsh-research-core dsh-zotero-bridge
```

## 常用配置项

| 配置键 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | 是否启用插件。 |
| `root` | `string` | `".zotero-bridge"` | REP 证据相对存储目录。 |
| `localApiUrl` | `string` | 回环 `127.0.0.1:23119` | Zotero 桌面版 Local API 回环端点。 |
| `dataDir` | `string` | 自动检测 | 可选，手动指定本地 Zotero 数据目录。 |
| `timeoutMs` | `number` | `10000` | 本地回环 API 超时时间（毫秒）。 |
| `maxResults` | `number` | `25` | 单次检索最大返回条数（`1–100`）。 |

完整配置见 [docs/configuration.md](configuration.md)，家族生态见 [docs/family.md](family.md)。
