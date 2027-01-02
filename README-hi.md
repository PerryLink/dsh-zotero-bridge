# dsh-zotero-bridge

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![Node](https://img.shields.io/badge/node-%5E22.19.0%20%7C%7C%20%3E%3D24.9.0-brightgreen.svg)]() [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Local API या अस्थायी SQLite कॉपी के माध्यम से स्थानीय Zotero लाइब्रेरी को सुरक्षित रूप से पढ़ें और चयनित आइटम को REP साक्ष्य के रूप में पंजीकृत करें — सख्ती से केवल-पठन।**

![dsh-zotero-bridge tool-result card in DeepSeek Harness Web UI](docs/assets/dsh-zotero-bridge-tool-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^22.19.0 || >=24.9.0` · Apache-2.0 · शून्य रनटाइम निर्भरताएँ
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **2,777** (2026-11-10 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-11-10:2026-12-21/dsh-zotero-bridge); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## अवलोकन

`dsh-zotero-bridge` बिना किसी लेखन पथ के DeepSeek Harness को आपकी स्थानीय Zotero डेस्कटॉप लाइब्रेरी से जोड़ता है। यह पहले Zotero के लूपबैक Local API (`http://127.0.0.1:23119/api/users/0/...`) से पूछताछ करता है, और अनुपलब्ध होने पर `zotero.sqlite` को एक अस्थायी डायरेक्टरी में कॉपी करके `node:sqlite` के माध्यम से केवल-पठन क्वेरी चलाता है (तुरंत बाद में अस्थायी कॉपी हटा देता है), तथा किसी भी चयनित Zotero आइटम को मानकीकृत REP साक्ष्य रिकॉर्ड में बदलते हुए स्थानीय अटैचमेंट पथ `dsh-doc-anchor` को सौंपता है।

## त्वरित शुरुआत

`dsh-research-core` के साथ प्लगइन इंस्टॉल करें:

```bash
dsh plugin --profile <name> add dsh-research-core dsh-zotero-bridge
```

अपने DeepSeek Harness कॉन्फ़िगरेशन में इसे सक्षम करें:

```yaml
plugins:
  "dsh-zotero-bridge":
    enabled: true
    root: ".zotero-bridge"
    localApiUrl: "http://127.0.0.1:23119"
    maxResults: 25
```

`zotero_status` से कनेक्टिविटी जाँचें, `zotero_search` से पेपर खोजें, `zotero_item` के माध्यम से पूर्ण मेटाडेटा और अटैचमेंट पथ देखें, और `zotero_to_rep` का उपयोग करके किसी आइटम को REP साक्ष्य के रूप में पंजीकृत करें।

## मुख्य क्षमताएँ

- **स्वचालित मोड पहचान (`zotero_status`)**: ठोस सेटअप चरणों के साथ रिपोर्ट करता है कि ब्रिज `local-api` मोड, `sqlite` स्नैपशॉट मोड, या `unavailable` मोड में चल रहा है।
- **सख्ती से केवल-पठन खोज और निरीक्षण (`zotero_search`, `zotero_item`)**: शीर्षक, रचनाकार और पहचानकर्ता खोजता है (`maxResults`, 1–100 द्वारा सीमित) तथा पूर्ण ग्रंथसूची मेटाडेटा और स्थानीय अटैचमेंट पथ प्राप्त करता है।
- **REP साक्ष्य पंजीकरण (`zotero_to_rep`)**: डाउनस्ट्रीम दावा ऑडिटिंग और उद्धरण सत्यापन के लिए Zotero आइटम को एक ट्रेसेबल REP साक्ष्य ऑब्जेक्ट में बदलता है।
- **शून्य-लेखन डेटाबेस सुरक्षा**: कभी भी `zotero.sqlite` को संशोधित नहीं करता, कभी Zotero सिंक ट्रिगर नहीं करता, और कभी रिमोट PDF डाउनलोड नहीं करता।

## यह कैसे काम करता है

![dsh-zotero-bridge read-only Local API and temporary SQLite workflow](docs/assets/dsh-zotero-bridge-flow-v5-light.svg)

जब कोई टूल चलता है, तो ब्रिज पहले `localApiUrl` (डिफ़ॉल्ट `http://127.0.0.1:23119`) पर केवल-लूपबैक `GET` अनुरोध भेजता है। यदि Zotero डेस्कटॉप Local API ऑफ़लाइन है, तो यह `dataDir` (या स्वतः पहचानी गई Zotero प्रोफ़ाइल डायरेक्टरी) में `zotero.sqlite` खोजता है, डेटाबेस को एक अस्थायी डायरेक्टरी में कॉपी करता है, Node के अंतर्निहित `node:sqlite` से उसे पढ़ता है, और अस्थायी कॉपी हटा देता है ताकि लाइव Zotero डेटाबेस कभी लॉक या संशोधित न हो।

## कमांड, टूल और UI

| टूल | उद्देश्य | मुख्य आउटपुट |
|---|---|---|
| `zotero_status` | सक्रिय एक्सेस मोड (`local-api`, `sqlite`, या `unavailable`) पहचानें | सक्रिय मोड, हल किया गया एंडपॉइंट/पथ, व्यावहारिक सेटअप मार्गदर्शन |
| `zotero_search` | क्वेरी द्वारा स्थानीय Zotero आइटम खोजें | मेल खाने वाली आइटम कुंजियाँ, शीर्षक, रचनाकार, वर्ष (`maxResults` तक) |
| `zotero_item` | किसी आइटम कुंजी के लिए पूर्ण मेटाडेटा और स्थानीय अटैचमेंट पथ प्राप्त करें | रचनाकार, पहचानकर्ता, सार/फ़ील्ड, अटैचमेंट पथ |
| `zotero_to_rep` | चयनित Zotero आइटम को REP साक्ष्य रिकॉर्ड के रूप में पंजीकृत करें | `.zotero-bridge` के अंतर्गत सहेजा गया मानकीकृत REP साक्ष्य आइटम |

## कॉन्फ़िगरेशन

कॉन्फ़िगर करने योग्य विकल्पों में `enabled` (`true`), `root` (`.zotero-bridge`), `localApiUrl` (`http://127.0.0.1:23119`), `dataDir` (छोड़ने पर स्वतः पहचाना जाता है), `timeoutMs` (`10000`), और `maxResults` (`25`, सीमा `1–100`) शामिल हैं। पूर्ण स्कीमा के लिए [docs/configuration.md](docs/configuration.md) देखें।

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **सख्ती से केवल-पठन**: Zotero के लिए कोई लेखन पथ नहीं है; केवल लूपबैक `GET` अनुरोध या `zotero.sqlite` की अस्थायी कॉपी पर `SELECT` क्वेरी करता है।
- **केवल-लूपबैक नेटवर्क**: `localApiUrl` स्थानीय लूपबैक एक्सेस तक सीमित है; किसी बाहरी क्लाउड API या Zotero वेब सिंक एंडपॉइंट से संपर्क नहीं किया जाता।
- **कोई PDF डाउनलोड नहीं**: कभी रिमोट फ़ाइलें नहीं लाता; स्थानीय अटैचमेंट पथ लौटाए जाते हैं ताकि `dsh-doc-anchor` उन्हें स्थानीय रूप से इंडेक्स और एंकर कर सके।
- **अस्थायी कॉपी सफ़ाई**: `sqlite` मोड पर जाने पर, क्वेरी के तुरंत बाद अस्थायी डेटाबेस कॉपी हटा दी जाती है।

## संगतता

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `^22.19.0 || >=24.9.0` (फ़ॉलबैक मोड के लिए अंतर्निहित `node:sqlite`)
- **Peer निर्भरताएँ**: `dsh-research-core ^0.1.0`, `@deepseek-ai/cordis`, `@deepseek-ai/schemastery`
- **रनटाइम निर्भरताएँ**: कोई नहीं (शून्य निर्भरताएँ)

## एक्सटेंशन और उन्नत उपयोग

- **`dsh-doc-anchor` के साथ जोड़ें**: पृष्ठ/स्पैन एंकरिंग के लिए `zotero_item` द्वारा लौटाए गए स्थानीय PDF अटैचमेंट पथ सीधे `dsh-doc-anchor` को पास करें।
- **`dsh-claim-verify` और `dsh-sr-ledger` के साथ जोड़ें**: दावा ऑडिट और व्यवस्थित समीक्षाओं में सत्यापित ग्रंथसूची साक्ष्य देने के लिए `zotero_to_rep` के माध्यम से Zotero प्रविष्टियाँ पंजीकृत करें।

## अक्सर पूछे जाने वाले प्रश्न

**क्या `dsh-zotero-bridge` मेरे लाइव `zotero.sqlite` डेटाबेस को ख़राब या लॉक कर सकता है?**
नहीं। `local-api` मोड में यह केवल Zotero के Local API को केवल-पठन `GET` अनुरोध भेजता है; `sqlite` फ़ॉलबैक मोड में यह `zotero.sqlite` को अस्थायी डायरेक्टरी में कॉपी करता है, कॉपी से क्वेरी करता है और बाद में उसे हटा देता है।

**क्या यह Zotero डेस्कटॉप बंद होने पर भी काम करता है?**
हाँ। जब Local API अनुपलब्ध होता है, तो प्लगइन स्वतः आपकी Zotero डेटा डायरेक्टरी से `zotero.sqlite` की अस्थायी कॉपी पढ़ने पर स्विच हो जाता है।

**क्या यह Zotero Cloud के साथ सिंक करता है या PDF डाउनलोड करता है?**
नहीं। यह सख्ती से स्थानीय रूप से चलता है और कभी क्लाउड सिंक या रिमोट PDF डाउनलोड ट्रिगर नहीं करता।

## इकोसिस्टम और इंटरऑपरेबिलिटी

`dsh-zotero-bridge` स्थानीय Zotero लाइब्रेरी को `dsh-research-core`, `dsh-doc-anchor`, `dsh-claim-verify`, `dsh-sr-ledger`, और `dsh-research-report` से जोड़ता है। [docs/family.md](docs/family.md) में संपूर्ण PerryLink कैटलॉग ब्राउज़ करें।

## विकास और लाइसेंस

```bash
pnpm install
pnpm test
pnpm run build
```

[Apache-2.0](LICENSE) लाइसेंस के तहत लाइसेंस प्राप्त।

<!-- automd:footer -->
<!-- /automd:footer -->
