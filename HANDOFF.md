# HANDOFF — my-camtool (2026-12-03)

## Goal
Personal offline PWA field camera helper for **Sony a7C II (ILCE-7CM2) + Tamron 35-100mm F/2.8 Di III VXD (A078) + H&Y HD NOVA 가변 ND3-32 + CPL 슬림 (67mm)**, tailored to natural-light portrait and travel photography/video (`S-Log3` default, photo ≈ video).

## Source of truth
- `gear.json` — camera, lens, and H&Y VND+CPL filter specs with official source URLs (`Calc.DEFAULT_GEAR` must match verbatim)
- `FEATURES.md` — core tabs A–E specification (Korean)
- `MY_GEAR.md` — owner gear & field habits (natural light only, H&Y VND 3–32 + CPL, S-Log3 min ISO 800, photo/video equal weight)
- `RUBRIC.md` — quality & accuracy rubric (`85+` and all `node tests.js` pass)
- `REVIEW.md` — Round 1, Opus 검토, Round 2, Round 3 (`MY_GEAR.md`), and Opus Final Polish (Items 1–11)

## Current State
- **Tabs A–E + Round 3 (`MY_GEAR.md`) + Final Polish (Items 1–11)** completed and documented in `REVIEW.md`.
- **Feature #2 — ☀️ 태양 · 골든아워 · CPL 90° (`#a-sub-sun`)**: 100% offline NOAA solar engine (`TRAVEL_CITIES`, `solarPosition`, `solarEventsForDate`, `evaluateSunAndCpl`, `classifyFacingRelativeToSun`), SVG compass, GPS / `DeviceOrientationEvent` heading support (cleaned up on view/tab/visibility change), and 1-tap Tab C EV handoff.
- **Feature #3 — 🖼️ a7C II 사진 분석 코치 (`#a-sub-coach`)**: 100% offline binary JPEG APP1 EXIF parser (`parseJpegExif` supporting `II`/`MM`, `ILCE-7CM2`, REI ISO, signed EV bias) + client-side canvas pixel telemetry (`analyzePhotoPixels`) + official a7C II Creative Look bounds (`CREATIVE_LOOKS`, `CREATIVE_LOOK_LIMITS`, Fade/Clarity >= 0) + matched 24p/30p/60p H&Y VND video recommendation (`analyzePhotoAndRecommend`) and 1-tap A/C tab handoffs.
- **v12 Radical 3-Tab Simplification & Offline Sony `.ARW` Support**:
  - Replaced the 5-tab + Home + 3-level nested subtab layout with **3 ultra-clean bottom tabs**: **`세팅`** (`영상 24p` / `둘다 선명` / `역광 · 하늘` + quick presets), **`사진 코치`** (1-screen `.ARW` + `.JPG` analysis, shrunk from `1,941px` to `772px`), and **`태양 · 도구`** (compact side-by-side compass + schedule, with manual Exposure/DoF/FOV calculators & Korean gear specs neatly tucked in collapsible drawers).
  - Added 100% offline **Sony `.ARW` (TIFF RAW)** parser (`Calc.parsePhotoContainer` + `parseTiffExifAt`) extracting EXIF + embedded JPEG preview from the first 4MB slice in `<0.1s` (verified on real `DSC01296.ARW` 43.7MB and `DSC00886.JPG` 2.15MB), mapped Sony Highlight-weighted metering (`255`), and fixed stale preview retention on failed uploads.
  - Kept Optical Obsidian (`#080A0F`) + Cool Sapphire Liquid Glass (`#BAE6FD`/`#F8FAFC`), sliding glass pills (`.seg-thumb`/`.nav-thumb`), 1-tap Reset+Undo toast, custom presets, and `0px` layout shift across all clicks.
- **PWA Assets**: `manifest.webmanifest` (`#080A0F`), `icon.svg`, `apple-touch-icon.png` (180×180), `icon-192.png` (192×192), `icon-512.png` (512×512), `sw.js` (`CACHE_NAME = 'my-camtool-v12'`, Network-First + offline cache fallback).
- **Verification**:
  - `node tests.js`: **295 passed, 0 failed** (including Sony `.ARW` TIFF container + embedded JPEG preview + metering `255` tests).
  - **Live 375×812 & 667×375**: real `DSC01296.ARW` + `DSC00886.JPG` both analyzed offline in browser (`772px` single-screen height), `0px` layout shifts across all calculator clicks, `0px` overflow in portrait & landscape, `0` console errors.

## How to run & deploy
- **Tests**: `node tests.js`
- **Local preview**: `python3 -m http.server 5178 --bind 127.0.0.1` → `http://127.0.0.1:5178/`
- **iPhone Offline PWA (GitHub Pages HTTPS)**: `https://qkrkwl1005.github.io/my-camtool/`
