<div align="center">

<img src="https://raw.githubusercontent.com/PerryLink/dsh-zotero-bridge/main/docs/assets/dsh-zotero-bridge-tool-card-2026-12-13.png" width="100%" alt="Cartão real do resultado de dsh-zotero-bridge: a chamada zotero_item expandida na interface web do DeepSeek Harness, com os argumentos de entrada e o leitura do item (zotero_item (local-api): A study of things [ABCD1234], autores Doe, Jane; Consortium, attachments: 1; no mesmo turno também correm zotero_status / zotero_search / zotero_to_rep reais, todos somente leitura)">

<sub>Captura real (2026-12-13, DSH <code>dsh-v0.3.0-rc.1</code>): renderização da interface web do resultado de <code>zotero_item</code> — a chave do item Zotero como entrada e o item realmente lido pela ferramenta (A study of things [ABCD1234], autores Doe, Jane; Consortium, attachments: 1); no mesmo turno também correm zotero_status / zotero_search / zotero_to_rep, todos somente leitura. A sessão é um fixture construído a partir das saídas reais, não um mockup.</sub>

# dsh-zotero-bridge

Versão atual `0.1.12`.

**Leia uma biblioteca local do Zotero — e registre o item como evidência. Nunca escreva nela.**

*Local API primeiro, uma cópia temporária do `zotero.sqlite` depois, e um item de evidência REP por trabalho selecionado. Sem sincronização, sem escrita, sem nuvem, sem download de PDF.*

Compatibilidade de host: DeepSeek Harness `dsh-v0.2.2-rc.4` (verificado em 2026-11-18).

Última verificação: DeepSeek Harness `dsh-v0.3.0-rc.4` (2026-12-18).

[English](README.md) · [简体中文](README-zh.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%5E22.19.0%20%7C%7C%20%3E%3D24.9.0-brightgreen.svg)]()
[![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

</div>

---

O hero do README é agora uma **captura real do cartão de resultado da ferramenta**, `docs/assets/dsh-zotero-bridge-tool-card-2026-12-13.png`: a saída real da ferramenta sobre a entrada real do repositório (fixtures de teste / documentos incluídos) foi transformada por `make-session.mjs` numa sessão fixture v4 validada pelo host, renderizada pela interface web do DSH v0.3.0-rc.1 num `DSH_HOME` isolado e capturada com Playwright (2026-12-13; pipeline de captura: [`00-live/fleet-2026-12-13/assets/toolview-capture/README.md`](https://github.com/PerryLink/deepseek-community-hub/blob/main/00-live/fleet-2026-12-13/assets/toolview-capture/README.md); os spec / fixtures / facts / asserções deste lote estão arquivados em `00-live/fleet-2026-12-13/assets/toolview-capture/fixtures-u/`). Os banners hero antigos gerados, o diagrama de fluxo e as imagens de demonstração permanecem em `docs/assets/` para ligações externas.

## Por que somente leitura

Sua biblioteca do Zotero é a única cópia de anos de trabalho. Uma única escrita errada pode corromper o `zotero.sqlite` ou dessincronizar o cliente de desktop. Por isso este plugin **não tem nenhum caminho de escrita**: ele só faz `GET` na Local API e `SELECT` em uma cópia temporária do banco de dados.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-zotero-bridge/main/docs/assets/dsh-zotero-bridge-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-zotero-bridge/main/docs/assets/dsh-zotero-bridge-flow-v5-light.svg" width="100%" alt="dsh-zotero-bridge estrutura: sonda a Local API em 127.0.0.1:23119, depois uma cópia temporária do zotero.sqlite e, se nenhum existir, unavailable com passos concretos; lê com GET /api/users/0/items ou SELECT FROM items, normaliza em um ZoteroItem e registra um item de evidência REP ou items/<key>.json sem baixar anexos; os rótulos do diagrama são os nomes reais de ferramentas, endpoints e campos">
</picture>

*Estrutura: sondar → ler → registrar; um `ZoteroItem` normalizado e sua persistência (`rep` / `file` / `none`) são as duas saídas, e não existe um terceiro caminho pelo qual a biblioteca seja escrita. Os rótulos de token dentro do diagrama são os nomes reais de ferramentas, endpoints e campos, então a mesma imagem serve para os cinco idiomas.*

## Modos

| Modo | Quando | O que acontece |
|---|---|---|
| `local-api` | O Zotero está rodando com **Configurações → Avançado → “Permitir que outros aplicativos neste computador se comuniquem com o Zotero”** | Lê `http://127.0.0.1:23119/api/users/0/...` (somente loopback) |
| `sqlite` | A Local API está fora do ar e existe `zotero.sqlite` | Copia o banco de dados para um diretório temporário, abre a cópia em somente leitura, extrai os itens e apaga a cópia |
| `unavailable` | Nenhum dos dois | Devolve passos concretos em vez de um resultado vazio |

## Ferramentas

| Ferramenta | Função |
|---|---|
| `zotero_status` | Sonda a API, localiza o banco de dados e informa o modo ativo e a política de somente leitura |
| `zotero_search` | Consulta a biblioteca; devolve título, autores, ano, DOI, resumo, tags, coleções e metadados de anexos |
| `zotero_item` | Lê um item por key, incluindo seus itens filhos de anexo |
| `zotero_to_rep` | Captura o item como um snapshot JSON imutável + evidência REP (ou `<root>/items/<key>.json`) |

`zotero_to_rep` **não** baixa PDFs. Quando você precisar de âncoras em nível de página, execute `doc_anchor` sobre o caminho do anexo — a ponte mantém o caminho nos metadados para que os dois plugins se encontrem.

## Instalação

```sh
dsh plugin --profile <name> add dsh-zotero-bridge
dsh --profile <name> --dump-config | grep dsh-zotero-bridge
```

Depois:

```text
Run zotero_status.
```

Se ele informar `unavailable`, inicie o Zotero e ative a Local API, ou defina `dataDir` com o diretório que contém `zotero.sqlite`.

## Configuração

| Chave | Padrão | Significado |
|---|---|---|
| `enabled` | `true` | `false` não monta nada |
| `root` | `.zotero-bridge` | raiz de fallback para os registros de itens |
| `localApiUrl` | `http://127.0.0.1:23119` | somente loopback; qualquer outro host falha na validação |
| `dataDir` | detecção automática | diretório de dados do Zotero (ou o arquivo `zotero.sqlite`) |
| `timeoutMs` | `10000` | prazo por requisição |
| `maxResults` | `25` | limite de busca (1–100) |

## O que ele não faz

- **Sem escritas.** Nada de criar/atualizar/excluir, sem notas, tags, coleções ou lixeira.
- **Sem sincronização.** Nunca fala com `api.zotero.org`.
- **Sem download ou parsing de PDF.** Apenas metadados de anexos; use `dsh-doc-anchor` para o texto.
- **Sem chaves da Web API.** A Local API não precisa de conta nem de chave.
- **Sem fallback silencioso.** Se os dois modos falharem, a ferramenta informa `unavailable` com passos.

## Compatibilidade

| | |
|---|---|
| Zotero | 7+ (Local API com opt-in); o fallback sqlite lê o esquema do Zotero 6/7 |
| Node | `^22.19.0 \|\| >=24.9.0` (sqlite usa `node:sqlite`) |
| DeepSeek Harness | `dsh-v0.3.0-rc.4` (verificado em 2026-12-18); `engines.dsh`: `>=0.2.1-0 <0.4.0-0 \|\| >=0.2.2-0 <0.4.0-0 \|\| >=0.2.3-0 <0.4.0-0`; as faixas de peers DSH estão em `package.json`. |
| Peers | `@perrylink/dsh-research-core ^0.1.0`, `@deepseek-ai/cordis ^4.0.5-alpha.1 || ~4.2.0-alpha.3`, `@deepseek-ai/dsh-tools`, `@deepseek-ai/schemastery ^3.18.5-alpha.1 || ~3.20.0-alpha.3` |
| Dependências em tempo de execução | **zero** |

## Desenvolvimento

![dsh-zotero-bridge portas de qualidade: uma mockup ilustrativo (saída real renderizada) de pnpm run check:lockfile, pnpm test e pnpm verify:package — 5 arquivos de teste e 16 testes contra uma Local API com respostas scriptadas e uma cópia temporária do sqlite, superfície do pacote em somente leitura e zero dependências em tempo de execução](https://raw.githubusercontent.com/PerryLink/dsh-zotero-bridge/main/docs/assets/dsh-zotero-bridge-demo.gif)

*Animado: a saída real de `pnpm run check:lockfile`, `pnpm test` e `pnpm verify:package` em 2026-11-21 (5 arquivos de teste, 16 testes, fetch scriptado + uma cópia temporária do sqlite — sem Zotero, sem rede). O plugin não tem CLI, então suas portas documentadas são a execução: o lockfile mantém sua forma de dois documentos, as quatro ferramentas e o fallback sqlite são exercitados, e a superfície do pacote é verificada em somente leitura.*

```sh
pnpm install
pnpm run check:lockfile
pnpm typecheck
pnpm test          # fixture DB + mock Local API; no Zotero required
pnpm build
pnpm verify:package
```

O lockfile é commitado exatamente como `pnpm install --lockfile-only` o escreve (dois documentos: o documento do gerenciador de pacotes do pnpm e depois o do projeto), então uma instalação local não o reescreve. `pnpm run check:lockfile` falha quando o lockfile diverge do `package.json` ou perde essa forma.

O teste de sqlite cria um banco de dados mínimo com a forma do Zotero em um diretório temporário; o teste da Local API usa um fetch scriptado. A aceitação contra uma biblioteca real é manual: execute `zotero_status` em uma máquina com Zotero.

## Licença

Apache-2.0. Veja [LICENSE](LICENSE).

## Família e agradecimentos

<details>
<summary>Expandir todos os plugins</summary>

| Plugin | Estado |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 RETIRADO — ver o README do repositório |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** | 🧊 CONGELADO — ver o README do repo |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 CONGELADO — ver o README do repositório |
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
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** | 🧊 CONGELADO — ver o README do repo |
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
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** | 🧊 CONGELADO — ver o README do repo |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 RETIRADO — ver o README do repositório |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 RETIRADO — ver o README do repositório |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>
