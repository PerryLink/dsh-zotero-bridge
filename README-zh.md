# dsh-zotero-bridge

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![Node](https://img.shields.io/badge/node-%5E22.19.0%20%7C%7C%20%3E%3D24.9.0-brightgreen.svg)]() [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[English](README.md) | 简体中文

**严格只读地接入本地 Zotero 文献库（优先 Local API，回退临时 SQLite 副本），并将选中文献注册为 REP 证据。**

![dsh-zotero-bridge 在 DeepSeek Harness Web UI 中的工具结果卡片](docs/assets/dsh-zotero-bridge-tool-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-alpha.1 <0.5.0-0` · Node `^22.19.0 || >=24.9.0` · Apache-2.0 · 零运行时依赖
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**2,777**（2026-11-10 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-11-10:2026-12-21/dsh-zotero-bridge)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 简介

`dsh-zotero-bridge` 为 DeepSeek Harness 提供零写入路径的本地 Zotero 文献库接入能力。插件优先通过本机回环地址调用 Zotero Local API（`http://127.0.0.1:23119/api/users/0/...`）；当桌面端未运行时自动回退为将 `zotero.sqlite` 复制到临时目录后通过内置 `node:sqlite` 只读查询并在结束后删除副本。选中的文献可一键转换为标准 REP 证据，并将本地附件路径移交给 `dsh-doc-anchor` 进行原文锚定。

## 快速上手

安装插件及 `dsh-research-core`：

```bash
dsh plugin --profile <name> add dsh-research-core dsh-zotero-bridge
```

在 DeepSeek Harness 配置中启用插件：

```yaml
plugins:
  "dsh-zotero-bridge":
    enabled: true
    root: ".zotero-bridge"
    localApiUrl: "http://127.0.0.1:23119"
    maxResults: 25
```

安装后在对话中直接试一句：`先运行 zotero_status 检查本地 Zotero 连接模式，再用 zotero_search 检索关键词“transformer”的文献`。随后可用 `zotero_item` 查看元数据与附件路径，用 `zotero_to_rep` 注册为 REP 证据。

## 核心能力

- **自动连接模式探测（`zotero_status`）**：明确返回当前处于 `local-api`、`sqlite` 副本模式或 `unavailable` 状态，并在不可用时给出可执行的配置排查步骤。
- **严格只读检索与详情读取（`zotero_search`、`zotero_item`）**：按关键词检索标题、作者与标识符（结果数由 `maxResults` 控制，范围 1–100），并读取完整条目元数据与本地附件路径。
- **REP 证据注册（`zotero_to_rep`）**：将指定 Zotero 条目封装为可追溯的 REP 证据记录，供下游论点核查与引用审计调用。
- **零写入数据库保护**：不修改 `zotero.sqlite`、不触发云同步、不下载远程 PDF。

## 工作原理

![dsh-zotero-bridge 只读 Local API 与临时 SQLite 副本流程图](docs/assets/dsh-zotero-bridge-flow-v5-light.svg)

工具调用时先向 `localApiUrl`（默认 `http://127.0.0.1:23119`）发起仅限回环的 `GET` 请求；若桌面端 Local API 不可达，则在 `dataDir`（或自动探测的 Zotero 数据目录）定位 `zotero.sqlite`，将其复制至临时目录并通过 Node 内置 `node:sqlite` 执行只读查询，查询结束后立即删除临时副本，确保原库不被加锁或损坏。

## 命令、工具与界面

| 工具 | 用途 | 核心输出 |
|---|---|---|
| `zotero_status` | 检测当前接入模式（`local-api` / `sqlite` / `unavailable`） | 当前模式、生效端点或目录、排查建议 |
| `zotero_search` | 在本地 Zotero 文献库中执行只读检索 | 条目 key、标题、作者、年份（受 `maxResults` 限制） |
| `zotero_item` | 读取单条文献完整元数据与本地附件路径 | 作者、标识符、摘要/字段、附件本地路径 |
| `zotero_to_rep` | 将选中文献注册为标准 REP 证据条目 | 标准化 REP 证据对象并落盘至 `.zotero-bridge` |

## 配置

支持 `enabled`（`true`）、`root`（`.zotero-bridge`）、`localApiUrl`（`http://127.0.0.1:23119`）、`dataDir`（留空自动探测）、`timeoutMs`（`10000`）与 `maxResults`（`25`，范围 `1–100`）。完整配置说明见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **绝对只读设计**：不含任何写入逻辑，仅对 Local API 发起 `GET` 或对 `zotero.sqlite` 临时副本执行 `SELECT`。
- **仅限本机回环**：`localApiUrl` 仅访问本机回环接口，不连接 Zotero 云端或任何外部服务。
- **不下载远程 PDF**：不会联网抓取附件；仅返回本地附件路径交由 `dsh-doc-anchor` 本地解析。
- **临时副本即时清理**：回退至 `sqlite` 模式时，临时数据库副本在查询完成后立即删除。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**：`^22.19.0 || >=24.9.0`（回退模式使用内置 `node:sqlite`）
- **对等依赖**：`dsh-research-core ^0.1.0`、`@deepseek-ai/cordis`、`@deepseek-ai/schemastery`
- **运行时依赖**：无（零依赖）

## 扩展与进阶

- **联动 `dsh-doc-anchor`**：将 `zotero_item` 返回的本地 PDF 附件路径直接交给 `dsh-doc-anchor` 建立页码与片段锚点。
- **联动 `dsh-claim-verify` 与 `dsh-sr-ledger`**：通过 `zotero_to_rep` 生成的 REP 证据可直接进入论点核查与系统综述台账。

## FAQ

**`dsh-zotero-bridge` 会锁死或损坏我日常使用的 `zotero.sqlite` 吗？**
不会。`local-api` 模式只走 Zotero 官方只读接口；`sqlite` 回退模式先复制数据库到临时目录再读取，读完即删，绝不直接触碰原库。

**Zotero 桌面端关闭时还能读取文献库吗？**
可以。Local API 不可达时会自动切换为读取本地 Zotero 数据目录中的 `zotero.sqlite` 临时副本。

**插件会触发 Zotero 云同步或自动下载 PDF 吗？**
不会。插件严格在本地只读运行，不触碰云同步也不下载远程文件。

## 生态与互操作

`dsh-zotero-bridge` 将本地 Zotero 文献库接入 `dsh-research-core`、`dsh-doc-anchor`、`dsh-claim-verify`、`dsh-sr-ledger` 与 `dsh-research-report`。完整 PerryLink 插件家族见 [docs/family.md](docs/family.md)。

## 开发与许可证

```bash
pnpm install
pnpm test
pnpm run build
```

基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
<!-- /automd:footer -->
