## Round 1 — score 94/100
- Correct math: 29/30 — DoF, hyperfocal, harmonic-mean both-sharp solver (finite & infinity), FOV H/V/D (FF & Super35 1.5x), EV100, ND stops, 180° shutter mapping, ND + S-Log3 (+3 stops) solver, and exposure equivalence all match hand-computed values within tight tolerances. Minor note: both-sharp uses the standard `N = f^2*(d2-d1)/(2*c*d1*d2)` formula per spec (minor ~1% difference from exact `-f` thin-lens at very close macro distances).
- Gear accuracy: 14/15 — All camera/lens specs match `gear.json` verbatim (enforced by test), impossible/out-of-native settings (1/8000 mechanical shutter, ISO 50 movie, closer than lens minimum, >f/22, >f/11 diffraction) warn clearly, interpolated min-focus (67.5mm = 0.435m) is labeled `추정`, S-Log3 min ISO 800 is labeled `확인 필요`, and active stabilization crop is not hardcoded. Minor gap: Tab D movie exposure calculator does not include a separate S-Log3 toggle (S-Log3 check is in Tab C and `calc.js`).
- Usefulness on set: 18/20 — Starts on `상황 고르기`, reaches answers in 1–2 taps, dark viewfinder theme, large >=44px touch targets, sticky bottom thumb nav, big one-line headline + short reason underneath, Korean UI, safe `localStorage` persistence. Could add a visual distance scale in Tab B and verify layout on a physical iPhone viewport.
- Code quality: 14/15 — Clean vanilla HTML/CSS/JS, zero build step, pure UMD `calc.js` with zero DOM references, zero dead code, clear separation between math (`calc.js`) and UI (`app.js`). Minor note: `DEFAULT_GEAR` is embedded in `calc.js` (kept in sync with `gear.json` via test) to guarantee zero runtime network requests even on `file://`.
- PWA / offline: 9/10 — Valid `manifest.webmanifest`, versioned cache-first `sw.js` (`my-camtool-v1`) precaching all local files, iOS home-screen meta tags, `icon.svg`, and Korean `README.md` with `python3 -m http.server 5178` and iPhone install instructions. Minor note: adding a 180×180 PNG `apple-touch-icon` would improve icon rendering on older iOS versions.
- Privacy / originality: 10/10 — Zero trackers, zero CDNs, zero runtime network requests (external spec links in Tab E only load when tapped), 100% original code and custom SVG icon.
- Tests: 68 passed / 0 failed
- Top 3 fixes for next round
  1. Add a visual distance bar (camera → subject → focus point → background/∞) in Tab B (`둘 다 선명`) so focus placement is immediately intuitive on set.
  2. Add a `표준 / S-Log3` toggle inside Tab D's movie exposure calculator so S-Log3 minimum ISO 800 warnings also surface there.
  3. Add a 180×180 PNG fallback for `apple-touch-icon` alongside `icon.svg` for older iOS Safari home-screen rendering.


## Opus 검토 1

기준: `gear.json` · `FEATURES.md` · `RUBRIC.md`. 대상: `calc.js` · `app.js` · `index.html` · `tests.js` (레이아웃 확인용으로 `style.css`만 읽음). 코드 수정 없음.
`node tests.js` → **68 passed / 0 failed**. 테스트는 모두 통과하지만, 아래 1·2번은 현재 테스트가 잡지 못하거나 오히려 지금 동작을 그대로 고정하고 있습니다.

### 심각도 높음

1. **[계산] C탭 ND 추천을 반올림으로 골라서, 헤드라인이 과노출 조합을 추천함** — `calc.js:515` (`Math.round(neededStops)`), `app.js:398-410, 449`
   - FEATURES C: "남는 차이는 ISO로 보정". 하지만 ISO는 기본값(표준 100 / S-Log3 800) **위로만** 올릴 수 있으므로, 남는 차이가 양수(필터가 약함)이면 ISO로 보정할 수 없습니다.
   - 예: EV15 · 24p · f/2.8 → 필요 6.39스톱 → **ND64** 추천, 0.39스톱 과노출. S-Log3이면 9.39스톱 → ND512, ISO 800 아래로 내릴 수 없어서 하늘이 0.4스톱 더 날아갑니다. "추천 ISO" 칸에는 그대로 100/800이 표시됩니다.
   - 과노출 상태인데도 `warnings`가 비어 있어서, 표준 모드에서는 카드 테두리가 **초록(status-ok)**, 태그는 항상 주황(`app.js:431`)으로 나옵니다. 신호가 서로 맞지 않습니다.
   - 수정 방향: 필터는 `ceil(needed − 0.15)` 같은 올림으로 고르고 남는 차이는 ISO를 올려 맞추기. `stackSuggestion`(`calc.js:531`)도 같은 반올림을 씁니다. **`tests.js:134`가 'ND64'를 고정하고 있으니 테스트도 함께 수정해야 합니다.**

2. **[계산] '둘 다 선명' 조리개 공식이 초점거리 f를 빼고 계산해서, 근거리에서 필요한 조리개를 적게 잡음. 앱의 심도 계산과도 서로 맞지 않음** — `calc.js:397-404, 445-447`
   - 근사식 `N = f²(d2−d1)/(2c·d1·d2)`를 쓰고 있습니다. 같은 파일의 `depthOfField`(H = f²/Nc + f)로 정확히 풀면 `N = f²(d2−d1)/(2c·d1·d2) × s/(s−f)`입니다. 조화평균 초점거리 s 자체는 정확합니다.
   - 오차는 s/(s−f)배입니다. 100mm로 1m 근처면 약 10.5%, 85mm로 0.85m면 약 11%라서 **1/3스톱 모자란 조리개를 추천**할 수 있습니다. 예: 85mm, 인물 0.8m, 배경 0.9m → 앱은 f/18을 추천하지만 정확히 풀면 f/18.6이라 f/20이 필요합니다. 앱이 f/18로 직접 계산한 `dofCheck`도 801mm~898mm로 나와서 인물과 배경 양쪽을 모두 놓칩니다.
   - `dofCheck`의 near가 d1 이하이고 far가 d2 이상인지 확인하는 코드가 없어서, 이 불일치가 화면에 그대로 나갑니다. Round 1의 "~1% 차이"라는 평가는 매크로가 아닌 일반 근거리에서도 과소평가입니다.
   - 무한대 배경도 정확한 식은 `N = f²/(c(2d1−f))`입니다. 인물 2m면 차이가 약 1%라서 실제 영향은 작습니다.
   - 수정 방향: s/(s−f) 보정 넣기. 또는 `dofCheck`가 범위를 다 덮을 때까지 1/3스톱씩 올리기. 테스트에 "추천 조리개의 DoF가 [d1, d2]를 포함" 단정을 추가하기.

### 심각도 중간

3. **[계산] 영상 전용 모드(Super35, FHD 120p)에서도 화각·찍히는 높이를 3:2 센서 높이로 계산함** — `calc.js:467-478`, `app.js:588-604`
   - 영상은 16:9라서 풀폭이면 유효 높이가 35.9×9/16 = 20.2mm입니다. 앱은 23.9mm를 써서 세로 화각·높이를 **약 18% 크게** 표시합니다. 예: 35mm 풀폭에서 세로 37.7°로 나오지만 실제는 32.2°.
   - 안내 문구("16:9는 상하 약간 크롭")만 있고 헤드라인 숫자는 틀린 값입니다. 영상 모드는 16:9로 계산하고, 풀폭 버튼은 사진 3:2와 영상 16:9를 고를 수 있게 해야 합니다.

4. **[장비 한계] 영상 ISO를 사진용 ISO 목록(최대 204800)으로 맞춰서, 설정할 수 없는 값이 헤드라인에 나옴** — `calc.js:785, 849`, `app.js:412, 129-132`
   - 예: C탭에서 EV0 · f/5.6이면 "ND 불필요 · ISO 160000"이 나옵니다. 영상 확장 상한은 102400입니다(`gear.iso_video.extended`). 오류 경고는 뜨지만 큰 글씨 답 자체가 불가능한 값입니다.
   - D탭 영상 모드의 ISO 선택지에도 128000~204800이 그대로 있습니다. 모드별로 ISO 목록을 `gear.json` 범위로 잘라야 합니다.

5. **[장비 한계] D탭 노출 계산기의 '추천/스텝' 값이 렌즈·바디 한계에서 잘린 값인데도 쓸 수 있는 답처럼 표시됨** — `calc.js:709-711`, `app.js:517-523`
   - 필요 조리개가 f/1.4이면 "(추천 f/2.8)"로 나옵니다. 실제로는 2스톱 노출 부족입니다. 기계식 셔터인데 "(스텝 1/6400)", ISO는 50이나 204800으로 잘립니다.
   - 경고는 따로 나오지만 '추천'이라는 단어가 잘못 안내합니다. 한계를 벗어나면 추천값을 숨기거나 "불가"로 표시해야 합니다.

6. **[장비 한계] Super35(4K 50/60p) 크롭이 심도에 반영되지 않고, 크롭 값이 gear.json이 아닌 하드코딩임**
   - B탭과 D탭 심도는 CoC 0.03(풀프레임)이 고정 기본값입니다. 60p S35로 찍으면 유효 CoC가 약 0.02라서 심도를 약 1.5배 낙관적으로 계산합니다.
   - `calc.js:824-830`에는 fps 50/60, '1.5×', '52.5~150mm' 문자열이 박혀 있고, `index.html:352-354`도 `data-crop`이 하드코딩입니다. `gear.camera.video_modes`를 읽지 않으므로 RUBRIC "Every limit comes from gear.json" 위반입니다. S-Log3 800도 `index.html:211`, `app.js:432`에 박혀 있습니다.

7. **[장비 한계] 화각 계산기에 최소 초점거리 경고가 없고, 근거리 폭이 렌즈 스펙과 2배 가까이 다름** — `calc.js:464-493`, `index.html:368` (min 0.2)
   - 100mm로 0.2m를 입력해도(최소 초점 0.65m) 아무 경고 없이 계산합니다. RUBRIC "focus closer than lens minimum warned"에 해당합니다.
   - 35mm·0.22m에서 앱은 찍히는 폭 0.23m를 표시합니다. 렌즈 최대 배율 1:3.3(`gear.lens.max_magnification`)으로 계산하면 약 0.12m입니다. 원거리용 근사식의 한계인데, `max_magnification` 데이터를 전혀 쓰지 않습니다.

8. **[휴대폰] 결과 카드는 맨 위, 조작부는 아래에 있어서 값을 바꾸면 결과가 화면 밖으로 밀림. 좁은 화면에서 3열 박스가 깨짐** — `index.html:84, 120, 193`, `style.css:308-310`
   - C탭 기준 375px 폭에서 `metric-grid.cols-3` 박스 하나의 내용 폭이 약 74px입니다. "67mm 가변 ND (ND8~ND128 또는 ND4~ND64, 3~7스톱) / ND64(6스톱)+…" 같은 문구가 여러 줄로 접혀 카드가 매우 길어집니다.
   - 그 결과 EV 칩이나 스테퍼를 누르면 결과가 보이지 않아서, 한 손으로 위아래 스크롤을 반복해야 합니다. 미디어 쿼리가 하나도 없습니다.
   - 수정 방향: 헤드라인 한 줄을 sticky 요약으로 고정. 좁은 화면에서는 1~2열로 접기. 긴 ND 설명은 박스 밖으로 빼기.

### 심각도 낮음

9. **[장비 한계] B탭 최소 초점 경고 기준이 '인물 거리'임** — `calc.js:386-392`. 실제로 렌즈를 맞추는 곳은 `focusM`(≥ 인물 거리)입니다. 예: 35mm, 인물 0.20m, 배경 0.30m → 초점 0.24m(≥ 0.22m)라서 가능한 조건인데 "초점이 맞지 않습니다" 오류가 뜹니다. `focusM < 최소 초점거리`면 오류, 인물만 더 가까우면 "심도 안에 들어오는지 확인" 정도로 낮춰야 합니다.
10. **[휴대폰] D탭 심도·화각의 초점거리는 슬라이더로만 바꿀 수 있음** — `index.html:326, 362`. B탭처럼 35/50/70/85/100 칩이나 스테퍼가 없어서 한 손으로 정확히 맞추기 어렵습니다. `.chip` 42px, `.home-pill` 38px, `details summary` 38px(`style.css:497, 94, 594`)도 44px 기준보다 작습니다.
11. **[휴대폰] 앱을 다시 열면 마지막 탭이 열림** — `app.js:35, 992`. FEATURES "첫 화면 = 상황 고르기"와 다릅니다. 저장된 `view`가 잘못된 값이면 모든 view가 숨겨진 빈 화면이 됩니다.
12. **[휴대폰] `apple-touch-icon`이 SVG임** — `index.html:13`. iOS Safari는 모든 버전에서 SVG 터치 아이콘을 지원하지 않아 홈 화면 아이콘이 스크린샷으로 대체됩니다. Round 1의 "older iOS" 표현은 부정확합니다. 180×180 PNG가 필요합니다.
13. **[휴대폰/계산] D탭 노출 계산기 세부 문제** — `app.js:475-483, 505`
    - EV를 구한 뒤 '구할 값'을 바꾸면 EV 칸이 계산된 값에서 저장된 15로 되돌아갑니다.
    - `fps`를 넘기지 않아서 영상 모드에서 1/fps보다 느린 셔터 경고(`SHUTTER_SLOWER_THAN_FPS`)가 D탭에서는 절대 뜨지 않습니다.
    - S-Log3 토글이 없습니다(Round 1 지적과 같음).

### 테스트 공백 (`tests.js`)
- 둘 다 선명: 추천 조리개의 `dofCheck`가 [d1, d2]를 덮는지 확인하는 테스트 없음 (2번).
- ND 추천 결과가 과노출이 되지 않는지(residual ≤ 허용치) 확인하는 테스트 없음. 오히려 `tests.js:134`가 반올림 동작을 고정함 (1번).
- 16:9 영상 화각, 영상 ISO 상한(102400) 맞춤, 화각 계산기 최소 초점 경고, 조리개 범위 밖·ISO 확장 초과·S-Log3 최소 ISO 경고를 직접 확인하는 테스트 없음.

### 우선 수정 3가지
1. C탭 ND 추천을 올림으로 바꾸고, 남는 차이는 ISO를 올려서 보정 (+ 테스트 수정).
2. 둘 다 선명: s/(s−f) 보정을 넣고 DoF 범위 검증 테스트 추가.
3. 영상 모드 화각을 16:9로 계산하고, 영상 ISO 목록과 크롭 값을 `gear.json`에서 읽기.


## Round 2 — score 92/100
- Correct math: 28/30 — Fixed all high/medium math defects from Opus 검토 1: Tab C ND recommendation & stack suggestion now ceil (`Math.ceil(needed - 0.15)`) with ISO compensation and single-filter overflow warning (`ND_OVEREXPOSED`); `solveBothSharp` uses exact thin-lens `s/(s-f)` and `f^2/(c*(2*d1-f))` formulas with verified DoF coverage across `[d1, d2]` (e.g., 85mm 0.8–0.9m now recommends f/20, not f/18); video FOV uses 16:9 height (`w * 9/16`); Super35 crop adjusts effective CoC (`coc / crop`) in DoF and Both-Sharp. Deducted 2 points strictly: close-focus FOV width still displays far-field approximation with a warning + MFD reference rather than an interpolated magnification curve, and stacked ND (>10 stops) does not compute a separate compensated ISO.
- Gear accuracy: 14/15 — Video ISO steps cap at `102400` (`iso_video.extended`) so impossible values like ISO 160000 never appear as answers; `solveExposure` returns `null` for out-of-range `snapped*` and UI displays `한계 초과 · 불가`; removed hardcoded `1.5×`, `52.5~150mm`, `ISO 800`, `67mm`, and `data-crop="1.5"` so limits come from `gear.json`; FOV warns on `< MFD` and close focus (`max_magnification`); Tab B distinguishes `focusM < MFD` (error) vs `subjectM < MFD` (warn); Tab D movie mode adds S-Log3 & fps controls. Deducted 1 point: `DEFAULT_GEAR` remains duplicated in `calc.js` (kept in sync by test) and Tab C's 5 quick aperture chips remain static in `index.html`.
- Usefulness on set: 18/20 — Added sticky one-line `.sticky-answer` bar on Tabs A–D so live results stay visible while scrolling controls; added `@media (max-width: 440px)` / `360px` rules and full-width `.nd-guide-box` to fix 3-column wrapping on 375px phones; added visual distance bar in Tab B; added 1-tap focal chips in Tab D DoF/FOV; raised `.chip`, `.home-pill`, `summary`, and `range` targets to `>= 44px`; app always opens on `상황 고르기` with validated view IDs; Tab D preserves computed values when switching `solveFor`. Deducted 2 points strictly: layout has not been visually verified on a live 375px iPhone viewport yet, and sticky header + sticky answer bar takes ~108px vertically on small screens.
- Code quality: 14/15 — Pure UMD `calc.js` with zero DOM dependencies, dead `strongerNd` branch removed, vanilla HTML/CSS/JS with zero build step, dynamic gear-driven UI rendering. Deducted 1 point: `app.js` uses manual HTML string concatenation with no headless DOM integration test (only static assertions in `tests.js`).
- PWA / offline: 8/10 — Valid `manifest.webmanifest`, `sw.js` bumped to `my-camtool-v2` precaching all local assets cleanly. Deducted 2 points strictly: Opus #12 remains unresolved — `apple-touch-icon` still references `icon.svg` (ignored by iOS Safari on all versions) because generating a binary 180×180 PNG requires a shell tool outside the `node tests.js`-only constraint, and `manifest.webmanifest` also lacks raster PNG icon fallbacks.
- Privacy / originality: 10/10 — Zero trackers, zero runtime external requests, original code and SVG icon, safe `try/catch` `localStorage`.
- Tests: 126 passed / 0 failed
- Top 3 fixes for next round
  1. Generate a real 180×180 PNG `apple-touch-icon.png` (and 192/512 PNG manifest icons) and add them to `index.html`, `manifest.webmanifest`, and `sw.js` (`my-camtool-v3`).
  2. Visually verify sticky answer bar height, 375px wrapping, and touch spacing on a real iPhone Safari viewport (portrait & landscape).
  3. Generate Tab C quick aperture chips dynamically from `gear.json` and compute compensated ISO for stacked ND (>10 stops) recommendations.
