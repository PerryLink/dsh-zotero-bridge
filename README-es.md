<div align="center">

<img src="https://raw.githubusercontent.com/PerryLink/dsh-zotero-bridge/main/docs/assets/dsh-zotero-bridge-tool-card-2026-12-13.png" width="100%" alt="Tarjeta real del resultado de dsh-zotero-bridge: la llamada zotero_item expandida en la interfaz web de DeepSeek Harness, con sus argumentos de entrada y el lectura del ítem (zotero_item (local-api): A study of things [ABCD1234], autores Doe, Jane; Consortium, attachments: 1; el mismo turno también ejecuta zotero_status / zotero_search / zotero_to_rep reales, todo de solo lectura)">

<sub>Captura real (2026-12-13, DSH <code>dsh-v0.3.0-rc.1</code>): representación de la interfaz web del resultado de <code>zotero_item</code> — la clave del ítem de Zotero como entrada y el ítem leído realmente por la herramienta (A study of things [ABCD1234], autores Doe, Jane; Consortium, attachments: 1); el mismo turno también ejecuta zotero_status / zotero_search / zotero_to_rep, todo de solo lectura. La sesión es un fixture construido a partir de las salidas reales, no un mockup.</sub>

# dsh-zotero-bridge

Versión actual `0.1.13`.

**Lee una biblioteca local de Zotero — y registra el elemento como evidencia. Sin escribir nunca en ella.**

*Local API primero, una copia temporal de `zotero.sqlite` después, y un elemento de evidencia REP por cada trabajo seleccionado. Sin sincronización, sin escritura, sin nube, sin descarga de PDF.*

Compatibilidad de host: DeepSeek Harness `dsh-v0.2.2-rc.4` (verificado el 2026-11-18).

Última verificación: DeepSeek Harness `dsh-v0.3.0-rc.4` (2026-12-18).

[English](README.md) · [简体中文](README-zh.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%5E22.19.0%20%7C%7C%20%3E%3D24.9.0-brightgreen.svg)]()
[![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

</div>

---

El hero del README es ahora una **captura real de la tarjeta de resultado de la herramienta**, `docs/assets/dsh-zotero-bridge-tool-card-2026-12-13.png`: la salida real de la herramienta sobre la entrada real del repositorio (fixtures de test / documentos incluidos) se convirtió con `make-session.mjs` en una sesión fixture v4 validada por el host, la renderizó la interfaz web de DSH v0.3.0-rc.1 en un `DSH_HOME` aislado y se capturó con Playwright (2026-12-13; tubería de captura: [`00-live/fleet-2026-12-13/assets/toolview-capture/README.md`](https://github.com/PerryLink/deepseek-community-hub/blob/main/00-live/fleet-2026-12-13/assets/toolview-capture/README.md); los spec / fixtures / facts / aserciones de este lote están archivados en `00-live/fleet-2026-12-13/assets/toolview-capture/fixtures-u/`). Los banners hero antiguos generados, el diagrama de flujo y las imágenes de demostración permanecen en `docs/assets/` para enlaces externos.

## Por qué solo lectura

Tu biblioteca de Zotero es la única copia de años de trabajo. Una escritura errónea puede corromper `zotero.sqlite` o desincronizar el cliente de escritorio. Por eso este plugin **no tiene ninguna ruta de escritura**: solo hace `GET` contra la Local API y `SELECT` contra una copia temporal de la base de datos.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-zotero-bridge/main/docs/assets/dsh-zotero-bridge-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-zotero-bridge/main/docs/assets/dsh-zotero-bridge-flow-v5-light.svg" width="100%" alt="dsh-zotero-bridge estructura: sondea la Local API en 127.0.0.1:23119, después una copia temporal de zotero.sqlite y, si no hay ninguna, unavailable con pasos concretos; lee con GET /api/users/0/items o SELECT FROM items, normaliza a un ZoteroItem y registra un elemento de evidencia REP o items/<key>.json sin descargar adjuntos; las etiquetas del diagrama son los nombres reales de herramientas, endpoints y campos">
</picture>

*Estructura: sondear → leer → registrar; un `ZoteroItem` normalizado y su persistencia (`rep` / `file` / `none`) son las dos salidas, y no hay una tercera ruta por la que se escriba la biblioteca. Las etiquetas de token dentro del diagrama son los nombres reales de herramientas, endpoints y campos, así que la misma imagen sirve para los cinco idiomas.*

## Modos

| Modo | Cuándo | Qué ocurre |
|---|---|---|
| `local-api` | Zotero está en ejecución con **Ajustes → Avanzado → «Permitir que otras aplicaciones de este equipo se comuniquen con Zotero»** | Lee `http://127.0.0.1:23119/api/users/0/...` (solo loopback) |
| `sqlite` | La Local API no responde y existe `zotero.sqlite` | Copia la base de datos a un directorio temporal, abre la copia en solo lectura, extrae los elementos y borra la copia |
| `unavailable` | Ninguno de los dos | Devuelve pasos concretos en lugar de un resultado vacío |

## Herramientas

| Herramienta | Función |
|---|---|
| `zotero_status` | Sondea la API, localiza la base de datos e informa del modo activo y de la política de solo lectura |
| `zotero_search` | Consulta la biblioteca; devuelve título, autores, año, DOI, resumen, etiquetas, colecciones y metadatos de adjuntos |
| `zotero_item` | Lee un elemento por key, incluidas sus entradas hijas de adjunto |
| `zotero_to_rep` | Captura el elemento como una instantánea JSON inmutable + evidencia REP (o `<root>/items/<key>.json`) |

`zotero_to_rep` **no** descarga PDF. Cuando necesites anclas a nivel de página, ejecuta `doc_anchor` sobre la ruta del adjunto — el puente conserva la ruta en los metadatos para que ambos plugins se encuentren.

## Instalación

```sh
dsh plugin --profile <name> add dsh-zotero-bridge
dsh --profile <name> --dump-config | grep dsh-zotero-bridge
```

Luego:

```text
Run zotero_status.
```

Si informa `unavailable`, inicia Zotero y activa la Local API, o configura `dataDir` con el directorio que contiene `zotero.sqlite`.

## Configuración

| Clave | Por defecto | Significado |
|---|---|---|
| `enabled` | `true` | `false` no monta nada |
| `root` | `.zotero-bridge` | raíz de reserva para los registros de elementos |
| `localApiUrl` | `http://127.0.0.1:23119` | solo loopback; cualquier otro host falla la validación |
| `dataDir` | detección automática | directorio de datos de Zotero (o el archivo `zotero.sqlite`) |
| `timeoutMs` | `10000` | plazo por petición |
| `maxResults` | `25` | tope de búsqueda (1–100) |

## Lo que no hace

- **Sin escrituras.** No crea, actualiza ni borra; sin notas, etiquetas, colecciones ni papelera.
- **Sin sincronización.** Nunca habla con `api.zotero.org`.
- **Sin descarga ni análisis de PDF.** Solo metadatos de adjuntos; usa `dsh-doc-anchor` para el texto.
- **Sin claves de la Web API.** La Local API no necesita cuenta ni clave.
- **Sin degradación silenciosa.** Si ambos modos fallan, la herramienta informa `unavailable` con pasos.

## Compatibilidad

| | |
|---|---|
| Zotero | 7+ (Local API con opt-in); el fallback sqlite lee el esquema de Zotero 6/7 |
| Node | `^22.19.0 \|\| >=24.9.0` (sqlite usa `node:sqlite`) |
| DeepSeek Harness | `dsh-v0.3.0-rc.4` (verificado 2026-12-18); `engines.dsh`: `>=0.2.1-0 <0.4.0-0 \|\| >=0.2.2-0 <0.4.0-0 \|\| >=0.2.3-0 <0.4.0-0`; los rangos de peers DSH están en `package.json`. |
| Peers | `@perrylink/dsh-research-core ^0.1.0`, `@deepseek-ai/cordis ^4.0.5-alpha.1 || ~4.2.0-alpha.3`, `@deepseek-ai/dsh-tools`, `@deepseek-ai/schemastery ^3.18.5-alpha.1 || ~3.20.0-alpha.3` |
| Dependencias en tiempo de ejecución | **cero** |

## Desarrollo

![dsh-zotero-bridge puertas de calidad: una mockup ilustrativo (salida real renderizada) de pnpm run check:lockfile, pnpm test y pnpm verify:package — 5 archivos de test y 16 tests contra una Local API con respuestas scriptadas y una copia temporal de sqlite, superficie del paquete en solo lectura y cero dependencias en tiempo de ejecución](https://raw.githubusercontent.com/PerryLink/dsh-zotero-bridge/main/docs/assets/dsh-zotero-bridge-demo.gif)

*Animado: la salida real de `pnpm run check:lockfile`, `pnpm test` y `pnpm verify:package` el 2026-11-21 (5 archivos de test, 16 tests, fetch scriptado + una copia temporal de sqlite — sin Zotero, sin red). El plugin no tiene CLI, así que sus puertas documentadas son la ejecución: el lockfile mantiene su forma de dos documentos, se ejercitan las cuatro herramientas y el fallback sqlite, y la superficie del paquete se verifica en solo lectura.*

```sh
pnpm install
pnpm run check:lockfile
pnpm typecheck
pnpm test          # fixture DB + mock Local API; no Zotero required
pnpm build
pnpm verify:package
```

El lockfile se commitea exactamente como lo escribe `pnpm install --lockfile-only` (dos documentos: el documento del gestor de paquetes de pnpm y después el del proyecto), así que una instalación local no lo reescribe. `pnpm run check:lockfile` falla cuando el lockfile se desvía de `package.json` o pierde esa forma.

El test de sqlite crea una base de datos mínima con forma de Zotero en un directorio temporal; el test de la Local API usa un fetch scriptado. La aceptación contra una biblioteca real es manual: ejecuta `zotero_status` en una máquina con Zotero.

## Licencia

Apache-2.0. Véase [LICENSE](LICENSE).

## Familia y agradecimientos

<details>
<summary>Desplegar todos los plugins</summary>

| Plugin | Estado |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 RETIRADO — ver el README del repositorio |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** | 🧊 CONGELADO — ver el README del repo |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 CONGELADO — ver el README del repositorio |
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
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** | 🧊 CONGELADO — ver el README del repo |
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
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** | 🧊 CONGELADO — ver el README del repo |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 RETIRADO — ver el README del repositorio |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 RETIRADO — ver el README del repositorio |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>
