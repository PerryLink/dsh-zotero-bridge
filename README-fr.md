# dsh-zotero-bridge

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Passerelle locale Zotero strictement en lecture seule pour DeepSeek Harness (`zotero_status`, `zotero_search`, `zotero_item`, `zotero_to_rep`) : interroge la Local API en boucle locale ou une copie temporaire de `zotero.sqlite` et enregistre les références choisies comme preuves REP immuables.

![Carte outil dsh-zotero-bridge](docs/assets/dsh-zotero-bridge-tool-card-2026-12-13.png)

## Vue d'ensemble

`dsh-zotero-bridge` relie DeepSeek Harness à votre bibliothèque Zotero locale sans aucun chemin d'écriture. Il interroge d'abord la Local API en boucle locale (`127.0.0.1:23119`, `/api/users/0/...`), bascule sinon sur une copie temporaire de `zotero.sqlite` lue via `node:sqlite` (supprimée immédiatement après la requête), et convertit chaque référence choisie en enregistrement REP standardisé tout en transmettant les chemins locaux de pièces jointes à `dsh-doc-anchor`.

## Démarrage rapide

Installez le plugin avec `dsh-research-core` :

```bash
dsh plugin --profile <name> add dsh-research-core dsh-zotero-bridge
```

Flux minimal :

1. Exécutez `zotero_status` pour vérifier le mode actif (`local-api` ou repli `sqlite`).
2. Exécutez `zotero_search` pour rechercher par titre, auteur ou identifiant, puis `zotero_item` pour lire les métadonnées complètes et les pièces jointes locales.
3. Exécutez `zotero_to_rep` pour enregistrer l'entrée choisie comme preuve REP immuable dans `.zotero-bridge`.

## Capacités principales

- **Détection automatique du mode (`zotero_status`)** : indique `local-api`, `sqlite` ou `unavailable` avec les étapes de configuration.
- **Recherche et inspection en lecture seule (`zotero_search`, `zotero_item`)** : recherche titres, auteurs et identifiants (plafonné par `maxResults`, 1–100) et renvoie métadonnées complètes et chemins locaux.
- **Enregistrement de preuves REP (`zotero_to_rep`)** : transforme une référence Zotero en objet REP traçable pour la vérification d'affirmations et de citations.
- **Sécurité zéro écriture** : ne modifie jamais `zotero.sqlite`, ne déclenche jamais la synchronisation Zotero et ne télécharge aucun PDF distant.

## Fonctionnement

![Flux de travail dsh-zotero-bridge](docs/assets/dsh-zotero-bridge-flow-v5-light.svg)

Lors d'un appel, la passerelle émet d'abord un `GET` en boucle locale vers `localApiUrl` (par défaut `127.0.0.1:23119`). Si l'API locale est hors ligne, elle localise `zotero.sqlite` dans `dataDir` (ou les profils Zotero détectés), le copie dans un répertoire temporaire, l'interroge via `node:sqlite`, puis supprime aussitôt la copie afin de ne jamais verrouiller ni altérer la base active.

## Commandes, outils et interface

| Outil | Rôle | Sortie principale |
| --- | --- | --- |
| `zotero_status` | Détecter le mode actif (`local-api`, `sqlite`, `unavailable`) | Mode actif, point de terminaison/chemin, guide de configuration |
| `zotero_search` | Rechercher des entrées Zotero locales | Clés, titres, auteurs, années (jusqu'à `maxResults`) |
| `zotero_item` | Récupérer métadonnées complètes et pièces jointes locales | Auteurs, identifiants, résumé/champs, chemins locaux |
| `zotero_to_rep` | Enregistrer une entrée Zotero en preuve REP | Objet REP standardisé stocké dans `.zotero-bridge` |

## Configuration

Options principales (schéma complet dans [docs/configuration.md](docs/configuration.md)) :

| Clé | Type | Défaut | Description |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Active ou désactive `dsh-zotero-bridge`. |
| `root` | `string` | `".zotero-bridge"` | Répertoire relatif des preuves REP. |
| `localApiUrl` | `string` | boucle locale `127.0.0.1:23119` | Endpoint Local API de Zotero Desktop. |
| `dataDir` | `string` | auto-détecté | Répertoire de données Zotero local optionnel. |
| `timeoutMs` | `number` | `10000` | Délai d'attente de la Local API en millisecondes. |
| `maxResults` | `number` | `25` | Nombre maximal de résultats par requête (`1–100`). |

## Limites de sécurité, permissions et limitations connues

- **Strictement en lecture seule** : aucun chemin d'écriture vers Zotero ; uniquement des requêtes `GET` locales ou `SELECT` sur copie temporaire.
- **Réseau limité à la boucle locale** : `localApiUrl` n'accepte que le loopback local ; aucun appel cloud ni synchronisation Zotero.
- **Aucun téléchargement de PDF** : les chemins locaux sont renvoyés à `dsh-doc-anchor` pour ancrage local.
- **Nettoyage immédiat** : la copie temporaire SQLite est effacée sitôt la lecture terminée.

## Compatibilité

- **DeepSeek Harness** : `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut `0.4.1-alpha.1`)
- **Node.js** : `^24.22.3 || >=26.13.1` (`node:sqlite` intégré pour le mode repli)
- **Peers** : `dsh-research-core ^0.1.0`, `@deepseek-ai/cordis`, `@deepseek-ai/schemastery`
- **Dépendances d'exécution** : aucune (zéro dépendance)

## Extensions et usage avancé

- **Avec `dsh-doc-anchor`** : transmettez les chemins PDF locaux retournés par `zotero_item` pour l'ancrage page/passage.
- **Avec `dsh-claim-verify` et `dsh-sr-ledger`** : enregistrez des références via `zotero_to_rep` pour alimenter audits d'affirmations et revues systématiques.

## FAQ

**Le plugin peut-il corrompre ou verrouiller `zotero.sqlite` ?**  
Non. En mode `local-api`, seuls des `GET` en lecture seule sont envoyés ; en mode `sqlite`, la requête porte sur une copie temporaire supprimée immédiatement après.

**Fonctionne-t-il si Zotero Desktop est fermé ?**  
Oui. Lorsque la Local API est inaccessible, il bascule automatiquement sur la lecture d'une copie temporaire de `zotero.sqlite`.

**Synchronise-t-il Zotero Cloud ou télécharge-t-il des PDF ?**  
Non. Tout reste strictement local sans synchronisation cloud ni téléchargement distant.

## Écosystème et interopérabilité

`dsh-zotero-bridge` relie Zotero à `dsh-research-core`, `dsh-doc-anchor`, `dsh-claim-verify`, `dsh-sr-ledger` et `dsh-research-report`. Catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

- Vérification : `pnpm run check`
- Licence et sécurité : [LICENSE](LICENSE) (Apache-2.0), [SECURITY.md](SECURITY.md), [CHANGELOG.md](CHANGELOG.md)
