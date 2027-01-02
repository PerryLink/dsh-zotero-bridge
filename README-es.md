# dsh-zotero-bridge

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![Node](https://img.shields.io/badge/node-%5E22.19.0%20%7C%7C%20%3E%3D24.9.0-brightgreen.svg)]() [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Lee una biblioteca local de Zotero de forma segura mediante Local API o una copia temporal de SQLite y registra los elementos seleccionados como evidencia REP, estrictamente de solo lectura.**

![dsh-zotero-bridge tool-result card in DeepSeek Harness Web UI](docs/assets/dsh-zotero-bridge-tool-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^22.19.0 || >=24.9.0` · Apache-2.0 · Cero dependencias de ejecución
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **2,777** (2026-11-10 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-11-10:2026-12-21/dsh-zotero-bridge); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-zotero-bridge` conecta DeepSeek Harness a tu biblioteca local de escritorio de Zotero sin ninguna ruta de escritura. Primero consulta la Local API en bucle local de Zotero (`http://127.0.0.1:23119/api/users/0/...`), recurre como respaldo a copiar `zotero.sqlite` a un directorio temporal y consultarlo en solo lectura mediante `node:sqlite` (eliminando la copia temporal inmediatamente después), y convierte cualquier elemento seleccionado de Zotero en un registro estandarizado de evidencia REP mientras pasa las rutas locales de adjuntos a `dsh-doc-anchor`.

## Inicio rápido

Instala el complemento junto con `dsh-research-core`:

```bash
dsh plugin --profile <name> add dsh-research-core dsh-zotero-bridge
```

Habilítalo en tu configuración de DeepSeek Harness:

```yaml
plugins:
  "dsh-zotero-bridge":
    enabled: true
    root: ".zotero-bridge"
    localApiUrl: "http://127.0.0.1:23119"
    maxResults: 25
```

Comprueba la conectividad con `zotero_status`, busca artículos con `zotero_search`, inspecciona los metadatos completos y rutas de adjuntos con `zotero_item`, y registra un elemento como evidencia REP con `zotero_to_rep`.

## Capacidades principales

- **Detección automática de modo (`zotero_status`)**: Informa si el puente opera en modo `local-api`, modo de instantánea `sqlite` o modo `unavailable` con pasos concretos de configuración.
- **Búsqueda e inspección estrictamente de solo lectura (`zotero_search`, `zotero_item`)**: Busca títulos, creadores e identificadores (limitado por `maxResults`, 1–100) y recupera metadatos bibliográficos completos y rutas locales de adjuntos.
- **Registro de evidencia REP (`zotero_to_rep`)**: Convierte un elemento de Zotero en un objeto de evidencia REP trazable para auditoría de afirmaciones y verificación de citas posteriores.
- **Seguridad de base de datos sin escrituras**: Nunca modifica `zotero.sqlite`, nunca activa la sincronización de Zotero y nunca descarga PDFs remotos.

## Cómo funciona

![dsh-zotero-bridge read-only Local API and temporary SQLite workflow](docs/assets/dsh-zotero-bridge-flow-v5-light.svg)

Cuando se ejecuta una herramienta, el puente envía primero una solicitud `GET` solo en bucle local a `localApiUrl` (por defecto `http://127.0.0.1:23119`). Si la Local API de Zotero de escritorio está sin conexión, localiza `zotero.sqlite` dentro de `dataDir` (o en directorios de perfil de Zotero detectados automáticamente), copia la base de datos a un directorio temporal, la lee mediante el `node:sqlite` integrado de Node y elimina la copia temporal para que la base de datos activa de Zotero nunca se bloquee ni se modifique.

## Comandos, herramientas e interfaz

| Herramienta | Propósito | Salida clave |
|---|---|---|
| `zotero_status` | Detecta el modo de acceso activo (`local-api`, `sqlite` o `unavailable`) | Modo activo, endpoint/ruta resuelta, guía práctica de configuración |
| `zotero_search` | Busca elementos locales de Zotero por consulta | Claves de elementos coincidentes, títulos, creadores, años (hasta `maxResults`) |
| `zotero_item` | Obtiene metadatos completos y rutas locales de adjuntos para una clave de elemento | Creadores, identificadores, resumen/campos, rutas de adjuntos |
| `zotero_to_rep` | Registra un elemento seleccionado de Zotero como registro de evidencia REP | Elemento de evidencia REP estandarizado guardado en `.zotero-bridge` |

## Configuración

Las opciones configurables incluyen `enabled` (`true`), `root` (`.zotero-bridge`), `localApiUrl` (`http://127.0.0.1:23119`), `dataDir` (detectado automáticamente si se omite), `timeoutMs` (`10000`) y `maxResults` (`25`, rango `1–100`). Consulta [docs/configuration.md](docs/configuration.md) para ver el esquema completo.

## Límites de seguridad, permisos y limitaciones conocidas

- **Estrictamente de solo lectura**: No contiene ninguna ruta de escritura hacia Zotero; realiza únicamente solicitudes `GET` en bucle local o consultas `SELECT` sobre una copia temporal de `zotero.sqlite`.
- **Red solo en bucle local**: `localApiUrl` está restringida al acceso en bucle local; no se contacta ninguna API en la nube externa ni endpoints de sincronización web de Zotero.
- **Sin descargas de PDF**: Nunca descarga archivos remotos; devuelve rutas locales de adjuntos para que `dsh-doc-anchor` pueda indexarlos y anclarlos localmente.
- **Limpieza de copia temporal**: Al recurrir al modo `sqlite`, la copia temporal de la base de datos se elimina inmediatamente después de la consulta.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `^22.19.0 || >=24.9.0` (`node:sqlite` integrado para el modo de respaldo)
- **Dependencias peer**: `dsh-research-core ^0.1.0`, `@deepseek-ai/cordis`, `@deepseek-ai/schemastery`
- **Dependencias de ejecución**: Ninguna (cero dependencias)

## Extensiones y uso avanzado

- **Combinar con `dsh-doc-anchor`**: Pasa las rutas locales de adjuntos PDF devueltas por `zotero_item` directamente a `dsh-doc-anchor` para anclaje por página y fragmento.
- **Combinar con `dsh-claim-verify` y `dsh-sr-ledger`**: Registra entradas de Zotero mediante `zotero_to_rep` para alimentar auditorías de afirmaciones y revisiones sistemáticas con evidencia bibliográfica verificada.

## Preguntas frecuentes

**¿Puede `dsh-zotero-bridge` corromper o bloquear mi base de datos activa `zotero.sqlite`?**
No. En modo `local-api` solo envía solicitudes `GET` de solo lectura a la Local API de Zotero; en modo de respaldo `sqlite` copia `zotero.sqlite` a un directorio temporal, consulta la copia y la elimina después.

**¿Funciona si Zotero de escritorio está cerrado?**
Sí. Cuando la Local API no está accesible, el complemento recurre automáticamente a leer una copia temporal de `zotero.sqlite` desde tu directorio de datos de Zotero.

**¿Sincroniza con Zotero Cloud o descarga PDFs?**
No. Opera estrictamente en local y nunca activa la sincronización en la nube ni descargas remotas de PDF.

## Ecosistema e interoperabilidad

`dsh-zotero-bridge` conecta bibliotecas locales de Zotero con `dsh-research-core`, `dsh-doc-anchor`, `dsh-claim-verify`, `dsh-sr-ledger` y `dsh-research-report`. Explora el catálogo completo de PerryLink en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm test
pnpm run build
```

Licenciado bajo la licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
