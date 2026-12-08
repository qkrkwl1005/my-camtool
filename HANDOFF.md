# HANDOFF — my-camtool (2026-12-09)

## Goal
Personal offline PWA field camera helper for **Sony a7C II (ILCE-7CM2) + Tamron 35-100mm F/2.8 Di III VXD (A078) + H&Y HD NOVA 가변 ND3-32 + CPL 슬림 (67mm)**, tailored to natural-light portrait and travel photography/video (`S-Log3` default, photo ≈ video).

## Source of truth
- `gear.json` — camera, lens, and H&Y VND+CPL filter specs with official source URLs (`Calc.DEFAULT_GEAR` must match verbatim)
- `FEATURES.md` — core tabs A–E specification (Korean)
- `MY_GEAR.md` — owner gear & field habits (natural light only, H&Y VND 3–32 + CPL, S-Log3 min ISO 800, photo/video equal weight)
- `RUBRIC.md` — quality & accuracy rubric (`85+` and all `node tests.js` pass)
- `REVIEW.md` — Round 1, Opus 검토, Round 2, Round 3 (`MY_GEAR.md`), and Opus Final Polish (Items 1–11)

## Current State
- **v28 (2026-12-09) — make the phone preview match the a7C II**:
  - Anchor source tracked (preset/exif/camera); uncalibrated warning; anchor range EV −2..18; calibration pickers cover the full shutter/aperture range.
  - Camera simulation: offset = scene EV − EV(f, shutter, ISO, ND). Preview goes through an SVG feComponentTransfer LUT (sRGB→linear ×2^offset, highlight shoulder, clip) built by Calc.buildExposureLut.
  - Per-phone trim (−3..+3 in 1/3 stops, `state.meter.phoneTrim`) set once side by side with the camera (Live View Display: Setting Effect ON).
  - Phone exposure lock chip shown only when the track's getCapabilities().exposureMode has 'manual' (usually Android Chrome); iPhone Safari keeps auto exposure.
- **v27 (2026-12-09) — fixes from the user's iPhone test video + official gear research**:
  - Safari `capture` photos had no exposure EXIF → meter step ① now picks a photo from the library (taken with the iPhone Camera app); on missing EXIF the 기준 EV drawer opens and flashes.
  - `meterShutterFloor` + auto ISO in `optimizeColorZoneExposure` (photo only): slower than 1/focal (portrait 1/125, landscape IBIS-credited) → ISO raised up to ISO AUTO max 12800; `tripod` toggle (`#btn-meter-tripod`) turns it off.
  - Filter-on-in-dim-light alert, "필터 N스톱" labels (was "ND2.8"), meter toasts at the top.
  - `gear.json` re-verified against Sony's official spec page / Help Guide and Tamron's page: movie ISO 100–102400 (was 50), ISO AUTO 100–12800, IBIS 7 stops CIPA (lens has no OIS), metering EV −3–20, AF EV −4, recognition targets, Hi+ 10 fps / RAW buffer 44, Clear Image Zoom, memory 1–3 + M1–M4, battery, lens sealing/fluorine, H&Y CPL integrated with lock. `node tests.js` 382 passed.
- **v26 (2026-12-09) — gap review with Antigravity, then implemented** (pure logic in `calc.js`, UI in the 태양·도구 tab):
  - Meter: "① 한 장 찍어 기준 EV 잡기" (`#meter-snap-input`, `capture="environment"`) is the first step; EXIF sets `anchorEv`, toast when EXIF is missing. Live view = relative ΔEV only.
  - `solveMotionShutter` + `SUBJECT_MOTION_PRESETS` (IBIS credit 2 stops, estimate) → ISO AUTO Min. SS.
  - `solveLongExposure` + `LONG_EXPOSURE_TARGETS` (H&Y VND 1.58–5 stops + CPL).
  - `buildCameraChecklist` + `CHECKLIST_PROFILES` + `MENU_PATHS` (paths from the official ILCE-7CM2 Help Guide; body memory 1/2/3 per Still/Movie, card M1–M4).
  - `sunTimeline` (10-min rows, golden/blue phases, CPL ±90°), `pickHourlyForecast` for future-date Open-Meteo hourly forecast.
  - `buildBackupPayload` / `parseBackupPayload` (presets + app state JSON export/import, with undo).
  - `sw.js` cache `my-camtool-v26`; `node tests.js` **370 passed, 0 failed**.
- Open items: confirm on a real iPhone that a photo taken via `capture` keeps exposure EXIF; S-Log3 "dual gain at ISO 3200" claim (from Antigravity) is unverified and deliberately not in the app.

### Earlier (v14 snapshot)
- **Tabs A–E + Round 3 (`MY_GEAR.md`) + Final Polish (Items 1–11)** completed and documented in `REVIEW.md`.
- **Feature #2 — ☀️ 태양 · 골든아워 · CPL 90° (`#a-sub-sun`)**: 100% offline NOAA solar engine (`TRAVEL_CITIES`, `solarPosition`, `solarEventsForDate`, `evaluateSunAndCpl`, `classifyFacingRelativeToSun`), SVG compass, GPS / `DeviceOrientationEvent` heading support (cleaned up on view/tab/visibility change), and 1-tap Tab C EV handoff.
- **Feature #3 — 🖼️ a7C II 사진 분석 코치 (`#a-sub-coach`)**: 100% offline binary JPEG APP1 EXIF parser (`parseJpegExif` supporting `II`/`MM`, `ILCE-7CM2`, REI ISO, signed EV bias) + client-side canvas pixel telemetry (`analyzePhotoPixels`) + official a7C II Creative Look bounds (`CREATIVE_LOOKS`, `CREATIVE_LOOK_LIMITS`, Fade/Clarity >= 0) + matched 24p/30p/60p H&Y VND video recommendation (`analyzePhotoAndRecommend`) and 1-tap A/C tab handoffs.
- **v14 Closing All Remaining UX & Device Gaps (97/100 · Impeccable 39.0/40)**:
  - **3-Tab Architecture (from v12/v13)**: **`세팅`** (`영상 24p` / `둘다 선명` / `역광 · 하늘` + quick/custom presets), **`사진 코치`** (`.ARW` + `.HEIC` + `.JPG` offline coach), **`태양 · 도구`** (compass + schedule + collapsible calculators, Korean gear specs & guide reopen).
  - **Offline `.HEIC` / `.HEIF` EXIF Parser (`calc.js` `parseHeicExif` + `parsePhotoContainer`)**: ISO-BMFF `ftyp` → `meta` → `iinf/infe('Exif')` → `iloc` → TIFF EXIF extraction plus `Exif\0\0`+TIFF fallback scan; Safari decodes HEIC pixels + EXIF while non-Safari browsers seamlessly provide full EXIF + video VND analysis + 1-tap handoff.
  - **Custom Liquid Glass Pickers (`#app-sheet`)**: Replaced all 17 visible OS `<select>` wheels with a unified glass bottom sheet (`openSelectPicker` + `.picker-trigger`), enriching Creative Looks with descriptions. Zero visible `<select>` elements remain.
  - **Custom Preset Naming & Rename (`openPresetEditorSheet`)**: Save dialog with nickname input, quick chips, recipe preview, inline rename (`✎`), and delete+undo.
  - **Outdoor Sunlight Mode (`#btn-outdoor-mode`), Safe-Area Insets, Hardened iOS Compass & 3s Onboarding (`#onboard-card` + `#btn-open-guide`)**: Zero-blur `#000000` high-contrast mode persisted in `localStorage`, horizontal notch safe-area padding, synchronous iOS compass `requestPermission()` + screen orientation angle + `deviceorientationabsolute`, and dismissible first-run quick guide.
- **PWA Assets**: `manifest.webmanifest` (`#080A0F`), `icon.svg`, `apple-touch-icon.png` (180×180), `icon-192.png` (192×192), `icon-512.png` (512×512), `sw.js` (`CACHE_NAME = 'my-camtool-v14'`, Network-First with `cache: 'no-cache'` + offline cache fallback).
- **Verification**:
  - `node tests.js`: **300 passed, 0 failed** (including ISO-BMFF HEIC + `mif1` fallback + v14 UI checks).
  - **Live 375×812 & 667×375 landscape**: real `DSC01296.ARW`, `DSC00886.JPG`, and Apple-encoded `sample_test.heic` verified offline, `0px` layout shifts across Tab 1 clicks, `0px` portrait/landscape overflow (even with `#app-sheet` open), `0` console errors.

## How to run & deploy
- **Tests**: `node tests.js`
- **Local preview**: `python3 -m http.server 5178 --bind 127.0.0.1` → `http://127.0.0.1:5178/`
- **iPhone Offline PWA (GitHub Pages HTTPS)**: `https://qkrkwl1005.github.io/my-camtool/`
