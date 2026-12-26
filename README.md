# Popeye Sky Joust — Aerial Tag Adventure (JawkGames)

An original 3D aerial sport arcade. Pilot a mechanical gull through harbor skies, flap to gain altitude, tag rival gliders from above, and collect their pennants. The rival is not injured; a tagged glider leaves the round or resets for a champion's remaining tags.

## Complete game
- 30 arenas across six sky worlds, six champion challenges, increasingly agile clockwork rivals, real momentum, flap cooldown, dive controls, connected suspended perches, wind and sea falls.
- Win an aerial tag by being higher than your opponent. Capture the released pennants; drifting unclaimed pennants return to a safe perch so no round can be soft locked.
- Lives, countdown, checkpoints, stars, score, cargo coins, wardrobe, tutorial, saved progress, English/Turkish and adjustable sounds.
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
- **AAB almadan önce** tüm oyun içi arayüz, öğretici, mesaj ve açıklamalar şu 16 dile çevrilip test edilecek: en-US, tr-TR, es-ES, fr-FR, de-DE, pt-BR, ru-RU, id, vi, ja-JP, zh-CN, ko-KR, hi-IN, ar, bn-BD, ur. Bu güncellemede çeviri yapılmadı. Dil seçimi açılır liste; mevcut İngilizce/Türkçe korunur. Popeye adı değişmez.
- Sesler mevcut projedeki özgün prosedürel efekt ve müzik kodudur (`src/audio.js`); yeni ses/görsel varlığı eklenmedi. Mağaza yayını veya AAB işlemi yapılmadı.
