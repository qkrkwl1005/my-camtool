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
- **UI & Craft Overhaul (`v11` — Sapphire Optical Liquid Glass + Tactile Motion + Reset/Undo + Custom Presets)**:
  - Upgraded from `v10` (84/100 · Impeccable 33/40) to `v11` (**92/100 · Impeccable 36.7/40**, up from real `v9` re-audit **54/100**).
  - **Color & Glass**: Optical Obsidian (`#080A0F`) + Cool Sapphire Lens-Coating Ambient Glass (`#BAE6FD` + `#F8FAFC`, 0% orange/yellow) with multi-layer Liquid Glass specular rims and `prefers-reduced-motion` / `prefers-reduced-transparency` / `prefers-contrast: more` support.
  - **Tactile Motion (`0px` shift preserved)**: Sliding Liquid Glass pills (`.seg-thumb` & `.nav-thumb`), live luminous slider track fill (`--slider-pct`), GPU `scaleX` DR bar transitions, animated DoF sharpness band & distance markers, subtle readout settle pulse, and floating glass toast (`#app-toast`).
  - **Field Features (`gear.json` & `calc.js` untouched)**: 1-tap Reset + Undo (`#btn-reset-tab`), Custom User Presets (`#btn-save-preset` + Home `#home-user-presets`, `localStorage` max 6 with delete+undo), Tab B smart subject/background distance guardrail, Coach post-upload 2-tab split (`사진 · 룩` | `영상 24p · VND`), handoff toasts, and Tab E Korean S-Log3 min ISO localization.
- **PWA Assets**: `manifest.webmanifest` (`#080A0F`), `icon.svg`, `apple-touch-icon.png` (180×180), `icon-192.png` (192×192), `icon-512.png` (512×512), `sw.js` (`CACHE_NAME = 'my-camtool-v11'`, Network-First + offline cache fallback).
- **Verification**:
  - `node tests.js`: **289 passed, 0 failed**.
  - **Live 375×812 & 667×375 landscape**: **0 layout shifts (`maxShiftPx: 0px`)** across 98 settled calculator clicks, `0px` overflow in portrait & landscape, `minBtnHeight >= 44px`, toast/reset+undo/custom-preset/guardrail/Korean-Tab-E all verified live.

## How to run & deploy
- **Tests**: `node tests.js`
- **Local preview**: `python3 -m http.server 5178 --bind 127.0.0.1` → `http://127.0.0.1:5178/`
- **iPhone Offline PWA (GitHub Pages HTTPS)**: `https://qkrkwl1005.github.io/my-camtool/`
