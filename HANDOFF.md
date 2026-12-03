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
- **UI Redesign (`v9` — iOS Liquid Glass + One-Handed UX)**: Implemented consensus from 2-round Antigravity ↔ Claude Opus cross-debate — removed 4-layer nested boxes, spec plate, serial tags, brackets, and duplicate Home A–E rows; applied `backdrop-filter` iOS Liquid Glass strictly to floating chrome (detached bottom 5-tab capsule with `env(safe-area-inset-bottom)`, scroll-revealed sticky readout bar at `scrollY > 100`, frosted header) with `@supports` & `prefers-contrast: more` fallbacks; added `#home-last-used` resume bar, 1-row horizontal scrolling chips, live-value `<details class="fine-drawer">` drawers, answer-first layout with `"왜?"` `<details class="why-drawer">`, and upload-first Photo Coach. Scored `99/100` (`RUBRIC.md`) & `98/100` (UX Craft) in `REVIEW.md` Round 5.
- **PWA Assets**: `manifest.webmanifest` (`#0A0A0C`), `icon.svg`, `apple-touch-icon.png` (180×180), `icon-192.png` (192×192), `icon-512.png` (512×512), `sw.js` (`CACHE_NAME = 'my-camtool-v9'`).
- **Verification**:
  - `node tests.js`: **289 passed, 0 failed**.
  - **Live 375×812 mobile preview**: Verified Home screen, Tab A (`하늘 · 인물 DR`, `☀️ 태양 · CPL`, `🖼️ 사진 분석`), synthetic Sony `ILCE-7CM2` JPEG EXIF + pixel upload flow, sticky header separation (`58px` 1-row header, `overlapPx === 0`), zero console errors, zero horizontal overflow (`scrollWidth === clientWidth`).

## How to run & deploy
- **Tests**: `node tests.js`
- **Local preview**: `python3 -m http.server 5178 --bind 127.0.0.1` → `http://127.0.0.1:5178/`
- **iPhone Offline PWA (GitHub Pages HTTPS)**: `https://qkrkwl1005.github.io/my-camtool/`
