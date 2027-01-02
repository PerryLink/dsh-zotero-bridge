# dsh-zotero-bridge

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![Node](https://img.shields.io/badge/node-%5E22.19.0%20%7C%7C%20%3E%3D24.9.0-brightgreen.svg)]() [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Leia uma biblioteca local do Zotero com segurança via Local API ou uma cópia temporária do SQLite e registre itens selecionados como evidência REP — estritamente somente leitura.**

![dsh-zotero-bridge tool-result card in DeepSeek Harness Web UI](docs/assets/dsh-zotero-bridge-tool-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^22.19.0 || >=24.9.0` · Apache-2.0 · Zero dependências de execução
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **2,777** (2026-11-10 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-11-10:2026-12-21/dsh-zotero-bridge); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-zotero-bridge` conecta o DeepSeek Harness à sua biblioteca local do Zotero desktop sem nenhum caminho de escrita. Ele consulta primeiro a Local API em loopback do Zotero (`http://127.0.0.1:23119/api/users/0/...`), recorre como alternativa a copiar `zotero.sqlite` para um diretório temporário e consultá-lo em modo somente leitura via `node:sqlite` (excluindo a cópia temporária logo em seguida), e converte qualquer item selecionado do Zotero em um registro padronizado de evidência REP enquanto entrega os caminhos locais de anexos ao `dsh-doc-anchor`.

## Início rápido

Instale o plugin junto com `dsh-research-core`:

```bash
dsh plugin --profile <name> add dsh-research-core dsh-zotero-bridge
```

Habilite-o na configuração do DeepSeek Harness:

```yaml
plugins:
  "dsh-zotero-bridge":
    enabled: true
    root: ".zotero-bridge"
    localApiUrl: "http://127.0.0.1:23119"
    maxResults: 25
```

Verifique a conectividade com `zotero_status`, encontre artigos com `zotero_search`, inspecione metadados completos e caminhos de anexos com `zotero_item`, e registre um item como evidência REP usando `zotero_to_rep`.

## Capacidades principais

- **Detecção automática de modo (`zotero_status`)**: Informa se a ponte está operando em modo `local-api`, modo de instantâneo `sqlite` ou modo `unavailable` com etapas concretas de configuração.
- **Busca e inspeção estritamente somente leitura (`zotero_search`, `zotero_item`)**: Pesquisa títulos, criadores e identificadores (limitado por `maxResults`, 1–100) e recupera metadados bibliográficos completos e caminhos locais de anexos.
- **Registro de evidência REP (`zotero_to_rep`)**: Transforma um item do Zotero em um objeto de evidência REP rastreável para auditoria de afirmações e verificação de citações posteriores.
- **Segurança de banco de dados sem escrita**: Nunca modifica `zotero.sqlite`, nunca aciona sincronização do Zotero e nunca baixa PDFs remotos.

## Como funciona

![dsh-zotero-bridge read-only Local API and temporary SQLite workflow](docs/assets/dsh-zotero-bridge-flow-v5-light.svg)

Quando uma ferramenta é executada, a ponte envia primeiro uma requisição `GET` apenas em loopback para `localApiUrl` (padrão `http://127.0.0.1:23119`). Se a Local API do Zotero desktop estiver offline, ela localiza `zotero.sqlite` dentro de `dataDir` (ou em diretórios de perfil do Zotero detectados automaticamente), copia o banco para um diretório temporário, lê com o `node:sqlite` integrado do Node e remove a cópia temporária para que o banco ativo do Zotero nunca seja bloqueado ou alterado.

## Comandos, ferramentas e interface

| Ferramenta | Finalidade | Saída principal |
|---|---|---|
| `zotero_status` | Detecta o modo de acesso ativo (`local-api`, `sqlite` ou `unavailable`) | Modo ativo, endpoint/caminho resolvido, orientação prática de configuração |
| `zotero_search` | Pesquisa itens locais do Zotero por consulta | Chaves de itens correspondentes, títulos, criadores, anos (até `maxResults`) |
| `zotero_item` | Obtém metadados completos e caminhos locais de anexos para uma chave de item | Criadores, identificadores, resumo/campos, caminhos de anexos |
| `zotero_to_rep` | Registra um item selecionado do Zotero como registro de evidência REP | Item de evidência REP padronizado persistido em `.zotero-bridge` |

## Configuração

As opções configuráveis incluem `enabled` (`true`), `root` (`.zotero-bridge`), `localApiUrl` (`http://127.0.0.1:23119`), `dataDir` (detectado automaticamente se omitido), `timeoutMs` (`10000`) e `maxResults` (`25`, faixa `1–100`). Consulte [docs/configuration.md](docs/configuration.md) para o esquema completo.

## Limites de segurança, permissões e limitações conhecidas

- **Estritamente somente leitura**: Não contém nenhum caminho de escrita para o Zotero; executa apenas requisições `GET` em loopback ou consultas `SELECT` em uma cópia temporária de `zotero.sqlite`.
- **Rede somente em loopback**: `localApiUrl` é restrita ao acesso em loopback local; nenhuma API externa em nuvem ou endpoint de sincronização web do Zotero é contatado.
- **Sem downloads de PDF**: Nunca busca arquivos remotos; caminhos locais de anexos são retornados para que o `dsh-doc-anchor` possa indexá-los e ancorá-los localmente.
- **Limpeza da cópia temporária**: Ao recorrer ao modo `sqlite`, a cópia temporária do banco de dados é excluída imediatamente após a consulta.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `^22.19.0 || >=24.9.0` (`node:sqlite` integrado para modo alternativo)
- **Dependências peer**: `dsh-research-core ^0.1.0`, `@deepseek-ai/cordis`, `@deepseek-ai/schemastery`
- **Dependências de execução**: Nenhuma (zero dependências)

## Extensões e uso avançado

- **Combine com `dsh-doc-anchor`**: Passe caminhos locais de anexos PDF retornados por `zotero_item` diretamente ao `dsh-doc-anchor` para ancoragem por página/trecho.
- **Combine com `dsh-claim-verify` e `dsh-sr-ledger`**: Registre entradas do Zotero via `zotero_to_rep` para alimentar auditorias de afirmações e revisões sistemáticas com evidências bibliográficas verificadas.

## Perguntas frequentes

**O `dsh-zotero-bridge` pode corromper ou bloquear meu banco de dados ativo `zotero.sqlite`?**
Não. No modo `local-api`, ele envia apenas requisições `GET` somente leitura para a Local API do Zotero; no modo alternativo `sqlite`, copia `zotero.sqlite` para um diretório temporário, consulta a cópia e a exclui em seguida.

**Funciona se o Zotero desktop estiver fechado?**
Sim. Quando a Local API está inacessível, o plugin recorre automaticamente à leitura de uma cópia temporária de `zotero.sqlite` a partir do seu diretório de dados do Zotero.

**Ele sincroniza com o Zotero Cloud ou baixa PDFs?**
Não. Ele opera estritamente de forma local e nunca aciona sincronização na nuvem nem downloads remotos de PDF.

## Ecossistema e interoperabilidade

`dsh-zotero-bridge` conecta bibliotecas locais do Zotero ao `dsh-research-core`, `dsh-doc-anchor`, `dsh-claim-verify`, `dsh-sr-ledger` e `dsh-research-report`. Veja o catálogo completo da PerryLink em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm test
pnpm run build
```

Licenciado sob a licença [Apache-2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
