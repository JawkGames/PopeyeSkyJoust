# Popeye Sky Joust — Aerial Tag Adventure (JawkGames)

An original 3D aerial sport arcade. Pilot a mechanical gull through harbor skies, flap to gain altitude, tag rival gliders from above, and collect their pennants. The rival is not injured; a tagged glider leaves the round or resets for a champion's remaining tags.

## Complete game
- First 30 arenas preserved, six rotating sky worlds, unlimited generated arenas and recurring champion challenges, increasingly agile clockwork rivals, real momentum, flap cooldown, dive controls, connected suspended perches, wind and sea falls.
- Win an aerial tag by being higher than your opponent. Capture the released pennants; drifting unclaimed pennants return to a safe perch so no round can be soft locked.
- Lives, countdown, checkpoints, stars, score, cargo coins, wardrobe, tutorial, saved progress, 16 in-game languages and adjustable sounds.
- Android/iOS Capacitor projects with separate AdMob apps and rewarded, interstitial and rewarded-interstitial units. Consent-aware SDK, ad-frequency cooldowns, optional rewarded continue and double cargo. Browser ad UI is a local simulation.
- User-owned original 3D sailor head/rig/outfits, new articulated mechanical gulls, sky environments, original procedural music and sound. Original generated icon; feature graphic composed with that icon, unique lettering and layout. Actual gameplay screenshots separate.

## Run
```sh
npm ci
npm run build
npm test
PLAYWRIGHT_BROWSERS_PATH=$PWD/.pw npx playwright-core install chromium
npm run check
node tools/standalone.mjs
```
Run web/index.html over local HTTP or open the offline single-file HTML. Left/right steer, Space/Up/W flap, Down/S dive, E spinach, Escape pause. Mobile touch holds for flap and direction. For native development use `npx cap sync` and official test ads/test devices. Production ad fill, physical phone FPS, signing and store publishing remain unverified; no AAB or store submission performed. Verify content rights and platform conditions before release.

## Jawk Games — UI / ses ve AAB öncesi kontrol
- Mevcut kapak yükleme ilerledikçe soldan sağa renklenir. Web: sağ üst tam ekran / O; destekleyen tarayıcıda portre kilidi. Native: sistem çubukları gizlenir, iOS ana ekran çizgisi otomatik gizlenir.
- Ses ayarı: müzik + efekt → yalnız efekt → sessiz → ilk durum. Seçim kayıtlıdır. Arka plana geçince, odak kaybolunca veya tam ekran reklamdayken ses üretilmez.
- Oyun içi arayüz, öğretici, mesaj ve dünya adları şu 16 dile göre uyarlanmıştır; AAB öncesi cihazda doğrulanmalı: en-US, tr-TR, es-ES, fr-FR, de-DE, pt-BR, ru-RU, id, vi, ja-JP, zh-CN, ko-KR, hi-IN, ar, bn-BD, ur. Dil seçimi açılır liste; kostüm ve martı özel adları sabittir. Popeye adı değişmez.
- Sesler mevcut projedeki özgün prosedürel efekt ve müzik kodudur (`src/audio.js`); yeni ses/görsel varlığı eklenmedi. Mağaza yayını veya AAB işlemi yapılmadı.

## v1.1.0 — Road/Marble-inspired endless sky update
- First 30 arena mechanics/layouts retained; subsequent arenas are deterministic, varied and indefinitely playable. Rival speed and count approach a tested ceiling, extra goals have sufficient proportional time, and all flags return to the home perch. Dive now drops through raised perches; the lowest berth remains safe.
- Road's Lilita One (OFL copied with font) and bright navy-outlined, cream/gold/green interface. The live rig and mechanical gull appear in the title and wardrobe, rather than a small framed poster. Top sound control cycles three states; language picker includes all 16 locales. Larger left/right and flap/dive thumb controls and native keyboard hint hiding. Brighter skies, painted docks, signal flags, striped lighthouse and animated rider posture.
- 10 suits and 8 gull paint designs, equip preview. Legacy costume IDs, coins, stars, score and heart upgrades migrate. Paid items have a coin or optional earned rewarded-ad path; a few explicitly marked styles have a rewarded-ad path only.
- Six optional permanent flight skills: hearts, pennant collection range, spinach stock, steering response, time, first rival-hit shield. Coin purchases or three earned rewarded videos. Daily lucky chest has one free draw plus at most six optional rewarded draws (coins, outfit/paint progress, skill progress). Existing earned continuation (two per attempt) and double cargo retained, plus one optional +1 spinach per pause/run. Ads never required to advance; native IDs, consent and interstitial cooldowns unchanged. Web simulation remains explicitly labeled and separate from real ads.
- No Android/iOS release workflow, AAB, APK or store submission executed. Real-device ads and FPS still unverified. User manual gameplay check remains with the user.

## v1.1.1 — Native ad recovery
- An unresponsive native ad releases gameplay after 150 seconds, with no reward granted. Uncertain callbacks quarantine only that ad type until the app is restarted; late callbacks cannot grant another action. Normal SDK reward plus dismissal still grants exactly once. Consent is refreshed when privacy options are changed. No new ad units or gameplay changes. Mock tests cover normal rewards, missing SDK responses, late callbacks, rejected/synchronous calls, and consent. Native-device ad fill remains unverified.
