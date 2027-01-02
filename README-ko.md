# dsh-zotero-bridge

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness용 완전 읽기 전용 로컬 Zotero 브리지 플러그인(`zotero_status`, `zotero_search`, `zotero_item`, `zotero_to_rep`)입니다. 루프백 Local API 또는 `zotero.sqlite` 임시 사본을 통해 안전하게 문헌을 조회하고 선택한 항목을 불변 REP 증거로 등록합니다.

![dsh-zotero-bridge 도구 카드](docs/assets/dsh-zotero-bridge-tool-card-2026-12-13.png)

## 개요

`dsh-zotero-bridge`는 쓰기 경로 없이 DeepSeek Harness와 로컬 Zotero 데스크톱 라이브러리를 연결합니다. 먼저 Zotero 루프백 Local API(`127.0.0.1:23119`, `/api/users/0/...`)를 조회하고, 오프라인이면 `zotero.sqlite`를 임시 디렉터리로 복사해 내장 `node:sqlite`로 읽기 전용 쿼리를 수행한 뒤 임시 사본을 즉시 삭제합니다. 선택한 항목은 표준 REP 증거로 등록하고 로컬 첨부 파일 경로는 `dsh-doc-anchor`로 연계합니다.

## 빠른 시작

`dsh-research-core`와 함께 설치하세요.

```bash
dsh plugin --profile <name> add dsh-research-core dsh-zotero-bridge
```

최소 워크플로:

1. `zotero_status`로 현재 모드(`local-api` 또는 `sqlite` 폴백)를 확인합니다.
2. `zotero_search`로 제목·저자·식별자를 검색하고 `zotero_item`으로 상세 메타데이터와 첨부 경로를 조회합니다.
3. `zotero_to_rep`로 선택한 Zotero 항목을 `.zotero-bridge` 하위의 불변 REP 증거로 등록합니다.

## 핵심 기능

- **자동 모드 감지(`zotero_status`)**: `local-api`, `sqlite` 스냅샷, `unavailable` 상태와 설정 안내를 반환합니다.
- **엄격한 읽기 전용 검색·조회(`zotero_search`, `zotero_item`)**: 제목·저자·식별자를 검색(`maxResults` 1–100 제한)하고 전체 서지 메타데이터와 로컬 첨부 경로를 반환합니다.
- **REP 증거 등록(`zotero_to_rep`)**: Zotero 항목을 추적 가능한 REP 증거 객체로 변환해 주장 검증과 인용 감사에 연결합니다.
- **제로 쓰기 DB 안전성**: `zotero.sqlite`를 수정하지 않고 Zotero 동기화나 원격 PDF 다운로드도 수행하지 않습니다.

## 작동 방식

![dsh-zotero-bridge 워크플로](docs/assets/dsh-zotero-bridge-flow-v5-light.svg)

도구 실행 시 먼저 `localApiUrl`(기본 루프백 `127.0.0.1:23119`)로 읽기 전용 `GET` 요청을 보냅니다. Local API가 오프라인이면 `dataDir`(또는 자동 감지된 Zotero 프로필 경로)에서 `zotero.sqlite`를 임시 디렉터리로 복사해 `node:sqlite`로 조회한 뒤 임시 파일을 즉시 삭제합니다.

## 명령어, 도구 및 UI

| 도구 | 용도 | 주요 출력 |
| --- | --- | --- |
| `zotero_status` | 활성 접근 모드 감지(`local-api`, `sqlite`, `unavailable`) | 활성 모드, 확인된 엔드포인트/경로, 설정 안내 |
| `zotero_search` | 쿼리로 로컬 Zotero 항목 검색 | 일치 항목 key, 제목, 저자, 연도(최대 `maxResults`) |
| `zotero_item` | 항목 key의 상세 메타데이터 및 첨부 경로 조회 | 저자, 식별자, 초록/필드, 첨부 파일 경로 |
| `zotero_to_rep` | 선택한 Zotero 항목을 REP 증거로 등록 | `.zotero-bridge`에 저장된 표준 REP 증거 |

## 설정

주요 설정 옵션(전체 스키마는 [docs/configuration.md](docs/configuration.md) 참조):

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | `dsh-zotero-bridge` 활성화 여부. |
| `root` | `string` | `".zotero-bridge"` | REP 증거 저장용 상대 디렉터리. |
| `localApiUrl` | `string` | 루프백 `127.0.0.1:23119` | Zotero 데스크톱 Local API 루프백 주소. |
| `dataDir` | `string` | 자동 감지 | 로컬 Zotero 데이터 디렉터리 수동 지정(선택). |
| `timeoutMs` | `number` | `10000` | 로컬 API 요청 타임아웃(밀리초). |
| `maxResults` | `number` | `25` | 쿼리당 최대 반환 결과 수(범위 `1–100`). |

## 보안 경계, 권한 및 알려진 제한사항

- **엄격한 읽기 전용**: Zotero 쓰기 경로가 없으며 루프백 `GET` 또는 임시 사본 `SELECT`만 수행합니다.
- **루프백 전용 네트워크**: `localApiUrl`은 로컬 루프백으로 제한되며 외부 클라우드 API나 Zotero 동기화 엔드포인트에 접속하지 않습니다.
- **PDF 다운로드 없음**: 원격 파일을 내려받지 않으며 로컬 첨부 경로를 `dsh-doc-anchor`로 전달합니다.
- **임시 사본 즉시 정리**: `sqlite` 폴백 모드에서는 쿼리 직후 임시 DB 사본을 삭제합니다.

## 호환성

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`(`0.4.1-alpha.1` PTC 기본 모드 대응)
- **Node.js**: `^24.22.3 || >=26.13.1`(폴백용 내장 `node:sqlite`)
- **Peer 의존성**: `dsh-research-core ^0.1.0`, `@deepseek-ai/cordis`, `@deepseek-ai/schemastery`
- **런타임 의존성**: 없음(제로 의존성)

## 확장 및 고급 사용법

- **`dsh-doc-anchor` 연계**: `zotero_item`이 반환한 로컬 PDF 경로를 바로 전달해 페이지/구간 앵커링을 수행할 수 있습니다.
- **`dsh-claim-verify` 및 `dsh-sr-ledger` 연계**: `zotero_to_rep`로 등록한 REP 증거를 주장 감사와 체계적 문헌고찰에 활용할 수 있습니다.

## 자주 묻는 질문

**실행 중인 `zotero.sqlite`가 손상되거나 잠길 수 있나요?**  
아니요. `local-api` 모드에서는 읽기 전용 `GET`만 보내며 `sqlite` 모드에서는 임시 사본을 조회한 뒤 즉시 삭제합니다.

**Zotero 데스크톱이 닫혀 있어도 동작하나요?**  
예. Local API에 연결할 수 없으면 자동으로 `zotero.sqlite` 임시 사본 읽기로 전환됩니다.

**Zotero Cloud와 동기화하거나 PDF를 다운로드하나요?**  
아니요. 완전히 로컬에서만 동작하며 클라우드 동기화나 원격 PDF 다운로드는 수행하지 않습니다.

## 생태계 및 상호운용성

`dsh-zotero-bridge`는 `dsh-research-core`, `dsh-doc-anchor`, `dsh-claim-verify`, `dsh-sr-ledger`, `dsh-research-report`와 연결됩니다. 전체 목록은 [docs/family.md](docs/family.md)를 참조하세요.

## 개발 및 라이선스

- 검증: `pnpm run check`
- 라이선스 및 보안: [LICENSE](LICENSE)(Apache-2.0), [SECURITY.md](SECURITY.md), [CHANGELOG.md](CHANGELOG.md)
