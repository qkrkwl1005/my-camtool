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
- **UI Overhaul (`v10` — Monochrome Titanium + iOS Liquid Glass + Zero-Shift Architecture)**:
  - Conducted 116-button exhaustive click audit at 375×812 (found `v9` had 79 layout shifts up to ±471px, 850px Tab C readout bloat, 4 clipped Home preset cards, harsh `#FFD60A` yellow/orange palette, and stale cache-first SW).
  - Replaced yellow/orange with monochrome titanium (`#0B0C0E` + pure `#F5F6F8` active pills + frosted Liquid Glass chrome + restrained `#5EEAD4`/`#93C5FD`/`#FB7185` indicators).
  - Locked every calculator tab's top readout card to a strict fixed height and moved warnings/alternatives/details into collapsed `.details-stack` drawers below controls, achieving **0 layout shifts across all 116 button clicks (`maxShiftPx: 0px`)**; replaced cut-off horizontal chip strips with aligned CSS grids; moved `#d-exp-movie-opts` below inputs.
  - Audited directly against `impeccable` (`craft-floor.md`, `operate.md`, `critique-rubric.md`), `ui-ux-pro-max` (`pro-rules.md`, `liquid-glass`), and `taste-skill`: removed AI eyebrow kickers, raised contrast ≥4.5:1, added `prefers-reduced-motion` + `prefers-reduced-transparency` + `aria-current="page"`, and switched `sw.js` (`my-camtool-v10`) to Network-First with offline cache fallback.
  - Honest calibrated score in `REVIEW.md` Round 6: **Impeccable 33/40 · Overall UX/Craft 84/100** (up from real `v9` re-audit **54/100**).
- **PWA Assets**: `manifest.webmanifest` (`#0B0C0E`), `icon.svg`, `apple-touch-icon.png` (180×180), `icon-192.png` (192×192), `icon-512.png` (512×512), `sw.js` (`CACHE_NAME = 'my-camtool-v10'`, Network-First + offline cache fallback).
- **Verification**:
  - `node tests.js`: **289 passed, 0 failed**.
  - **Live 375×812 & 667×375 landscape**: **116/116 clicks `0px` shift**, `0px` overflow in portrait & landscape, `minBtnHeight >= 44px`, `homeClearancePx = 102px`, `0` clipped Home presets, `0` console errors.

## How to run & deploy
- **Tests**: `node tests.js`
- **Local preview**: `python3 -m http.server 5178 --bind 127.0.0.1` → `http://127.0.0.1:5178/`
- **iPhone Offline PWA (GitHub Pages HTTPS)**: `https://qkrkwl1005.github.io/my-camtool/`
