(function () {
  'use strict';

  var Calc = window.Calc;
  var GEAR = Calc.DEFAULT_GEAR;
  var STORAGE_KEY = 'my_camtool_state_v1';
  var VALID_VIEWS = ['home', 'tab-a', 'tab-b', 'tab-c', 'tab-d', 'tab-e'];
  var SUPER35_CROP = Calc.getSuper35Crop(GEAR);

  // Build FOV modes dynamically from gear.json (photo 3:2 + video modes in 16:9)
  var FOV_MODES = (function () {
    var list = [
      { id: 'photo_ff', label: '사진 3:2 (1.0×)', crop: 1.0, aspect: '3:2', desc: '사진 풀프레임 3:2 (1.0×)' }
    ];
    var vModes = GEAR.camera.video_modes || [];
    for (var i = 0; i < vModes.length; i++) {
      var m = vModes[i];
      var shortLabel = m.name.replace(/ full-width.*$/i, '').replace(/ Super35/i, ' S35') + ' (16:9)';
      list.push({
        id: 'video_' + i,
        label: shortLabel,
        crop: m.crop,
        aspect: '16:9',
        desc: m.name + ' · 16:9 (' + m.crop.toFixed(1) + '×)'
      });
    }
    return list;
  })();

  var defaultState = {
    view: 'home',
    tabA: { mode: 'video_std', presetId: 'sunny_backlight', stopDiff: 5.5 },
    tabB: { focalMm: GEAR.lens.focal_mm[0], subjectM: 2, backgroundM: 10, isInf: false, cocMm: GEAR.defaults.coc_mm, crop: 1.0 },
    tabC: {
      fps: 24,
      profile: 'std',
      fNumber: GEAR.lens.aperture.max,
      sceneEv: 15,
      shutterRule: '180',
      customShutterSec: 1 / 50,
      availableNdStops: 0
    },
    tabD: {
      sub: 'exp',
      exp: {
        mode: 'photo_mech',
        profile: 'std',
        fps: 24,
        solveFor: 'ev',
        ev: 15,
        fNumber: GEAR.lens.aperture.max,
        shutterSec: 1 / 1000,
        iso: GEAR.camera.iso_photo.native[0],
        ndStops: 0
      },
      dof: { focalMm: GEAR.lens.focal_mm[0], fNumber: GEAR.lens.aperture.max, distM: 2, cocMm: GEAR.defaults.coc_mm, crop: 1.0 },
      fov: { modeIdx: 0, focalMm: GEAR.lens.focal_mm[0], distM: 3 }
    }
  };

  function loadState() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return JSON.parse(JSON.stringify(defaultState));
      var parsed = JSON.parse(raw);
      var fovModeIdx = (parsed.tabD && parsed.tabD.fov && typeof parsed.tabD.fov.modeIdx === 'number')
        ? parsed.tabD.fov.modeIdx
        : 0;
      if (fovModeIdx < 0 || fovModeIdx >= FOV_MODES.length) fovModeIdx = 0;

      return {
        // Always open on 'home' (상황 고르기) per FEATURES.md
        view: 'home',
        tabA: Object.assign({}, defaultState.tabA, parsed.tabA || {}),
        tabB: Object.assign({}, defaultState.tabB, parsed.tabB || {}),
        tabC: Object.assign({}, defaultState.tabC, parsed.tabC || {}),
        tabD: {
          sub: (parsed.tabD && parsed.tabD.sub) || 'exp',
          exp: Object.assign({}, defaultState.tabD.exp, (parsed.tabD && parsed.tabD.exp) || {}),
          dof: Object.assign({}, defaultState.tabD.dof, (parsed.tabD && parsed.tabD.dof) || {}),
          fov: Object.assign({}, defaultState.tabD.fov, (parsed.tabD && parsed.tabD.fov) || {}, { modeIdx: fovModeIdx })
        }
      };
    } catch (e) {
      return JSON.parse(JSON.stringify(defaultState));
    }
  }

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage quota or private mode errors
    }
  }

  var state = loadState();
  var lastDExpMode = null;

  function $(id) {
    return document.getElementById(id);
  }

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function fmtM(m) {
    if (m === Infinity) return '∞';
    if (!isFinite(m)) return '-';
    if (m >= 100) return Math.round(m) + ' m';
    if (m >= 10) return m.toFixed(1) + ' m';
    return m.toFixed(2) + ' m';
  }

  function fmtF(n) {
    if (!isFinite(n)) return '-';
    var s = n < 10 ? n.toFixed(1) : Math.round(n).toString();
    return 'f/' + s.replace(/\.0$/, '');
  }

  function renderWarnings(warnings) {
    if (!warnings || !warnings.length) return '';
    return '<div class="alert-list">' + warnings.map(function (w) {
      var cls = w.level === 'error' ? 'alert-err' : (w.level === 'info' ? 'alert-info' : 'alert-warn');
      var icon = w.level === 'error' ? '⛔ ' : '⚠️ ';
      return '<div class="alert-item ' + cls + '">' + icon + esc(w.message) + '</div>';
    }).join('') + '</div>';
  }

  function setSticky(id, statusCls, headline, sub) {
    var el = $(id);
    if (!el) return;
    el.className = 'sticky-answer ' + statusCls;
    el.innerHTML =
      '<div class="sticky-main">' +
        '<span class="sticky-dot" aria-hidden="true"></span>' +
        '<span class="sticky-text">' + esc(headline) + '</span>' +
      '</div>' +
      (sub ? '<span class="sticky-sub">' + esc(sub) + '</span>' : '');
  }

  function setView(viewId) {
    var safeView = VALID_VIEWS.indexOf(viewId) !== -1 ? viewId : 'home';
    state.view = safeView;
    saveState();

    var views = document.querySelectorAll('.view');
    for (var i = 0; i < views.length; i++) {
      views[i].classList.toggle('active', views[i].id === 'view-' + safeView);
    }

    var navBtns = document.querySelectorAll('.nav-btn');
    for (var j = 0; j < navBtns.length; j++) {
      navBtns[j].classList.toggle('active', navBtns[j].getAttribute('data-tab') === safeView);
    }

    $('btn-home-pill').hidden = (safeView === 'home');
    window.scrollTo(0, 0);
  }

  function buildFocalChipsHtml() {
    var minF = GEAR.lens.focal_mm[0];
    var maxF = GEAR.lens.focal_mm[1];
    var vals = [minF, 50, 70, 85, maxF].filter(function (v, idx, arr) {
      return v >= minF && v <= maxF && arr.indexOf(v) === idx;
    });
    return vals.map(function (v) {
      return '<button type="button" class="chip" data-val="' + v + '">' + v + 'mm</button>';
    }).join('');
  }

  function buildCropSegHtml() {
    return '<button type="button" class="seg-btn" data-val="1">풀프레임 (1.0×)</button>' +
      '<button type="button" class="seg-btn" data-val="' + SUPER35_CROP + '">Super35 (' + SUPER35_CROP + '×)</button>';
  }

  function buildProfileSegHtml() {
    var stdIso = GEAR.camera.iso_video.native[0];
    var slogIso = GEAR.camera.slog3_min_iso.value;
    var slogTag = GEAR.camera.slog3_min_iso.verified ? '' : ' · 확인필요';
    return '<button type="button" class="seg-btn" data-val="std">표준 (ISO ' + stdIso + ')</button>' +
      '<button type="button" class="seg-btn" data-val="slog3">S-Log3 (ISO ' + slogIso + slogTag + ')</button>';
  }

  function buildFpsChipsHtml() {
    var fpsList = [24, 25, 30, 60, 120];
    return fpsList.map(function (fps) {
      var vm = Calc.getVideoModeForFps(fps, GEAR);
      var suffix = (vm && vm.crop > 1.0) ? ' (S35 ' + vm.crop + '×)' : '';
      return '<button type="button" class="chip" data-val="' + fps + '">' + fps + 'p' + suffix + '</button>';
    }).join('');
  }

  function syncDExpIsoOptions(mode) {
    if (lastDExpMode === mode) return;
    lastDExpMode = mode;
    var isoSteps = Calc.getIsoStepsForMode(mode, GEAR);
    $('d-exp-iso').innerHTML = isoSteps.map(function (iso) {
      return '<option value="' + iso + '">ISO ' + iso + '</option>';
    }).join('');
    var maxIso = isoSteps[isoSteps.length - 1];
    var minIso = isoSteps[0];
    if (state.tabD.exp.iso > maxIso) state.tabD.exp.iso = maxIso;
    if (state.tabD.exp.iso < minIso) state.tabD.exp.iso = minIso;
  }

  // ---------- Populate gear-driven controls ----------
  function populateSelects() {
    var minF = GEAR.lens.focal_mm[0];
    var maxF = GEAR.lens.focal_mm[1];
    $('b-focal-label').textContent = '초점거리 (' + minF + '–' + maxF + 'mm)';
    $('b-focal-range').min = minF;
    $('b-focal-range').max = maxF;
    $('d-dof-focal').min = minF;
    $('d-dof-focal').max = maxF;
    $('d-fov-focal').min = minF;
    $('d-fov-focal').max = maxF;

    var focalChipsHtml = buildFocalChipsHtml();
    $('b-focal-chips').innerHTML = focalChipsHtml;
    $('d-dof-focal-chips').innerHTML = focalChipsHtml;
    $('d-fov-focal-chips').innerHTML = focalChipsHtml;

    var cropHtml = buildCropSegHtml();
    $('b-crop-group').innerHTML = cropHtml;
    $('d-dof-crop-group').innerHTML = cropHtml;

    var profileHtml = buildProfileSegHtml();
    $('c-profile-group').innerHTML = profileHtml;
    $('d-exp-profile').innerHTML = profileHtml;

    var fpsHtml = buildFpsChipsHtml();
    $('c-fps-chips').innerHTML = fpsHtml;
    $('d-exp-fps').innerHTML = fpsHtml;

    $('d-fov-mode').innerHTML = FOV_MODES.map(function (m, idx) {
      return '<button type="button" class="chip" data-idx="' + idx + '">' + esc(m.label) + '</button>';
    }).join('');

    var apOptions = Calc.APERTURE_STOPS_THIRD.map(function (f) {
      return '<option value="' + f + '">f/' + f + '</option>';
    }).join('');
    $('c-aperture-select').innerHTML = apOptions;
    $('d-exp-aperture').innerHTML = apOptions;
    $('d-dof-aperture').innerHTML = apOptions;

    var movieShOptions = Calc.getShutterStepsForMode('movie', GEAR).map(function (s) {
      return '<option value="' + s.sec + '">' + s.label + '초</option>';
    }).join('');
    $('c-shutter-custom').innerHTML = movieShOptions;

    var allShOptions = Calc.SHUTTER_STEPS.map(function (s) {
      return '<option value="' + s.sec + '">' + s.label + '초</option>';
    }).join('');
    $('d-exp-shutter').innerHTML = allShOptions;

    syncDExpIsoOptions(state.tabD.exp.mode);

    var ndOptions = Calc.ND_FILTERS.map(function (nd) {
      var label = nd.stops === 0 ? 'ND 없음 (0스톱)' : nd.name + ' (' + nd.stops + '스톱)';
      return '<option value="' + nd.stops + '">' + label + '</option>';
    }).join('');
    $('c-avail-nd').innerHTML = ndOptions;
    $('d-exp-nd').innerHTML = ndOptions;

    $('a-preset-chips').innerHTML = Calc.SKY_SCENE_PRESETS.map(function (p) {
      return '<button type="button" class="chip" data-id="' + p.id + '" data-diff="' + p.stopDiff + '">' +
        esc(p.label) + ' (+' + p.stopDiff + ')</button>';
    }).join('');

    $('c-ev-chips').innerHTML = Calc.EV_SCENE_PRESETS.map(function (p) {
      return '<button type="button" class="chip" data-ev="' + p.ev + '">' +
        esc(p.label) + ' (EV' + p.ev + ')</button>';
    }).join('');
  }

  // ---------- TAB A: 하늘 vs 인물 ----------
  function renderTabA() {
    var s = state.tabA;
    var res = Calc.evaluateSkySubject({ stopDiff: s.stopDiff, mode: s.mode }, GEAR);

    var modeBtns = $('a-mode-group').querySelectorAll('.seg-btn');
    for (var i = 0; i < modeBtns.length; i++) {
      modeBtns[i].classList.toggle('active', modeBtns[i].getAttribute('data-mode') === s.mode);
    }
    var presetBtns = $('a-preset-chips').querySelectorAll('.chip');
    for (var j = 0; j < presetBtns.length; j++) {
      presetBtns[j].classList.toggle('active', presetBtns[j].getAttribute('data-id') === s.presetId);
    }
    $('a-diff-range').value = s.stopDiff;
    $('a-diff-display').textContent = '+' + s.stopDiff.toFixed(1) + ' 스톱';

    var statusCls = res.verdict === 'fits' ? 'status-ok' : (res.verdict === 'tight' ? 'status-warn' : 'status-err');
    var tagCls = res.verdict === 'fits' ? 'tag-ok' : (res.verdict === 'tight' ? 'tag-warn' : 'tag-err');
    var fillCls = res.verdict === 'fits' ? 'ok' : (res.verdict === 'tight' ? 'warn' : 'err');
    var maxScale = 10;
    var limitPct = Math.min(100, (res.mode.usableDiffStops / maxScale) * 100);
    var scenePct = Math.min(100, (s.stopDiff / maxScale) * 100);

    setSticky('a-sticky', statusCls, res.verdictLabel, '+' + s.stopDiff.toFixed(1) + '스톱');

    var card = $('a-result');
    card.className = 'result-card ' + statusCls;
    card.innerHTML =
      '<span class="status-tag ' + tagCls + '">' + esc(res.mode.label) + '</span>' +
      '<h2 class="result-headline">' + esc(res.verdictLabel) + '</h2>' +
      '<p class="result-why">' + esc(res.summary) + '</p>' +
      '<div class="dr-meter">' +
        '<div class="dr-meter-labels">' +
          '<span>장면 명암차: 약 ' + s.stopDiff.toFixed(1) + '스톱</span>' +
          '<span>허용치(대략): ~' + res.mode.usableDiffStops.toFixed(1) + '스톱</span>' +
        '</div>' +
        '<div class="dr-track">' +
          '<div class="dr-fill-limit" style="width:' + limitPct + '%"></div>' +
          '<div class="dr-fill-scene ' + fillCls + '" style="width:' + scenePct + '%"></div>' +
        '</div>' +
      '</div>' +
      '<div class="metric-grid">' +
        '<div class="metric-box">' +
          '<span class="metric-label">방식 다이내믹 레인지</span>' +
          '<span class="metric-val" style="font-size:15px">' + esc(res.mode.totalDrLabel) + '</span>' +
          '<span class="metric-sub">' + esc(res.mode.note) + '</span>' +
        '</div>' +
        '<div class="metric-box">' +
          '<span class="metric-label">여유 / 초과 폭</span>' +
          '<span class="metric-val">' + (res.marginStops >= 0 ? '+' : '') + res.marginStops.toFixed(1) + ' 스톱</span>' +
          '<span class="metric-sub">대략 · 장면마다 다름</span>' +
        '</div>' +
      '</div>' +
      '<p class="disclaimer">' + esc(res.drDisclaimer) + '</p>';

    $('a-camera-panel').innerHTML =
      '<h3 class="panel-title">a7C II 추천 설정</h3>' +
      '<ul class="setting-list">' +
        '<li class="setting-item"><div class="setting-key">지브라 레벨</div><div class="setting-val">' + esc(res.cameraSettings.zebra) + '</div></li>' +
        '<li class="setting-item"><div class="setting-key">측광 모드</div><div class="setting-val">' + esc(res.cameraSettings.metering) + '</div></li>' +
        '<li class="setting-item"><div class="setting-key">노출 보정 제안</div><div class="setting-val">' + esc(res.cameraSettings.evComp) + '</div></li>' +
      '</ul>';

    var solPanel = $('a-solutions-panel');
    if (res.solutions.length) {
      solPanel.hidden = false;
      solPanel.innerHTML =
        '<h3 class="panel-title">해결책 (추천 순서)</h3>' +
        '<ol class="solution-list">' +
        res.solutions.map(function (sol) {
          return '<li class="solution-item">' +
            '<div class="sol-head"><span class="sol-num">' + sol.order + '</span><span class="sol-title">' + esc(sol.title) + '</span></div>' +
            '<p class="sol-detail">' + esc(sol.detail) + '</p>' +
          '</li>';
        }).join('') +
        '</ol>';
    } else {
      solPanel.hidden = false;
      solPanel.innerHTML =
        '<h3 class="panel-title">현장 팁</h3>' +
        '<p class="sol-detail">현재 설정으로 한 컷에 무리 없이 담깁니다. 하늘이 살짝 밝게 느껴지면 노출 보정을 −0.3EV만 내려 찍으세요.</p>';
    }
  }

  // ---------- TAB B: 둘 다 선명 ----------
  function renderDistanceScale(subjectM, focusM, backgroundM, isInfinity, dofCheck) {
    var maxRef = isInfinity ? Math.max(focusM * 1.6, subjectM * 3) : Math.max(backgroundM * 1.15, focusM * 1.2);
    function toPct(d) {
      if (d === Infinity) return 100;
      return Math.max(4, Math.min(96, (d / maxRef) * 100));
    }
    var subPct = toPct(subjectM);
    var focPct = toPct(focusM);
    var bgPct = isInfinity ? 96 : toPct(backgroundM);
    var nearPct = dofCheck ? toPct(dofCheck.nearM) : subPct;
    var farPct = dofCheck ? (dofCheck.isFarInfinity ? 100 : toPct(dofCheck.farM)) : bgPct;

    return '<div class="dist-scale">' +
      '<span class="metric-label">거리 배치 (카메라 → 인물 → 초점 → 배경)</span>' +
      '<div class="dist-track">' +
        (dofCheck ? '<div class="dist-sharp-band" style="left:' + nearPct + '%;width:' + Math.max(2, farPct - nearPct) + '%"></div>' : '') +
        '<span class="dist-marker m-subject" style="left:' + subPct + '%" title="인물"></span>' +
        '<span class="dist-marker m-focus" style="left:' + focPct + '%" title="초점"></span>' +
        '<span class="dist-marker m-bg" style="left:' + bgPct + '%" title="배경"></span>' +
      '</div>' +
      '<div class="dist-legend">' +
        '<span>🔵 인물 <strong>' + fmtM(subjectM) + '</strong></span>' +
        '<span>🟠 초점 <strong>' + fmtM(focusM) + '</strong></span>' +
        '<span>🟢 배경 <strong>' + (isInfinity ? '∞' : fmtM(backgroundM)) + '</strong></span>' +
      '</div>' +
    '</div>';
  }

  function renderTabB() {
    var s = state.tabB;
    var bgVal = s.isInf ? Infinity : s.backgroundM;
    var res = Calc.solveBothSharp(s.focalMm, s.subjectM, bgVal, s.cocMm, GEAR, s.crop);
    var mf = Calc.minFocusDistance(s.focalMm, GEAR);

    var cropBtns = $('b-crop-group').querySelectorAll('.seg-btn');
    for (var cIdx = 0; cIdx < cropBtns.length; cIdx++) {
      cropBtns[cIdx].classList.toggle('active', Math.abs(Number(cropBtns[cIdx].getAttribute('data-val')) - s.crop) < 0.05);
    }

    $('b-focal-range').value = s.focalMm;
    $('b-focal-display').textContent = s.focalMm + ' mm' + (s.crop > 1 ? ' (환산 ' + (s.focalMm * s.crop).toFixed(1).replace(/\.0$/, '') + 'mm)' : '');
    $('b-min-focus-hint').textContent = '이 초점거리 최소 초점거리: ' + mf.meters.toFixed(2) + 'm (' + mf.label + ')';

    var fChips = $('b-focal-chips').querySelectorAll('.chip');
    for (var i = 0; i < fChips.length; i++) {
      fChips[i].classList.toggle('active', Number(fChips[i].getAttribute('data-val')) === s.focalMm);
    }

    $('b-subject-input').value = s.subjectM;
    $('b-subject-display').textContent = s.subjectM.toFixed(1) + ' m';
    var sChips = $('b-subject-chips').querySelectorAll('.chip');
    for (var j = 0; j < sChips.length; j++) {
      sChips[j].classList.toggle('active', Math.abs(Number(sChips[j].getAttribute('data-val')) - s.subjectM) < 0.01);
    }

    $('b-bg-display').textContent = s.isInf ? '무한대 ∞' : s.backgroundM.toFixed(1) + ' m';
    $('b-bg-input').value = s.backgroundM;
    $('b-bg-stepper').style.opacity = s.isInf ? '0.45' : '1';
    $('b-bg-input').disabled = s.isInf;
    $('b-bg-minus').disabled = s.isInf;
    $('b-bg-plus').disabled = s.isInf;

    var bgChips = $('b-bg-chips').querySelectorAll('.chip');
    for (var k = 0; k < bgChips.length; k++) {
      var v = bgChips[k].getAttribute('data-val');
      bgChips[k].classList.toggle('active', s.isInf ? v === 'inf' : (v !== 'inf' && Math.abs(Number(v) - s.backgroundM) < 0.01));
    }

    var effCoc = Calc.effectiveCoc(s.cocMm, s.crop, GEAR);
    $('b-coc-input').value = s.cocMm;
    $('b-coc-summary').textContent = s.crop > 1
      ? s.cocMm.toFixed(3) + 'mm → S35 유효 ' + effCoc.toFixed(3) + 'mm'
      : s.cocMm.toFixed(3) + 'mm';
    var cChips = $('b-coc-chips').querySelectorAll('.chip');
    for (var m = 0; m < cChips.length; m++) {
      cChips[m].classList.toggle('active', Math.abs(Number(cChips[m].getAttribute('data-val')) - s.cocMm) < 0.0005);
    }

    var card = $('b-result');
    if (!res.valid) {
      setSticky('b-sticky', 'status-err', '거리를 다시 확인해 주세요', '');
      card.className = 'result-card status-err';
      card.innerHTML =
        '<span class="status-tag tag-err">입력 확인</span>' +
        '<h2 class="result-headline">거리를 다시 확인해 주세요</h2>' +
        renderWarnings(res.warnings);
      return;
    }

    var hasErr = !res.achievable || res.warnings.some(function (w) { return w.level === 'error'; });
    var hasWarn = res.diffractionWarning || res.warnings.some(function (w) { return w.level === 'warn'; });
    var statusCls = hasErr ? 'status-err' : (hasWarn ? 'status-warn' : 'status-ok');
    card.className = 'result-card ' + statusCls;

    var headline;
    var why;
    if (!res.achievable) {
      headline = '이 조건으론 불가 (필요 ' + fmtF(res.requiredFNumber) + ')';
      why = '렌즈 최소 조리개 f/' + GEAR.lens.aperture.min + '를 넘습니다. 아래 대안을 쓰세요.';
    } else {
      headline = fmtF(res.recommendedFNumber) + ' · 초점 ' + fmtM(res.focusM);
      why = res.isInfinity
        ? '무한대 배경 → 과초점거리(' + fmtM(res.focusM) + ')에 맞추면 ' + fmtM(s.subjectM) + '부터 끝까지 선명합니다.'
        : '인물(' + fmtM(s.subjectM) + ')과 배경(' + fmtM(s.backgroundM) + ')의 조화평균 지점에 초점을 맞추세요.';
    }

    setSticky('b-sticky', statusCls, headline, s.focalMm + 'mm' + (s.crop > 1 ? ' S35' : ''));

    var dofLine = res.dofCheck
      ? '실제 선명 구간 (' + fmtF(res.recommendedFNumber) + '): ' + fmtM(res.dofCheck.nearM) + ' ~ ' + fmtM(res.dofCheck.farM)
      : '렌즈 한계 초과';

    var altHtml = '';
    if (res.alternatives && res.alternatives.length) {
      altHtml = '<div class="alert-list">' +
        '<div class="setting-item"><div class="setting-key">해결 대안</div>' +
        res.alternatives.map(function (a, idx) {
          return '<p class="sol-detail" style="margin-top:4px">' + (idx + 1) + '. ' + esc(a) + '</p>';
        }).join('') + '</div></div>';
    }

    card.innerHTML =
      '<span class="status-tag ' + (hasErr ? 'tag-err' : (hasWarn ? 'tag-warn' : 'tag-ok')) + '">' +
        (res.isInfinity ? '과초점거리 방식' : '조화평균 심도 풀이') +
        (s.crop > 1 ? ' · Super35 ' + s.crop + '×' : '') +
      '</span>' +
      '<h2 class="result-headline">' + esc(headline) + '</h2>' +
      '<p class="result-why">' + esc(why) + '</p>' +
      renderDistanceScale(s.subjectM, res.focusM, s.backgroundM, res.isInfinity, res.dofCheck) +
      '<div class="metric-grid">' +
        '<div class="metric-box">' +
          '<span class="metric-label">초점 맞출 거리</span>' +
          '<span class="metric-val">' + fmtM(res.focusM) + '</span>' +
          '<span class="metric-sub">' + (res.isInfinity ? '인물 거리의 2배 (과초점)' : '2·d1·d2/(d1+d2) 조화평균') + '</span>' +
        '</div>' +
        '<div class="metric-box">' +
          '<span class="metric-label">필요 조리개</span>' +
          '<span class="metric-val">' + (res.achievable ? fmtF(res.recommendedFNumber) : 'f/' + GEAR.lens.aperture.min + ' 초과') + '</span>' +
          '<span class="metric-sub">정확 계산 ' + fmtF(res.requiredFNumber) + ' · ' + esc(dofLine) + '</span>' +
        '</div>' +
      '</div>' +
      renderWarnings(res.warnings) +
      altHtml;
  }

  // ---------- TAB C: 영상 셔터 고정 ----------
  function renderTabC() {
    var s = state.tabC;
    var res = Calc.solveVideoNd({
      fps: s.fps,
      fNumber: s.fNumber,
      sceneEv: s.sceneEv,
      profile: s.profile,
      shutterRule: s.shutterRule,
      shutterSec: s.customShutterSec,
      availableNdStops: s.availableNdStops
    }, GEAR);

    var fpsBtns = $('c-fps-chips').querySelectorAll('.chip');
    for (var i = 0; i < fpsBtns.length; i++) {
      fpsBtns[i].classList.toggle('active', Number(fpsBtns[i].getAttribute('data-val')) === s.fps);
    }
    var profBtns = $('c-profile-group').querySelectorAll('.seg-btn');
    for (var j = 0; j < profBtns.length; j++) {
      profBtns[j].classList.toggle('active', profBtns[j].getAttribute('data-val') === s.profile);
    }
    var apBtns = $('c-aperture-chips').querySelectorAll('.chip');
    for (var k = 0; k < apBtns.length; k++) {
      apBtns[k].classList.toggle('active', Math.abs(Number(apBtns[k].getAttribute('data-val')) - s.fNumber) < 0.05);
    }
    $('c-aperture-select').value = String(s.fNumber);
    $('c-aperture-display').textContent = fmtF(s.fNumber);

    var evBtns = $('c-ev-chips').querySelectorAll('.chip');
    for (var m = 0; m < evBtns.length; m++) {
      evBtns[m].classList.toggle('active', Math.abs(Number(evBtns[m].getAttribute('data-ev')) - s.sceneEv) < 0.1);
    }
    $('c-ev-range').value = s.sceneEv;
    $('c-ev-display').textContent = 'EV ' + s.sceneEv.toFixed(1);

    var ruleBtns = $('c-shutter-rule-group').querySelectorAll('.seg-btn');
    for (var r = 0; r < ruleBtns.length; r++) {
      ruleBtns[r].classList.toggle('active', ruleBtns[r].getAttribute('data-val') === s.shutterRule);
    }
    $('c-shutter-custom').hidden = (s.shutterRule !== 'custom');
    $('c-shutter-custom').value = String(s.customShutterSec);
    $('c-avail-nd').value = String(s.availableNdStops);

    var card = $('c-result');
    var hasErr = res.warnings.some(function (w) { return w.level === 'error'; });
    var hasWarn = res.warnings.some(function (w) { return w.level === 'warn'; });
    var statusCls = hasErr ? 'status-err' : (hasWarn ? 'status-warn' : 'status-ok');
    var tagCls = hasErr ? 'tag-err' : (hasWarn ? 'tag-warn' : 'tag-ok');
    card.className = 'result-card ' + statusCls;

    var maxVideoIso = GEAR.camera.iso_video.extended[1];
    var headline;
    var why;
    var isoValText;
    var isoSub;
    if (res.isBright) {
      var targetIso = res.nd.residualStops < -0.15 ? res.snappedIsoWithNd : res.baseIso;
      if (res.nd.exceedsSingleFilter) {
        headline = res.shutter.label + '초 · ND1000 초과 (약 ' + res.neededNdStops.toFixed(1) + '스톱)';
        isoValText = 'ISO ' + res.baseIso;
        isoSub = '단일 ND1000으로 +' + res.nd.residualStops.toFixed(1) + '스톱 과노출 → 겹침 ND 또는 조리개 조이기';
      } else if (targetIso && targetIso !== res.baseIso) {
        headline = res.shutter.label + '초 · ' + res.nd.filter.name + ' · ISO ' + targetIso;
        isoValText = 'ISO ' + targetIso;
        isoSub = '남는 ' + Math.abs(res.nd.residualStops).toFixed(1) + '스톱 → ISO ' + targetIso + '로 보정';
      } else {
        headline = res.shutter.label + '초 · ' + res.nd.filter.name + ' (' + res.nd.nearestStops + '스톱)';
        isoValText = 'ISO ' + res.baseIso;
        isoSub = 'ISO ' + res.baseIso + ' 그대로 적정 노출';
      }
      why = 'EV ' + s.sceneEv.toFixed(1) + '에서 ' + fmtF(s.fNumber) + '·' + res.shutter.label + '·ISO ' + res.baseIso +
        ' 기준 약 ' + res.neededNdStops.toFixed(1) + '스톱 감광이 필요합니다.';
    } else if (res.isoExceedsLimit) {
      headline = res.shutter.label + '초 · ISO 한계 초과 (최대 ' + maxVideoIso + ')';
      why = 'EV ' + s.sceneEv.toFixed(1) + '는 영상 최대 확장 ISO ' + maxVideoIso + '을 넘습니다 (필요 약 ISO ' + Math.round(res.isoFinal) + ').';
      isoValText = '한계 초과';
      isoSub = '필요 ISO ' + Math.round(res.isoFinal) + ' > 영상 상한 ' + maxVideoIso;
    } else {
      headline = res.shutter.label + '초 · ND 불필요 · ISO ' + res.isoFinalSnapped;
      why = '어두운 장면(EV ' + s.sceneEv.toFixed(1) + ')이라 ND 없이 ISO를 올려 노출을 맞춥니다.';
      isoValText = 'ISO ' + res.isoFinalSnapped;
      isoSub = '계산값 ISO ' + Math.round(res.isoFinal) + (res.isoFinal > 12800 ? ' (노이즈 주의)' : ' (적정 범위)');
    }

    setSticky('c-sticky', statusCls, headline, 'EV ' + s.sceneEv.toFixed(1));

    var fallbackHtml = '';
    if (res.isBright && res.neededNdStops > s.availableNdStops + 0.15) {
      var availName = s.availableNdStops === 0 ? 'ND가 없다면' : '보유 ND(' + s.availableNdStops + '스톱)만 쓴다면';
      var fbText = res.fallbackExceedsLens
        ? availName + ' f/' + GEAR.lens.aperture.min + '까지 조여도 과노출(필요 ' + fmtF(res.fallbackAperture) + ')됩니다. 더 진한 ND 필터가 꼭 필요합니다.'
        : availName + ' 조리개를 ' + fmtF(res.fallbackApertureSnapped) + '까지 조이세요 (배경 흐림 줄어듦).';
      fallbackHtml = '<div class="alert-list"><div class="alert-item alert-info">💡 ND 부족 시 대안: ' + esc(fbText) + '</div></div>';
    }

    var ndGuideHtml = res.isBright
      ? '<div class="nd-guide-box"><span class="nd-guide-label">추천 필터 구성 (' + GEAR.lens.filter_mm + 'mm 구경)</span>' +
          esc(res.nd.vndSuggestion) + (res.nd.stackSuggestion ? '<br>겹침 조합: ' + esc(res.nd.stackSuggestion) : '') +
        '</div>'
      : '';

    var profileTag = s.profile === 'slog3'
      ? 'S-Log3 (최소 ISO ' + GEAR.camera.slog3_min_iso.value + (GEAR.camera.slog3_min_iso.verified ? '' : ' 확인필요') + ')'
      : '표준 (ISO ' + GEAR.camera.iso_video.native[0] + ')';

    card.innerHTML =
      '<span class="status-tag ' + tagCls + '">' + s.fps + 'p · ' + esc(profileTag) + '</span>' +
      '<h2 class="result-headline">' + esc(headline) + '</h2>' +
      '<p class="result-why">' + esc(why) + '</p>' +
      '<div class="metric-grid cols-3">' +
        '<div class="metric-box">' +
          '<span class="metric-label">고정 셔터</span>' +
          '<span class="metric-val">' + esc(res.shutter.label) + '</span>' +
          '<span class="metric-sub">' + esc(res.shutter.note) + '</span>' +
        '</div>' +
        '<div class="metric-box">' +
          '<span class="metric-label">필요 ND</span>' +
          '<span class="metric-val">' + (res.isBright ? res.nd.filter.name + ' (' + res.nd.nearestStops + '스톱)' : '불필요') + '</span>' +
          '<span class="metric-sub">' + (res.isBright ? '정확 필요 ' + res.neededNdStops.toFixed(1) + '스톱' : '필터를 빼고 촬영') + '</span>' +
        '</div>' +
        '<div class="metric-box">' +
          '<span class="metric-label">추천 ISO</span>' +
          '<span class="metric-val">' + esc(isoValText) + '</span>' +
          '<span class="metric-sub">' + esc(isoSub) + '</span>' +
        '</div>' +
      '</div>' +
      ndGuideHtml +
      fallbackHtml +
      renderWarnings(res.warnings);
  }

  // ---------- TAB D: 기본 계산기 ----------
  function renderTabD() {
    var sub = state.tabD.sub;
    var subBtns = $('d-subtab-bar').querySelectorAll('.seg-btn');
    for (var i = 0; i < subBtns.length; i++) {
      subBtns[i].classList.toggle('active', subBtns[i].getAttribute('data-sub') === sub);
    }
    $('d-sub-exp').hidden = (sub !== 'exp');
    $('d-sub-dof').hidden = (sub !== 'dof');
    $('d-sub-fov').hidden = (sub !== 'fov');

    if (sub === 'exp') renderTabDExp();
    else if (sub === 'dof') renderTabDDof();
    else renderTabDFov();
  }

  function solveCurrentDExp() {
    var e = state.tabD.exp;
    return Calc.solveExposure({
      solveFor: e.solveFor,
      mode: e.mode,
      profile: e.mode === 'movie' ? e.profile : 'std',
      fps: e.mode === 'movie' ? e.fps : null,
      ev: e.ev,
      fNumber: e.fNumber,
      shutterSec: e.shutterSec,
      iso: e.iso,
      ndStops: e.ndStops
    }, GEAR);
  }

  function renderTabDExp() {
    var e = state.tabD.exp;
    syncDExpIsoOptions(e.mode);
    var res = solveCurrentDExp();

    var mBtns = $('d-exp-mode').querySelectorAll('.seg-btn');
    for (var i = 0; i < mBtns.length; i++) {
      mBtns[i].classList.toggle('active', mBtns[i].getAttribute('data-val') === e.mode);
    }
    $('d-exp-movie-opts').hidden = (e.mode !== 'movie');

    var pBtns = $('d-exp-profile').querySelectorAll('.seg-btn');
    for (var pi = 0; pi < pBtns.length; pi++) {
      pBtns[pi].classList.toggle('active', pBtns[pi].getAttribute('data-val') === e.profile);
    }
    var fpsBtns = $('d-exp-fps').querySelectorAll('.chip');
    for (var fi = 0; fi < fpsBtns.length; fi++) {
      fpsBtns[fi].classList.toggle('active', Number(fpsBtns[fi].getAttribute('data-val')) === e.fps);
    }

    var sBtns = $('d-exp-solvefor').querySelectorAll('.seg-btn');
    for (var j = 0; j < sBtns.length; j++) {
      sBtns[j].classList.toggle('active', sBtns[j].getAttribute('data-val') === e.solveFor);
    }

    $('d-wrap-ev').classList.toggle('field-solved', e.solveFor === 'ev');
    $('d-wrap-aperture').classList.toggle('field-solved', e.solveFor === 'aperture');
    $('d-wrap-shutter').classList.toggle('field-solved', e.solveFor === 'shutter');
    $('d-wrap-iso').classList.toggle('field-solved', e.solveFor === 'iso');

    $('d-exp-ev').disabled = (e.solveFor === 'ev');
    $('d-exp-aperture').disabled = (e.solveFor === 'aperture');
    $('d-exp-shutter').disabled = (e.solveFor === 'shutter');
    $('d-exp-iso').disabled = (e.solveFor === 'iso');

    $('d-exp-ev').value = isFinite(res.ev) ? Number(res.ev.toFixed(2)) : e.ev;
    if (e.solveFor !== 'aperture' || res.snappedAperture) {
      $('d-exp-aperture').value = String(e.solveFor === 'aperture' ? res.snappedAperture : e.fNumber);
    }
    if (e.solveFor !== 'shutter' || res.snappedShutter) {
      $('d-exp-shutter').value = String(e.solveFor === 'shutter' ? res.snappedShutter.sec : e.shutterSec);
    }
    if (e.solveFor !== 'iso' || res.snappedIso) {
      $('d-exp-iso').value = String(e.solveFor === 'iso' ? res.snappedIso : e.iso);
    }
    $('d-exp-nd').value = String(e.ndStops);

    var headline;
    var why;
    if (e.solveFor === 'ev') {
      headline = 'EV100 = ' + res.ev.toFixed(2);
      why = fmtF(res.fNumber) + ' · ' + res.shutterLabel + ' · ISO ' + res.iso + (res.ndStops ? ' · ND ' + res.ndStops + '스톱' : '') + ' 기준 장면 밝기입니다.';
    } else if (e.solveFor === 'aperture') {
      headline = '필요 조리개 ' + fmtF(res.fNumber) + (res.snappedAperture ? ' (추천 f/' + res.snappedAperture + ')' : ' (렌즈 한계 초과 · 불가)');
      why = 'EV ' + res.ev.toFixed(1) + '에서 ' + res.shutterLabel + '·ISO ' + res.iso + '을 맞추는 조리개입니다.';
    } else if (e.solveFor === 'shutter') {
      headline = '필요 셔터 ' + res.shutterLabel + (res.snappedShutter ? ' (스텝 ' + res.snappedShutter.label + ')' : ' (셔터 한계 초과 · 불가)');
      why = 'EV ' + res.ev.toFixed(1) + '에서 ' + fmtF(res.fNumber) + '·ISO ' + res.iso + '을 맞추는 셔터 속도입니다.';
    } else {
      headline = '필요 ISO ' + Math.round(res.iso) + (res.snappedIso ? ' (스텝 ' + res.snappedIso + ')' : ' (ISO 한계 초과 · 불가)');
      why = 'EV ' + res.ev.toFixed(1) + '에서 ' + fmtF(res.fNumber) + '·' + res.shutterLabel + '을 맞추는 감도입니다.';
    }

    var hasErr = res.warnings.some(function (w) { return w.level === 'error'; });
    var hasWarn = res.warnings.some(function (w) { return w.level === 'warn'; });
    var statusCls = hasErr ? 'status-err' : (hasWarn ? 'status-warn' : 'status-ok');

    setSticky('d-exp-sticky', statusCls, headline, e.mode === 'movie' ? (e.fps + 'p') : '');

    var card = $('d-exp-result');
    card.className = 'result-card ' + statusCls;
    card.innerHTML =
      '<span class="status-tag ' + (hasErr ? 'tag-err' : (hasWarn ? 'tag-warn' : 'tag-ok')) + '">노출 계산 결과</span>' +
      '<h2 class="result-headline">' + esc(headline) + '</h2>' +
      '<p class="result-why">' + esc(why) + '</p>' +
      renderWarnings(res.warnings);
  }

  function renderTabDDof() {
    var d = state.tabD.dof;
    var res = Calc.depthOfField(d.focalMm, d.fNumber, d.distM, d.cocMm, GEAR, d.crop);

    var cropBtns = $('d-dof-crop-group').querySelectorAll('.seg-btn');
    for (var ci = 0; ci < cropBtns.length; ci++) {
      cropBtns[ci].classList.toggle('active', Math.abs(Number(cropBtns[ci].getAttribute('data-val')) - d.crop) < 0.05);
    }
    var fChips = $('d-dof-focal-chips').querySelectorAll('.chip');
    for (var fi = 0; fi < fChips.length; fi++) {
      fChips[fi].classList.toggle('active', Number(fChips[fi].getAttribute('data-val')) === d.focalMm);
    }

    $('d-dof-focal').value = d.focalMm;
    $('d-dof-focal-val').textContent = d.focalMm + ' mm' + (d.crop > 1 ? ' (환산 ' + (d.focalMm * d.crop).toFixed(1).replace(/\.0$/, '') + 'mm)' : '');
    $('d-dof-min-focus-hint').textContent = '최소 초점거리: ' + res.minFocus.meters.toFixed(2) + 'm (' + res.minFocus.label + ')' +
      (d.crop > 1 ? ' · S35 유효 CoC ' + res.effectiveCocMm.toFixed(3) + 'mm' : '');
    $('d-dof-aperture').value = String(d.fNumber);
    $('d-dof-dist').value = d.distM;
    $('d-dof-coc').value = d.cocMm;

    var hasErr = res.warnings.some(function (w) { return w.level === 'error'; });
    var hasWarn = res.warnings.some(function (w) { return w.level === 'warn'; });
    var statusCls = hasErr ? 'status-err' : (hasWarn ? 'status-warn' : 'status-ok');
    var headline = fmtM(res.nearM) + ' ~ ' + fmtM(res.farM);

    setSticky('d-dof-sticky', statusCls, headline, '총 ' + fmtM(res.totalM));

    var card = $('d-dof-result');
    card.className = 'result-card ' + statusCls;
    card.innerHTML =
      '<span class="status-tag ' + (hasErr ? 'tag-err' : (hasWarn ? 'tag-warn' : 'tag-info')) + '">심도 계산 (' + d.focalMm + 'mm · ' + fmtF(d.fNumber) + (d.crop > 1 ? ' · S35' : '') + ')</span>' +
      '<h2 class="result-headline">' + esc(headline) + '</h2>' +
      '<p class="result-why">총 선명 폭 ' + fmtM(res.totalM) + ' (앞 ' + fmtM(res.inFrontM) + ' / 뒤 ' + fmtM(res.behindM) + ')</p>' +
      '<div class="metric-grid">' +
        '<div class="metric-box">' +
          '<span class="metric-label">과초점거리</span>' +
          '<span class="metric-val">' + fmtM(res.hyperfocalM) + '</span>' +
          '<span class="metric-sub">여기에 맞추면 ' + fmtM(res.hyperfocalM / 2) + ' ~ ∞ 선명</span>' +
        '</div>' +
        '<div class="metric-box">' +
          '<span class="metric-label">최소 초점거리</span>' +
          '<span class="metric-val">' + res.minFocus.meters.toFixed(2) + ' m</span>' +
          '<span class="metric-sub">' + esc(res.minFocus.label) + '</span>' +
        '</div>' +
      '</div>' +
      renderWarnings(res.warnings);
  }

  function renderTabDFov() {
    var f = state.tabD.fov;
    var modeObj = FOV_MODES[f.modeIdx] || FOV_MODES[0];
    var res = Calc.fieldOfView(f.focalMm, modeObj.crop, f.distM, GEAR, { aspect: modeObj.aspect });

    var modeBtns = $('d-fov-mode').querySelectorAll('.chip');
    for (var i = 0; i < modeBtns.length; i++) {
      modeBtns[i].classList.toggle('active', Number(modeBtns[i].getAttribute('data-idx')) === f.modeIdx);
    }
    var fChips = $('d-fov-focal-chips').querySelectorAll('.chip');
    for (var fi = 0; fi < fChips.length; fi++) {
      fChips[fi].classList.toggle('active', Number(fChips[fi].getAttribute('data-val')) === f.focalMm);
    }

    $('d-fov-focal').value = f.focalMm;
    $('d-fov-focal-val').textContent = f.focalMm + ' mm (환산 ' + res.equivFocalMm.toFixed(1).replace(/\.0$/, '') + 'mm)';
    $('d-fov-min-focus-hint').textContent = '최소 초점거리: ' + res.minFocus.meters.toFixed(2) + 'm (' + res.minFocus.label + ')' +
      (res.maxMag ? ' · 최대배율 ' + res.maxMag.ratioLabel + ' (' + res.maxMag.label + ')' : '');
    $('d-fov-dist').value = f.distM;

    var hasErr = res.warnings.some(function (w) { return w.level === 'error'; });
    var hasWarn = res.warnings.some(function (w) { return w.level === 'warn'; });
    var statusCls = hasErr ? 'status-err' : (hasWarn ? 'status-warn' : 'status-ok');
    var headline = '가로 ' + res.hDeg.toFixed(1) + '° · 세로 ' + res.vDeg.toFixed(1) + '°';

    setSticky('d-fov-sticky', statusCls, headline, fmtM(res.widthM) + ' × ' + fmtM(res.heightM));

    var card = $('d-fov-result');
    card.className = 'result-card ' + statusCls;
    card.innerHTML =
      '<span class="status-tag ' + (hasErr ? 'tag-err' : (hasWarn ? 'tag-warn' : 'tag-info')) + '">' +
        esc(modeObj.desc) + ' · 환산 ' + res.equivFocalMm.toFixed(1).replace(/\.0$/, '') + 'mm' +
      '</span>' +
      '<h2 class="result-headline">' + esc(headline) + '</h2>' +
      '<p class="result-why">거리 ' + fmtM(f.distM) + '에서 프레임 폭 ' + fmtM(res.widthM) + ' × 높이 ' + fmtM(res.heightM) + ' (' + res.aspect + ' 기준).</p>' +
      '<div class="metric-grid cols-3">' +
        '<div class="metric-box">' +
          '<span class="metric-label">대각 화각</span>' +
          '<span class="metric-val">' + res.dDeg.toFixed(1) + '°</span>' +
          '<span class="metric-sub">유효 센서 ' + res.sensorEffW.toFixed(1) + '×' + res.sensorEffH.toFixed(1) + 'mm</span>' +
        '</div>' +
        '<div class="metric-box">' +
          '<span class="metric-label">찍히는 가로 폭</span>' +
          '<span class="metric-val">' + fmtM(res.widthM) + '</span>' +
          '<span class="metric-sub">' + fmtM(f.distM) + ' 거리 기준</span>' +
        '</div>' +
        '<div class="metric-box">' +
          '<span class="metric-label">찍히는 세로 높이</span>' +
          '<span class="metric-val">' + fmtM(res.heightM) + '</span>' +
          '<span class="metric-sub">' + (res.aspect === '16:9' ? '16:9 영상 비율 반영' : '3:2 사진 센서 비율') + '</span>' +
        '</div>' +
      '</div>' +
      renderWarnings(res.warnings) +
      '<div class="alert-list"><div class="alert-item alert-info">ℹ️ 액티브 손떨림 보정 사용 시 약간의 추가 크롭이 발생합니다 (gear.json상 정확한 배율 미공개).</div></div>';
  }

  // ---------- TAB E: 내 장비 ----------
  function renderTabE() {
    var c = GEAR.camera;
    var l = GEAR.lens;
    var sources = [
      { label: 'Sony a7C II 스펙 (B&H)', url: c.sensor_mm.src },
      { label: 'Sony a7C II 영상 모드 리뷰', url: c.video_modes_src },
      { label: 'Sony a7C II IBIS 참고', url: c.ibis_stops.src },
      { label: 'Tamron 35-100mm F/2.8 (A078) 공식 스펙', url: l.src }
    ];

    $('e-gear-content').innerHTML =
      '<div class="panel">' +
        '<h2 class="panel-title">카메라: ' + esc(c.name) + '</h2>' +
        '<table class="spec-table">' +
          '<tr><th>센서 크기</th><td>' + c.sensor_mm.w + ' × ' + c.sensor_mm.h + ' mm (풀프레임)</td></tr>' +
          '<tr><th>해상도</th><td>' + c.resolution_px.w + ' × ' + c.resolution_px.h + ' px (약 33MP)</td></tr>' +
          '<tr><th>사진 ISO</th><td>네이티브 ' + c.iso_photo.native[0] + '~' + c.iso_photo.native[1] + ' / 확장 ' + c.iso_photo.extended[0] + '~' + c.iso_photo.extended[1] + '</td></tr>' +
          '<tr><th>영상 ISO</th><td>네이티브 ' + c.iso_video.native[0] + '~' + c.iso_video.native[1] + ' / 확장 ' + c.iso_video.extended[0] + '~' + c.iso_video.extended[1] + '</td></tr>' +
          '<tr><th>S-Log3 최소 ISO</th><td>' + c.slog3_min_iso.value + ' <span class="status-tag tag-warn" style="margin:0">확인 필요</span><div class="hint-line">' + esc(c.slog3_min_iso.note) + '</div></td></tr>' +
          '<tr><th>셔터 속도</th><td>기계식 ' + c.shutter.mechanical[0] + '~' + c.shutter.mechanical[1] + '초<br>전자식 ' + c.shutter.electronic[0] + '~' + c.shutter.electronic[1] + '초<br>영상 ' + c.shutter.movie[0] + '~' + c.shutter.movie[1] + '초</td></tr>' +
          '<tr><th>영상 크롭</th><td>' + c.video_modes.map(function (m) { return esc(m.name) + ' (' + m.crop.toFixed(1) + '×)'; }).join('<br>') + '</td></tr>' +
          '<tr><th>바디 손떨방(IBIS)</th><td>' + c.ibis_stops.value + ' 스톱</td></tr>' +
          '<tr><th>액티브 보정 크롭</th><td>미공개 (추가 크롭 발생 · 하드코딩 안 함)</td></tr>' +
        '</table>' +
      '</div>' +

      '<div class="panel">' +
        '<h2 class="panel-title">렌즈: ' + esc(l.name) + '</h2>' +
        '<table class="spec-table">' +
          '<tr><th>초점거리</th><td>' + l.focal_mm[0] + '–' + l.focal_mm[1] + ' mm</td></tr>' +
          '<tr><th>조리개</th><td>f/' + l.aperture.max + ' 고정 ~ f/' + l.aperture.min + ' (날 ' + l.blades + '매)</td></tr>' +
          '<tr><th>최소 초점거리</th><td>' + l.focal_mm[0] + 'mm: ' + l.min_focus_m[String(l.focal_mm[0])] + 'm / ' + l.focal_mm[1] + 'mm: ' + l.min_focus_m[String(l.focal_mm[1])] + 'm<div class="hint-line">중간 구간은 선형 보간으로 계산하며 "추정" 표시</div></td></tr>' +
          '<tr><th>최대 촬영 배율</th><td>' + l.focal_mm[0] + 'mm ' + l.max_magnification[String(l.focal_mm[0])] + ' / ' + l.focal_mm[1] + 'mm ' + l.max_magnification[String(l.focal_mm[1])] + '</td></tr>' +
          '<tr><th>필터 구경</th><td>' + l.filter_mm + ' mm (ND·GND 필터 기준)</td></tr>' +
          '<tr><th>무게 / OIS</th><td>' + l.weight_g + ' g / 렌즈 손떨방 ' + (l.ois ? '있음' : '없음 (바디 IBIS 사용)') + '</td></tr>' +
        '</table>' +
      '</div>' +

      '<div class="panel">' +
        '<h2 class="panel-title">출처 링크 (탭할 때만 외부 이동)</h2>' +
        '<div class="src-links">' +
          sources.map(function (s) {
            return '<a class="src-link" href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer">' +
              '<strong>' + esc(s.label) + '</strong><br>' + esc(s.url) +
            '</a>';
          }).join('') +
        '</div>' +
      '</div>';
  }

  // ---------- Event Wiring ----------
  function bindEvents() {
    $('btn-home').addEventListener('click', function () { setView('home'); });
    $('btn-home-pill').addEventListener('click', function () { setView('home'); });

    var gotoBtns = document.querySelectorAll('[data-goto]');
    for (var i = 0; i < gotoBtns.length; i++) {
      gotoBtns[i].addEventListener('click', function () {
        setView(this.getAttribute('data-goto'));
      });
    }

    var navBtns = document.querySelectorAll('.nav-btn');
    for (var j = 0; j < navBtns.length; j++) {
      navBtns[j].addEventListener('click', function () {
        setView(this.getAttribute('data-tab'));
      });
    }

    // Tab A events
    $('a-mode-group').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.seg-btn');
      if (!btn) return;
      state.tabA.mode = btn.getAttribute('data-mode');
      saveState();
      renderTabA();
    });
    $('a-preset-chips').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.chip');
      if (!btn) return;
      state.tabA.presetId = btn.getAttribute('data-id');
      state.tabA.stopDiff = parseFloat(btn.getAttribute('data-diff'));
      saveState();
      renderTabA();
    });
    $('a-diff-range').addEventListener('input', function () {
      state.tabA.presetId = null;
      state.tabA.stopDiff = parseFloat(this.value);
      saveState();
      renderTabA();
    });
    $('a-diff-minus').addEventListener('click', function () {
      state.tabA.presetId = null;
      state.tabA.stopDiff = Math.max(0, Number((state.tabA.stopDiff - 0.5).toFixed(1)));
      saveState();
      renderTabA();
    });
    $('a-diff-plus').addEventListener('click', function () {
      state.tabA.presetId = null;
      state.tabA.stopDiff = Math.min(10, Number((state.tabA.stopDiff + 0.5).toFixed(1)));
      saveState();
      renderTabA();
    });

    // Tab B events
    $('b-crop-group').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.seg-btn');
      if (!btn) return;
      state.tabB.crop = Number(btn.getAttribute('data-val'));
      saveState();
      renderTabB();
    });
    $('b-focal-chips').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.chip');
      if (!btn) return;
      state.tabB.focalMm = Number(btn.getAttribute('data-val'));
      saveState();
      renderTabB();
    });
    $('b-focal-range').addEventListener('input', function () {
      state.tabB.focalMm = Number(this.value);
      saveState();
      renderTabB();
    });
    $('b-subject-chips').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.chip');
      if (!btn) return;
      state.tabB.subjectM = Number(btn.getAttribute('data-val'));
      saveState();
      renderTabB();
    });
    $('b-subject-input').addEventListener('input', function () {
      var v = parseFloat(this.value);
      if (v > 0) {
        state.tabB.subjectM = v;
        saveState();
        renderTabB();
      }
    });
    $('b-sub-minus').addEventListener('click', function () {
      state.tabB.subjectM = Math.max(0.2, Number((state.tabB.subjectM - 0.5).toFixed(1)));
      saveState();
      renderTabB();
    });
    $('b-sub-plus').addEventListener('click', function () {
      state.tabB.subjectM = Number((state.tabB.subjectM + 0.5).toFixed(1));
      saveState();
      renderTabB();
    });

    $('b-bg-chips').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.chip');
      if (!btn) return;
      var val = btn.getAttribute('data-val');
      if (val === 'inf') {
        state.tabB.isInf = true;
      } else {
        state.tabB.isInf = false;
        state.tabB.backgroundM = Number(val);
      }
      saveState();
      renderTabB();
    });
    $('b-bg-input').addEventListener('input', function () {
      var v = parseFloat(this.value);
      if (v > 0) {
        state.tabB.isInf = false;
        state.tabB.backgroundM = v;
        saveState();
        renderTabB();
      }
    });
    $('b-bg-minus').addEventListener('click', function () {
      state.tabB.isInf = false;
      state.tabB.backgroundM = Math.max(0.5, Number((state.tabB.backgroundM - 1).toFixed(1)));
      saveState();
      renderTabB();
    });
    $('b-bg-plus').addEventListener('click', function () {
      state.tabB.isInf = false;
      state.tabB.backgroundM = Number((state.tabB.backgroundM + 1).toFixed(1));
      saveState();
      renderTabB();
    });

    $('b-coc-chips').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.chip');
      if (!btn) return;
      state.tabB.cocMm = Number(btn.getAttribute('data-val'));
      saveState();
      renderTabB();
    });
    $('b-coc-input').addEventListener('input', function () {
      var v = parseFloat(this.value);
      if (v >= 0.005 && v <= 0.1) {
        state.tabB.cocMm = v;
        saveState();
        renderTabB();
      }
    });

    // Tab C events
    $('c-fps-chips').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.chip');
      if (!btn) return;
      state.tabC.fps = Number(btn.getAttribute('data-val'));
      saveState();
      renderTabC();
    });
    $('c-profile-group').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.seg-btn');
      if (!btn) return;
      state.tabC.profile = btn.getAttribute('data-val');
      saveState();
      renderTabC();
    });
    $('c-aperture-chips').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.chip');
      if (!btn) return;
      state.tabC.fNumber = Number(btn.getAttribute('data-val'));
      saveState();
      renderTabC();
    });
    $('c-aperture-select').addEventListener('change', function () {
      state.tabC.fNumber = Number(this.value);
      saveState();
      renderTabC();
    });
    $('c-ev-chips').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.chip');
      if (!btn) return;
      state.tabC.sceneEv = Number(btn.getAttribute('data-ev'));
      saveState();
      renderTabC();
    });
    $('c-ev-range').addEventListener('input', function () {
      state.tabC.sceneEv = Number(this.value);
      saveState();
      renderTabC();
    });
    $('c-ev-minus').addEventListener('click', function () {
      state.tabC.sceneEv = Math.max(0, Number((state.tabC.sceneEv - 0.5).toFixed(1)));
      saveState();
      renderTabC();
    });
    $('c-ev-plus').addEventListener('click', function () {
      state.tabC.sceneEv = Math.min(17, Number((state.tabC.sceneEv + 0.5).toFixed(1)));
      saveState();
      renderTabC();
    });
    $('c-shutter-rule-group').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.seg-btn');
      if (!btn) return;
      state.tabC.shutterRule = btn.getAttribute('data-val');
      saveState();
      renderTabC();
    });
    $('c-shutter-custom').addEventListener('change', function () {
      state.tabC.customShutterSec = Number(this.value);
      saveState();
      renderTabC();
    });
    $('c-avail-nd').addEventListener('change', function () {
      state.tabC.availableNdStops = Number(this.value);
      saveState();
      renderTabC();
    });

    // Tab D events
    $('d-subtab-bar').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.seg-btn');
      if (!btn) return;
      state.tabD.sub = btn.getAttribute('data-sub');
      saveState();
      renderTabD();
    });
    $('d-exp-mode').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.seg-btn');
      if (!btn) return;
      state.tabD.exp.mode = btn.getAttribute('data-val');
      saveState();
      renderTabDExp();
    });
    $('d-exp-profile').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.seg-btn');
      if (!btn) return;
      state.tabD.exp.profile = btn.getAttribute('data-val');
      saveState();
      renderTabDExp();
    });
    $('d-exp-fps').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.chip');
      if (!btn) return;
      state.tabD.exp.fps = Number(btn.getAttribute('data-val'));
      saveState();
      renderTabDExp();
    });
    $('d-exp-solvefor').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.seg-btn');
      if (!btn) return;
      var nextTarget = btn.getAttribute('data-val');
      if (nextTarget === state.tabD.exp.solveFor) return;

      // Commit the currently computed value into state before switching target
      var curRes = solveCurrentDExp();
      var prevTarget = state.tabD.exp.solveFor;
      if (prevTarget === 'ev' && isFinite(curRes.ev)) {
        state.tabD.exp.ev = Number(curRes.ev.toFixed(2));
      } else if (prevTarget === 'aperture' && curRes.snappedAperture) {
        state.tabD.exp.fNumber = curRes.snappedAperture;
      } else if (prevTarget === 'shutter' && curRes.snappedShutter) {
        state.tabD.exp.shutterSec = curRes.snappedShutter.sec;
      } else if (prevTarget === 'iso' && curRes.snappedIso) {
        state.tabD.exp.iso = curRes.snappedIso;
      }

      state.tabD.exp.solveFor = nextTarget;
      saveState();
      renderTabDExp();
    });
    $('d-exp-ev').addEventListener('input', function () {
      var v = parseFloat(this.value);
      if (isFinite(v)) {
        state.tabD.exp.ev = v;
        saveState();
        renderTabDExp();
      }
    });
    $('d-exp-aperture').addEventListener('change', function () {
      state.tabD.exp.fNumber = Number(this.value);
      saveState();
      renderTabDExp();
    });
    $('d-exp-shutter').addEventListener('change', function () {
      state.tabD.exp.shutterSec = Number(this.value);
      saveState();
      renderTabDExp();
    });
    $('d-exp-iso').addEventListener('change', function () {
      state.tabD.exp.iso = Number(this.value);
      saveState();
      renderTabDExp();
    });
    $('d-exp-nd').addEventListener('change', function () {
      state.tabD.exp.ndStops = Number(this.value);
      saveState();
      renderTabDExp();
    });

    // D2 DoF
    $('d-dof-crop-group').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.seg-btn');
      if (!btn) return;
      state.tabD.dof.crop = Number(btn.getAttribute('data-val'));
      saveState();
      renderTabDDof();
    });
    $('d-dof-focal-chips').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.chip');
      if (!btn) return;
      state.tabD.dof.focalMm = Number(btn.getAttribute('data-val'));
      saveState();
      renderTabDDof();
    });
    $('d-dof-focal').addEventListener('input', function () {
      state.tabD.dof.focalMm = Number(this.value);
      saveState();
      renderTabDDof();
    });
    $('d-dof-aperture').addEventListener('change', function () {
      state.tabD.dof.fNumber = Number(this.value);
      saveState();
      renderTabDDof();
    });
    $('d-dof-dist').addEventListener('input', function () {
      var v = parseFloat(this.value);
      if (v > 0) {
        state.tabD.dof.distM = v;
        saveState();
        renderTabDDof();
      }
    });
    $('d-dof-coc').addEventListener('input', function () {
      var v = parseFloat(this.value);
      if (v >= 0.005) {
        state.tabD.dof.cocMm = v;
        saveState();
        renderTabDDof();
      }
    });

    // D3 FOV
    $('d-fov-mode').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.chip');
      if (!btn) return;
      state.tabD.fov.modeIdx = Number(btn.getAttribute('data-idx'));
      saveState();
      renderTabDFov();
    });
    $('d-fov-focal-chips').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.chip');
      if (!btn) return;
      state.tabD.fov.focalMm = Number(btn.getAttribute('data-val'));
      saveState();
      renderTabDFov();
    });
    $('d-fov-focal').addEventListener('input', function () {
      state.tabD.fov.focalMm = Number(this.value);
      saveState();
      renderTabDFov();
    });
    $('d-fov-dist').addEventListener('input', function () {
      var v = parseFloat(this.value);
      if (v > 0) {
        state.tabD.fov.distM = v;
        saveState();
        renderTabDFov();
      }
    });
    $('d-fov-minus').addEventListener('click', function () {
      state.tabD.fov.distM = Math.max(0.2, Number((state.tabD.fov.distM - 1).toFixed(1)));
      saveState();
      renderTabDFov();
    });
    $('d-fov-plus').addEventListener('click', function () {
      state.tabD.fov.distM = Number((state.tabD.fov.distM + 1).toFixed(1));
      saveState();
      renderTabDFov();
    });
  }

  function renderAll() {
    renderTabA();
    renderTabB();
    renderTabC();
    renderTabD();
    renderTabE();
    setView(state.view);
  }

  function registerSW() {
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('./sw.js').catch(function () {
        // Ignore registration failures in unsupported contexts
      });
    }
  }

  populateSelects();
  bindEvents();
  renderAll();
  registerSW();
})();
