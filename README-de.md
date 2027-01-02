# dsh-zotero-bridge

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Strikt schreibgeschützte lokale Zotero-Brücke für DeepSeek Harness (`zotero_status`, `zotero_search`, `zotero_item`, `zotero_to_rep`): fragt die lokale Zotero-Loopback-API oder eine temporäre Kopie von `zotero.sqlite` ab und registriert ausgewählte Einträge als unveränderliche REP-Nachweise.

![dsh-zotero-bridge Tool-Karte](docs/assets/dsh-zotero-bridge-tool-card-2026-12-13.png)

## Überblick

`dsh-zotero-bridge` verbindet DeepSeek Harness ohne jeden Schreibpfad mit Ihrer lokalen Zotero-Desktop-Bibliothek. Zuerst wird die lokale Loopback-API (`127.0.0.1:23119`, `/api/users/0/...`) abgefragt; ist Zotero offline, wird `zotero.sqlite` in ein temporäres Verzeichnis kopiert, per eingebautem `node:sqlite` schreibgeschützt gelesen und sofort wieder gelöscht. Ausgewählte Einträge werden als standardisierte REP-Nachweise registriert und lokale Anhangspfade an `dsh-doc-anchor` übergeben.

## Schnellstart

Gemeinsam mit `dsh-research-core` installieren:

```bash
dsh plugin --profile <name> add dsh-research-core dsh-zotero-bridge
```

Minimaler Ablauf:

1. `zotero_status` ausführen, um den aktiven Modus (`local-api` oder `sqlite`-Fallback) zu prüfen.
2. Mit `zotero_search` nach Titel, Autor oder Kennung suchen und mit `zotero_item` vollständige Metadaten sowie lokale Anhangspfade abrufen.
3. Mit `zotero_to_rep` einen ausgewählten Eintrag als unveränderlichen REP-Nachweis unter `.zotero-bridge` registrieren.

## Kernfunktionen

- **Automatische Moduserkennung (`zotero_status`)**: Meldet `local-api`, `sqlite`-Snapshot oder `unavailable` samt Einrichtungshinweisen.
- **Strikt schreibgeschützte Suche & Detailansicht (`zotero_search`, `zotero_item`)**: Durchsucht Titel, Autoren und Kennungen (begrenzt durch `maxResults`, 1–100) und liefert vollständige Metadaten und Anhangspfade.
- **REP-Nachweisregistrierung (`zotero_to_rep`)**: Wandelt einen Zotero-Eintrag in ein nachvollziehbares REP-Nachweisobjekt für Claim- und Zitationsprüfungen um.
- **Null-Schreib-Datenbanksicherheit**: Verändert `zotero.sqlite` nie, stößt keinen Zotero-Sync an und lädt keine entfernten PDFs herunter.

## Funktionsweise

![dsh-zotero-bridge Ablauf](docs/assets/dsh-zotero-bridge-flow-v5-light.svg)

Beim Tool-Aufruf sendet die Brücke zunächst ein lokales Loopback-`GET` an `localApiUrl` (Standard `127.0.0.1:23119`). Ist die lokale API offline, sucht sie `zotero.sqlite` in `dataDir` (oder erkannten Profilpfaden), erstellt eine temporäre Kopie, liest diese per `node:sqlite` und löscht die Kopie unmittelbar danach, sodass die Live-Datenbank niemals gesperrt oder verändert wird.

## Befehle, Tools & UI

| Tool | Zweck | Zentrale Ausgabe |
| --- | --- | --- |
| `zotero_status` | Aktiven Zugriffsmodus erkennen (`local-api`, `sqlite`, `unavailable`) | Modus, Endpunkt/Pfad, Einrichtungshinweise |
| `zotero_search` | Lokale Zotero-Einträge per Suchbegriff finden | Item-Keys, Titel, Autoren, Jahre (bis `maxResults`) |
| `zotero_item` | Vollständige Metadaten & lokale Anhangspfade abrufen | Autoren, Kennungen, Abstract/Felder, Anhangspfade |
| `zotero_to_rep` | Ausgewählten Eintrag als REP-Nachweis registrieren | Standardisierter REP-Eintrag unter `.zotero-bridge` |

## Konfiguration

Wichtige Optionen (vollständiges Schema in [docs/configuration.md](docs/configuration.md)):

| Schlüssel | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Aktiviert oder deaktiviert `dsh-zotero-bridge`. |
| `root` | `string` | `".zotero-bridge"` | Relatives Speicherverzeichnis für REP-Nachweise. |
| `localApiUrl` | `string` | Loopback `127.0.0.1:23119` | Lokaler Loopback-Endpunkt der Zotero Local API. |
| `dataDir` | `string` | automatisch erkannt | Optionaler Pfad zum lokalen Zotero-Datenverzeichnis. |
| `timeoutMs` | `number` | `10000` | Timeout für Local-API-Anfragen in Millisekunden. |
| `maxResults` | `number` | `25` | Maximale Trefferzahl pro Suche (Bereich `1–100`). |

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Strikt schreibgeschützt**: Kein Schreibpfad zu Zotero; nur lokale `GET`-Anfragen oder `SELECT` auf einer temporären Kopie von `zotero.sqlite`.
- **Nur Loopback-Netzwerk**: `localApiUrl` ist auf lokales Loopback beschränkt; keine Cloud-APIs oder Web-Sync-Endpunkte.
- **Keine PDF-Downloads**: Lädt keine entfernten Dateien; liefert lokale Anhangspfade für `dsh-doc-anchor`.
- **Sofortige Bereinigung**: Im `sqlite`-Fallback wird die temporäre Datenbankkopie sofort nach der Abfrage entfernt.

## Kompatibilität

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (angepasst an `0.4.1-alpha.1` PTC-Standardmodus)
- **Node.js**: `^24.22.3 || >=26.13.1` (integriertes `node:sqlite` für den Fallback-Modus)
- **Peer-Abhängigkeiten**: `dsh-research-core ^0.1.0`, `@deepseek-ai/cordis`, `@deepseek-ai/schemastery`
- **Laufzeitabhängigkeiten**: Keine (Null Abhängigkeiten)

## Erweiterungen & fortgeschrittene Nutzung

- **Mit `dsh-doc-anchor`**: Lokale PDF-Pfade aus `zotero_item` direkt für Seiten-/Abschnittsverankerung weitergeben.
- **Mit `dsh-claim-verify` & `dsh-sr-ledger`**: Zotero-Einträge via `zotero_to_rep` als geprüfte bibliografische Nachweise einspeisen.

## FAQ

**Kann `dsh-zotero-bridge` meine aktive `zotero.sqlite` beschädigen oder sperren?**  
Nein. Im `local-api`-Modus werden nur Read-only-`GET`-Anfragen gesendet; im `sqlite`-Modus wird eine temporäre Kopie gelesen und sofort gelöscht.

**Funktioniert es bei geschlossenem Zotero Desktop?**  
Ja. Ist die Local API nicht erreichbar, fällt das Plugin automatisch auf das Lesen einer temporären Kopie von `zotero.sqlite` zurück.

**Werden Zotero Cloud synchronisiert oder PDFs heruntergeladen?**  
Nein. Alles läuft strikt lokal ohne Cloud-Sync oder entfernte Downloads.

## Ökosystem & Interoperabilität

`dsh-zotero-bridge` verbindet lokale Zotero-Bibliotheken mit `dsh-research-core`, `dsh-doc-anchor`, `dsh-claim-verify`, `dsh-sr-ledger` und `dsh-research-report`. Gesamtkatalog in [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

- Prüfung: `pnpm run check`
- Lizenz & Sicherheit: [LICENSE](LICENSE) (Apache-2.0), [SECURITY.md](SECURITY.md), [CHANGELOG.md](CHANGELOG.md)
