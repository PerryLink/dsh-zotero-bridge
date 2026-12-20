<div align="center">

<img src="https://raw.githubusercontent.com/PerryLink/dsh-zotero-bridge/main/docs/assets/dsh-zotero-bridge-tool-card-2026-12-13.png" width="100%" alt="dsh-zotero-bridge का वास्तविक टूल-परिणाम कार्ड: DeepSeek Harness Web UI में zotero_item कॉल खुला हुआ, उसके इनपुट आर्ग्युमेंट और आइटम पठन (zotero_item (local-api): A study of things [ABCD1234], लेखक Doe, Jane; Consortium, attachments: 1; उसी टर्न में वास्तविक zotero_status / zotero_search / zotero_to_rep भी, सभी केवल-पढ़ने)">

<sub>वास्तविक स्क्रीनशॉट (2026-12-13, DSH <code>dsh-v0.3.0-rc.1</code>): <code>zotero_item</code> टूल-परिणाम का Web UI रेंडर — इनपुट में Zotero आइटम key और आउटपुट में टूल द्वारा वास्तविक रूप से पढ़ा गया आइटम (A study of things [ABCD1234], लेखक Doe, Jane; Consortium, attachments: 1); उसी टर्न में zotero_status / zotero_search / zotero_to_rep भी, सभी केवल-पढ़ने। सत्र वास्तविक टूल-आउटपुट से बनाए fixture से लोड हुआ, कोई mockup नहीं।</sub>

# dsh-zotero-bridge

वर्तमान संस्करण `0.1.13`।

**अपनी स्थानीय Zotero लाइब्रेरी पढ़ें — और आइटम को एविडेंस के रूप में दर्ज करें। उसमें कभी न लिखें।**

*पहले Local API, फिर `zotero.sqlite` की अस्थायी प्रति, और हर चुने गए पेपर के लिए एक REP एविडेंस आइटम। कोई सिंक नहीं, कोई राइट नहीं, कोई क्लाउड नहीं, कोई PDF डाउनलोड नहीं।*

होस्ट अनुकूलता: DeepSeek Harness `dsh-v0.2.2-rc.4` (2026-11-18 को सत्यापित)।

अंतिम सत्यापन: DeepSeek Harness `dsh-v0.3.0-rc.4` (2026-12-18).

[English](README.md) · [简体中文](README-zh.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%5E22.19.0%20%7C%7C%20%3E%3D24.9.0-brightgreen.svg)]()
[![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

</div>

---

README का hero अब **वास्तविक टूल-परिणाम स्क्रीनशॉट** है, `docs/assets/dsh-zotero-bridge-tool-card-2026-12-13.png`: रिपॉज़िटरी के वास्तविक इनपुट (शामिल टेस्ट fixtures / दस्तावेज़) पर टूल का वास्तविक आउटपुट `make-session.mjs` से होस्ट द्वारा सत्यापित v4 सत्र fixture बनाया गया, अलग `DSH_HOME` में DSH v0.3.0-rc.1 Web UI ने उसे रेंडर किया और Playwright से स्क्रीनशॉट लिया गया (2026-12-13; कैप्चर पाइपलाइन: [`00-live/fleet-2026-12-13/assets/toolview-capture/README.md`](https://github.com/PerryLink/deepseek-community-hub/blob/main/00-live/fleet-2026-12-13/assets/toolview-capture/README.md); इस बैच के spec / fixture / facts / एसेर्शन `00-live/fleet-2026-12-13/assets/toolview-capture/fixtures-u/` में संग्रहीत हैं)। पुराने प्रोग्रामेटिक hero, फ़्लो डायग्राम और डेमो चित्र बाहरी लिंक के लिए `docs/assets/` में बने रहते हैं।

## यह केवल-पठन क्यों है

आपकी Zotero लाइब्रेरी सालों के काम की एकमात्र प्रति है। एक ग़लत राइट `zotero.sqlite` को ख़राब कर सकता है या डेस्कटॉप क्लाइंट को बेमेल कर सकता है। इसलिए इस प्लगइन में **लिखने का कोई रास्ता नहीं है**: यह केवल Local API पर `GET` और डेटाबेस की एक अस्थायी प्रति पर `SELECT` करता है।

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-zotero-bridge/main/docs/assets/dsh-zotero-bridge-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-zotero-bridge/main/docs/assets/dsh-zotero-bridge-flow-v5-light.svg" width="100%" alt="dsh-zotero-bridge संरचना: 127.0.0.1:23119 पर Local API जाँचता है, फिर zotero.sqlite की अस्थायी प्रति, और अगर दोनों न हों तो ठोस कदमों के साथ unavailable; GET /api/users/0/items या SELECT FROM items से पढ़ता है, ZoteroItem में सामान्यीकृत करता है, और अटैचमेंट डाउनलोड किए बिना एक REP एविडेंस आइटम या items/<key>.json दर्ज करता है; आरेख के लेबल असली टूल, एंडपॉइंट और फ़ील्ड नाम हैं">
</picture>

*संरचना: जाँच → पढ़ना → दर्ज करना; सामान्यीकृत `ZoteroItem` और उसकी स्थायीता (`rep` / `file` / `none`) दो आउटपुट हैं, और कोई तीसरा रास्ता नहीं है जिससे लाइब्रेरी में लिखा जाए। आरेख के अंदर के टोकन लेबल असली टूल, एंडपॉइंट और फ़ील्ड नाम हैं, इसलिए एक ही चित्र पाँचों भाषाओं के लिए काम करता है।*

## मोड

| मोड | कब | क्या होता है |
|---|---|---|
| `local-api` | Zotero चल रहा है और **सेटिंग्स → एडवांस्ड → “इस कंप्यूटर के अन्य एप्लिकेशन को Zotero से संवाद करने दें”** चालू है | `http://127.0.0.1:23119/api/users/0/...` पढ़ता है (केवल लूपबैक) |
| `sqlite` | Local API उपलब्ध नहीं है और `zotero.sqlite` मौजूद है | डेटाबेस को अस्थायी डायरेक्टरी में कॉपी करता है, कॉपी को केवल-पठन खोलता है, आइटम निकालता है और कॉपी हटा देता है |
| `unavailable` | दोनों में से कोई नहीं | खाली परिणाम के बजाय ठोस कदम लौटाता है |

## टूल

| टूल | काम |
|---|---|
| `zotero_status` | API जाँचता है, डेटाबेस ढूँढता है, सक्रिय मोड और केवल-पठन नीति बताता है |
| `zotero_search` | लाइब्रेरी में खोजता है; शीर्षक, लेखक, वर्ष, DOI, सारांश, टैग, संग्रह और अटैचमेंट मेटाडेटा लौटाता है |
| `zotero_item` | key से एक आइटम पढ़ता है, उसके अटैचमेंट चाइल्ड सहित |
| `zotero_to_rep` | आइटम को अपरिवर्तनीय JSON स्नैपशॉट + REP एविडेंस के रूप में कैप्चर करता है (या `<root>/items/<key>.json`) |

`zotero_to_rep` PDF **नहीं** डाउनलोड करता। जब आपको पेज-स्तरीय एंकर चाहिए, तो अटैचमेंट पथ पर `doc_anchor` चलाएँ — ब्रिज पथ को मेटाडेटा में रखता है ताकि दोनों प्लगइन मिल सकें।

## इंस्टॉल

```sh
dsh plugin --profile <name> add dsh-zotero-bridge
dsh --profile <name> --dump-config | grep dsh-zotero-bridge
```

फिर:

```text
Run zotero_status.
```

अगर यह `unavailable` बताए, तो Zotero शुरू करें और Local API चालू करें, या `dataDir` को उस डायरेक्टरी पर सेट करें जिसमें `zotero.sqlite` है।

## कॉन्फ़िगरेशन

| कुंजी | डिफ़ॉल्ट | अर्थ |
|---|---|---|
| `enabled` | `true` | `false` कुछ भी माउंट नहीं करता |
| `root` | `.zotero-bridge` | आइटम रिकॉर्ड के लिए फ़ॉलबैक रूट |
| `localApiUrl` | `http://127.0.0.1:23119` | केवल लूपबैक; कोई अन्य होस्ट वैलिडेशन में विफल होता है |
| `dataDir` | स्वतः पहचान | Zotero डेटा डायरेक्टरी (या `zotero.sqlite` फ़ाइल) |
| `timeoutMs` | `10000` | प्रति-अनुरोध समय-सीमा |
| `maxResults` | `25` | खोज की सीमा (1–100) |

## यह क्या नहीं करता

- **कोई राइट नहीं।** न बनाना/बदलना/हटाना, न नोट्स, न टैग, न संग्रह, न ट्रैश।
- **कोई सिंक नहीं।** यह कभी `api.zotero.org` से बात नहीं करता।
- **PDF डाउनलोड या पार्सिंग नहीं।** केवल अटैचमेंट मेटाडेटा; टेक्स्ट के लिए `dsh-doc-anchor` इस्तेमाल करें।
- **Web API कुंजियाँ नहीं।** Local API को खाता या कुंजी नहीं चाहिए।
- **चुपचाप फ़ॉलबैक नहीं।** अगर दोनों मोड विफल हों, तो टूल कदमों के साथ `unavailable` बताता है।

## अनुकूलता

| | |
|---|---|
| Zotero | 7+ (Local API ऑप्ट-इन); sqlite फ़ॉलबैक Zotero 6/7 स्कीमा पढ़ता है |
| Node | `^22.19.0 \|\| >=24.9.0` (sqlite `node:sqlite` इस्तेमाल करता है) |
| DeepSeek Harness | `dsh-v0.3.0-rc.4` (2026-12-18 को सत्यापित); `engines.dsh`: `>=0.2.1-0 <0.4.0-0 \|\| >=0.2.2-0 <0.4.0-0 \|\| >=0.2.3-0 <0.4.0-0`; DSH peer श्रेणियाँ `package.json` में हैं। |
| Peers | `@perrylink/dsh-research-core ^0.1.0`, `@deepseek-ai/cordis ^4.0.5-alpha.1 || ~4.2.0-alpha.3`, `@deepseek-ai/dsh-tools`, `@deepseek-ai/schemastery ^3.18.5-alpha.1 || ~3.20.0-alpha.3` |
| रनटाइम निर्भरताएँ | **शून्य** |

## डेवलपमेंट

![dsh-zotero-bridge गेट: pnpm run check:lockfile, pnpm test और pnpm verify:package का इलस्ट्रेटिव मॉकअप — स्क्रिप्टेड Local API और sqlite की अस्थायी प्रति पर 5 टेस्ट फ़ाइलें और 16 टेस्ट, पैकेज सतह केवल-पठन और रनटाइम निर्भरताएँ शून्य](https://raw.githubusercontent.com/PerryLink/dsh-zotero-bridge/main/docs/assets/dsh-zotero-bridge-demo.gif)

*एनिमेटेड: 2026-11-21 को `pnpm run check:lockfile`, `pnpm test` और `pnpm verify:package` का असली आउटपुट (5 टेस्ट फ़ाइलें, 16 टेस्ट, स्क्रिप्टेड fetch + sqlite की अस्थायी प्रति — Zotero की ज़रूरत नहीं, नेटवर्क नहीं)। प्लगइन में CLI नहीं है, इसलिए उसके दस्तावेज़ी गेट ही वह रन हैं: lockfile अपना दो-दस्तावेज़ रूप बनाए रखता है, चारों टूल और sqlite फ़ॉलबैक अभ्यास में आते हैं, और पैकेज सतह केवल-पठन सत्यापित होती है।*

```sh
pnpm install
pnpm run check:lockfile
pnpm typecheck
pnpm test          # fixture DB + mock Local API; no Zotero required
pnpm build
pnpm verify:package
```

lockfile ठीक वैसे ही कमिट होता है जैसे `pnpm install --lockfile-only` उसे लिखता है (दो दस्तावेज़: पहले pnpm का अपना पैकेज-मैनेजर दस्तावेज़, फिर प्रोजेक्ट का), इसलिए स्थानीय इंस्टॉल उसे फिर से नहीं लिखता। `pnpm run check:lockfile` तब विफल होता है जब lockfile `package.json` से भटक जाए या वह रूप खो दे।

sqlite टेस्ट अस्थायी डायरेक्टरी में Zotero-आकार का एक न्यूनतम डेटाबेस बनाता है; Local API टेस्ट स्क्रिप्टेड fetch इस्तेमाल करता है। असली लाइब्रेरी के साथ स्वीकृति मैन्युअल है: Zotero वाली मशीन पर `zotero_status` चलाएँ।

## लाइसेंस

Apache-2.0। देखें [LICENSE](LICENSE)।

## परिवार और आभार

<details>
<summary>सभी प्लगइन खोलें</summary>

| प्लगइन | स्थिति |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 सेवानिवृत्त — रिपॉज़िटरी README देखें |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** | 🧊 फ़्रोज़न — रेपो README देखें |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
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
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** | 🧊 फ़्रोज़न — रेपो README देखें |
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
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** | 🧊 फ़्रोज़न — रेपो README देखें |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 सेवानिवृत्त — रिपॉज़िटरी README देखें |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 सेवानिवृत्त — रिपॉज़िटरी README देखें |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>
