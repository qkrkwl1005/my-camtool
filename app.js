(function () {
  'use strict';

  var Calc = window.Calc;
  var GEAR = Calc.DEFAULT_GEAR;
  var VALID_VIEWS = ['setup', 'meter', 'coach', 'tools'];
  var VALID_MODES = ['video', 'sharp', 'backlight'];
  var PRESET_STORAGE_KEY = 'myCamtoolUserPresetsV12';
  var OUTDOOR_STORAGE_KEY = 'myCamtoolOutdoorV14';
  var ONBOARD_STORAGE_KEY = 'myCamtoolOnboardedV14';
  var STATE_STORAGE_KEY = 'myCamtoolStateV16';

  var EV_LABELS = [
    { ev: 15, name: '맑은 대낮' },
    { ev: 13.5, name: '구름 낀 날' },
    { ev: 12, name: '흐린 야외' },
    { ev: 10, name: '노을 · 그늘' },
    { ev: 8, name: '밝은 실내' },
    { ev: 6.5, name: '어두운 실내' }
  ];

  var QUICK_PRESETS = [
    { id: 'qp-outdoor-video', title: '야외 인물 영상', sub: '24p · S-Log3 · f/2.8 · 대낮', mode: 'video', patch: { fps: 24, profile: 'slog3', aperture: 2.8, ev: 15 } },
    { id: 'qp-cafe-video', title: '카페 · 실내 영상', sub: '24p · S-Log3 · f/2.8 · 실내', mode: 'video', patch: { fps: 24, profile: 'slog3', aperture: 2.8, ev: 8 } },
    { id: 'qp-travel-sharp', title: '여행 인물+배경 선명', sub: '35mm · 사람 2m · 배경 ∞', mode: 'sharp', patch: { focal: 35, sub: 2, bg: Infinity, cropMode: 'ff' } },
    { id: 'qp-beach-back', title: '해변 강한 역광', sub: '사진 RAW · 밝기 차 +6.5스톱', mode: 'backlight', patch: { mode: 'photo_raw', diff: 6.5 } }
  ];

  function todayIso() {
    var d = new Date();
    var m = d.getMonth() + 1;
    var day = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
  }

  function nowMinutes() {
    var d = new Date();
    return Math.floor((d.getHours() * 60 + d.getMinutes()) / 5) * 5;
  }

  function makeDefaultState() {
    var seoul = Calc.TRAVEL_CITIES[0];
    return {
      view: 'setup',
      setupMode: 'video',
      cplStops: GEAR.filter.cpl_stops.default,
      video: { fps: 24, profile: 'slog3', aperture: 2.8, ev: 15 },
      sharp: { focal: 35, sub: 2, bg: 10, cropMode: 'ff', coc: GEAR.defaults.coc_mm },
      backlight: { mode: 'photo_raw', diff: 5.0 },
      meter: {
        active: false,
        locked: false,
        normX: 0.5,
        normY: 0.5,
        meteringMode: 'spot',
        sceneId: 'standard',
        weatherId: 'sunny',
        focalMm: 35,
        subjectM: 2,
        bgM: 20,
        evComp: 0,
        previewOn: true,
        zebraOn: false,
        formatId: 'photo_raw',
        targetZone: 5.0,
        anchorEv: 15.0,
        anchorSource: 'preset',
        sim: { on: false, f: 8, ss: 1 / 60, iso: 800 },
        iso: 100,
        shutterMode: 'photo_mech',
        ndStops: 0,
        purpose: 'general',
        selectedFNumber: null,
        spot: {
          deltaEv: 0,
          exactZone: 5.0,
          zoneIndex: 5,
          clipWarn: false,
          clippedChannelLabel: '',
          yLin: 0.18,
          meanR: 118,
          meanG: 118,
          meanB: 118
        },
        spotA: null
      },
      coach: {
        loaded: false,
        exifOnly: false,
        format: '',
        filename: '',
        previewUrl: '',
        exif: null,
        pixels: null,
        pane: 'photo',
        goal: 'auto',
        filterStops: 0,
        baseLook: 'FL',
        videoProfile: 'slog3',
        videoFps: 24,
        manualAp: 2.8,
        manualShutter: 1 / 500,
        manualIso: 100
      },
      sun: {
        cityId: seoul.id,
        lat: seoul.lat,
        lon: seoul.lon,
        tzOffsetMin: seoul.tzOffsetMin,
        dateStr: todayIso(),
        minutesLocal: nowMinutes(),
        headingDeg: null,
        compassActive: false,
        compassAccuracy: null
      },
      calc: {
        sub: 'exp',
        expMode: 'photo_mech',
        solveFor: 'ev',
        ap: 2.8,
        shutterSec: 1 / 500,
        iso: 100,
        ev: 15,
        ndStops: 0,
        movieProfile: 'slog3',
        movieFps: 24,
        dofFocal: 35,
        dofAp: 2.8,
        dofDist: 2,
        dofCrop: 'ff',
        dofCoc: GEAR.defaults.coc_mm,
        fovFocal: 35,
        fovDist: 3,
        fovAspect: '3:2',
        fovCrop: 'ff'
      },
      tools: {
        motionId: 'portrait',
        motionFocal: 50,
        motionEv: 13,
        motionAp: 2.8,
        longTarget: 'silk',
        longBaseDen: 125,
        checklistId: 'still1'
      }
    };
  }

  var state = makeDefaultState();
  var typingInputEl = null;
  var toastTimer = null;
  var toastUndoFn = null;
  var compassListener = null;
  var compassAbsListener = null;
  var sheetReturnEl = null;
  var sheetEscHandler = null;
  var lastHeadlines = {};
  var meterStream = null;
  var meterRafId = null;
  var meterLastSampleTs = 0;
  var meterReadCanvas = null;
  var meterReadCtx = null;
  var meterSaveBlobUrl = null;
  var meterLastZoneHtml = '';
  var meterLastComboHtml = '';
  var meterCameraGranted = false;
  var meterTimerId = null;
  var meterTimerRemaining = 0;
  var meterTimerTarget = 0;
  var lastSunWeather = null;
  var checklistTicks = {};
  var lastMeterRecommendation = null;
  var lastSimPickerKey = '';
  var wakeLockSentinel = null;

  function requestWakeLock() {
    if (!navigator.wakeLock || !navigator.wakeLock.request || document.hidden) return;
    if (wakeLockSentinel) return;
    navigator.wakeLock.request('screen').then(function (s) {
      wakeLockSentinel = s;
      s.addEventListener('release', function () { wakeLockSentinel = null; });
    }).catch(function () {});
  }

  function releaseWakeLock() {
    if (wakeLockSentinel) {
      try { wakeLockSentinel.release(); } catch (e) {}
      wakeLockSentinel = null;
    }
  }

  function saveAppState() {
    try {
      var sharpCopy = Object.assign({}, state.sharp);
      if (!isFinite(sharpCopy.bg)) sharpCopy.bg = 'inf';
      localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify({
        setupMode: state.setupMode,
        cplStops: state.cplStops,
        cplModel: 'dial-total-measured',
        video: state.video,
        sharp: sharpCopy,
        backlight: state.backlight,
        sunCityId: state.sun.cityId,
        calc: state.calc,
        tools: state.tools,
        meter: {
          meteringMode: state.meter.meteringMode,
          sceneId: state.meter.sceneId,
          weatherId: state.meter.weatherId,
          focalMm: state.meter.focalMm,
          subjectM: state.meter.subjectM,
          bgM: state.meter.bgM,
          evComp: state.meter.evComp,
          previewOn: state.meter.previewOn,
          zebraOn: state.meter.zebraOn,
          formatId: state.meter.formatId,
          targetZone: state.meter.targetZone,
          anchorEv: state.meter.anchorEv,
          iso: state.meter.iso,
          shutterMode: state.meter.shutterMode,
          ndStops: state.meter.ndStops,
          purpose: state.meter.purpose,
          tripod: !!state.meter.tripod,
          anchorSource: state.meter.anchorSource || 'preset',
          sim: state.meter.sim,
          phoneTrim: Number(state.meter.phoneTrim) || 0,
          refEv100: state.meter.refEv100,
          refFilterStops: state.meter.refFilterStops
        }
      }));
    } catch (e) {}
  }

  function restoreAppState() {
    try {
      var raw = localStorage.getItem(STATE_STORAGE_KEY);
      if (!raw) return;
      var saved = JSON.parse(raw);
      if (saved.setupMode && VALID_MODES.indexOf(saved.setupMode) !== -1) state.setupMode = saved.setupMode;
      if (typeof saved.cplStops === 'number' && saved.cplStops >= 0 && saved.cplStops <= 2.5) state.cplStops = saved.cplStops;
      if (saved.video) Object.assign(state.video, saved.video);
      if (saved.sharp) {
        Object.assign(state.sharp, saved.sharp);
        if (state.sharp.bg === 'inf' || state.sharp.bg === null) state.sharp.bg = Infinity;
      }
      if (saved.backlight) Object.assign(state.backlight, saved.backlight);
      if (saved.sunCityId) {
        state.sun.cityId = saved.sunCityId;
        for (var ci = 0; ci < Calc.TRAVEL_CITIES.length; ci++) {
          if (Calc.TRAVEL_CITIES[ci].id === saved.sunCityId) {
            state.sun.lat = Calc.TRAVEL_CITIES[ci].lat;
            state.sun.lon = Calc.TRAVEL_CITIES[ci].lon;
            state.sun.tzOffsetMin = Calc.TRAVEL_CITIES[ci].tzOffsetMin;
            break;
          }
        }
      }
      if (saved.calc) Object.assign(state.calc, saved.calc);
      if (saved.tools && typeof saved.tools === 'object') Object.assign(state.tools, saved.tools);
      if (saved.meter) Object.assign(state.meter, saved.meter);
      // v30: wall test showed the H&Y NOVA dial already includes the CPL loss. Convert saved "dial + CPL" totals.
      if (saved.cplModel !== 'dial-total-measured') {
        var oldCpl = typeof saved.cplStops === 'number' ? saved.cplStops : 1.25;
        var toDial = function (nd) {
          nd = Number(nd) || 0;
          if (oldCpl > 0.05 && nd > oldCpl + 1.2) return Math.max(1.5, Math.min(5, Math.round((nd - oldCpl) * 2) / 2));
          if (oldCpl > 0.05 && Math.abs(nd - oldCpl) < 0.06) return 0;
          return nd;
        };
        state.meter.ndStops = toDial(state.meter.ndStops);
        if (typeof state.meter.refFilterStops === 'number') state.meter.refFilterStops = toDial(state.meter.refFilterStops);
        state.cplStops = GEAR.filter.cpl_stops.default;
      }
    } catch (e) {}
  }

  function $(id) {
    return document.getElementById(id);
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function evHumanLabel(ev) {
    var best = EV_LABELS[0];
    var bestDist = Infinity;
    for (var i = 0; i < EV_LABELS.length; i++) {
      var d = Math.abs(EV_LABELS[i].ev - ev);
      if (d < bestDist) {
        bestDist = d;
        best = EV_LABELS[i];
      }
    }
    if (bestDist <= 0.35) return best.name + ' · EV ' + ev.toFixed(1).replace(/\.0$/, '');
    return 'EV ' + ev.toFixed(1);
  }

  function diffHumanLabel(diff) {
    if (diff <= 2.5) return '비슷함 · +' + diff.toFixed(1) + '스톱';
    if (diff <= 4.0) return '맑은 날 · +' + diff.toFixed(1) + '스톱';
    if (diff <= 6.0) return '역광 · +' + diff.toFixed(1) + '스톱';
    return '강한 역광 · +' + diff.toFixed(1) + '스톱';
  }

  function filterHumanLabel(stops) {
    if (stops <= 0.1) return '없음';
    if (stops <= 3.2) return 'ND 약 (~2.8스톱)';
    if (stops <= 5.2) return 'ND 중 (~4.5스톱)';
    return 'ND 강 (~6.3스톱)';
  }

  function syncInputValue(el, val) {
    if (!el) return;
    if (typingInputEl === el || document.activeElement === el) return;
    el.value = String(val);
  }

  function syncSliderFill(el) {
    if (!el) return;
    var min = parseFloat(el.min || '0');
    var max = parseFloat(el.max || '100');
    var val = parseFloat(el.value || '0');
    var pct = max > min ? Math.max(0, Math.min(100, ((val - min) / (max - min)) * 100)) : 0;
    el.style.setProperty('--slider-pct', pct.toFixed(1) + '%');
  }

  function syncSegThumb(container) {
    if (!container) return;
    var thumb = container.querySelector('.seg-thumb');
    var active = container.querySelector('.seg-btn.active');
    if (!thumb || !active) return;
    var rect = active.getBoundingClientRect();
    var parentRect = container.getBoundingClientRect();
    if (rect.width <= 0 || parentRect.width <= 0) return;
    var x = rect.left - parentRect.left;
    thumb.style.width = rect.width.toFixed(1) + 'px';
    thumb.style.transform = 'translateX(' + x.toFixed(1) + 'px)';
    thumb.classList.add('is-ready');
  }

  function syncNavThumb() {
    var nav = $('bottom-nav');
    if (!nav) return;
    var thumb = nav.querySelector('.nav-thumb');
    var active = nav.querySelector('.nav-btn.active');
    if (!thumb || !active) return;
    var rect = active.getBoundingClientRect();
    var parentRect = nav.getBoundingClientRect();
    if (rect.width <= 0) return;
    thumb.style.width = rect.width.toFixed(1) + 'px';
    thumb.style.transform = 'translateX(' + (rect.left - parentRect.left).toFixed(1) + 'px)';
    thumb.classList.add('is-ready');
  }

  function syncAllThumbs() {
    syncNavThumb();
    document.querySelectorAll('.seg-control').forEach(syncSegThumb);
  }

  function pulseCardIfChanged(cardEl, key, text) {
    if (!cardEl) return;
    if (lastHeadlines[key] !== undefined && lastHeadlines[key] !== text) {
      cardEl.classList.remove('is-pulsing');
      void cardEl.offsetWidth;
      cardEl.classList.add('is-pulsing');
    }
    lastHeadlines[key] = text;
  }

  function showToast(msg, undoFn) {
    var toast = $('app-toast');
    var msgEl = $('toast-msg');
    var undoBtn = $('toast-undo');
    if (!toast || !msgEl) return;
    if (toastTimer) clearTimeout(toastTimer);
    msgEl.textContent = msg;
    toastUndoFn = typeof undoFn === 'function' ? undoFn : null;
    if (undoBtn) undoBtn.hidden = !toastUndoFn;
    toast.classList.toggle('is-top', state.view === 'meter');
    toast.classList.add('is-open');
    toastTimer = setTimeout(function () {
      toast.classList.remove('is-open');
      toastUndoFn = null;
    }, toastUndoFn ? 4200 : 2400);
  }

  function hideToast() {
    var toast = $('app-toast');
    if (toast) toast.classList.remove('is-open');
    if (toastTimer) clearTimeout(toastTimer);
    toastUndoFn = null;
  }

  /* =========================================================
     Outdoor High-Contrast Mode, Onboarding & Glass Bottom Sheet
     ========================================================= */
  function applyOutdoorMode(enabled, silent) {
    var on = !!enabled;
    document.documentElement.classList.toggle('is-outdoor', on);
    var btn = $('btn-outdoor-mode');
    if (btn) {
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', on ? '#000000' : '#080A0F');
    try {
      localStorage.setItem(OUTDOOR_STORAGE_KEY, on ? '1' : '0');
    } catch (e) { /* ignore private mode */ }
    if (!silent) {
      showToast(on ? '야외 고대비 켜짐' : '야외 고대비 꺼짐');
    }
  }

  function initOutdoorMode() {
    var saved = false;
    try { saved = localStorage.getItem(OUTDOOR_STORAGE_KEY) === '1'; } catch (e) {}
    applyOutdoorMode(saved, true);
  }

  function initOnboarding() {
    var card = $('onboard-card');
    if (!card) return;
    var done = false;
    try { done = localStorage.getItem(ONBOARD_STORAGE_KEY) === '1'; } catch (e) {}
    card.hidden = done;
  }

  function dismissOnboarding() {
    var card = $('onboard-card');
    if (card) card.hidden = true;
    try { localStorage.setItem(ONBOARD_STORAGE_KEY, '1'); } catch (e) {}
    requestAnimationFrame(syncAllThumbs);
  }

  function closeSheet() {
    var backdrop = $('app-sheet-backdrop');
    var sheet = $('app-sheet');
    if (meterSaveBlobUrl) {
      try { URL.revokeObjectURL(meterSaveBlobUrl); } catch (e) {}
      meterSaveBlobUrl = null;
    }
    if (sheetEscHandler) {
      document.removeEventListener('keydown', sheetEscHandler);
      sheetEscHandler = null;
    }
    if (backdrop) backdrop.classList.remove('is-open');
    if (sheet) sheet.classList.remove('is-open');
    setTimeout(function () {
      if (backdrop && !backdrop.classList.contains('is-open')) backdrop.hidden = true;
      if (sheet && !sheet.classList.contains('is-open')) {
        sheet.hidden = true;
        var body = $('sheet-body');
        if (body) body.innerHTML = '';
      }
    }, 220);
    if (sheetReturnEl && typeof sheetReturnEl.focus === 'function') {
      try { sheetReturnEl.focus(); } catch (e) {}
    }
    sheetReturnEl = null;
  }

  function openSheet(opts) {
    var backdrop = $('app-sheet-backdrop');
    var sheet = $('app-sheet');
    var titleEl = $('sheet-title');
    var bodyEl = $('sheet-body');
    if (!backdrop || !sheet || !bodyEl) return;

    sheetReturnEl = opts.triggerEl || document.activeElement;
    if (titleEl) titleEl.textContent = opts.title || '선택';
    bodyEl.innerHTML = opts.bodyHtml || '';
    backdrop.hidden = false;
    sheet.hidden = false;
    void sheet.offsetWidth;
    backdrop.classList.add('is-open');
    sheet.classList.add('is-open');

    if (sheetEscHandler) document.removeEventListener('keydown', sheetEscHandler);
    sheetEscHandler = function (ev) {
      if (ev.key === 'Escape') closeSheet();
    };
    document.addEventListener('keydown', sheetEscHandler);

    if (typeof opts.onMount === 'function') {
      opts.onMount(bodyEl);
    }
  }

  function openGuideSheet(triggerEl) {
    openSheet({
      title: '3초 사용법',
      triggerEl: triggerEl,
      bodyHtml:
        '<div class="onboard-steps">' +
          '<div class="onboard-step"><span class="onboard-num">1</span><span><strong>세팅 · 존 측광</strong> — 실시간 컬러 화면을 탭해 풍경·인물·날씨별 최적 세팅을 미리 봅니다.</span></div>' +
          '<div class="onboard-step"><span class="onboard-num">2</span><span><strong>사진 코치</strong> — 소니 .ARW 원본 · 아이폰 .HEIC · .JPG를 기기 안에서 바로 분석합니다.</span></div>' +
          '<div class="onboard-step"><span class="onboard-num">3</span><span><strong>태양 · 도구</strong> — 골든아워·CPL 방향, 수동 계산기, 우상단 야외 고대비 버튼을 지원합니다.</span></div>' +
        '</div>' +
        '<button type="button" class="primary-cta" id="sheet-guide-ok">확인</button>',
      onMount: function (body) {
        var ok = body.querySelector('#sheet-guide-ok');
        if (ok) ok.addEventListener('click', closeSheet);
      }
    });
  }

  function syncPickerTriggers() {
    document.querySelectorAll('.picker-trigger[data-picker-for]').forEach(function (btn) {
      var sel = $(btn.getAttribute('data-picker-for'));
      var valSpan = btn.querySelector('.picker-val');
      if (!sel || !valSpan) return;
      if (sel.id === 'a-sun-city' && !sel.value) {
        valSpan.textContent = 'GPS 현재 위치';
        return;
      }
      var opt = sel.selectedIndex >= 0 ? sel.options[sel.selectedIndex] : null;
      valSpan.textContent = opt ? opt.textContent : '';
    });
  }

  function openSelectPicker(selectId, title, layout, triggerEl) {
    var sel = $(selectId);
    if (!sel) return;
    var lookDescMap = {};
    if (selectId === 'a-coach-look-select') {
      Calc.CREATIVE_LOOKS.forEach(function (lk) { lookDescMap[lk.id] = lk.desc; });
    }
    var currentVal = sel.value;
    var optsHtml = Array.prototype.map.call(sel.options, function (opt) {
      var active = opt.value === currentVal;
      var sub = lookDescMap[opt.value] ? '<span class="sheet-opt-sub">' + esc(lookDescMap[opt.value]) + '</span>' : '';
      return '<button type="button" class="sheet-opt' + (active ? ' active' : '') + '" data-opt-val="' + esc(opt.value) + '">' +
        '<span>' + esc(opt.textContent) + '</span>' + sub +
      '</button>';
    }).join('');
    var isGrid = layout === 'grid';
    openSheet({
      title: title || '선택',
      triggerEl: triggerEl,
      bodyHtml: '<div class="' + (isGrid ? 'sheet-grid' : 'sheet-list') + '">' + optsHtml + '</div>',
      onMount: function (body) {
        var activeBtn = body.querySelector('.sheet-opt.active');
        if (activeBtn && typeof activeBtn.scrollIntoView === 'function') {
          setTimeout(function () { activeBtn.scrollIntoView({ block: 'center', behavior: 'auto' }); }, 20);
        }
        body.addEventListener('click', function (ev) {
          var optBtn = ev.target.closest('[data-opt-val]');
          if (!optBtn) return;
          sel.value = optBtn.getAttribute('data-opt-val');
          sel.dispatchEvent(new Event('change', { bubbles: true }));
          syncPickerTriggers();
          closeSheet();
        });
      }
    });
  }

  /* =========================================================
     User Presets (localStorage + Custom Naming / Rename)
     ========================================================= */
  function loadUserPresets() {
    try {
      var raw = localStorage.getItem(PRESET_STORAGE_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.slice(0, 6) : [];
    } catch (e) {
      return [];
    }
  }

  function writeUserPresets(list) {
    try {
      localStorage.setItem(PRESET_STORAGE_KEY, JSON.stringify(list.slice(0, 6)));
    } catch (e) { /* ignore private mode quota */ }
  }

  function buildCurrentPresetDraft() {
    var mode = state.setupMode;
    if (mode === 'video') {
      return {
        mode: mode,
        tag: '영상',
        defaultName: evHumanLabel(state.video.ev).split(' · ')[0] + ' ' + state.video.fps + 'p · f/' + state.video.aperture,
        label: state.video.fps + 'p · ' + (state.video.profile === 'slog3' ? 'S-Log3' : '표준') + ' · f/' + state.video.aperture + ' · EV ' + state.video.ev,
        patch: Object.assign({}, state.video)
      };
    }
    if (mode === 'sharp') {
      return {
        mode: mode,
        tag: '선명',
        defaultName: state.sharp.focal + 'mm 둘다 선명',
        label: state.sharp.focal + 'mm · ' + state.sharp.sub + 'm ~ ' + (isFinite(state.sharp.bg) ? state.sharp.bg + 'm' : '∞'),
        patch: Object.assign({}, state.sharp, { bg: isFinite(state.sharp.bg) ? state.sharp.bg : 'inf' })
      };
    }
    var mLbl = state.backlight.mode === 'photo_raw' ? '사진 RAW' : (state.backlight.mode === 'video_slog3' ? 'S-Log3' : '표준');
    return {
      mode: mode,
      tag: '역광',
      defaultName: mLbl + ' 역광 +' + state.backlight.diff.toFixed(1),
      label: mLbl + ' · +' + state.backlight.diff.toFixed(1) + '스톱',
      patch: Object.assign({}, state.backlight)
    };
  }

  function openPresetEditorSheet(existingPreset, triggerEl) {
    var isEdit = !!(existingPreset && existingPreset.id);
    var draft = isEdit ? existingPreset : buildCurrentPresetDraft();
    var initialName = isEdit ? (existingPreset.name || existingPreset.label) : draft.defaultName;
    var quickNames = ['성수 오후 인물', '카페 실내 영상', '바닷가 역광', '여행 스냅', '해변 24p'];

    openSheet({
      title: isEdit ? '프리셋 이름 변경' : '내 프리셋 저장',
      triggerEl: triggerEl,
      bodyHtml:
        '<div class="sheet-recipe-pill">' + esc(draft.label) + '</div>' +
        '<input type="text" class="sheet-text-input" id="sheet-preset-name" maxlength="24" placeholder="프리셋 이름 입력" value="' + esc(initialName) + '">' +
        '<div class="sheet-tag-row">' +
          quickNames.map(function (n) {
            return '<button type="button" class="mini-btn" data-preset-pick="' + esc(n) + '">' + esc(n) + '</button>';
          }).join('') +
        '</div>' +
        '<div class="sheet-actions">' +
          '<button type="button" class="secondary-btn" id="sheet-preset-cancel">취소</button>' +
          '<button type="button" class="primary-cta" id="sheet-preset-save" style="min-height:44px">저장</button>' +
        '</div>',
      onMount: function (body) {
        var inp = body.querySelector('#sheet-preset-name');
        var saveBtn = body.querySelector('#sheet-preset-save');
        var cancelBtn = body.querySelector('#sheet-preset-cancel');
        if (inp) setTimeout(function () { inp.focus(); inp.select(); }, 40);

        function commit() {
          var finalName = ((inp && inp.value) || '').trim() || initialName;
          var list = loadUserPresets();
          if (isEdit) {
            list = list.map(function (item) {
              return item.id === existingPreset.id ? Object.assign({}, item, { name: finalName }) : item;
            });
            writeUserPresets(list);
            renderQuickPresets();
            closeSheet();
            showToast('프리셋 이름이 변경됨');
          } else {
            list.unshift({
              id: 'u-' + Date.now(),
              name: finalName,
              mode: draft.mode,
              tag: draft.tag,
              label: draft.label,
              patch: draft.patch
            });
            writeUserPresets(list.slice(0, 6));
            renderQuickPresets();
            closeSheet();
            showToast('내 프리셋에 저장됨');
          }
        }

        body.querySelectorAll('[data-preset-pick]').forEach(function (tagBtn) {
          tagBtn.addEventListener('click', function () {
            if (inp) inp.value = tagBtn.getAttribute('data-preset-pick');
          });
        });
        if (cancelBtn) cancelBtn.addEventListener('click', closeSheet);
        if (saveBtn) saveBtn.addEventListener('click', commit);
        if (inp) {
          inp.addEventListener('keydown', function (ev) {
            if (ev.key === 'Enter') {
              ev.preventDefault();
              commit();
            }
          });
        }
      }
    });
  }

  function renderQuickPresets() {
    var grid = $('quick-preset-grid');
    if (grid && !grid.childElementCount) {
      grid.innerHTML = QUICK_PRESETS.map(function (p) {
        return '<button type="button" class="preset-btn" data-qp="' + p.id + '">' +
          '<span class="preset-title">' + esc(p.title) + '</span>' +
          '<span class="preset-sub">' + esc(p.sub) + '</span>' +
          '</button>';
      }).join('');
    }
    var userBox = $('user-presets-list');
    if (!userBox) return;
    var list = loadUserPresets();
    userBox.hidden = list.length === 0;
    userBox.innerHTML = list.map(function (p) {
      var title = p.name || p.label;
      var showSub = !!(p.name && p.name !== p.label);
      return '<div class="user-preset-row">' +
        '<button type="button" class="user-preset-open" data-up-open="' + esc(p.id) + '">' +
          '<span class="user-preset-text">' +
            '<span class="user-preset-name">' + esc(title) + '</span>' +
            (showSub ? '<span class="user-preset-sub">' + esc(p.label) + '</span>' : '') +
          '</span>' +
          '<span class="user-preset-tag">' + esc(p.tag) + '</span>' +
        '</button>' +
        '<button type="button" class="user-preset-edit" data-up-edit="' + esc(p.id) + '" aria-label="프리셋 이름 변경">' +
          '<svg aria-hidden="true"><use href="#i-edit"/></svg>' +
        '</button>' +
        '<button type="button" class="user-preset-del" data-up-del="' + esc(p.id) + '" aria-label="프리셋 삭제">' +
          '<svg aria-hidden="true"><use href="#i-close"/></svg>' +
        '</button>' +
      '</div>';
    }).join('');
  }

  /* =========================================================
     View & Mode Switching
     ========================================================= */
  function setView(viewName) {
    var prev = state.view;
    var next = VALID_VIEWS.indexOf(viewName) !== -1 ? viewName : 'setup';
    if (prev === 'tools' && next !== 'tools') {
      stopCompass();
    }
    if (prev === 'meter' && next !== 'meter') {
      stopMeterCamera();
    }
    state.view = next;
    if (next !== prev) {
      try { window.scrollTo(0, 0); } catch (e) {}
    }
    if (next === 'meter' && meterCameraGranted && !state.meter.active) {
      startMeterCamera();
    }
    if (next === 'meter' || next === 'tools') requestWakeLock();
    else releaseWakeLock();
    VALID_VIEWS.forEach(function (v) {
      var el = $('view-' + v);
      if (el) el.hidden = (v !== next);
    });
    var header = $('app-header');
    if (header) header.classList.toggle('is-tab-view', next !== 'setup');

    document.querySelectorAll('#bottom-nav .nav-btn').forEach(function (btn) {
      var active = btn.getAttribute('data-tab') === next;
      btn.classList.toggle('active', active);
      if (active) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });

    renderCurrentView();
    requestAnimationFrame(syncAllThumbs);
    updateStickyBar();
  }

  function setSetupMode(mode) {
    var next = VALID_MODES.indexOf(mode) !== -1 ? mode : 'video';
    state.setupMode = next;
    VALID_MODES.forEach(function (m) {
      var panel = $('panel-' + m);
      if (panel) panel.hidden = (m !== next);
    });
    document.querySelectorAll('#setup-mode-bar .seg-btn').forEach(function (btn) {
      var active = btn.getAttribute('data-mode') === next;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    renderSetupMode();
    requestAnimationFrame(syncAllThumbs);
    updateStickyBar();
  }

  function resetCurrentTab() {
    var def = makeDefaultState();
    var snapshot = JSON.stringify({
      setupMode: state.setupMode,
      video: state.video,
      sharp: state.sharp,
      backlight: state.backlight,
      sun: {
        cityId: state.sun.cityId, lat: state.sun.lat, lon: state.sun.lon,
        tzOffsetMin: state.sun.tzOffsetMin, dateStr: state.sun.dateStr, minutesLocal: state.sun.minutesLocal
      },
      coachGoal: state.coach.goal,
      coachFilter: state.coach.filterStops,
      coachLook: state.coach.baseLook,
      coachVideoProfile: state.coach.videoProfile,
      coachVideoFps: state.coach.videoFps,
      calc: state.calc,
      tools: state.tools,
      meter: {
        meteringMode: state.meter.meteringMode, focalMm: state.meter.focalMm,
        subjectM: state.meter.subjectM, bgM: state.meter.bgM, zebraOn: state.meter.zebraOn,
        spotA: state.meter.spotA,
        sceneId: state.meter.sceneId, weatherId: state.meter.weatherId, evComp: state.meter.evComp,
        previewOn: state.meter.previewOn, formatId: state.meter.formatId, targetZone: state.meter.targetZone,
        anchorEv: state.meter.anchorEv, iso: state.meter.iso, shutterMode: state.meter.shutterMode,
        ndStops: state.meter.ndStops, purpose: state.meter.purpose, selectedFNumber: state.meter.selectedFNumber
      }
    });

    if (state.view === 'setup') {
      if (state.setupMode === 'video') state.video = def.video;
      else if (state.setupMode === 'sharp') state.sharp = def.sharp;
      else state.backlight = def.backlight;
    } else if (state.view === 'meter') {
      state.meter.meteringMode = def.meter.meteringMode;
      state.meter.sceneId = def.meter.sceneId;
      state.meter.weatherId = def.meter.weatherId;
      state.meter.focalMm = def.meter.focalMm;
      state.meter.subjectM = def.meter.subjectM;
      state.meter.bgM = def.meter.bgM;
      state.meter.evComp = def.meter.evComp;
      state.meter.previewOn = def.meter.previewOn;
      state.meter.zebraOn = def.meter.zebraOn;
      state.meter.formatId = def.meter.formatId;
      state.meter.targetZone = def.meter.targetZone;
      state.meter.anchorEv = def.meter.anchorEv;
      state.meter.anchorSource = 'preset';
      state.meter.iso = def.meter.iso;
      state.meter.shutterMode = def.meter.shutterMode;
      state.meter.ndStops = def.meter.ndStops;
      state.meter.purpose = def.meter.purpose;
      state.meter.selectedFNumber = def.meter.selectedFNumber;
      state.meter.spotA = null;
      syncInputValue($('meter-purpose'), state.meter.purpose);
      syncInputValue($('meter-iso'), state.meter.iso);
      syncInputValue($('meter-shutter-mode'), state.meter.shutterMode);
      syncInputValue($('meter-nd'), state.meter.ndStops);
      syncInputValue($('meter-sub-m'), state.meter.subjectM);
      syncInputValue($('meter-bg-m'), state.meter.bgM);
      syncPickerTriggers();
    } else if (state.view === 'coach') {
      state.coach.goal = 'auto';
      state.coach.filterStops = 0;
      state.coach.baseLook = 'FL';
      state.coach.videoProfile = 'slog3';
      state.coach.videoFps = 24;
    } else if (state.view === 'tools') {
      stopCompass();
      state.sun = def.sun;
      state.calc = def.calc;
      state.tools = def.tools;
      checklistTicks = {};
      syncInputValue($('d-exp-mode'), state.calc.expMode);
      syncInputValue($('d-exp-solve'), state.calc.solveFor);
      syncInputValue($('d-exp-aperture'), state.calc.ap);
      syncInputValue($('d-exp-nd'), state.calc.ndStops);
      syncInputValue($('d-exp-profile'), state.calc.movieProfile);
      syncInputValue($('d-exp-fps'), state.calc.movieFps);
      syncInputValue($('d-dof-aperture'), state.calc.dofAp);
      syncInputValue($('d-dof-crop'), state.calc.dofCrop);
      syncInputValue($('d-fov-aspect'), state.calc.fovAspect);
      syncInputValue($('d-fov-crop'), state.calc.fovCrop);
      syncDExpModeOptions();
    }

    renderCurrentView();
    requestAnimationFrame(syncAllThumbs);
    showToast('기본값으로 초기화됨', function () {
      var prev = JSON.parse(snapshot);
      state.video = prev.video;
      state.sharp = prev.sharp;
      state.backlight = prev.backlight;
      Object.assign(state.sun, prev.sun);
      state.coach.goal = prev.coachGoal;
      state.coach.filterStops = prev.coachFilter;
      state.coach.baseLook = prev.coachLook;
      if (prev.coachVideoProfile) state.coach.videoProfile = prev.coachVideoProfile;
      if (prev.coachVideoFps) state.coach.videoFps = prev.coachVideoFps;
      if (prev.tools) Object.assign(state.tools, prev.tools);
      if (prev.calc) {
        Object.assign(state.calc, prev.calc);
        syncInputValue($('d-exp-mode'), state.calc.expMode);
        syncInputValue($('d-exp-solve'), state.calc.solveFor);
        syncInputValue($('d-exp-aperture'), state.calc.ap);
        syncInputValue($('d-exp-nd'), state.calc.ndStops);
        syncInputValue($('d-exp-profile'), state.calc.movieProfile);
        syncInputValue($('d-exp-fps'), state.calc.movieFps);
        syncInputValue($('d-dof-aperture'), state.calc.dofAp);
        syncInputValue($('d-dof-crop'), state.calc.dofCrop);
        syncInputValue($('d-fov-aspect'), state.calc.fovAspect);
        syncInputValue($('d-fov-crop'), state.calc.fovCrop);
        syncDExpModeOptions();
      }
      if (prev.meter) {
        Object.assign(state.meter, prev.meter);
        syncInputValue($('meter-purpose'), state.meter.purpose);
        syncInputValue($('meter-iso'), state.meter.iso);
        syncInputValue($('meter-shutter-mode'), state.meter.shutterMode);
        syncInputValue($('meter-nd'), state.meter.ndStops);
        syncInputValue($('meter-sub-m'), state.meter.subjectM);
        syncInputValue($('meter-bg-m'), state.meter.bgM);
        syncPickerTriggers();
      }
      renderCurrentView();
      requestAnimationFrame(syncAllThumbs);
      hideToast();
    });
  }

  /* =========================================================
     Render Tab 1: 세팅 (Video / Sharp / Backlight)
     ========================================================= */
  function renderVideoMode() {
    var v = state.video;
    var res = Calc.solveVideoNd({ fps: v.fps, fNumber: v.aperture, sceneEv: v.ev, profile: v.profile, cplStops: state.cplStops }, GEAR);
    var disp = Calc.formatTabCDisplay(res, GEAR);
    var vnd = res.myVnd;

    // Update control labels & active states
    $('c-mode-val').textContent = v.fps + 'p · ' + (v.profile === 'slog3' ? 'S-Log3' : '표준');
    $('c-ap-val').textContent = 'f/' + v.aperture;
    $('c-ev-val').textContent = evHumanLabel(v.ev);
    $('c-ev-fine').textContent = 'EV ' + v.ev.toFixed(1);
    if ($('c-aperture')) $('c-aperture').value = String(v.aperture);
    syncPickerTriggers();

    document.querySelectorAll('#c-fps-chips .chip').forEach(function (b) {
      var active = Number(b.getAttribute('data-fps')) === v.fps;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    document.querySelectorAll('#c-profile-bar .seg-btn').forEach(function (b) {
      var active = b.getAttribute('data-profile') === v.profile;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    document.querySelectorAll('#c-aperture-chips .chip').forEach(function (b) {
      var active = Math.abs(Number(b.getAttribute('data-ap')) - v.aperture) < 0.05;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    document.querySelectorAll('#c-ev-chips .chip').forEach(function (b) {
      var active = Math.abs(Number(b.getAttribute('data-ev')) - v.ev) < 0.05;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    syncSegThumb($('c-profile-bar'));

    // Pill label
    var pillText = '적정 노출';
    if (vnd.status === 'exceeds') pillText = vnd.shortfallStops.toFixed(1) + '스톱 부족';
    else if (vnd.status === 'none') pillText = '필터 빼기';
    else if (vnd.status === 'below_min') pillText = 'ND 최소 구간';

    // Compact 1-line inline tip
    var tipText = 'H&Y VND+CPL 범위 안에서 바로 촬영 가능합니다.';
    if (vnd.status === 'exceeds' && vnd.switchToStd && vnd.switchToStd.fitsVnd) {
      tipText = 'S-Cinetone 전환 시 f/' + v.aperture + ' 가능' + (vnd.wideAngleCaution ? ' · 35mm X자 주의' : '');
    } else if (vnd.wideAngleCaution) {
      tipText = GEAR.lens.focal_mm[0] + 'mm 광각 · ND 최대 구간 X자 얼룩 주의';
    } else if (res.videoMode && res.videoMode.crop > 1) {
      tipText = v.fps + 'p는 Super35 ' + res.videoMode.crop + '× 크롭 화각입니다.';
    }

    var card = $('c-result');
    card.className = 'answer-card answer-video ' + disp.statusCls;
    card.innerHTML =
      '<div class="ans-top">' +
        '<span class="ans-status"><span class="status-dot"></span>' + esc(v.fps + 'p · ' + (v.profile === 'slog3' ? 'S-Log3' : '표준')) + '</span>' +
        '<span class="ans-pill ' + disp.tagCls + '">' + esc(pillText) + '</span>' +
      '</div>' +
      '<h2 class="ans-headline">' + esc(disp.headline) + '</h2>' +
      '<div class="ans-metrics">' +
        '<div><div class="ans-metric-k">셔터</div><div class="ans-metric-v">' + esc(res.shutter.label) + '</div></div>' +
        '<div><div class="ans-metric-k">H&Y ND</div><div class="ans-metric-v">' + esc(disp.vndVal.replace(/\s*\(.*/, '')) + '</div></div>' +
        '<div><div class="ans-metric-k">ISO · 대안</div><div class="ans-metric-v">' + esc(disp.isoValText) + '</div></div>' +
      '</div>' +
      '<div class="ans-tip">' + esc(tipText) + '</div>';
    pulseCardIfChanged(card, 'video', disp.headline);

    var sticky = $('c-sticky');
    if (sticky) {
      sticky.innerHTML = '<span>' + esc(disp.stickyText) + '</span><span class="sticky-sub">' + esc(disp.stickySub) + '</span>';
    }

    // Details drawer
    var detailParts = ['<p>' + esc(disp.why) + '</p>'];
    if (disp.m1Desc) detailParts.push('<p><strong>방법 1 (조리개 조이기):</strong> ' + esc(disp.m1Desc) + '</p>');
    if (disp.m2Desc) detailParts.push('<p><strong>방법 2 (색감 전환):</strong> ' + esc(disp.m2Desc) + '</p>');
    if (disp.wideAngleCaution) detailParts.push('<p>' + esc(disp.wideAngleCaution) + '</p>');
    if (disp.cplBorderlineNote) detailParts.push('<p>' + esc(disp.cplBorderlineNote) + '</p>');

    var fixedNotes = (disp.fixedNdWarnings || []).map(function (w) { return '<p>' + esc(w.message) + '</p>'; }).join('');
    var fixedIsoText = res.snappedIsoWithNd ? ('ISO ' + res.snappedIsoWithNd) : '확장 ISO 초과';
    detailParts.push(
      '<details class="compact-details nd-guide-details">' +
        '<summary>표준 고정 ND 환산 참고</summary>' +
        '<p>필요 감광량: 약 ' + res.neededNdStops.toFixed(1) + '스톱 → 고정 ' + esc(res.nd.filter.name) + ' · ' + esc(fixedIsoText) + '</p>' +
        fixedNotes +
      '</details>'
    );
    $('c-details-body').innerHTML = detailParts.join('');
  }

  function renderSharpMode() {
    var s = state.sharp;
    var crop = s.cropMode === 's35' ? Calc.getSuper35Crop(GEAR) : 1.0;
    var res = Calc.solveBothSharp(s.focal, s.sub, s.bg, s.coc, GEAR, crop);

    $('b-focal-val').textContent = s.focal + 'mm';
    $('b-sub-val').textContent = s.sub.toFixed(1) + 'm';
    var bgOk = typeof s.bg === 'number' && isFinite(s.bg);
    $('b-bg-val').textContent = bgOk ? (s.bg.toFixed(1) + 'm') : '무한대 ∞';
    syncInputValue($('b-subject-input'), s.sub);
    syncInputValue($('b-bg-input'), bgOk ? s.bg : '');
    syncInputValue($('b-coc-input'), s.coc);

    document.querySelectorAll('#b-focal-chips .chip').forEach(function (b) {
      var active = Number(b.getAttribute('data-focal')) === s.focal;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    document.querySelectorAll('#b-sub-chips .chip').forEach(function (b) {
      var active = Math.abs(Number(b.getAttribute('data-sub')) - s.sub) < 0.05;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    document.querySelectorAll('#b-bg-chips .chip').forEach(function (b) {
      var raw = b.getAttribute('data-bg');
      var active = raw === 'inf' ? !isFinite(s.bg) : (isFinite(s.bg) && Math.abs(Number(raw) - s.bg) < 0.05);
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    document.querySelectorAll('#b-crop-chips .chip').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-crop-mode') === s.cropMode);
    });

    var hasErr = res.warnings.some(function (w) { return w.level === 'error'; }) || !res.achievable;
    var hasWarn = res.warnings.some(function (w) { return w.level === 'warn'; });
    var statusCls = hasErr ? 'status-err' : (hasWarn ? 'status-warn' : 'status-ok');
    var tagCls = hasErr ? 'tag-err' : (hasWarn ? 'tag-warn' : 'tag-ok');
    var pillText = hasErr ? '불가 · 조정 필요' : (hasWarn ? '회절 주의' : '촬영 가능');

    var focusStr = res.focusM ? res.focusM.toFixed(1) + 'm' : '-';
    var headline = !res.valid
      ? '거리 입력 오류 · 배경 > 인물'
      : (res.achievable
        ? ('초점 ' + focusStr + ' · f/' + res.recommendedFNumber)
        : ('불가 · 필요 f/' + (res.requiredFNumber ? res.requiredFNumber.toFixed(1) : '?')));

    var nearStr = (res.valid && res.achievable && res.dofCheck && isFinite(res.dofCheck.nearM)) ? res.dofCheck.nearM.toFixed(1) + 'm' : (res.achievable ? s.sub + 'm' : '-');
    var farStr = (res.valid && res.achievable && res.dofCheck) ? (isFinite(res.dofCheck.farM) ? res.dofCheck.farM.toFixed(1) + 'm' : '∞') : '-';
    var maxSpan = isFinite(s.bg) ? Math.max(s.bg * 1.25, 12) : 25;
    var leftPct = Math.max(4, Math.min(60, (s.sub / maxSpan) * 100));
    var rightPct = isFinite(s.bg) ? Math.max(leftPct + 14, Math.min(96, (s.bg / maxSpan) * 100)) : 100;

    var hasMinFocusErr = res.warnings && res.warnings.some(function (w) { return w.code === 'BELOW_MIN_FOCUS'; });
    var tipText = (!res.valid || hasMinFocusErr)
      ? (res.warnings && res.warnings[0] ? res.warnings[0].message : '거리를 다시 확인해 주세요.')
      : (res.achievable
        ? (isFinite(s.bg) ? ('사람과 배경 사이 ' + focusStr + ' 지점에 초점을 맞추세요.') : ('과초점 원리로 ' + focusStr + '에 맞추면 배경까지 선명합니다.'))
        : (res.alternatives && res.alternatives[0] ? res.alternatives[0] : '화각을 넓히거나 거리를 벌려주세요.'));

    var card = $('b-result');
    card.className = 'answer-card answer-sharp ' + statusCls;
    card.innerHTML =
      '<div class="ans-top">' +
        '<span class="ans-status"><span class="status-dot"></span>' + esc(s.focal + 'mm · ' + (s.cropMode === 's35' ? 'Super35' : '풀프레임')) + '</span>' +
        '<span class="ans-pill ' + tagCls + '">' + esc(pillText) + '</span>' +
      '</div>' +
      '<h2 class="ans-headline">' + esc(headline) + '</h2>' +
      '<div class="opt-bar-wrap">' +
        '<div class="opt-bar-track">' +
          '<div class="opt-bar-fill ' + (hasErr ? 'is-err' : (hasWarn ? 'is-warn' : '')) + '" style="left:' + leftPct.toFixed(1) + '%;width:' + (rightPct - leftPct).toFixed(1) + '%"></div>' +
        '</div>' +
        '<div class="opt-bar-meta"><span>선명 구간 ' + esc(nearStr) + ' ~ ' + esc(farStr) + '</span><span>초점 ' + esc(focusStr) + '</span></div>' +
      '</div>' +
      '<div class="ans-tip">' + esc(tipText) + '</div>';
    pulseCardIfChanged(card, 'sharp', headline);

    var sticky = $('b-sticky');
    if (sticky) {
      var stickyLabel = !res.valid
        ? '거리 입력 오류 · 배경 > 인물'
        : (res.achievable ? ('초점 ' + focusStr + ' · f/' + res.recommendedFNumber) : '불가 · f/22 초과');
      sticky.innerHTML = '<span>' + esc(stickyLabel) + '</span>' +
        '<span class="sticky-sub">' + esc(s.focal + 'mm') + '</span>';
    }

    var notes = res.warnings.map(function (w) { return '<p>' + esc(w.message) + '</p>'; });
    if (res.alternatives && res.alternatives.length) {
      notes.push('<p><strong>대안:</strong> ' + esc(res.alternatives.join(' / ')) + '</p>');
    }
    if (!notes.length) {
      notes.push('<p>계산된 정확 조리개는 f/' + res.requiredFNumber.toFixed(1) + '이며, 1/3스톱 안전 여유를 두고 f/' + res.recommendedFNumber + '을 추천합니다.</p>');
    }
    $('b-details-body').innerHTML = notes.join('');
  }

  function renderBacklightMode() {
    var b = state.backlight;
    var res = Calc.evaluateSkySubject({ mode: b.mode, stopDiff: b.diff }, GEAR);

    var modeLabel = b.mode === 'photo_raw' ? '사진 RAW' : (b.mode === 'video_slog3' ? '영상 S-Log3' : '영상 표준');
    $('a-mode-val').textContent = modeLabel;
    $('a-diff-val').textContent = diffHumanLabel(b.diff);
    var range = $('a-diff-range');
    if (range) {
      range.value = String(b.diff);
      syncSliderFill(range);
    }

    document.querySelectorAll('#a-mode-chips .chip').forEach(function (btn) {
      var active = btn.getAttribute('data-mode') === b.mode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    document.querySelectorAll('#a-preset-chips .chip').forEach(function (btn) {
      var active = Math.abs(Number(btn.getAttribute('data-diff')) - b.diff) < 0.05;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    var statusCls = res.verdict === 'fits' ? 'status-ok' : (res.verdict === 'tight' ? 'status-warn' : 'status-err');
    var tagCls = res.verdict === 'fits' ? 'tag-ok' : (res.verdict === 'tight' ? 'tag-warn' : 'tag-err');
    var pillText = res.verdict === 'fits' ? '1장 가능' : (res.verdict === 'tight' ? '주의' : '한계 초과');
    var headline = res.verdict === 'fits'
      ? '하늘·인물 한 번에 담김'
      : (res.verdict === 'tight' ? '하이라이트 기준 살짝 낮추기' : '1장 불가 · 방향 바꾸기/HDR');

    var usable = (res.mode && res.mode.usableDiffStops) ? res.mode.usableDiffStops : 6;
    var fillRatio = Math.max(0.06, Math.min(1, res.stopDiff / usable));
    var card = $('a-result');
    card.className = 'answer-card answer-backlight ' + statusCls;
    card.innerHTML =
      '<div class="ans-top">' +
        '<span class="ans-status"><span class="status-dot"></span>' + esc(modeLabel + ' · 차이 +' + b.diff.toFixed(1) + '스톱') + '</span>' +
        '<span class="ans-pill ' + tagCls + '">' + esc(pillText) + '</span>' +
      '</div>' +
      '<h2 class="ans-headline">' + esc(headline) + '</h2>' +
      '<div class="opt-bar-wrap">' +
        '<div class="opt-bar-track">' +
          '<div class="opt-bar-fill ' + (res.verdict === 'overflow' ? 'is-err' : (res.verdict === 'tight' ? 'is-warn' : '')) + '" style="width:100%;transform:scaleX(' + fillRatio.toFixed(3) + ')"></div>' +
        '</div>' +
        '<div class="opt-bar-meta"><span>장면 차이 +' + res.stopDiff.toFixed(1) + '스톱</span><span>허용 범위 ' + usable.toFixed(1) + '스톱</span></div>' +
      '</div>';
    pulseCardIfChanged(card, 'backlight', headline);

    var sticky = $('a-sticky');
    if (sticky) {
      sticky.innerHTML = '<span>' + esc(headline) + '</span><span class="sticky-sub">+' + b.diff.toFixed(1) + '스톱</span>';
    }

    // Show only top 3 crisp field actions (or reassuring summary when fits)
    var topSols = (res.solutions || []).filter(function (s) { return !s.optional; }).slice(0, 3);
    if (topSols.length) {
      $('a-solutions').innerHTML = topSols.map(function (s, idx) {
        return '<div class="action-row">' +
          '<span class="action-num">' + (idx + 1) + '</span>' +
          '<div><div class="action-title">' + esc(s.title) + '</div><div class="action-desc">' + esc(s.detail) + '</div></div>' +
        '</div>';
      }).join('');
    } else {
      $('a-solutions').innerHTML =
        '<div class="action-row"><span class="action-num">✓</span><div><div class="action-title">바로 촬영해도 됩니다</div><div class="action-desc">' +
        esc(res.cameraSettings.metering + ' · ' + res.cameraSettings.evComp) + '</div></div></div>';
    }

    var extra = ['<p>' + esc(res.summary) + '</p>'];
    if (res.drDisclaimer) extra.push('<p class="muted">' + esc(res.drDisclaimer) + '</p>');
    if (res.cameraSettings) {
      extra.push('<p><strong>측광:</strong> ' + esc(res.cameraSettings.metering) + '</p>');
      extra.push('<p><strong>노출 보정:</strong> ' + esc(res.cameraSettings.evComp) + '</p>');
      extra.push('<p><strong>지브라:</strong> ' + esc(res.cameraSettings.zebra) + '</p>');
    }
    $('a-details-body').innerHTML = extra.join('');
  }

  function renderSetupMode() {
    if (state.setupMode === 'video') renderVideoMode();
    else if (state.setupMode === 'sharp') renderSharpMode();
    else renderBacklightMode();
    renderQuickPresets();
    saveAppState();
  }

  /* =========================================================
     Render Tab 2: 사진 코치 (ARW + JPG 1-Screen Diagnosis)
     ========================================================= */
  function buildPlainDiagnosis(rec) {
    var px = state.coach.pixels;
    var codes = (rec.issues || []).map(function (i) { return i.code; });
    if (codes.indexOf('HIGHLIGHT_CLIP') !== -1) {
      return { cls: 'status-warn', text: '하늘이 ' + px.highlightClipPct.toFixed(0) + '% 날아갔어요 · 셔터를 더 빠르게' };
    }
    if (codes.indexOf('BACKLIGHT_DR') !== -1) {
      return { cls: 'status-warn', text: '강한 역광이에요 · 암부를 살리고 대비를 낮추세요' };
    }
    if (codes.indexOf('DIFFRACTION') !== -1) {
      return { cls: 'status-warn', text: '조리개가 너무 조여졌어요 · f/8 이하로 여세요' };
    }
    if (codes.indexOf('HIGH_ISO') !== -1) {
      return { cls: 'status-warn', text: 'ISO가 높아 노이즈가 커요 · 조리개를 열어주세요' };
    }
    if (codes.indexOf('SHADOW_CRUSH') !== -1) {
      return { cls: 'status-warn', text: '어두운 부분이 묻혔어요 · 노출을 살짝 밝히세요' };
    }
    if (codes.indexOf('LOW_CONTRAST') !== -1) {
      return { cls: 'status-ok', text: '노출은 좋아요 · 대비만 살짝 올리면 또렷해집니다' };
    }
    return { cls: 'status-ok', text: '노출 균형이 좋아요 · 아래 세팅으로 더 깔끔하게' };
  }

  function renderCoachView() {
    var c = state.coach;
    $('coach-empty').hidden = c.loaded;
    $('coach-loaded').hidden = !c.loaded;
    if (!c.loaded) return;

    $('coach-fmt-pill').textContent = c.format === 'arw' ? 'ARW' : (c.format === 'heic' ? 'HEIC' : 'JPG');
    $('coach-filename').textContent = c.filename;
    if ($('a-coach-preview')) $('a-coach-preview').hidden = !!c.exifOnly;
    if ($('coach-thumb-fallback')) $('coach-thumb-fallback').hidden = !c.exifOnly;

    var ex = c.exif && c.exif.found ? c.exif : null;
    var hasExifExp = !!(ex && ex.fNumber && ex.shutterSec && ex.iso);
    var effectiveExif = hasExifExp
      ? ex
      : { fNumber: c.manualAp, shutterSec: c.manualShutter, iso: c.manualIso, focalMm: (ex && ex.focalMm) || 35 };

    if (hasExifExp) {
      $('a-coach-file-status').textContent =
        (ex.focalMm ? ex.focalMm + 'mm · ' : '') + 'f/' + ex.fNumber + ' · ' + ex.shutterLabel + ' · ISO ' + ex.iso;
    } else {
      $('a-coach-file-status').textContent = 'EXIF 없음 · 아래 고급 설정 노출 기준 분석';
    }

    var diag;
    var photoDial;
    var lookLine;
    var meteringLine;
    var videoRec;
    var measuredSceneEv = null;
    var px = c.pixels;
    var exifIssues = [];

    if (c.exifOnly) {
      var diffLimit = Calc.diffractionLimitFNumber(GEAR);
      var maxAp = GEAR.lens.aperture.max;
      var minAp = GEAR.lens.aperture.min;
      measuredSceneEv = Math.max(0, Math.min(17, Number(Calc.ev100(effectiveExif.fNumber, effectiveExif.shutterSec, effectiveExif.iso, c.filterStops).toFixed(1))));

      var targetF = c.goal === 'landscape' ? Math.min(8, minAp) : Math.min(effectiveExif.fNumber, diffLimit);
      if (c.goal === 'portrait' && targetF > 4) targetF = 4;
      targetF = Calc.snapToStep(Math.max(maxAp, Math.min(minAp, targetF)), Calc.APERTURE_STOPS_THIRD, 'nearest');

      var targetIso = effectiveExif.iso > 12800
        ? Calc.snapToStep(Math.max(100, effectiveExif.iso / Math.pow(Math.max(1, effectiveExif.fNumber / targetF), 2)), Calc.getIsoStepsForMode('photo', GEAR), 'nearest')
        : (measuredSceneEv >= 11 ? 100 : effectiveExif.iso);

      var minSafeSec = c.goal === 'portrait' ? (1 / 125) : (1 / Math.max(35, effectiveExif.focalMm || 35));
      var solvedShutter = Calc.solveExposure({
        solveFor: 'shutter',
        ev: measuredSceneEv,
        fNumber: targetF,
        iso: targetIso,
        mode: 'photo_mech'
      }, GEAR);
      if (solvedShutter && solvedShutter.warnings && solvedShutter.warnings.some(function (w) { return w.code === 'SHUTTER_EXCEEDS_MECHANICAL'; })) {
        solvedShutter = Calc.solveExposure({
          solveFor: 'shutter',
          ev: measuredSceneEv,
          fNumber: targetF,
          iso: targetIso,
          mode: 'photo_elec'
        }, GEAR);
      }
      var targetShutter = (solvedShutter && solvedShutter.snappedShutter)
        ? solvedShutter.snappedShutter
        : Calc.snapShutter(effectiveExif.shutterSec, Calc.getShutterStepsForMode('photo_mech', GEAR));
      if (targetShutter.sec > minSafeSec + 1e-9 && targetIso < 3200) {
        var neededRatio = targetShutter.sec / minSafeSec;
        targetIso = Calc.snapToStep(Math.min(6400, targetIso * neededRatio), Calc.getIsoStepsForMode('photo', GEAR), 'ceil');
        var resSolved = Calc.solveExposure({ solveFor: 'shutter', ev: measuredSceneEv, fNumber: targetF, iso: targetIso, mode: 'photo_mech' }, GEAR);
        if (resSolved && resSolved.snappedShutter) targetShutter = resSolved.snappedShutter;
      }

      if (hasExifExp && ex.fNumber > diffLimit) {
        diag = { cls: 'status-warn', text: '조리개가 조여졌어요 · f/' + diffLimit + ' 이하로 여세요 (EXIF)' };
        exifIssues.push('조리개 f/' + ex.fNumber + '는 회절 주의 구간입니다.');
      } else if (hasExifExp && ex.iso > 12800) {
        diag = { cls: 'status-warn', text: 'ISO가 높아요 · 조리개를 열어 노이즈를 줄이세요 (EXIF)' };
        exifIssues.push('고감도 ISO ' + ex.iso + '로 노이즈가 커집니다.');
      } else if (hasExifExp && ex.shutterSec > (c.goal === 'portrait' ? 1 / 125 : 1 / 30) + 1e-9) {
        diag = { cls: 'status-warn', text: '셔터가 느려요 · 움직임 흔들림을 주의하세요 (EXIF)' };
        exifIssues.push('셔터 ' + ex.shutterLabel + '는 피사체 움직임에 취약합니다.');
      } else {
        diag = { cls: 'status-ok', text: 'HEIC EXIF 읽기 완료 · 아래 세팅을 참고하세요' };
      }

      photoDial = 'f/' + targetF + ' · ' + targetShutter.label + ' · ISO ' + targetIso;
      var foundLook = Calc.CREATIVE_LOOKS.filter(function (lk) { return lk.id === c.baseLook; })[0] || Calc.CREATIVE_LOOKS[0];
      lookLine = foundLook.name + ' · 기본값 유지 (EXIF 기준)';
      meteringLine = (ex && ex.meteringLabel ? ex.meteringLabel + ' 측광' : '멀티 측광') + ' · ' + ((ex && ex.whiteBalanceLabel) || 'WB 유지');

      var vidAp = c.goal === 'landscape' ? Math.min(5.6, minAp) : maxAp;
      var vidSolve = Calc.solveVideoNd({
        fps: c.videoFps,
        fNumber: vidAp,
        sceneEv: measuredSceneEv,
        profile: c.videoProfile
      }, GEAR);
      videoRec = {
        available: true,
        display: Calc.formatTabCDisplay(vidSolve, GEAR)
      };
    } else {
      var rec = Calc.analyzePhotoAndRecommend({
        pixels: px,
        exif: effectiveExif,
        mountedFilterStops: c.filterStops,
        goal: c.goal,
        baseLook: c.baseLook,
        videoProfile: c.videoProfile,
        videoFps: c.videoFps
      }, GEAR);

      measuredSceneEv = rec.measuredSceneEv;
      diag = buildPlainDiagnosis(rec);
      var pRec = rec.photoRec;
      videoRec = rec.videoRec;
      var look = rec.creativeLook;

      photoDial = pRec && pRec.fNumber
        ? ('f/' + pRec.fNumber + ' · ' + pRec.shutter.label + ' · ISO ' + pRec.iso)
        : '노출 정보 필요';

      var lookChanges = (look.changedItems || []).slice(0, 3).map(function (it) {
        return it.label + ' ' + (it.formatted || (it.value > 0 ? '+' + it.value : it.value));
      }).join(' · ');
      var baseLookName = (look.baseLook && look.baseLook.name) ? look.baseLook.name : c.baseLook;
      lookLine = baseLookName + (lookChanges ? ' · ' + lookChanges : ' · 기본값 유지');
      meteringLine = (pRec.meteringAdvice || '멀티 측광') + ' · ' + (look.wbShift && look.wbShift.label ? look.wbShift.label : 'WB 유지');
      exifIssues = (rec.issues || []).map(function (i) { return i.message; });
    }

    var videoDial = videoRec && videoRec.available ? videoRec.display.headline : 'EXIF 노출값 필요';
    var videoNote = videoRec && videoRec.available && measuredSceneEv !== null
      ? ('측정 밝기 EV ' + measuredSceneEv.toFixed(1) + ' 기준 · ' + (c.videoProfile === 'slog3' ? 'S-Log3' : '표준'))
      : '고급 설정에서 노출을 입력하면 24p ND를 계산합니다.';

    var card = $('a-coach-result');
    card.className = 'answer-card answer-coach ' + diag.cls;
    card.innerHTML =
      '<div class="ans-top">' +
        '<span class="ans-status"><span class="status-dot"></span>' + esc(diag.text) + '</span>' +
      '</div>' +
      '<div class="seg-control seg-sub" id="coach-mode-bar" role="group" aria-label="사진과 영상 추천 전환">' +
        '<span class="seg-thumb" aria-hidden="true"></span>' +
        '<button type="button" class="seg-btn' + (c.pane === 'photo' ? ' active' : '') + '" data-cpane="photo" aria-pressed="' + (c.pane === 'photo' ? 'true' : 'false') + '">사진 세팅</button>' +
        '<button type="button" class="seg-btn' + (c.pane === 'video' ? ' active' : '') + '" data-cpane="video" aria-pressed="' + (c.pane === 'video' ? 'true' : 'false') + '">영상 ' + c.videoFps + 'p</button>' +
      '</div>' +
      '<div class="coach-rec-pane" id="coach-pane-photo"' + (c.pane === 'photo' ? '' : ' hidden') + '>' +
        '<h2 class="ans-headline">' + esc(photoDial) + '</h2>' +
        '<div class="coach-kv-list">' +
          '<div class="coach-kv"><span class="coach-k">추천 룩</span><span class="coach-v">' + esc(lookLine) + '</span></div>' +
          '<div class="coach-kv"><span class="coach-k">측광 · 색감</span><span class="coach-v">' + esc(meteringLine) + '</span></div>' +
        '</div>' +
      '</div>' +
      '<div class="coach-rec-pane" id="coach-pane-video"' + (c.pane === 'video' ? '' : ' hidden') + '>' +
        '<h2 class="ans-headline">' + esc(videoDial) + '</h2>' +
        '<div class="ans-tip">' + esc(videoNote) + '</div>' +
        (videoRec && videoRec.available ? '<button type="button" class="secondary-btn" id="a-coach-apply-c">영상 탭에 이 밝기 적용</button>' : '') +
      '</div>';

    requestAnimationFrame(function () { syncSegThumb($('coach-mode-bar')); });

    // Sync simple controls & custom pickers
    $('coach-goal-val').textContent = c.goal === 'auto' ? '자동' : (c.goal === 'portrait' ? '인물' : '풍경');
    $('coach-filter-val').textContent = filterHumanLabel(c.filterStops);
    document.querySelectorAll('#a-coach-goal-chips .chip').forEach(function (b) {
      var active = b.getAttribute('data-goal') === c.goal;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    document.querySelectorAll('#a-coach-filter-chips .chip').forEach(function (b) {
      var active = Math.abs(Number(b.getAttribute('data-filter')) - c.filterStops) < 0.05;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    if ($('a-coach-look-select')) $('a-coach-look-select').value = c.baseLook;
    document.querySelectorAll('#a-coach-vprofile-chips .chip').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-vprofile') === c.videoProfile);
    });
    document.querySelectorAll('#a-coach-vfps-chips .chip').forEach(function (b) {
      b.classList.toggle('active', Number(b.getAttribute('data-vfps')) === c.videoFps);
    });
    syncPickerTriggers();

    // Histogram & EXIF drawer
    var exifTags = [];
    if (ex) {
      if (ex.model) exifTags.push(ex.model);
      if (ex.lensModel) exifTags.push(ex.lensModel);
      if (ex.focalMm) exifTags.push(ex.focalMm + 'mm');
      if (ex.fNumber) exifTags.push('f/' + ex.fNumber);
      if (ex.shutterLabel) exifTags.push(ex.shutterLabel);
      if (ex.iso) exifTags.push('ISO ' + ex.iso);
      if (ex.meteringLabel) exifTags.push(ex.meteringLabel);
      if (ex.whiteBalanceLabel) exifTags.push(ex.whiteBalanceLabel);
    }
    var issueHtml = exifIssues.map(function (msg) { return '<p>• ' + esc(msg) + '</p>'; }).join('');

    if (c.exifOnly || !px) {
      $('coach-hist-body').innerHTML =
        '<div class="coach-info-note">이 브라우저는 HEIC 이미지를 직접 디코딩하지 않아 EXIF 노출값 기준으로 분석했습니다. 아이폰 Safari에서는 픽셀 히스토그램과 룩 수치까지 함께 분석됩니다.</div>' +
        (exifTags.length ? '<div class="exif-tags">' + exifTags.map(function (t) { return '<span class="exif-tag">' + esc(t) + '</span>'; }).join('') + '</div>' : '') +
        (issueHtml ? '<div class="details-copy">' + issueHtml + '</div>' : '');
    } else {
      var barsHtml = (px.bins16 || []).map(function (h, idx) {
        var cls = idx >= 13 ? 'is-hi' : (idx <= 2 ? 'is-lo' : '');
        return '<span class="hist-bar ' + cls + '" style="height:' + Math.max(4, h) + '%"></span>';
      }).join('');
      $('coach-hist-body').innerHTML =
        '<div class="hist-bars" aria-label="밝기 히스토그램">' + barsHtml + '</div>' +
        '<div class="ans-metrics">' +
          '<div><div class="ans-metric-k">하이라이트 날림</div><div class="ans-metric-v">' + px.highlightClipPct.toFixed(1) + '%</div></div>' +
          '<div><div class="ans-metric-k">암부 뭉개짐</div><div class="ans-metric-v">' + px.shadowCrushPct.toFixed(1) + '%</div></div>' +
          '<div><div class="ans-metric-k">추정 명암차</div><div class="ans-metric-v">+' + px.estimatedStopDiff.toFixed(1) + '스톱</div></div>' +
        '</div>' +
        (exifTags.length ? '<div class="exif-tags">' + exifTags.map(function (t) { return '<span class="exif-tag">' + esc(t) + '</span>'; }).join('') + '</div>' : '') +
        (issueHtml ? '<div class="details-copy">' + issueHtml + '</div>' : '') +
        '<button type="button" class="secondary-btn" id="a-coach-apply-dr">역광 탭에 명암차 (+' + px.estimatedStopDiff.toFixed(1) + '스톱) 적용</button>';
    }

    var applyC = $('a-coach-apply-c');
    if (applyC && measuredSceneEv !== null) {
      applyC.onclick = function () {
        state.video.ev = Math.max(0, Math.min(17, Math.round(measuredSceneEv * 2) / 2));
        state.video.profile = c.videoProfile;
        state.video.fps = c.videoFps;
        state.setupMode = 'video';
        setView('setup');
        setSetupMode('video');
        showToast('영상 탭에 EV ' + state.video.ev.toFixed(1) + ' 적용됨');
      };
    }
    var applyDr = $('a-coach-apply-dr');
    if (applyDr && px) {
      applyDr.onclick = function () {
        state.backlight.diff = px.estimatedStopDiff;
        state.setupMode = 'backlight';
        setView('setup');
        setSetupMode('backlight');
        showToast('역광 탭에 +' + px.estimatedStopDiff.toFixed(1) + '스톱 적용됨');
      };
    }
  }

  function decodeBlobToPixels(blob) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(blob);
      var img = new Image();
      img.onload = function () {
        try {
          var maxDim = 160;
          var w = img.naturalWidth || 160;
          var h = img.naturalHeight || 160;
          var scale = Math.min(1, maxDim / Math.max(w, h));
          var cw = Math.max(16, Math.round(w * scale));
          var ch = Math.max(16, Math.round(h * scale));
          var canvas = document.createElement('canvas');
          canvas.width = cw;
          canvas.height = ch;
          var ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, cw, ch);
          var data = ctx.getImageData(0, 0, cw, ch).data;
          var pixels = Calc.analyzePhotoPixels(data, cw, ch);
          resolve({ url: url, pixels: pixels });
        } catch (err) {
          URL.revokeObjectURL(url);
          reject(err);
        }
      };
      img.onerror = function () {
        URL.revokeObjectURL(url);
        reject(new Error('IMAGE_DECODE_FAILED'));
      };
      img.src = url;
    });
  }

  function showCoachUploadError(msg) {
    var emptyErr = $('coach-empty-error');
    var loadedErr = $('coach-error-banner');
    if (state.coach.loaded) {
      // Clear stale results so user is NEVER misled by old photo data
      if (state.coach.previewUrl) {
        try { URL.revokeObjectURL(state.coach.previewUrl); } catch (e) {}
      }
      state.coach.loaded = false;
      state.coach.exifOnly = false;
      state.coach.previewUrl = '';
      renderCoachView();
    }
    if (emptyErr) {
      emptyErr.textContent = msg;
      emptyErr.hidden = false;
    }
    if (loadedErr) loadedErr.hidden = true;
    showToast('사진을 읽지 못했습니다');
  }

  function handleCoachFile(file) {
    if (!file) return;
    $('coach-empty-error').hidden = true;
    $('coach-error-banner').hidden = true;

    var nameLower = (file.name || '').toLowerCase();
    var isArwExt = nameLower.endsWith('.arw') || nameLower.endsWith('.dng');
    var isHeicExt = nameLower.endsWith('.heic') || nameLower.endsWith('.heif');
    var sliceSize = isArwExt
      ? Math.min(file.size, 4 * 1024 * 1024)
      : (isHeicExt ? Math.min(file.size, 16 * 1024 * 1024) : Math.min(file.size, 2 * 1024 * 1024));

    file.slice(0, sliceSize).arrayBuffer().then(function (ab) {
      var container = Calc.parsePhotoContainer(ab);
      var exif = container.format === 'jpeg' ? Calc.parseJpegExif(ab) : container.exif;
      var imageBlob = file;
      var fmt = container.format;

      if (container.format === 'arw') {
        if (container.embeddedJpeg) {
          var bytes = new Uint8Array(ab);
          var sub = bytes.subarray(container.embeddedJpeg.offset, container.embeddedJpeg.offset + container.embeddedJpeg.length);
          imageBlob = new Blob([sub], { type: 'image/jpeg' });
        } else {
          throw new Error('ARW_NO_PREVIEW');
        }
      }

      return decodeBlobToPixels(imageBlob).then(function (decoded) {
        if (!decoded.pixels || !decoded.pixels.valid) {
          URL.revokeObjectURL(decoded.url);
          throw new Error('PIXEL_ANALYSIS_FAILED');
        }
        if (state.coach.previewUrl) {
          try { URL.revokeObjectURL(state.coach.previewUrl); } catch (e) {}
        }
        state.coach.loaded = true;
        state.coach.exifOnly = false;
        state.coach.format = fmt === 'arw' ? 'arw' : (fmt === 'heic' ? 'heic' : 'jpeg');
        state.coach.filename = file.name || '사진';
        state.coach.previewUrl = decoded.url;
        state.coach.exif = exif;
        state.coach.pixels = decoded.pixels;
        $('a-coach-preview').src = decoded.url;
        renderCoachView();
        var toastLabel = fmt === 'arw' ? 'ARW 원본' : (fmt === 'heic' ? 'HEIC 사진' : 'JPG');
        showToast(toastLabel + ' 분석 완료');
      }).catch(function (decodeErr) {
        if (container.format === 'heic') {
          if (exif && exif.found) {
            if (state.coach.previewUrl) {
              try { URL.revokeObjectURL(state.coach.previewUrl); } catch (e) {}
            }
            state.coach.loaded = true;
            state.coach.exifOnly = true;
            state.coach.format = 'heic';
            state.coach.filename = file.name || '사진.HEIC';
            state.coach.previewUrl = '';
            state.coach.exif = exif;
            state.coach.pixels = null;
            $('a-coach-preview').removeAttribute('src');
            renderCoachView();
            showToast('HEIC EXIF 분석 완료');
            return;
          }
          throw new Error('HEIC_UNSUPPORTED_BROWSER');
        }
        throw decodeErr;
      });
    }).catch(function (err) {
      var code = err && err.message ? err.message : '';
      if (code === 'ARW_NO_PREVIEW') {
        showCoachUploadError('이 RAW 파일에서 내장 미리보기를 찾지 못했습니다. 소니 .ARW 원본이나 .JPG/.HEIC 사진을 선택해 주세요.');
      } else if (code === 'HEIC_UNSUPPORTED_BROWSER') {
        showCoachUploadError('이 브라우저는 HEIC 이미지를 직접 열 수 없습니다. 아이폰 Safari에서 열거나 JPG/ARW 파일을 선택해 주세요.');
      } else {
        showCoachUploadError('지원하지 않는 형식입니다. 소니 .ARW · 아이폰 .HEIC · .JPG 사진을 선택해 주세요.');
      }
    });
  }

  /* =========================================================
     Render Tab 3: 태양 · 도구 (Sun/CPL + Calculator + Gear)
     ========================================================= */
  function buildCompactCompassSvg(res, headingDeg) {
    var r = 64;
    var cx = 76;
    var cy = 76;
    function pt(deg, rad) {
      var a = (deg - 90) * Math.PI / 180;
      return { x: cx + Math.cos(a) * rad, y: cy + Math.sin(a) * rad };
    }
    var sunP = pt(res.sunAzDeg, r - 10);
    var cpl1 = pt(res.cplAz1, r - 12);
    var cpl2 = pt(res.cplAz2, r - 12);
    var headSvg = '';
    if (typeof headingDeg === 'number' && isFinite(headingDeg)) {
      var hp = pt(headingDeg, r - 6);
      headSvg = '<line x1="' + cx + '" y1="' + cy + '" x2="' + hp.x.toFixed(1) + '" y2="' + hp.y.toFixed(1) + '" stroke="#5EEAD4" stroke-width="2.4" stroke-linecap="round"/>';
    }
    return '<svg viewBox="0 0 152 152" aria-label="태양과 CPL 방향 나침반">' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.14)" stroke-width="1"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r - 18) + '" fill="none" stroke="rgba(255,255,255,0.06)" stroke-dasharray="2 3"/>' +
      '<text x="' + cx + '" y="22" text-anchor="middle" fill="#8A95A6" font-size="10" font-weight="700">북</text>' +
      '<text x="132" y="80" text-anchor="middle" fill="#8A95A6" font-size="10">동</text>' +
      '<text x="' + cx + '" y="138" text-anchor="middle" fill="#8A95A6" font-size="10">남</text>' +
      '<text x="20" y="80" text-anchor="middle" fill="#8A95A6" font-size="10">서</text>' +
      (res.cplActive
        ? '<line x1="' + cpl1.x.toFixed(1) + '" y1="' + cpl1.y.toFixed(1) + '" x2="' + cpl2.x.toFixed(1) + '" y2="' + cpl2.y.toFixed(1) + '" stroke="#BAE6FD" stroke-width="2" stroke-dasharray="4 3"/>' +
          '<circle cx="' + cpl1.x.toFixed(1) + '" cy="' + cpl1.y.toFixed(1) + '" r="4" fill="#BAE6FD"/>' +
          '<circle cx="' + cpl2.x.toFixed(1) + '" cy="' + cpl2.y.toFixed(1) + '" r="4" fill="#BAE6FD"/>'
        : '') +
      '<line x1="' + cx + '" y1="' + cy + '" x2="' + sunP.x.toFixed(1) + '" y2="' + sunP.y.toFixed(1) + '" stroke="#FBBF24" stroke-width="2.2"/>' +
      '<circle cx="' + sunP.x.toFixed(1) + '" cy="' + sunP.y.toFixed(1) + '" r="6.5" fill="#FBBF24"/>' +
      '<text x="' + sunP.x.toFixed(1) + '" y="' + (sunP.y - 9).toFixed(1) + '" text-anchor="middle" fill="#FDE68A" font-size="9" font-weight="700">해 ' + Math.round(res.position.azimuthDeg) + '°</text>' +
      headSvg +
      '<circle cx="' + cx + '" cy="' + cy + '" r="3" fill="#BAE6FD"/>' +
    '</svg>';
  }

  function renderSunView() {
    var su = state.sun;
    if (!su.compassActive) saveAppState();
    var parts = (su.dateStr || todayIso()).split('-');
    var yr = Number(parts[0]) || 2026;
    var mo = Number(parts[1]) || 6;
    var dy = Number(parts[2]) || 21;
    var cityObj = Calc.TRAVEL_CITIES.filter(function (c) { return c.id === su.cityId; })[0];
    var effTz = cityObj ? Calc.effectiveTzOffsetMin(cityObj, yr, mo, dy) : su.tzOffsetMin;
    var res = Calc.evaluateSunAndCpl({
      lat: su.lat,
      lon: su.lon,
      year: yr,
      month: mo,
      day: dy,
      minutesLocal: su.minutesLocal,
      tzOffsetMin: effTz,
      headingDeg: su.headingDeg
    }, GEAR);

    $('a-sun-time-val').textContent = Calc.formatMinutesHHMM(su.minutesLocal);
    var tRange = $('a-sun-time');
    if (tRange) {
      tRange.value = String(su.minutesLocal);
      syncSliderFill(tRange);
    }
    if ($('a-sun-city')) $('a-sun-city').value = su.cityId;
    if ($('a-sun-date')) $('a-sun-date').value = su.dateStr;
    syncInputValue($('a-sun-lat'), su.lat.toFixed(4));
    syncInputValue($('a-sun-lon'), su.lon.toFixed(4));
    syncInputValue($('a-sun-tz'), effTz);

    document.querySelectorAll('#a-sun-city-chips .chip').forEach(function (b) {
      var active = b.getAttribute('data-city') === su.cityId;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    var sunDir = Calc.formatCompassKorean(res.position ? res.position.azimuthDeg : 180);
    var sunAz = Math.round(res.position ? res.position.azimuthDeg : 180);
    var cpl1Dir = Calc.formatCompassKorean(res.cplAz1);
    var cpl2Dir = Calc.formatCompassKorean(res.cplAz2);
    var headline = res.cplActive
      ? ('해 ' + sunDir + ' ' + sunAz + '° · CPL ' + cpl1Dir + '/' + cpl2Dir)
      : ('해 ' + sunDir + ' ' + sunAz + '° · ' + (res.phase === 'night' ? '야간' : '블루아워'));
    var tip = res.facing ? res.facing.label : res.cplNote;
    if (su.compassActive && (su.headingDeg === null || (typeof su.compassAccuracy === 'number' && su.compassAccuracy < 0))) {
      tip = '나침반 보정 중 (폰을 8자로 천천히 돌려 주세요)';
    }

    var elevDeg = res.position ? res.position.elevationDeg : 0;
    var card = $('a-sun-result');
    card.className = 'answer-card answer-sun ' + res.statusCls;
    card.innerHTML =
      '<div class="ans-top">' +
        '<span class="ans-status"><span class="status-dot"></span>' + esc(res.phaseLabel) + '</span>' +
        '<span class="ans-pill">해 고도 ' + elevDeg.toFixed(0) + '°</span>' +
      '</div>' +
      '<h2 class="ans-headline">' + esc(headline) + '</h2>' +
      '<div class="sun-body">' +
        '<div class="sun-compass-box">' + buildCompactCompassSvg(res, su.headingDeg) + '</div>' +
        '<div class="sun-times">' +
          '<div class="sun-time-row"><span class="sun-time-k">일출</span><span class="sun-time-v">' + esc(res.events.sunriseLabel) + '</span></div>' +
          '<div class="sun-time-row"><span class="sun-time-k">아침 골든</span><span class="sun-time-v">' + esc(res.events.goldenMorningEndLabel) + '</span></div>' +
          '<div class="sun-time-row"><span class="sun-time-k">저녁 골든</span><span class="sun-time-v">' + esc(res.events.goldenEveningStartLabel) + '</span></div>' +
          '<div class="sun-time-row"><span class="sun-time-k">블루아워</span><span class="sun-time-v">' + esc(res.events.blueEveningEndLabel) + '</span></div>' +
          '<div class="sun-time-row"><span class="sun-time-k">일몰</span><span class="sun-time-v">' + esc(res.events.sunsetLabel) + '</span></div>' +
        '</div>' +
      '</div>' +
      '<div class="ans-tip">' + esc(tip) + '</div>';
    syncPickerTriggers();

    var sticky = $('a-sun-sticky');
    if (sticky) {
      sticky.innerHTML = '<span>' + esc(res.stickyText) + '</span><span class="sticky-sub">' + esc(Calc.formatMinutesHHMM(su.minutesLocal)) + '</span>';
    }

    var compBtn = $('a-sun-compass-btn');
    if (compBtn) {
      compBtn.classList.toggle('is-live', su.compassActive);
      compBtn.querySelector('span').textContent = su.compassActive ? '나침반 켜짐 (끄기)' : '실시간 나침반';
    }    renderSunTimeline();
  }

  function stopCompass() {
    if (compassListener) {
      window.removeEventListener('deviceorientation', compassListener, true);
      compassListener = null;
    }
    if (compassAbsListener) {
      window.removeEventListener('deviceorientationabsolute', compassAbsListener, true);
      compassAbsListener = null;
    }
    state.sun.compassActive = false;
    state.sun.headingDeg = null;
    state.sun.compassAccuracy = null;
  }

  function toggleCompass() {
    if (state.sun.compassActive) {
      stopCompass();
      renderSunView();
      return;
    }

    var lastCompassTs = 0;
    function onOrientation(ev) {
      if (ev.type === 'deviceorientation' && ev.absolute !== true && ('ondeviceorientationabsolute' in window)) {
        return;
      }
      var raw = null;
      if (typeof ev.webkitCompassHeading === 'number' && isFinite(ev.webkitCompassHeading)) {
        state.sun.compassAccuracy = typeof ev.webkitCompassAccuracy === 'number' ? ev.webkitCompassAccuracy : null;
        if (state.sun.compassAccuracy !== null && state.sun.compassAccuracy < 0) {
          state.sun.headingDeg = null;
          if (state.view === 'tools') renderSunView();
          return;
        }
        raw = ev.webkitCompassHeading;
      } else if (ev.absolute === true && typeof ev.alpha === 'number' && isFinite(ev.alpha)) {
        raw = (360 - ev.alpha) % 360;
      } else if (typeof ev.alpha === 'number' && isFinite(ev.alpha)) {
        raw = (360 - ev.alpha) % 360;
      }
      if (raw !== null) {
        var screenAngle = (window.screen && window.screen.orientation && typeof window.screen.orientation.angle === 'number')
          ? window.screen.orientation.angle
          : (typeof window.orientation === 'number' ? window.orientation : 0);
        state.sun.headingDeg = (raw + screenAngle + 360) % 360;
        var now = Date.now();
        if (state.view === 'tools' && now - lastCompassTs >= 150) {
          lastCompassTs = now;
          renderSunView();
        }
      }
    }

    function startListening() {
      stopCompass();
      compassListener = onOrientation;
      compassAbsListener = onOrientation;
      window.addEventListener('deviceorientation', compassListener, true);
      window.addEventListener('deviceorientationabsolute', compassAbsListener, true);
      state.sun.compassActive = true;
      renderSunView();
      showToast('실시간 나침반 켜짐');
    }

    // Call requestPermission synchronously inside tap handler for iOS Safari 13+
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      DeviceOrientationEvent.requestPermission().then(function (r) {
        if (r === 'granted') startListening();
        else showToast('Safari 설정에서 방향 접근을 허용해 주세요');
      }).catch(function () {
        showToast('HTTPS 환경에서 나침반 권한을 허용해 주세요');
      });
    } else if ('DeviceOrientationEvent' in window) {
      startListening();
    } else {
      showToast('나침반 센서를 지원하지 않는 브라우저입니다');
    }
  }

  /* =========================================================
     Collapsible Power Tool: Manual Calculator (Tab D) & Gear
     ========================================================= */
  function syncDExpModeOptions() {
    var mode = state.calc.expMode;
    var shutterSel = $('d-exp-shutter');
    var isoSel = $('d-exp-iso');
    var movieOpts = $('d-exp-movie-opts');
    if (movieOpts) movieOpts.hidden = (mode !== 'movie');

    var shutters = Calc.getShutterStepsForMode(mode, GEAR);
    if (shutterSel) {
      shutterSel.innerHTML = shutters.map(function (st) {
        return '<option value="' + st.sec + '">' + esc(st.label) + '초</option>';
      }).join('');
      var snappedS = Calc.snapShutter(state.calc.shutterSec, shutters);
      state.calc.shutterSec = snappedS.sec;
      shutterSel.value = String(snappedS.sec);
    }

    var isos = Calc.getIsoStepsForMode(mode === 'movie' ? 'movie' : 'photo', GEAR);
    if (isoSel) {
      isoSel.innerHTML = isos.map(function (v) {
        return '<option value="' + v + '">ISO ' + v + '</option>';
      }).join('');
      var snappedI = Calc.snapToStep(state.calc.iso, isos);
      state.calc.iso = snappedI;
      isoSel.value = String(snappedI);
    }
    syncPickerTriggers();
  }

  function renderCalcTool() {
    var c = state.calc;
    ['exp', 'dof', 'fov'].forEach(function (sub) {
      var el = $('d-sub-' + sub);
      if (el) el.hidden = (c.sub !== sub);
    });
    document.querySelectorAll('#d-subtab-bar .seg-btn').forEach(function (b) {
      var active = b.getAttribute('data-dsub') === c.sub;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    syncSegThumb($('d-subtab-bar'));

    // Exposure
    var expRes = Calc.solveExposure({
      solveFor: c.solveFor,
      fNumber: c.ap,
      shutterSec: c.shutterSec,
      iso: c.iso,
      ev: c.ev,
      ndStops: c.ndStops,
      mode: c.expMode,
      profile: c.movieProfile,
      fps: c.movieFps
    }, GEAR);
    var expDisp = Calc.formatTabDExpDisplay(expRes, { mode: c.expMode, fps: c.movieFps });
    syncInputValue($('d-exp-ev'), c.ev);
    var expWarns = (expRes && expRes.warnings && expRes.warnings.length)
      ? ('<div class="mini-answer-warn">' + expRes.warnings.map(function (w) { return esc(w.message); }).join(' · ') + '</div>')
      : '';
    $('d-exp-result').innerHTML =
      '<div class="mini-answer-main">' + esc(expDisp.headline) + '</div>' +
      '<div class="mini-answer-sub">' + esc(expDisp.why) + '</div>' + expWarns;

    // DoF
    var dofCrop = c.dofCrop === 's35' ? Calc.getSuper35Crop(GEAR) : 1.0;
    var dofRes = Calc.depthOfField(c.dofFocal, c.dofAp, c.dofDist, c.dofCoc, GEAR, dofCrop);
    syncInputValue($('d-dof-dist'), c.dofDist);
    syncInputValue($('d-dof-coc'), c.dofCoc);
    document.querySelectorAll('#d-dof-focal-chips .chip').forEach(function (b) {
      b.classList.toggle('active', Number(b.getAttribute('data-focal')) === c.dofFocal);
    });
    var dofWarns = (dofRes && dofRes.warnings && dofRes.warnings.length)
      ? ('<div class="mini-answer-warn">' + dofRes.warnings.map(function (w) { return esc(w.message); }).join(' · ') + '</div>')
      : '';
    $('d-dof-result').innerHTML =
      '<div class="mini-answer-main">' + esc(dofRes.nearM.toFixed(2) + 'm ~ ' + (isFinite(dofRes.farM) ? dofRes.farM.toFixed(2) + 'm' : '∞')) + '</div>' +
      '<div class="mini-answer-sub">초점 깊이 ' + (isFinite(dofRes.totalM) ? dofRes.totalM.toFixed(2) + 'm' : '∞') + ' · 과초점 ' + dofRes.hyperfocalM.toFixed(1) + 'm</div>' + dofWarns;

    // FOV
    var fovCrop = c.fovCrop === 's35' ? Calc.getSuper35Crop(GEAR) : 1.0;
    var fovRes = Calc.fieldOfView(c.fovFocal, fovCrop, c.fovDist, GEAR, { aspect: c.fovAspect });
    syncInputValue($('d-fov-dist'), c.fovDist);
    document.querySelectorAll('#d-fov-focal-chips .chip').forEach(function (b) {
      b.classList.toggle('active', Number(b.getAttribute('data-focal')) === c.fovFocal);
    });
    var fovWarns = (fovRes && fovRes.warnings && fovRes.warnings.length)
      ? ('<div class="mini-answer-warn">' + fovRes.warnings.map(function (w) { return esc(w.message); }).join(' · ') + '</div>')
      : '';
    $('d-fov-result').innerHTML =
      '<div class="mini-answer-main">가로 ' + fovRes.widthM.toFixed(2) + 'm · 세로 ' + fovRes.heightM.toFixed(2) + 'm</div>' +
      '<div class="mini-answer-sub">화각 ' + fovRes.hDeg.toFixed(1) + '° × ' + fovRes.vDeg.toFixed(1) + '° (환산 ' + fovRes.equivFocalMm.toFixed(0) + 'mm)</div>' + fovWarns;
    syncPickerTriggers();
    saveAppState();
  }

  function renderGearSpec() {
    var box = $('gear-spec-body');
    if (!box || box.childElementCount) return;
    var mp = Calc.cameraMegapixels(GEAR);
    var diff = Calc.diffractionLimitFNumber(GEAR);
    var rows = [
      ['카메라 바디', GEAR.camera.name],
      ['센서 · 화소', GEAR.camera.sensor_mm.w + '×' + GEAR.camera.sensor_mm.h + 'mm · ' + mp + 'MP'],
      ['셔터 범위', '기계 1/4000~30" · 전자 1/8000~30"'],
      ['S-Log3 최소 ISO', 'ISO ' + GEAR.camera.slog3_min_iso.value + ' (동일 33MP 센서군 기준 · 공식 표기 미확인)'],
      ['영상 크롭', '4K 24/30p 풀프레임 · 4K 60p Super35 1.5×'],
      ['렌즈', GEAR.lens.name],
      ['조리개 · 회절 한계', 'f/' + GEAR.lens.aperture.max + '~f/' + GEAR.lens.aperture.min + ' · 회절 주의 f/' + diff + ' 초과'],
      ['최소 초점 거리', '35mm 0.22m · 100mm 0.65m (중간 구간 추정)'],
      ['보유 필터', GEAR.filter.name],
      ['필터 감광량', 'VND 다이얼 1.5~5스톱 (CPL 포함 — 다이얼 1.5 실측 1.45±0.25스톱)'],
      ['ISO 범위', '사진 ' + GEAR.camera.iso_photo.native.join('~') + ' (확장 ' + GEAR.camera.iso_photo.extended.join('~') + ') · 영상 ' + GEAR.camera.iso_video.native.join('~') + ' (확장 ~' + GEAR.camera.iso_video.extended[1] + ') · ISO AUTO 기본 ' + GEAR.camera.iso_photo.auto_default.join('~')],
      ['손떨림 보정', '바디 5축 ' + GEAR.camera.ibis_stops.value + '스톱 (CIPA) · 렌즈 OIS 없음 → 바디가 전부 담당 · 영상 Active/Standard/Off'],
      ['측광 · AF', GEAR.camera.metering_ev.zones + '분할 측광 EV ' + GEAR.camera.metering_ev.range.join('~') + ' · AF EV ' + GEAR.camera.af.low_light_ev + '까지'],
      ['피사체 인식', GEAR.camera.af.recognition.join(' · ')],
      ['연사 · 버퍼', 'Hi+ ' + GEAR.camera.burst_fps.value + '연사 · RAW 약 ' + GEAR.camera.burst_fps.raw_buffer + '장'],
      ['Clear Image Zoom', '사진 ' + GEAR.camera.clear_image_zoom.photo + '× · 4K 영상 ' + GEAR.camera.clear_image_zoom.movie_4k + '× (100mm → 약 150~200mm 화각)'],
      ['메모리 등록', '바디 1·2·3 (사진·영상 따로) · 카드 M1~M4'],
      ['배터리', GEAR.camera.battery.model + ' · 약 ' + GEAR.camera.battery.cipa_shots_evf + '장(CIPA) · 영상 연속 약 ' + GEAR.camera.battery.movie_continuous_min + '분'],
      ['렌즈 특징', '방진방적 · 불소 코팅 · 9엽 원형 조리개 · DMF · 렌즈 보정 지원 · TAMRON Lens Utility'],
      ['필터 구조', 'CPL 일체형(따로 돌리고 잠금) · 자석식 · 광각 비네팅 줄이려 앞 유리 한 치수 큼']
    ];
    box.innerHTML = rows.map(function (r) {
      return '<div class="gear-row"><span class="gear-k">' + esc(r[0]) + '</span><span class="gear-v">' + esc(r[1]) + '</span></div>';
    }).join('');
  }

  /* =========================================================
     v26 Tools — Motion shutter · VND long exposure ·
     Menu checklist (MR 1·2·3) · Sun timeline · Backup
     ========================================================= */
  function setChipActive(containerId, attr, matchFn) {
    document.querySelectorAll('#' + containerId + ' .chip').forEach(function (b) {
      var active = !!matchFn(b.getAttribute(attr));
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function warnHtml(list) {
    if (!list || !list.length) return '';
    return '<div class="mini-answer-warn">' + list.map(function (w) { return esc(w.message); }).join(' · ') + '</div>';
  }

  function currentMotionResult() {
    var t = state.tools;
    return Calc.solveMotionShutter({ subjectId: t.motionId, focalMm: t.motionFocal, ev: t.motionEv, aperture: t.motionAp }, GEAR);
  }

  function renderMotionTool() {
    var t = state.tools;
    var box = $('motion-subject-chips');
    if (box && !box.children.length) {
      box.innerHTML = Calc.SUBJECT_MOTION_PRESETS.map(function (p) {
        return '<button type="button" class="chip" data-msubj="' + esc(p.id) + '">' + esc(p.label) + '</button>';
      }).join('');
    }
    setChipActive('motion-subject-chips', 'data-msubj', function (v) { return v === t.motionId; });
    setChipActive('motion-focal-chips', 'data-mfocal', function (v) { return Number(v) === t.motionFocal; });
    setChipActive('motion-ev-chips', 'data-mev2', function (v) { return Number(v) === t.motionEv; });
    setChipActive('motion-ap-chips', 'data-map', function (v) { return Math.abs(Number(v) - t.motionAp) < 0.05; });
    var r = currentMotionResult();
    var isoLine = r.iso ? (' · f/' + r.aperture + '에서 ISO ' + r.iso) : '';
    var minSs = r.isoAutoMinSsLabel
      ? '<div class="mini-answer-sub">a7C II: ISO AUTO Min. SS를 <strong>' + esc(r.isoAutoMinSsLabel) + '</strong>로 (' + esc(r.menuPath) + ')</div>'
      : '';
    $('motion-result').innerHTML =
      '<div class="mini-answer-main">' + esc(r.headline + isoLine) + '</div>' +
      '<div class="mini-answer-sub">' + esc(r.why) + '</div>' + minSs + warnHtml(r.warnings);
  }

  function renderLongTool() {
    var t = state.tools;
    var box = $('long-target-chips');
    if (box && !box.children.length) {
      box.innerHTML = Calc.LONG_EXPOSURE_TARGETS.map(function (p) {
        return '<button type="button" class="chip" data-ltarget="' + esc(p.id) + '">' + esc(p.label) + '</button>';
      }).join('');
    }
    setChipActive('long-target-chips', 'data-ltarget', function (v) { return v === t.longTarget; });
    setChipActive('long-base-chips', 'data-lbase', function (v) { return Number(v) === t.longBaseDen; });
    var r = Calc.solveLongExposure({ baseSec: 1 / t.longBaseDen, targetId: t.longTarget, cplStops: state.cplStops }, GEAR);
    var alt = r.alternatives.length
      ? '<div class="mini-answer-sub">대안: ' + r.alternatives.map(esc).join(' / ') + '</div>'
      : '';
    $('long-result').innerHTML =
      '<div class="mini-answer-main">' + esc(r.headline) + '</div>' +
      '<div class="mini-answer-sub">' + esc(r.why) + '</div>' + alt + warnHtml(r.warnings);
  }

  function renderChecklistTool() {
    var t = state.tools;
    var box = $('checklist-profile-chips');
    if (box && !box.children.length) {
      box.innerHTML = Calc.CHECKLIST_PROFILES.map(function (p) {
        return '<button type="button" class="chip chip-two-line" data-cprof="' + esc(p.id) + '"><span>' + esc(p.slot) + '</span><small>' + esc(p.label) + '</small></button>';
      }).join('');
    }
    setChipActive('checklist-profile-chips', 'data-cprof', function (v) { return v === t.checklistId; });
    var motion = currentMotionResult();
    var vRes = Calc.solveVideoNd({ fps: state.video.fps, fNumber: state.video.aperture, sceneEv: state.video.ev, profile: state.video.profile, cplStops: state.cplStops }, GEAR);
    var vDisp = Calc.formatTabCDisplay(vRes, GEAR);
    var prof = Calc.CHECKLIST_PROFILES.filter(function (p) { return p.id === t.checklistId; })[0];
    var useVideo = prof && prof.id === 'movie1' && state.video.profile === 'slog3' && state.video.fps === 24;
    var list = Calc.buildCameraChecklist(t.checklistId, {
      isoAutoMinSsLabel: motion.isoAutoMinSsLabel,
      videoHeadline: useVideo && vDisp && vDisp.headline ? vDisp.headline : null
    }, GEAR);
    var done = checklistTicks[t.checklistId] || {};
    var count = 0;
    $('checklist-items').innerHTML = list.items.map(function (it, i) {
      var on = !!done[i];
      if (on) count++;
      return '<li class="cam-check-item' + (on ? ' is-done' : '') + '">' +
        '<label><input type="checkbox" data-ci="' + i + '"' + (on ? ' checked' : '') + '>' +
        '<span class="cam-check-text"><span class="cam-check-head"><strong>' + esc(it.label) + '</strong> → ' + esc(it.value) + '</span>' +
        '<span class="cam-check-path">' + esc(it.path) + '</span>' +
        (it.why ? '<span class="cam-check-why">' + esc(it.why) + '</span>' : '') +
        '</span></label></li>';
    }).join('');
    $('checklist-progress').textContent = list.profile.slot + ' · ' + list.profile.label + ' — ' + count + ' / ' + list.items.length + ' 완료';
  }


  function renderSunTimeline() {
    var body = $('sun-timeline-body');
    if (!body) return;
    var drawer = $('sun-timeline-drawer');
    if (drawer && !drawer.open) return;
    var su = state.sun;
    var parts = (su.dateStr || todayIso()).split('-');
    var yr = Number(parts[0]) || 2026;
    var mo = Number(parts[1]) || 6;
    var dy = Number(parts[2]) || 21;
    var cityObj = Calc.TRAVEL_CITIES.filter(function (c) { return c.id === su.cityId; })[0];
    var effTz = cityObj ? Calc.effectiveTzOffsetMin(cityObj, yr, mo, dy) : su.tzOffsetMin;
    var tl = Calc.sunTimeline({ lat: su.lat, lon: su.lon, year: yr, month: mo, day: dy, tzOffsetMin: effTz, stepMin: 10 });
    function table(title, rows) {
      if (!rows.length) return '<p class="checklist-note">' + esc(title) + ': 이 날짜·위치에선 해당 시간이 없습니다.</p>';
      return '<div class="sun-tl-title">' + esc(title) + '</div>' +
        '<div class="sun-tl" role="table">' +
        '<div class="sun-tl-row sun-tl-head" role="row"><span>시각</span><span>해 방향</span><span>고도</span><span>CPL 90°</span></div>' +
        rows.map(function (r) {
          var cur = Math.abs(r.minutesLocal - su.minutesLocal) < 5;
          return '<button type="button" class="sun-tl-row ph-' + r.phase + (cur ? ' is-current' : '') + '" role="row" data-tlmin="' + r.minutesLocal + '">' +
            '<span>' + esc(r.timeLabel) + ' <em>' + esc(r.phaseLabel) + '</em></span>' +
            '<span>' + esc(r.compassKo) + ' ' + Math.round(r.azimuthDeg) + '°</span>' +
            '<span>' + r.elevationDeg.toFixed(0) + '°</span>' +
            '<span>' + esc(Calc.formatCompassKorean(r.cplAz1)) + ' / ' + esc(Calc.formatCompassKorean(r.cplAz2)) + '</span>' +
          '</button>';
        }).join('') + '</div>';
    }
    body.innerHTML =
      '<p class="checklist-note">' + esc(su.dateStr) + ' 기준. 줄을 누르면 그 시각으로 나침반·날씨가 맞춰집니다.</p>' +
      table('아침 (블루 → 골든)', tl.morning) + table('저녁 (골든 → 블루)', tl.evening);
  }

  function fetchSunWeather() {
    var su = state.sun;
    var isToday = (su.dateStr || todayIso()) === todayIso();
    var base = 'https://api.open-meteo.com/v1/forecast?latitude=' + encodeURIComponent(su.lat.toFixed(4)) +
      '&longitude=' + encodeURIComponent(su.lon.toFixed(4)) + '&timezone=auto';
    var url = isToday
      ? base + '&current=weather_code,cloud_cover,temperature_2m,is_day'
      : base + '&hourly=weather_code,cloud_cover,temperature_2m,is_day&start_date=' + encodeURIComponent(su.dateStr) + '&end_date=' + encodeURIComponent(su.dateStr);
    return fetch(url).then(function (r) { return r.json(); }).then(function (data) {
      if (isToday) {
        var cur = data && data.current;
        if (!cur) throw new Error('no-data');
        return { cur: cur, prefix: '지금 ' };
      }
      var pick = Calc.pickHourlyForecast(data && data.hourly, su.dateStr, su.minutesLocal);
      if (!pick) throw new Error('out-of-range');
      var idx = data.hourly.time.indexOf(pick.time);
      return {
        cur: { cloud_cover: pick.cloudCover, weather_code: pick.weatherCode, is_day: pick.isDay, temperature_2m: data.hourly.temperature_2m ? data.hourly.temperature_2m[idx] : NaN },
        prefix: su.dateStr.slice(5).replace('-', '/') + ' ' + pick.time.slice(11) + ' 예보 · '
      };
    });
  }

  function exportBackup() {
    var raw = null;
    try { raw = JSON.parse(localStorage.getItem(STATE_STORAGE_KEY) || 'null'); } catch (e) { raw = null; }
    var payload = Calc.buildBackupPayload(loadUserPresets(), raw, new Date().toISOString());
    var text = JSON.stringify(payload, null, 2);
    var name = 'camtool-backup-' + todayIso() + '.json';
    var blob = new Blob([text], { type: 'application/json' });
    var file = null;
    try { file = new File([blob], name, { type: 'application/json' }); } catch (e) { file = null; }
    if (file && navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
      navigator.share({ files: [file], title: '카메라 도우미 백업' }).catch(function () {});
      return;
    }
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    showToast('백업 파일 저장됨 (' + payload.presets.length + '개 프리셋)');
  }

  function importBackupFile(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var res = Calc.parseBackupPayload(String(reader.result || ''));
      if (!res.ok) { showToast(res.error); return; }
      var prevPresets = loadUserPresets();
      var prevState = null;
      try { prevState = localStorage.getItem(STATE_STORAGE_KEY); } catch (e) {}
      writeUserPresets(res.presets);
      if (res.appState) {
        try { localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(res.appState)); } catch (e) {}
        restoreAppState();
      }
      renderQuickPresets();
      renderCurrentView();
      showToast('복원 완료 · 프리셋 ' + res.presets.length + '개', function () {
        writeUserPresets(prevPresets);
        try { if (prevState) localStorage.setItem(STATE_STORAGE_KEY, prevState); } catch (e) {}
        restoreAppState();
        renderQuickPresets();
        renderCurrentView();
      });
    };
    reader.onerror = function () { showToast('파일을 읽을 수 없습니다'); };
    reader.readAsText(file);
  }

  function renderExtraTools() {
    renderMotionTool();
    renderLongTool();
    renderChecklistTool();
    renderSunTimeline();
  }

  function wireExtraTools() {
    function onChip(containerId, attr, fn) {
      var el = $(containerId);
      if (!el) return;
      el.addEventListener('click', function (e) {
        var b = e.target.closest('[' + attr + ']');
        if (!b) return;
        fn(b.getAttribute(attr));
        saveAppState();
        renderExtraTools();
      });
    }
    onChip('motion-subject-chips', 'data-msubj', function (v) { state.tools.motionId = v; });
    onChip('motion-focal-chips', 'data-mfocal', function (v) { state.tools.motionFocal = Number(v); });
    onChip('motion-ev-chips', 'data-mev2', function (v) { state.tools.motionEv = Number(v); });
    onChip('motion-ap-chips', 'data-map', function (v) { state.tools.motionAp = Number(v); });
    onChip('long-target-chips', 'data-ltarget', function (v) { state.tools.longTarget = v; });
    onChip('long-base-chips', 'data-lbase', function (v) { state.tools.longBaseDen = Number(v); });
    onChip('checklist-profile-chips', 'data-cprof', function (v) { state.tools.checklistId = v; });

    var items = $('checklist-items');
    if (items) {
      items.addEventListener('change', function (e) {
        var cb = e.target.closest('input[data-ci]');
        if (!cb) return;
        var id = state.tools.checklistId;
        checklistTicks[id] = checklistTicks[id] || {};
        checklistTicks[id][cb.getAttribute('data-ci')] = cb.checked;
        renderChecklistTool();
      });
    }

    var tlDrawer = $('sun-timeline-drawer');
    if (tlDrawer) tlDrawer.addEventListener('toggle', renderSunTimeline);
    var tlBody = $('sun-timeline-body');
    if (tlBody) {
      tlBody.addEventListener('click', function (e) {
        var row = e.target.closest('[data-tlmin]');
        if (!row) return;
        state.sun.minutesLocal = Number(row.getAttribute('data-tlmin'));
        renderSunView();
        var card = $('a-sun-result');
        if (card && card.scrollIntoView) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    var exp = $('btn-backup-export');
    if (exp) exp.addEventListener('click', exportBackup);
    var imp = $('btn-backup-import');
    var impInput = $('backup-import-input');
    if (imp && impInput) imp.addEventListener('click', function () { impInput.click(); });
    if (impInput) {
      impInput.addEventListener('change', function (e) {
        if (e.target.files && e.target.files[0]) importBackupFile(e.target.files[0]);
        e.target.value = '';
      });
    }
  }

  function renderCurrentView() {
    if (state.view === 'setup') renderSetupMode();
    else if (state.view === 'meter') renderMeterView();
    else if (state.view === 'coach') renderCoachView();
    else {
      renderSunView();
      renderCalcTool();
      renderExtraTools();
      renderGearSpec();
    }
  }

  /* =========================================================
     Sticky Bar Scroll Behavior
     ========================================================= */
  function updateStickyBar() {
    var stuck = window.scrollY > 140;
    var activeStickyId = null;
    if (state.view === 'setup') {
      activeStickyId = state.setupMode === 'video' ? 'c-sticky' : (state.setupMode === 'sharp' ? 'b-sticky' : 'a-sticky');
    } else if (state.view === 'tools') {
      activeStickyId = 'a-sun-sticky';
    }
    ['c-sticky', 'b-sticky', 'a-sticky', 'a-sun-sticky'].forEach(function (id) {
      var el = $(id);
      if (el) el.classList.toggle('is-stuck', stuck && id === activeStickyId);
    });
  }

  /* =========================================================
     Init Dynamic Controls & Event Wiring
     ========================================================= */
  function populateDynamicSelects() {
    // Camera-calibration pickers: every aperture / shutter the a7C II can actually show
    var calF = $('meter-cal-f');
    if (calF) {
      calF.innerHTML = Calc.APERTURE_STOPS_THIRD.filter(function (v) {
        return v >= GEAR.lens.aperture.max && v <= GEAR.lens.aperture.min;
      }).map(function (v) {
        return '<option value="' + v + '"' + (v === 8 ? ' selected' : '') + '>f/' + v + '</option>';
      }).join('');
    }
    var simF = $('meter-sim-f');
    if (simF && calF) simF.innerHTML = calF.innerHTML;
    var simIso = $('meter-sim-iso');
    if (simIso) {
      simIso.innerHTML = Calc.getIsoStepsForMode('photo', GEAR).map(function (v) {
        return '<option value="' + v + '">ISO ' + v + '</option>';
      }).join('');
    }
    var calSs = $('meter-cal-ss');
    if (calSs) {
      calSs.innerHTML = Calc.getShutterStepsForMode('photo_elec', GEAR).slice().reverse().map(function (st) {
        return '<option value="' + st.sec + '"' + (Math.abs(st.sec - 1 / 60) < 1e-6 ? ' selected' : '') + '>' + st.label + '</option>';
      }).join('');
      var simSs = $('meter-sim-ss');
      if (simSs) simSs.innerHTML = calSs.innerHTML;
    }
    // Dynamic aperture chips for Tab C (reads GEAR.lens)
    var apChips = $('c-aperture-chips');
    var quickAps = [GEAR.lens.aperture.max, 4, 5.6, 8, 11].filter(function (v) {
      return v >= GEAR.lens.aperture.max && v <= GEAR.lens.aperture.min;
    });
    if (apChips) {
      apChips.innerHTML = quickAps.map(function (v) {
        return '<button type="button" class="chip" data-ap="' + v + '">f/' + v + '</button>';
      }).join('');
    }

    var apOptions = Calc.APERTURE_STOPS_THIRD.filter(function (v) {
      return v >= GEAR.lens.aperture.max && v <= GEAR.lens.aperture.min;
    }).map(function (v) {
      return '<option value="' + v + '">f/' + v + '</option>';
    }).join('');
    ['c-aperture', 'd-exp-aperture', 'd-dof-aperture', 'a-coach-manual-ap'].forEach(function (id) {
      var el = $(id);
      if (el) el.innerHTML = apOptions;
    });

    // Coach Creative Look select (all 10 official presets)
    var lookSel = $('a-coach-look-select');
    if (lookSel) {
      lookSel.innerHTML = Calc.CREATIVE_LOOKS.map(function (lk) {
        return '<option value="' + lk.id + '">' + esc(lk.name) + '</option>';
      }).join('');
    }

    // Coach manual shutter & ISO
    var photoShutters = Calc.getShutterStepsForMode('photo_mech', GEAR);
    if ($('a-coach-manual-shutter')) {
      $('a-coach-manual-shutter').innerHTML = photoShutters.map(function (s) {
        return '<option value="' + s.sec + '">' + esc(s.label) + '초</option>';
      }).join('');
      $('a-coach-manual-shutter').value = String(Calc.snapShutter(1 / 500, photoShutters).sec);
    }
    var photoIsos = Calc.getIsoStepsForMode('photo', GEAR);
    var isoOptionsHtml = photoIsos.map(function (i) {
      return '<option value="' + i + '">ISO ' + i + '</option>';
    }).join('');
    if ($('a-coach-manual-iso')) {
      $('a-coach-manual-iso').innerHTML = isoOptionsHtml;
      $('a-coach-manual-iso').value = '100';
    }
    if ($('meter-iso')) {
      $('meter-iso').innerHTML = isoOptionsHtml;
      $('meter-iso').value = String(state.meter.iso || 100);
    }
    if ($('meter-env-presets') && Calc.ENV_ONECLICK_PRESETS) {
      $('meter-env-presets').innerHTML = Calc.ENV_ONECLICK_PRESETS.map(function (p) {
        return '<button type="button" class="chip" data-menv="' + esc(p.id) + '">' + esc(p.label) + '</button>';
      }).join('');
    }
    syncInputValue($('meter-purpose'), state.meter.purpose);
    syncInputValue($('meter-shutter-mode'), state.meter.shutterMode);
    syncInputValue($('meter-nd'), state.meter.ndStops);
    syncInputValue($('meter-sub-m'), state.meter.subjectM);
    syncInputValue($('meter-bg-m'), state.meter.bgM);
    syncInputValue($('d-exp-mode'), state.calc.expMode);
    syncInputValue($('d-exp-solve'), state.calc.solveFor);
    syncInputValue($('d-exp-aperture'), state.calc.ap);
    syncInputValue($('d-exp-nd'), state.calc.ndStops);
    syncInputValue($('d-exp-profile'), state.calc.movieProfile);
    syncInputValue($('d-exp-fps'), state.calc.movieFps);
    syncInputValue($('d-dof-aperture'), state.calc.dofAp);
    syncInputValue($('d-dof-crop'), state.calc.dofCrop);
    syncInputValue($('d-fov-aspect'), state.calc.fovAspect);
    syncInputValue($('d-fov-crop'), state.calc.fovCrop);

    // All 16 offline cities for Sun drawer
    if ($('a-sun-city')) {
      $('a-sun-city').innerHTML = Calc.TRAVEL_CITIES.map(function (ct) {
        return '<option value="' + ct.id + '">' + esc(ct.name) + ' (' + esc(ct.tzNote) + ')</option>';
      }).join('');
    }

    syncDExpModeOptions();
    syncPickerTriggers();
  }

  function bindNumericFocusGuards() {
    var numIds = ['b-subject-input', 'b-bg-input', 'b-coc-input', 'd-exp-ev', 'd-dof-dist', 'd-dof-coc', 'd-fov-dist', 'a-sun-lat', 'a-sun-lon', 'a-sun-tz'];
    numIds.forEach(function (id) {
      var el = $(id);
      if (!el) return;
      el.addEventListener('focus', function () { typingInputEl = el; });
      el.addEventListener('blur', function () {
        if (typingInputEl === el) typingInputEl = null;
        renderCurrentView();
      });
    });
  }

  function wireEvents() {
    // Bottom 3-tab nav
    $('bottom-nav').addEventListener('click', function (e) {
      var btn = e.target.closest('.nav-btn');
      if (!btn) return;
      setView(btn.getAttribute('data-tab'));
    });

    $('btn-brand').addEventListener('click', function () {
      setView('setup');
      setSetupMode('video');
    });

    $('btn-reset-tab').addEventListener('click', resetCurrentTab);
    $('btn-outdoor-mode').addEventListener('click', function () {
      applyOutdoorMode(!document.documentElement.classList.contains('is-outdoor'));
    });

    $('btn-onboard-close').addEventListener('click', dismissOnboarding);
    $('btn-onboard-done').addEventListener('click', dismissOnboarding);
    $('btn-open-guide').addEventListener('click', function () {
      openGuideSheet($('btn-open-guide'));
    });

    $('sheet-close').addEventListener('click', closeSheet);
    $('app-sheet-backdrop').addEventListener('click', closeSheet);

    document.addEventListener('click', function (e) {
      var pk = e.target.closest('.picker-trigger[data-picker-for]');
      if (!pk) return;
      openSelectPicker(
        pk.getAttribute('data-picker-for'),
        pk.getAttribute('data-picker-title'),
        pk.getAttribute('data-picker-layout'),
        pk
      );
    });

    $('toast-undo').addEventListener('click', function () {
      if (typeof toastUndoFn === 'function') toastUndoFn();
    });

    // Setup 3-mode bar
    $('setup-mode-bar').addEventListener('click', function (e) {
      var btn = e.target.closest('.seg-btn');
      if (!btn) return;
      setSetupMode(btn.getAttribute('data-mode'));
    });

    // Video controls
    $('c-fps-chips').addEventListener('click', function (e) {
      var b = e.target.closest('.chip');
      if (!b) return;
      state.video.fps = Number(b.getAttribute('data-fps'));
      renderVideoMode();
    });
    $('c-fps-25').addEventListener('click', function () {
      state.video.fps = 25;
      renderVideoMode();
      showToast('PAL 25p (1/50초) 적용됨');
    });
    $('c-profile-bar').addEventListener('click', function (e) {
      var b = e.target.closest('.seg-btn');
      if (!b) return;
      state.video.profile = b.getAttribute('data-profile');
      renderVideoMode();
    });
    $('c-aperture-chips').addEventListener('click', function (e) {
      var b = e.target.closest('.chip');
      if (!b) return;
      state.video.aperture = Number(b.getAttribute('data-ap'));
      renderVideoMode();
    });
    $('c-aperture').addEventListener('change', function (e) {
      state.video.aperture = Number(e.target.value);
      renderVideoMode();
    });
    $('c-ev-chips').addEventListener('click', function (e) {
      var b = e.target.closest('.chip');
      if (!b) return;
      state.video.ev = Number(b.getAttribute('data-ev'));
      renderVideoMode();
    });
    $('c-ev-minus').addEventListener('click', function () {
      state.video.ev = Math.max(0, Number((state.video.ev - 0.5).toFixed(1)));
      renderVideoMode();
    });
    $('c-ev-plus').addEventListener('click', function () {
      state.video.ev = Math.min(18, Number((state.video.ev + 0.5).toFixed(1)));
      renderVideoMode();
    });

    // Sharp (Both-sharp) controls with smart distance guardrail
    $('b-focal-chips').addEventListener('click', function (e) {
      var b = e.target.closest('.chip');
      if (!b) return;
      state.sharp.focal = Number(b.getAttribute('data-focal'));
      renderSharpMode();
    });
    $('b-sub-chips').addEventListener('click', function (e) {
      var b = e.target.closest('.chip');
      if (!b) return;
      var nextSub = Number(b.getAttribute('data-sub'));
      state.sharp.sub = nextSub;
      if (isFinite(state.sharp.bg) && nextSub >= state.sharp.bg) {
        state.sharp.bg = Infinity;
        showToast('배경 거리를 ∞로 자동 맞춤');
      }
      renderSharpMode();
    });
    $('b-bg-chips').addEventListener('click', function (e) {
      var b = e.target.closest('.chip');
      if (!b) return;
      var raw = b.getAttribute('data-bg');
      var nextBg = raw === 'inf' ? Infinity : Number(raw);
      state.sharp.bg = nextBg;
      if (isFinite(nextBg) && state.sharp.sub >= nextBg) {
        state.sharp.sub = Math.max(0.5, Number((nextBg / 2).toFixed(1)));
        showToast('가까운 거리를 ' + state.sharp.sub + 'm로 자동 맞춤');
      }
      renderSharpMode();
    });
    $('b-crop-chips').addEventListener('click', function (e) {
      var b = e.target.closest('.chip');
      if (!b) return;
      state.sharp.cropMode = b.getAttribute('data-crop-mode');
      renderSharpMode();
    });
    $('b-subject-input').addEventListener('input', function (e) {
      var v = parseFloat(e.target.value);
      if (v > 0) { state.sharp.sub = v; renderSharpMode(); }
    });
    $('b-bg-input').addEventListener('input', function (e) {
      if (e.target.value === '') { state.sharp.bg = Infinity; renderSharpMode(); return; }
      var v = parseFloat(e.target.value);
      if (v > 0) { state.sharp.bg = v; renderSharpMode(); }
    });
    $('b-coc-input').addEventListener('input', function (e) {
      var v = parseFloat(e.target.value);
      if (v >= 0.005 && v <= 0.1) { state.sharp.coc = v; renderSharpMode(); }
    });

    // Backlight controls
    $('a-mode-chips').addEventListener('click', function (e) {
      var b = e.target.closest('.chip');
      if (!b) return;
      state.backlight.mode = b.getAttribute('data-mode');
      renderBacklightMode();
    });
    $('a-diff-range').addEventListener('input', function (e) {
      state.backlight.diff = Number(e.target.value);
      renderBacklightMode();
    });
    $('a-preset-chips').addEventListener('click', function (e) {
      var b = e.target.closest('.chip');
      if (!b) return;
      state.backlight.diff = Number(b.getAttribute('data-diff'));
      renderBacklightMode();
    });

    // Quick Presets & User Presets
    $('btn-save-preset').addEventListener('click', function () {
      openPresetEditorSheet(null, $('btn-save-preset'));
    });
    $('quick-preset-grid').addEventListener('click', function (e) {
      var b = e.target.closest('.preset-btn');
      if (!b) return;
      var id = b.getAttribute('data-qp');
      var qp = QUICK_PRESETS.filter(function (x) { return x.id === id; })[0];
      if (!qp) return;
      Object.assign(state[qp.mode], qp.patch);
      setSetupMode(qp.mode);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      showToast(qp.title + ' 적용됨');
    });
    $('user-presets-list').addEventListener('click', function (e) {
      var openBtn = e.target.closest('[data-up-open]');
      if (openBtn) {
        var uid = openBtn.getAttribute('data-up-open');
        var found = loadUserPresets().filter(function (x) { return x.id === uid; })[0];
        if (found) {
          var patch = Object.assign({}, found.patch);
          if (found.mode === 'sharp' && patch.bg === 'inf') patch.bg = Infinity;
          Object.assign(state[found.mode], patch);
          setSetupMode(found.mode);
          window.scrollTo({ top: 0, behavior: 'smooth' });
          showToast((found.name || found.label) + ' 불러옴');
        }
        return;
      }
      var editBtn = e.target.closest('[data-up-edit]');
      if (editBtn) {
        var eid = editBtn.getAttribute('data-up-edit');
        var target = loadUserPresets().filter(function (x) { return x.id === eid; })[0];
        if (target) openPresetEditorSheet(target, editBtn);
        return;
      }
      var delBtn = e.target.closest('[data-up-del]');
      if (delBtn) {
        var did = delBtn.getAttribute('data-up-del');
        var before = loadUserPresets();
        writeUserPresets(before.filter(function (x) { return x.id !== did; }));
        renderQuickPresets();
        showToast('프리셋 삭제됨', function () {
          writeUserPresets(before);
          renderQuickPresets();
          hideToast();
        });
      }
    });

    // Tab 2: Coach upload & controls
    var fileInput = $('a-coach-file');
    $('a-coach-pick-btn').addEventListener('click', function () { fileInput.click(); });
    $('a-coach-repick-btn').addEventListener('click', function () { fileInput.click(); });
    fileInput.addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0];
      if (file) handleCoachFile(file);
      e.target.value = '';
    });
    $('a-coach-result').addEventListener('click', function (e) {
      var b = e.target.closest('[data-cpane]');
      if (!b) return;
      state.coach.pane = b.getAttribute('data-cpane');
      renderCoachView();
    });
    $('a-coach-goal-chips').addEventListener('click', function (e) {
      var b = e.target.closest('.chip');
      if (!b) return;
      state.coach.goal = b.getAttribute('data-goal');
      renderCoachView();
    });
    $('a-coach-filter-chips').addEventListener('click', function (e) {
      var b = e.target.closest('.chip');
      if (!b) return;
      state.coach.filterStops = Number(b.getAttribute('data-filter'));
      renderCoachView();
    });
    $('a-coach-look-select').addEventListener('change', function (e) {
      state.coach.baseLook = e.target.value;
      renderCoachView();
    });
    $('a-coach-vprofile-chips').addEventListener('click', function (e) {
      var b = e.target.closest('.chip');
      if (!b) return;
      state.coach.videoProfile = b.getAttribute('data-vprofile');
      renderCoachView();
    });
    $('a-coach-vfps-chips').addEventListener('click', function (e) {
      var b = e.target.closest('.chip');
      if (!b) return;
      state.coach.videoFps = Number(b.getAttribute('data-vfps'));
      renderCoachView();
    });
    $('a-coach-manual-ap').addEventListener('change', function (e) {
      state.coach.manualAp = Number(e.target.value);
      renderCoachView();
    });
    $('a-coach-manual-shutter').addEventListener('change', function (e) {
      state.coach.manualShutter = Number(e.target.value);
      renderCoachView();
    });
    $('a-coach-manual-iso').addEventListener('change', function (e) {
      state.coach.manualIso = Number(e.target.value);
      renderCoachView();
    });

    // Tab 3: Sun & CPL
    $('a-sun-city-chips').addEventListener('click', function (e) {
      var b = e.target.closest('.chip');
      if (!b) return;
      var cid = b.getAttribute('data-city');
      var ct = Calc.TRAVEL_CITIES.filter(function (x) { return x.id === cid; })[0];
      if (!ct) return;
      state.sun.cityId = ct.id;
      state.sun.lat = ct.lat;
      state.sun.lon = ct.lon;
      state.sun.tzOffsetMin = ct.tzOffsetMin;
      renderSunView();
    });
    $('a-sun-city').addEventListener('change', function (e) {
      var ct = Calc.TRAVEL_CITIES.filter(function (x) { return x.id === e.target.value; })[0];
      if (!ct) return;
      state.sun.cityId = ct.id;
      state.sun.lat = ct.lat;
      state.sun.lon = ct.lon;
      state.sun.tzOffsetMin = ct.tzOffsetMin;
      renderSunView();
    });
    $('a-sun-time').addEventListener('input', function (e) {
      state.sun.minutesLocal = Number(e.target.value);
      renderSunView();
    });
    $('a-sun-now-btn').addEventListener('click', function () {
      state.sun.dateStr = todayIso();
      state.sun.minutesLocal = nowMinutes();
      renderSunView();
      showToast('현재 시각으로 맞춤');
    });
    $('a-sun-date').addEventListener('change', function (e) {
      if (e.target.value) { state.sun.dateStr = e.target.value; renderSunView(); }
    });
    $('a-sun-lat').addEventListener('input', function (e) {
      var v = parseFloat(e.target.value);
      if (isFinite(v)) { state.sun.lat = v; renderSunView(); }
    });
    $('a-sun-lon').addEventListener('input', function (e) {
      var v = parseFloat(e.target.value);
      if (isFinite(v)) { state.sun.lon = v; renderSunView(); }
    });
    $('a-sun-tz').addEventListener('input', function (e) {
      var v = parseFloat(e.target.value);
      if (isFinite(v)) { state.sun.tzOffsetMin = v; renderSunView(); }
    });
    $('a-sun-gps-btn').addEventListener('click', function () {
      if (!navigator.geolocation) {
        showToast('GPS를 지원하지 않는 기기입니다');
        return;
      }
      navigator.geolocation.getCurrentPosition(function (pos) {
        state.sun.lat = pos.coords.latitude;
        state.sun.lon = pos.coords.longitude;
        state.sun.tzOffsetMin = -new Date().getTimezoneOffset();
        state.sun.cityId = '';
        renderSunView();
        showToast('현재 위치 좌표 적용됨');
      }, function () {
        showToast('위치 권한을 허용해 주세요');
      }, { timeout: 6000 });
    });
    $('a-sun-compass-btn').addEventListener('click', toggleCompass);
    $('a-sun-apply-c').addEventListener('click', function () {
      var parts = state.sun.dateStr.split('-');
      var res = Calc.evaluateSunAndCpl({
        lat: state.sun.lat, lon: state.sun.lon,
        year: Number(parts[0]), month: Number(parts[1]), day: Number(parts[2]),
        minutesLocal: state.sun.minutesLocal, tzOffsetMin: state.sun.tzOffsetMin
      }, GEAR);
      var elev = res.position ? res.position.elevationDeg : 0;
      var evGuess = typeof res.clearSkyEvHint === 'number'
        ? res.clearSkyEvHint
        : (elev > 35 ? 15 : (elev > 15 ? 13.5 : (elev > 0 ? 10 : 6.5)));
      state.video.ev = evGuess;
      state.setupMode = 'video';
      setView('setup');
      setSetupMode('video');
      showToast('영상 탭에 태양 밝기(EV ' + evGuess + ') 전달됨');
    });

    var sunWeatherBtn = $('btn-sun-weather');
    if (sunWeatherBtn) {
      sunWeatherBtn.addEventListener('click', function () {
        sunWeatherBtn.disabled = true;
        sunWeatherBtn.textContent = '날씨 불러오는 중…';
        fetchSunWeather().then(function (got) {
          var cur = got.cur;
          var mapped = Calc.mapWeatherToPreset(cur.cloud_cover, cur.weather_code, cur.is_day);
          lastSunWeather = mapped;
          var banner = $('sun-weather-banner');
          var txt = $('sun-weather-text');
          if (banner && txt) {
            txt.textContent = got.prefix + (isFinite(cur.temperature_2m) ? Math.round(cur.temperature_2m) + '°C · ' : '') + mapped.label + ' · 추정 EV ' + mapped.ev.toFixed(1);
            banner.hidden = false;
          }
          showToast(mapped.advice);
        }).catch(function (err) {
          showToast(err && err.message === 'out-of-range'
            ? '그 날짜는 예보 범위(약 16일) 밖이에요 — 가까워지면 다시 눌러 주세요'
            : '오프라인이거나 날씨 서버 연결 실패 — 직접 날씨를 선택해 주세요');
        }).finally(function () {
          sunWeatherBtn.disabled = false;
          sunWeatherBtn.textContent = '현재 지역 날씨 · 구름량 측정';
        });
      });
    }

    var sunWeatherApply = $('btn-sun-weather-to-meter');
    if (sunWeatherApply) {
      sunWeatherApply.addEventListener('click', function () {
        if (!lastSunWeather) return;
        state.meter.weatherId = lastSunWeather.weatherId;
        state.meter.anchorEv = lastSunWeather.ev;
        state.meter.anchorSource = 'preset';
        setView('meter');
        showToast('측정된 날씨(' + lastSunWeather.label + ')를 존 측광에 적용했습니다');
      });
    }

    // Tab 3 Collapsible Manual Calculator (D)
    $('d-subtab-bar').addEventListener('click', function (e) {
      var b = e.target.closest('.seg-btn');
      if (!b) return;
      state.calc.sub = b.getAttribute('data-dsub');
      renderCalcTool();
    });
    $('tool-calc-drawer').addEventListener('toggle', function () {
      if ($('tool-calc-drawer').open) {
        renderCalcTool();
        requestAnimationFrame(function () { syncSegThumb($('d-subtab-bar')); });
      }
    });
    $('d-exp-mode').addEventListener('change', function (e) {
      state.calc.expMode = e.target.value;
      syncDExpModeOptions();
      renderCalcTool();
    });
    $('d-exp-solve').addEventListener('change', function (e) { state.calc.solveFor = e.target.value; renderCalcTool(); });
    $('d-exp-aperture').addEventListener('change', function (e) { state.calc.ap = Number(e.target.value); renderCalcTool(); });
    $('d-exp-shutter').addEventListener('change', function (e) { state.calc.shutterSec = Number(e.target.value); renderCalcTool(); });
    $('d-exp-iso').addEventListener('change', function (e) { state.calc.iso = Number(e.target.value); renderCalcTool(); });
    $('d-exp-ev').addEventListener('input', function (e) { var v = parseFloat(e.target.value); if (isFinite(v)) { state.calc.ev = v; renderCalcTool(); } });
    $('d-exp-nd').addEventListener('input', function (e) { var v = parseFloat(e.target.value); if (isFinite(v) && v >= 0) { state.calc.ndStops = v; renderCalcTool(); } });
    $('d-exp-profile').addEventListener('change', function (e) { state.calc.movieProfile = e.target.value; renderCalcTool(); });
    $('d-exp-fps').addEventListener('change', function (e) { state.calc.movieFps = Number(e.target.value); renderCalcTool(); });

    $('d-dof-focal-chips').addEventListener('click', function (e) {
      var b = e.target.closest('.chip');
      if (!b) return;
      state.calc.dofFocal = Number(b.getAttribute('data-focal'));
      renderCalcTool();
    });
    $('d-dof-aperture').addEventListener('change', function (e) { state.calc.dofAp = Number(e.target.value); renderCalcTool(); });
    $('d-dof-dist').addEventListener('input', function (e) { var v = parseFloat(e.target.value); if (v > 0) { state.calc.dofDist = v; renderCalcTool(); } });
    $('d-dof-crop').addEventListener('change', function (e) { state.calc.dofCrop = e.target.value; renderCalcTool(); });
    $('d-dof-coc').addEventListener('input', function (e) { var v = parseFloat(e.target.value); if (v >= 0.005) { state.calc.dofCoc = v; renderCalcTool(); } });

    $('d-fov-focal-chips').addEventListener('click', function (e) {
      var b = e.target.closest('.chip');
      if (!b) return;
      state.calc.fovFocal = Number(b.getAttribute('data-focal'));
      renderCalcTool();
    });
    $('d-fov-dist').addEventListener('input', function (e) { var v = parseFloat(e.target.value); if (v > 0) { state.calc.fovDist = v; renderCalcTool(); } });
    $('d-fov-aspect').addEventListener('change', function (e) { state.calc.fovAspect = e.target.value; renderCalcTool(); });
    $('d-fov-crop').addEventListener('change', function (e) { state.calc.fovCrop = e.target.value; renderCalcTool(); });

    // Lifecycle & resize
    wireMeterEvents();
    wireExtraTools();
    window.addEventListener('scroll', updateStickyBar, { passive: true });
    window.addEventListener('resize', function () { requestAnimationFrame(syncAllThumbs); }, { passive: true });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        stopCompass();
        stopMeterCamera();
        releaseWakeLock();
      } else if (state.view === 'meter' || state.view === 'tools') {
        requestWakeLock();
      }
    });
    window.addEventListener('pagehide', function () {
      stopMeterCamera();
      releaseWakeLock();
    });
  }

  /* =========================================================
     Color Zone / Spot Light Meter (#view-meter)
     ========================================================= */
  function ensureMeterReadCanvas() {
    if (!meterReadCanvas) {
      meterReadCanvas = document.createElement('canvas');
      meterReadCanvas.width = 160;
      meterReadCanvas.height = 120;
      meterReadCtx = meterReadCanvas.getContext('2d', { willReadFrequently: true });
    }
    return meterReadCtx;
  }

  function stopMeterLoop() {
    if (meterRafId) {
      cancelAnimationFrame(meterRafId);
      meterRafId = null;
    }
  }

  function stopMeterCamera() {
    stopMeterLoop();
    if (meterStream) {
      try {
        meterStream.getTracks().forEach(function (t) { t.stop(); });
      } catch (e) {}
      meterStream = null;
    }
    meterExpoCaps = null;
    meterExpoLocked = false;
    var video = $('meter-video');
    if (video) {
      try { video.srcObject = null; } catch (e) {}
    }
    if (state.meter.active === 'camera') {
      state.meter.active = false;
      state.meter.locked = false;
    }
  }

  function getMeterSourceDimensions() {
    var canvas = $('meter-freeze-canvas');
    var video = $('meter-video');
    if ((state.meter.locked || state.meter.active === 'photo') && canvas && !canvas.hidden && canvas.width > 0) {
      return { el: canvas, w: canvas.width, h: canvas.height };
    }
    if (video && video.videoWidth > 0 && video.videoHeight > 0) {
      return { el: video, w: video.videoWidth, h: video.videoHeight };
    }
    return null;
  }

  function mapContainerTapToSourceNorm(clientX, clientY) {
    var wrap = $('meter-vf-wrap');
    if (!wrap) return { viewX: 0.5, viewY: 0.5, srcX: 0.5, srcY: 0.5 };
    var rect = wrap.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return { viewX: 0.5, viewY: 0.5, srcX: 0.5, srcY: 0.5 };
    var vx = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    var vy = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    var src = getMeterSourceDimensions();
    if (!src) return { viewX: vx, viewY: vy, srcX: vx, srcY: vy };
    var scale = Math.max(rect.width / src.w, rect.height / src.h);
    var dispW = src.w * scale;
    var dispH = src.h * scale;
    var offX = (dispW - rect.width) / 2;
    var offY = (dispH - rect.height) / 2;
    var sx = Math.max(0, Math.min(1, (vx * rect.width + offX) / dispW));
    var sy = Math.max(0, Math.min(1, (vy * rect.height + offY) / dispH));
    return { viewX: vx, viewY: vy, srcX: sx, srcY: sy };
  }

  function getMeterFocalZoom() {
    var f = Number(state.meter.focalMm) || 35;
    return Math.max(1, f / 35);
  }

  function renderMeterZebra(src, gain) {
    var zCanvas = $('meter-zebra-canvas');
    if (!zCanvas) return;
    if (!state.meter.zebraOn || !src) {
      zCanvas.hidden = true;
      return;
    }
    var wrap = $('meter-vf-wrap');
    var rect = wrap ? wrap.getBoundingClientRect() : null;
    var vw = (rect && rect.width > 0) ? Math.round(rect.width) : 320;
    var vh = (rect && rect.height > 0) ? Math.round(rect.height) : 200;
    var rw = 160;
    var rh = Math.max(80, Math.round(rw * (vh / vw)));
    zCanvas.hidden = false;
    if (zCanvas.width !== rw || zCanvas.height !== rh) {
      zCanvas.width = rw;
      zCanvas.height = rh;
    }
    var zCtx = zCanvas.getContext('2d', { willReadFrequently: true });
    var zoom = getMeterFocalZoom();
    var scale = Math.max(rw / src.w, rh / src.h) * zoom;
    var dw = src.w * scale;
    var dh = src.h * scale;
    var dx = (rw - dw) / 2;
    var dy = (rh - dh) / 2;
    zCtx.clearRect(0, 0, rw, rh);
    zCtx.drawImage(src.el, dx, dy, dw, dh);
    var frame = zCtx.getImageData(0, 0, rw, rh);
    var rgba = frame.data;
    var g = gain || 1.0;
    for (var py = 0; py < rh; py++) {
      for (var px = 0; px < rw; px++) {
        var idx = (py * rw + px) * 4;
        var mxNorm = Math.max(rgba[idx], rgba[idx + 1], rgba[idx + 2]) / 255;
        var linEst = Math.pow(mxNorm, 2.2) * g;
        if (linEst >= 0.94 && ((px + py) % 6 < 2)) {
          rgba[idx] = 244;
          rgba[idx + 1] = 63;
          rgba[idx + 2] = 94;
          rgba[idx + 3] = 145;
        } else {
          rgba[idx + 3] = 0;
        }
      }
    }
    zCtx.putImageData(frame, 0, 0);
  }

  function renderMeterHistogram(imgData, rw, rh) {
    var hCanvas = $('meter-hist-canvas');
    if (!hCanvas || !imgData || !Calc.computeHistogram16) return;
    var bins = Calc.computeHistogram16(imgData.data, rw, rh);
    var hCtx = hCanvas.getContext('2d');
    var w = hCanvas.width;
    var h = hCanvas.height;
    hCtx.clearRect(0, 0, w, h);
    var barW = w / 16;
    for (var i = 0; i < 16; i++) {
      var bh = Math.max(2, Math.round(bins[i] * (h - 6)));
      hCtx.fillStyle = i >= 14 ? 'rgba(244, 63, 94, 0.85)' : (i <= 1 ? 'rgba(148, 163, 184, 0.7)' : 'rgba(125, 211, 252, 0.85)');
      hCtx.fillRect(Math.round(i * barW + 1), h - bh - 2, Math.max(2, Math.floor(barW - 2)), bh);
    }
  }

  function sampleMeterNow() {
    var src = getMeterSourceDimensions();
    if (!src) return;
    var ctx = ensureMeterReadCanvas();
    if (!ctx) return;
    var wrap = $('meter-vf-wrap');
    var rect = wrap ? wrap.getBoundingClientRect() : null;
    var vw = (rect && rect.width > 0) ? Math.round(rect.width) : 320;
    var vh = (rect && rect.height > 0) ? Math.round(rect.height) : 200;
    var rw = 160;
    var rh = Math.max(80, Math.round(rw * (vh / vw)));
    if (meterReadCanvas.width !== rw || meterReadCanvas.height !== rh) {
      meterReadCanvas.width = rw;
      meterReadCanvas.height = rh;
    }
    try {
      // Draw with object-fit: cover crop + focal zoom matching the displayed viewfinder
      var zoom = getMeterFocalZoom();
      var scale = Math.max(rw / src.w, rh / src.h) * zoom;
      var dw = src.w * scale;
      var dh = src.h * scale;
      var dx = (rw - dw) / 2;
      var dy = (rh - dh) / 2;
      ctx.clearRect(0, 0, rw, rh);
      ctx.drawImage(src.el, dx, dy, dw, dh);
      var imgData = ctx.getImageData(0, 0, rw, rh);
      renderMeterHistogram(imgData, rw, rh);
      var patch = Calc.sampleMeteringModeFromRgba(imgData.data, rw, rh, state.meter.meteringMode, state.meter.normX, state.meter.normY);
      var zoneRes = Calc.luminanceToZone(patch.yLin, 0.18);
      state.meter.spot = {
        deltaEv: zoneRes.deltaEv,
        exactZone: zoneRes.exactZone,
        zoneIndex: zoneRes.zoneIndex,
        zoneRoman: zoneRes.zoneRoman,
        drStatus: zoneRes.drStatus,
        clipWarn: patch.clipWarn,
        clippedChannelLabel: patch.clippedChannelLabel,
        crushWarn: patch.crushWarn,
        yLin: patch.yLin,
        meanR: patch.meanR,
        meanG: patch.meanG,
        meanB: patch.meanB,
        modeLabel: patch.modeLabel || '스팟'
      };
      renderMeterReadout();
    } catch (e) {}
  }

  function meterLoopStep(ts) {
    if (state.view !== 'meter' || state.meter.active !== 'camera' || state.meter.locked || document.hidden) {
      meterRafId = null;
      return;
    }
    if (!meterLastSampleTs || ts - meterLastSampleTs >= 120) {
      meterLastSampleTs = ts;
      sampleMeterNow();
    }
    meterRafId = requestAnimationFrame(meterLoopStep);
  }

  function startMeterLoop() {
    stopMeterLoop();
    meterLastSampleTs = 0;
    meterRafId = requestAnimationFrame(meterLoopStep);
  }

  function startMeterCamera() {
    var note = $('meter-status-note');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      if (note) note.textContent = '이 브라우저는 실시간 카메라를 지원하지 않습니다. 아래 사진 파일로 측광 테스트를 사용해 주세요.';
      showToast('실시간 카메라 미지원 — 사진 파일 테스트를 이용하세요');
      return;
    }
    stopMeterCamera();
    if (note) note.textContent = '후면 컬러 카메라를 여는 중…';
    navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
      audio: false
    }).then(function (stream) {
      meterStream = stream;
      var video = $('meter-video');
      var freeze = $('meter-freeze-canvas');
      if (freeze) freeze.hidden = true;
      if (video) {
        video.hidden = false;
        video.setAttribute('playsinline', '');
        video.muted = true;
        video.autoplay = true;
        video.srcObject = stream;
        video.play().catch(function () {});
      }
      state.meter.active = 'camera';
      meterCameraGranted = true;
      probeExposureControl(stream);
      state.meter.locked = false;
      state.meter.normX = 0.5;
      state.meter.normY = 0.5;
      state.meter.sourceNorm = { srcX: 0.5, srcY: 0.5 };
      renderMeterView();
      startMeterLoop();
    }).catch(function () {
      if (note) note.textContent = '카메라 권한이 거부되었거나 HTTPS 연결이 아닙니다. 아래 "사진 파일로 측광 테스트"로 바로 사용할 수 있습니다.';
      showToast('카메라 권한 필요 — 사진 파일로 테스트 가능');
    });
  }

  // 1/3-stop label for the per-phone preview trim.
  function formatTrimStops(v) {
    var thirds = Math.round(v * 3);
    var whole = Math.floor(thirds / 3);
    var rest = thirds % 3;
    return (whole ? String(whole) : '') + (rest ? (whole ? ' ' : '') + rest + '/3' : (whole ? '' : '0')) + '스톱';
  }

  // Phone exposure lock (W3C Image Capture constraints). Android Chrome usually exposes it;
  // browsers without it keep auto exposure and rely on the stored trim.
  var meterExpoCaps = null;
  var meterExpoLocked = false;
  function probeExposureControl(stream) {
    meterExpoCaps = null;
    meterExpoLocked = false;
    try {
      var track = stream && stream.getVideoTracks ? stream.getVideoTracks()[0] : null;
      var caps = track && track.getCapabilities ? track.getCapabilities() : null;
      if (caps && Array.isArray(caps.exposureMode) && caps.exposureMode.indexOf('manual') !== -1) {
        meterExpoCaps = { track: track, continuous: caps.exposureMode.indexOf('continuous') !== -1 };
      }
    } catch (e) {}
    renderExposureLockChip();
  }
  function renderExposureLockChip() {
    var btn = $('btn-meter-expo-lock');
    if (!btn) return;
    var live = state.meter.active === 'camera' && !!meterExpoCaps;
    btn.hidden = !live;
    btn.textContent = meterExpoLocked ? '폰 노출 고정됨' : '폰 노출 고정';
    btn.classList.toggle('active', meterExpoLocked);
    btn.setAttribute('aria-pressed', meterExpoLocked ? 'true' : 'false');
  }
  function toggleExposureLock() {
    if (!meterExpoCaps) return;
    var want = !meterExpoLocked;
    var mode = want ? 'manual' : (meterExpoCaps.continuous ? 'continuous' : 'manual');
    meterExpoCaps.track.applyConstraints({ advanced: [{ exposureMode: mode }] }).then(function () {
      meterExpoLocked = want;
      renderExposureLockChip();
      showToast(want ? '폰 노출 고정: 이제 밝은 곳은 밝게, 어두운 곳은 어둡게 보여요 (카메라 M 모드처럼)' : '폰 노출 자동으로 복귀');
    }).catch(function () {
      showToast('이 폰은 노출 고정을 거부했어요 — 화면 보정값으로 맞춥니다');
    });
  }

  // H&Y NOVA VND3-32 + CPL: the dial is marked 1.5–5 (stops of the VND); the built-in CPL adds its own loss.
  var VND_DIAL_MARKS = [1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5];
  function vndTotalStops(dial) {
    return Math.round((dial + state.cplStops) * 100) / 100;
  }
  function currentVndDial() {
    var nd = Number(state.meter.ndStops) || 0;
    var best = null;
    VND_DIAL_MARKS.forEach(function (d) {
      if (Math.abs(nd - vndTotalStops(d)) < 0.06) best = d;
    });
    if (best !== null) state.meter.ndStops = vndTotalStops(best);
    // Old saved "VND 약/중/강" values (2.8 / 4.5 / 6.25) map to the nearest dial mark.
    if (best === null && nd > state.cplStops + 1.2) {
      var dial = Math.max(1.5, Math.min(5, Math.round((nd - state.cplStops) * 2) / 2));
      best = dial;
      state.meter.ndStops = vndTotalStops(dial);
    }
    return best;
  }
  var lastNdOptionsKey = '';
  function populateMeterNdOptions() {
    var sel = $('meter-nd');
    if (!sel) return;
    var key = String(state.cplStops);
    if (key === lastNdOptionsKey) {
      if (sel.value !== String(state.meter.ndStops)) {
        sel.value = String(state.meter.ndStops);
        syncPickerTriggers();
      }
      return;
    }
    lastNdOptionsKey = key;
    var html = '<option value="0">없음 (0스톱)</option>' +
      (state.cplStops > 0.05 ? '<option value="' + state.cplStops + '">CPL 추가 감광만 (약 ' + state.cplStops + '스톱)</option>' : '');
    VND_DIAL_MARKS.forEach(function (d) {
      var t = vndTotalStops(d);
      html += '<option value="' + t + '">VND 다이얼 ' + d + (state.cplStops > 0.05 ? ' + CPL (약 ' + t + '스톱)' : ' (' + t + '스톱)') + '</option>';
    });
    sel.innerHTML = html;
    sel.value = String(state.meter.ndStops);
    var refSel = $('meter-ref-nd');
    if (refSel) refSel.innerHTML = html;
    syncPickerTriggers();
  }
  function renderRefFilterRow() {
    var row = $('meter-ref-filter');
    if (!row) return;
    var show = state.meter.anchorSource === 'exif' && typeof state.meter.refEv100 === 'number';
    row.hidden = !show;
    if (!show) return;
    var refSel = $('meter-ref-nd');
    if (!refSel) return;
    var want = Number(state.meter.refFilterStops) || 0;
    var best = null;
    Array.prototype.forEach.call(refSel.options, function (op) {
      if (best === null || Math.abs(Number(op.value) - want) < Math.abs(Number(best.value) - want)) best = op;
    });
    if (best && refSel.value !== best.value) {
      refSel.value = best.value;
      syncPickerTriggers();
    }
  }

  // Metering range of the a7C II is EV -3 to 20; keep the anchor inside a usable span.
  function clampAnchorEv(ev) {
    return Math.max(-2, Math.min(18, ev));
  }

  // Push the camera tone LUT into the inline SVG filter; returns the CSS filter to use.
  // Uses the measured a7C II FL tone curve: a loaded Sony JPEG is re-exposed along that curve;
  // a phone frame (or non-Sony photo) is mapped through it from linear light.
  var lastSimLutKey = null;
  function applyCameraSimLut(offsetStops) {
    var r = $('cam-sim-r');
    if (!r) return 'brightness(' + Math.pow(2, offsetStops / 2.2).toFixed(3) + ')';
    var rounded = Math.round(offsetStops * 20) / 20;
    var source = (state.meter.active === 'photo' && state.meter.photoSony) ? 'camera' : 'phone';
    var key = source + '|' + rounded;
    if (key !== lastSimLutKey) {
      lastSimLutKey = key;
      var table = Calc.buildCameraLookLut(rounded, 129, source).map(function (v) { return v.toFixed(4); }).join(' ');
      ['cam-sim-r', 'cam-sim-g', 'cam-sim-b'].forEach(function (id) {
        var fn = $(id);
        if (fn) fn.setAttribute('tableValues', table);
      });
    }
    return 'url(#cam-sim-filter)';
  }

  function openMeterAnchorDrawer() {
    setTimeout(function () {
      var d = $('meter-anchor-drawer');
      if (!d) return;
      d.open = true;
      d.classList.remove('is-flash');
      void d.offsetWidth;
      d.classList.add('is-flash');
      if (d.scrollIntoView) d.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 350);
  }

  // A badly underexposed photo has crushed shadows: its pixels no longer say how bright the
  // scene was, so its EXIF can't be used as the scene anchor.
  var pendingPhotoCheck = null;
  var PHOTO_P50_MIN = 18; // 8-bit sRGB luma: half the frame crushed …
  var PHOTO_P90_MIN = 45; // … and even the bright tenth still in the toe → nothing to measure
  function checkPhotoExposure(canvas) {
    var pending = pendingPhotoCheck;
    pendingPhotoCheck = null;
    state.meter.photoUnderStops = null;
    if (!pending || !canvas || !canvas.width) return;
    var stats = null;
    try {
      var t = document.createElement('canvas');
      t.width = 64;
      t.height = Math.max(16, Math.round(64 * canvas.height / canvas.width));
      var tctx = t.getContext('2d');
      tctx.drawImage(canvas, 0, 0, t.width, t.height);
      stats = Calc.photoExposureStats(tctx.getImageData(0, 0, t.width, t.height).data);
    } catch (e) {}
    // Reject only when nothing in the frame is measurable (90th percentile still in the crushed toe).
    if (!stats || stats.p50 >= PHOTO_P50_MIN || stats.p90 >= PHOTO_P90_MIN) return;
    state.meter.anchorEv = pending.prevAnchor;
    state.meter.anchorSource = pending.prevSource;
    state.meter.refEv100 = pending.prevRef;
    state.meter.refFilterStops = pending.prevRefNd;
    state.meter.photoUnderStops = stats.underStops;
    showToast('이 사진은 약 ' + Math.round(-stats.underStops) + '스톱 이상 어둡게 찍혀서 장면 밝기를 잴 수 없어요 — 적정 노출(A모드) 사진을 넣거나 아래에 카메라 값을 넣어 주세요');
    openMeterAnchorDrawer();
  }

  function loadMeterPhotoFile(file) {
    if (!file) return;
    pendingPhotoCheck = null;
    state.meter.photoSony = false;
    stopMeterCamera();
    var drawPhotoUrl = function (imgUrl, revokeAfter) {
      var img = new Image();
      img.onload = function () {
        var freeze = $('meter-freeze-canvas');
        var video = $('meter-video');
        if (freeze) {
          var maxSide = 1440;
          var scale = Math.min(1, maxSide / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
          freeze.width = Math.max(1, Math.round((img.naturalWidth || 800) * scale));
          freeze.height = Math.max(1, Math.round((img.naturalHeight || 600) * scale));
          var fctx = freeze.getContext('2d');
          fctx.drawImage(img, 0, 0, freeze.width, freeze.height);
          freeze.hidden = false;
        }
        if (video) video.hidden = true;
        if (revokeAfter) URL.revokeObjectURL(imgUrl);
        state.meter.active = 'photo';
        state.meter.locked = true;
        state.meter.normX = 0.5;
        state.meter.normY = 0.5;
        state.meter.sourceNorm = { srcX: 0.5, srcY: 0.5 };
        state.meter.spotA = null;
        checkPhotoExposure(freeze);
        renderMeterView();
        sampleMeterNow();
      };
      img.onerror = function () {
        if (revokeAfter) URL.revokeObjectURL(imgUrl);
        showToast('이미지를 불러올 수 없습니다');
      };
      img.src = imgUrl;
    };

    var isHeic = /\.(heic|heif)$/i.test(file.name || '') || /heic|heif/i.test(file.type || '');
    var sliceLimit = isHeic ? (16 * 1024 * 1024) : (4 * 1024 * 1024);
    var headSlice = file.slice ? file.slice(0, sliceLimit) : file;
    if (headSlice.arrayBuffer && Calc.parsePhotoContainer) {
      headSlice.arrayBuffer().then(function (buf) {
        var bytes = new Uint8Array(buf);
        var parsed = Calc.parsePhotoContainer(bytes);
        if (parsed && parsed.exif && parsed.exif.found) {
          // Camera settings on the true 1/3-stop APEX scale (EXIF "6s" is really 6.35s).
          var ev = (parsed.exif.fNumber > 0 && parsed.exif.shutterSec > 0 && parsed.exif.iso > 0)
            ? Calc.ev100Apex(parsed.exif.fNumber, parsed.exif.shutterSec, parsed.exif.iso, 0)
            : parsed.exif.ev100;
          state.meter.photoSony = /sony/i.test(parsed.exif.make || '');
          if (typeof ev === 'number' && isFinite(ev)) {
            // EXIF holds the camera settings; light lost in a front filter was still in the scene.
            // Default: the reference was shot with the filter set now; the user can change it (#meter-ref-nd).
            var ndAtShot = Number(state.meter.ndStops) || 0;
            pendingPhotoCheck = { prevAnchor: state.meter.anchorEv, prevSource: state.meter.anchorSource || 'preset', prevRef: state.meter.refEv100, prevRefNd: state.meter.refFilterStops };
            state.meter.refEv100 = ev;
            state.meter.refFilterStops = ndAtShot;
            state.meter.anchorEv = clampAnchorEv(ev + ndAtShot);
            state.meter.anchorSource = 'exif';
            if (parsed.exif.iso > 0) {
              state.meter.iso = Calc.snapToStep(parsed.exif.iso, Calc.getIsoStepsForMode('photo', GEAR), 'nearest');
              syncInputValue($('meter-iso'), state.meter.iso);
              syncPickerTriggers();
            }
            showToast('EXIF 기준 EV ' + state.meter.anchorEv.toFixed(1) + ' 자동 보정됨 · 기준 사진 필터: ' + (ndAtShot > 0.05 ? '지금과 같음(' + ndAtShot.toFixed(2).replace(/0$/, '') + '스톱)' : '없음') + ' — 다르면 아래에서 바꿔 주세요');
          } else {
            showToast('이 사진엔 노출 정보가 없어요 — 아래에서 장면 밝기를 골라 주세요');
            openMeterAnchorDrawer();
          }
          if (parsed.format === 'arw' && parsed.exif.embeddedJpeg) {
            var jBlob = new Blob([bytes.subarray(parsed.exif.embeddedJpeg.offset, parsed.exif.embeddedJpeg.offset + parsed.exif.embeddedJpeg.length)], { type: 'image/jpeg' });
            drawPhotoUrl(URL.createObjectURL(jBlob), true);
            return;
          }
        } else {
          showToast('이 사진엔 노출 정보가 없어요 — 아래에서 장면 밝기를 골라 주세요');
          openMeterAnchorDrawer();
        }
        drawPhotoUrl(URL.createObjectURL(file), true);
      }).catch(function () {
        drawPhotoUrl(URL.createObjectURL(file), true);
      });
    } else {
      drawPhotoUrl(URL.createObjectURL(file), true);
    }
  }

  function renderMeterView() {
    var empty = $('meter-empty');
    var stage = $('meter-stage');
    var isActive = !!state.meter.active;
    if (empty) empty.hidden = isActive;
    if (stage) stage.hidden = !isActive;
    if (!isActive) return;

    var pill = $('meter-mode-pill');
    if (pill) {
      if (state.meter.active === 'photo') pill.textContent = '사진 측광 · 컬러';
      else pill.textContent = state.meter.locked ? '노출 고정 · 컬러' : '실시간 컬러';
      pill.classList.toggle('is-locked', !!state.meter.locked);
    }

    var lockBtn = $('btn-meter-lock');
    if (lockBtn) {
      if (state.meter.active === 'photo') {
        lockBtn.textContent = '카메라로';
        lockBtn.classList.remove('is-active');
      } else {
        lockBtn.textContent = state.meter.locked ? '고정 해제' : '노출 고정';
        lockBtn.classList.toggle('is-active', !!state.meter.locked);
      }
    }

    var dialNow = currentVndDial();
    document.querySelectorAll('#meter-filter-chips .chip').forEach(function (c) {
      var v = Number(c.getAttribute('data-mnd'));
      var isCpl = v > 1.0 && v < 1.5 && state.cplStops > 0.05;
      c.classList.toggle('active', dialNow === null && (isCpl ? Math.abs(state.meter.ndStops - state.cplStops) < 0.06 : Math.abs(v - state.meter.ndStops) < 0.06));
    });
    document.querySelectorAll('#meter-vnd-chips .chip').forEach(function (c) {
      c.classList.toggle('active', dialNow !== null && Math.abs(Number(c.getAttribute('data-vnd')) - dialNow) < 0.01);
    });
    populateMeterNdOptions();
    renderRefFilterRow();
    var cplValEl = $('meter-cpl-val');
    if (cplValEl) cplValEl.textContent = state.cplStops.toFixed(2);
    document.querySelectorAll('#meter-env-presets .chip').forEach(function (c) {
      var pid = c.getAttribute('data-menv');
      var match = Calc.ENV_ONECLICK_PRESETS && Calc.ENV_ONECLICK_PRESETS.filter(function (p) { return p.id === pid; })[0];
      var isOn = !!(match && state.meter.sceneId === match.sceneId && state.meter.weatherId === match.weatherId && state.meter.meteringMode === match.meteringMode && state.meter.formatId === match.formatId && Number(state.meter.focalMm) === match.focalMm);
      c.classList.toggle('active', isOn);
    });
    document.querySelectorAll('#meter-metering-chips .chip').forEach(function (c) {
      c.classList.toggle('active', c.getAttribute('data-mmode') === state.meter.meteringMode);
    });
    document.querySelectorAll('#meter-scene-chips .chip').forEach(function (c) {
      c.classList.toggle('active', c.getAttribute('data-mscene') === state.meter.sceneId);
    });
    document.querySelectorAll('#meter-focal-chips .chip').forEach(function (c) {
      c.classList.toggle('active', Number(c.getAttribute('data-mfocal')) === state.meter.focalMm);
    });
    var bothRow = $('meter-both-row');
    if (bothRow) bothRow.hidden = (state.meter.sceneId !== 'portrait_both');
    var zebraBtn = $('btn-meter-zebra');
    if (zebraBtn) {
      zebraBtn.classList.toggle('is-on', !!state.meter.zebraOn);
      zebraBtn.setAttribute('aria-pressed', state.meter.zebraOn ? 'true' : 'false');
    }
    document.querySelectorAll('#meter-iso-quick .chip[data-miso]').forEach(function (c) {
      c.classList.toggle('active', Number(c.getAttribute('data-miso')) === state.meter.iso);
    });
    var tripodBtn = $('btn-meter-tripod');
    if (tripodBtn) {
      tripodBtn.classList.toggle('active', !!state.meter.tripod);
      tripodBtn.setAttribute('aria-pressed', state.meter.tripod ? 'true' : 'false');
    }
    var coachCalBtn = $('btn-meter-cal-coach');
    if (coachCalBtn) {
      coachCalBtn.hidden = !(state.coach.loaded && state.coach.pixels);
    }
    document.querySelectorAll('#meter-weather-chips .chip').forEach(function (c) {
      c.classList.toggle('active', c.getAttribute('data-mweather') === state.meter.weatherId);
    });
    document.querySelectorAll('#meter-format-chips .chip').forEach(function (c) {
      c.classList.toggle('active', c.getAttribute('data-mfmt') === state.meter.formatId);
    });
    document.querySelectorAll('#meter-target-chips .chip').forEach(function (c) {
      c.classList.toggle('active', Math.abs(Number(c.getAttribute('data-mtarget')) - state.meter.targetZone) < 0.05);
    });
    document.querySelectorAll('#meter-ev-chips .chip').forEach(function (c) {
      c.classList.toggle('active', Math.abs(Number(c.getAttribute('data-mev')) - state.meter.anchorEv) < 0.05);
    });

    var prevBtn = $('btn-meter-preview-toggle');
    if (prevBtn) {
      prevBtn.classList.toggle('is-on', !!state.meter.previewOn);
      prevBtn.setAttribute('aria-pressed', state.meter.previewOn ? 'true' : 'false');
      prevBtn.textContent = state.meter.previewOn ? '미리보기 ON' : '미리보기 OFF';
    }
    var evCompSlider = $('meter-ev-comp');
    if (evCompSlider) {
      syncInputValue(evCompSlider, state.meter.evComp);
      syncSliderFill(evCompSlider);
    }
    var evCompVal = $('meter-ev-comp-val');
    if (evCompVal) {
      var cSign = state.meter.evComp > 0 ? '+' : '';
      evCompVal.textContent = cSign + state.meter.evComp.toFixed(1) + ' EV';
    }

    var evValEl = $('meter-ev-val');
    if (evValEl) evValEl.textContent = state.meter.anchorEv.toFixed(1);
    var sumEl = $('meter-anchor-summary');
    if (sumEl) sumEl.textContent = 'EV ' + state.meter.anchorEv.toFixed(1) + ' · ISO ' + state.meter.iso;

    renderMeterReadout();
  }

  function renderMeterReadout() {
    var m = state.meter;
    var spot = m.spot;
    var reticle = $('meter-reticle');
    if (reticle) {
      reticle.hidden = (m.meteringMode !== 'spot');
      reticle.style.left = (m.normX * 100).toFixed(1) + '%';
      reticle.style.top = (m.normY * 100).toFixed(1) + '%';
    }
    var badge = $('meter-reticle-badge');
    if (badge) {
      var sign = spot.deltaEv >= 0 ? '+' : '';
      var clipSuffix = spot.clipWarn ? (' · ' + spot.clippedChannelLabel + '포화') : '';
      badge.textContent = '존 ' + spot.exactZone.toFixed(1) + ' · ' + sign + spot.deltaEv.toFixed(1) + ' EV' + clipSuffix;
      badge.classList.toggle('is-clip', !!spot.clipWarn);
    }

    var pinA = $('meter-pin-a');
    if (pinA) {
      if (m.spotA) {
        pinA.hidden = false;
        pinA.style.left = (m.spotA.normX * 100).toFixed(1) + '%';
        pinA.style.top = (m.spotA.normY * 100).toFixed(1) + '%';
        var pinLbl = $('meter-pin-a-label');
        if (pinLbl) pinLbl.textContent = 'A 존 ' + m.spotA.exactZone.toFixed(1);
      } else {
        pinA.hidden = true;
      }
    }

    var guide = Calc.buildSceneWeatherGuidance({
      sceneId: m.sceneId,
      weatherId: m.weatherId,
      focalMm: m.focalMm,
      subjectM: m.subjectM,
      bgM: m.bgM
    }, GEAR);
    var effectivePrefF = (m.sceneId === 'portrait_both' && guide.bothSharpF) ? guide.bothSharpF : m.selectedFNumber;
    var opt = Calc.optimizeColorZoneExposure({
      formatId: m.formatId,
      purpose: m.purpose,
      anchorEv: m.anchorEv,
      targetZone: m.targetZone,
      evComp: m.evComp,
      focalMm: m.focalMm || guide.scene.preferredFocalMm,
      spotA: m.spotA || spot,
      spotB: m.spotA ? spot : null,
      iso: m.iso,
      ndStops: m.ndStops,
      shutterMode: m.shutterMode,
      selectedFNumber: effectivePrefF,
      tripod: !!m.tripod
    }, GEAR);

    var preview = Calc.computeMeterPreviewCss({
      spotZone: spot.exactZone,
      targetZone: m.targetZone,
      manualEvComp: m.evComp,
      ettrShift: opt.ettrShift,
      weatherId: m.weatherId,
      lookId: guide.scene.lookId
    });

    var videoEl = $('meter-video');
    var freezeEl = $('meter-freeze-canvas');
    var activeFilter = m.previewOn ? preview.cssFilter : 'none';
    var simBox = $('meter-sim');
    var sim = m.sim || { on: false };
    var simRes = Calc.simulateCameraExposure({ targetEv100: opt.ladder.targetEv100, fNumber: sim.f, shutterSec: sim.ss, iso: sim.iso, ndStops: m.ndStops });
    var phoneTrim = Number(m.phoneTrim) || 0;
    if (sim.on && simRes) activeFilter = applyCameraSimLut(simRes.offsetStops + phoneTrim);
    var trimVal = $('meter-trim-val');
    if (trimVal) trimVal.textContent = phoneTrim === 0 ? '0' : ((phoneTrim > 0 ? '+' : '−') + formatTrimStops(Math.abs(phoneTrim)));
    renderExposureLockChip();
    if (simBox) {
      var simBtn = $('btn-meter-sim');
      if (simBtn) {
        simBtn.textContent = sim.on ? '켜짐' : '끔';
        simBtn.classList.toggle('active', !!sim.on);
        simBtn.setAttribute('aria-pressed', sim.on ? 'true' : 'false');
      }
      syncInputValue($('meter-sim-f'), sim.f);
      syncInputValue($('meter-sim-iso'), sim.iso);
      var ssSel = $('meter-sim-ss');
      if (ssSel) {
        var bestOpt = null;
        Array.prototype.forEach.call(ssSel.options, function (op) {
          if (!bestOpt || Math.abs(Math.log(Number(op.value) / sim.ss)) < Math.abs(Math.log(Number(bestOpt.value) / sim.ss))) bestOpt = op;
        });
        if (bestOpt) ssSel.value = bestOpt.value;
      }
      var simKey = sim.f + '|' + sim.ss + '|' + sim.iso;
      if (simKey !== lastSimPickerKey) {
        lastSimPickerKey = simKey;
        syncPickerTriggers();
      }
      var simTxt = $('meter-sim-result');
      if (simTxt && simRes) {
        simTxt.textContent = (sim.on ? '미리보기 = ' : '이 세팅으로 찍으면 ') + simRes.label +
          ((m.anchorSource || 'preset') === 'preset' ? ' · 기준 EV가 추정값이라 실제와 다를 수 있어요' : '') +
          (Math.abs(simRes.offsetStops + phoneTrim) > 2 ? ' · ±2스톱을 넘으면 폰 화면으로는 정확히 못 보여줘요 (폰 영상은 이미 8비트로 압축돼 있어 하이라이트 복원·암부 표현 한계)' : '');
        simTxt.classList.toggle('is-alert', Math.abs(simRes.offsetStops) >= 1.5);
      }
    }
    var zoom = getMeterFocalZoom();
    var zoomTf = zoom > 1.01 ? ('scale(' + zoom.toFixed(3) + ')') : 'none';
    if (videoEl) {
      videoEl.style.filter = activeFilter;
      videoEl.style.transform = zoomTf;
    }
    if (freezeEl) {
      freezeEl.style.filter = activeFilter;
      freezeEl.style.transform = zoomTf;
    }

    if (m.zebraOn) {
      var clampedStop = Math.max(-2.5, Math.min(2.5, (m.targetZone - spot.exactZone) + m.evComp - opt.ettrShift));
      var zGain = m.previewOn ? Math.pow(2, clampedStop * 0.55) : 1.0;
      if (m.sim && m.sim.on) {
        var zSim = Calc.simulateCameraExposure({ targetEv100: opt.ladder.targetEv100, fNumber: m.sim.f, shutterSec: m.sim.ss, iso: m.sim.iso, ndStops: m.ndStops });
        if (zSim) zGain = Math.pow(2, Math.max(-8, Math.min(4, zSim.offsetStops)) / 2.2);
      }
      renderMeterZebra(getMeterSourceDimensions(), zGain);
    } else {
      renderMeterZebra(null, 1.0);
    }

    var prevPill = $('meter-preview-pill');
    if (prevPill) {
      var pSign = preview.previewStops >= 0 ? '+' : '';
      var dofHint = opt.ladder.selectedCombo.fNumber <= 3.2 ? '배경 흐림' : (opt.ladder.selectedCombo.fNumber >= 5.6 ? '풍경·배경 선명' : '균형 심도');
      var focalTxt = (m.focalMm || 35) + 'mm' + (zoom > 1.01 ? (' (' + zoom.toFixed(1) + '×)') : '');
      prevPill.textContent = m.previewOn
        ? (focalTxt + ' · ' + pSign + preview.previewStops.toFixed(1) + ' EV · ' + guide.scene.lookId + ' · ' + dofHint)
        : (focalTxt + ' · ' + dofHint);
    }

    var sel = opt.ladder.selectedCombo;
    if (sel.snappedShutter) lastMeterRecommendation = { f: sel.fNumber, ss: sel.snappedShutter.sec, iso: opt.ladder.iso, label: sel.shutterLabel };
    var readout = $('meter-readout');
    if (readout) {
      readout.classList.toggle('is-warn', opt.status === 'warn');
      readout.classList.toggle('is-err', opt.status === 'err');
    }

    var headEl = $('meter-headline');
    if (headEl) {
      if (opt.videoInfo) {
        headEl.textContent = '존 ' + spot.exactZone.toFixed(1) + ' · ' + sel.fLabel + ' · ' + opt.videoInfo.shutterLabel + ' (24p) · ISO ' + opt.ladder.iso;
      } else {
        headEl.textContent = '존 ' + spot.exactZone.toFixed(1) + ' · ' + sel.fLabel + ' · ' + sel.shutterLabel + ' · ISO ' + opt.ladder.iso;
      }
    }
    var photoTooDark = m.active === 'photo' && typeof m.photoUnderStops === 'number';
    if (photoTooDark) {
      lastMeterRecommendation = null;
      if (headEl) headEl.textContent = '측정 불가 · 사진이 약 ' + Math.round(-m.photoUnderStops) + '스톱 어둡게 찍힘';
      if (readout) readout.classList.add('is-err');
    }
    var anchorWarn = $('meter-anchor-warn');
    if (anchorWarn) {
      var guessed = (m.anchorSource || 'preset') === 'preset';
      anchorWarn.hidden = !guessed;
      if (guessed) {
        var wt = $('meter-anchor-warn-text');
        if (wt) wt.textContent = '추정값이에요 (가정한 밝기 EV ' + m.anchorEv.toFixed(1) + '). 카메라 값으로 한 번 보정해야 실제와 맞아요.';
      }
    }
    var subEl = $('meter-sub');
    if (subEl) {
      subEl.textContent = guide.scene.label + ' · ' + guide.weather.label + ' · ' + opt.headline + ' · ' + opt.lookRecipe;
    }
    var advEl = $('meter-advice');
    if (advEl) {
      var extra = [];
      if (guide.bothSharpNote) extra.push(guide.bothSharpNote);
      extra.push(guide.weather.wbHint + ' · ' + guide.weather.filterHint);
      if (sel.needsElectronic && !opt.videoInfo) extra.push('전자셔터(1/8000) 전환 권장');
      if (sel.needsNd && !opt.videoInfo) extra.push('H&Y VND 감광 필요');
      if (sel.diffractionWarn) extra.push('f/' + opt.ladder.diffractionLimit + ' 초과 회절 주의');
      if (sel.handheldCaution && !opt.videoInfo && !opt.autoIso && !m.tripod) extra.push((m.focalMm || guide.scene.preferredFocalMm) + 'mm 손떨림 주의');
      if (m.tripod && !opt.videoInfo) extra.push('삼각대 모드 · 손떨림 보정(SteadyShot) 끄기');
      var filterIndoor = m.ndStops > 0 && opt.ladder.targetEv100 < 11;
      var lead = (m.sceneId !== 'standard' ? guide.scene.tip + ' ' : '') + opt.advice;
      if (filterIndoor) lead = '⚠️ 필터가 ' + m.ndStops + '스톱 빛을 깎고 있어요. 이 밝기에선 앞 필터를 ‘없음’으로 빼세요. ' + lead;
      advEl.textContent = lead + ' [' + extra.join(' / ') + ']';
      advEl.classList.toggle('is-alert', !!(filterIndoor || (opt.autoIso && opt.autoIso.stillSlow)));
      if (m.active === 'photo' && m.anchorSource === 'exif' && !photoTooDark && spot) {
        if (spot.crushWarn) {
          advEl.textContent = '⚠️ 탭한 지점이 사진에서 까맣게 뭉개져 있어 밝기를 잴 수 없어요. 더 밝은 곳(회색·피부·벽)을 탭해 주세요.';
          advEl.classList.add('is-alert');
          if (headEl) headEl.textContent = '측정 불가 지점 · 더 밝은 곳을 탭';
          lastMeterRecommendation = null;
        } else if (spot.deltaEv < -2.5 || spot.deltaEv > 1.5 || spot.clipWarn) {
          advEl.textContent = '⚠️ 이 지점은 사진의 ' + (spot.deltaEv < 0 ? '암부' : '밝은') + ' 끝이라 카메라 톤 커브 때문에 0.5스톱 이상 틀릴 수 있어요. 중간 밝기 지점을 탭하면 더 정확해요. ' + advEl.textContent;
          advEl.classList.add('is-alert');
        }
      }
      if (photoTooDark) {
        advEl.textContent = '⚠️ 까맣게 뭉개진 사진은 장면이 얼마나 밝았는지 알 수 없어요. 같은 장면을 카메라 A모드(적정 노출)로 찍은 사진을 넣거나, 아래 보정 칸에 그때 카메라 값(f·셔터·ISO)을 넣어 주세요.';
        advEl.classList.add('is-alert');
      }
    }

    var scaleEl = $('meter-zone-scale');
    if (scaleEl) {
      var zoneHtml = opt.ladder.zoneScale.map(function (z) {
        var deltaTxt = z.deltaFrom5 === 0 ? '기준' : ((z.deltaFrom5 > 0 ? '+' : '') + z.deltaFrom5 + '스톱');
        var zSs = opt.videoInfo ? (z.deltaFrom5 === 0 ? '1/50' : ((z.deltaFrom5 > 0 ? '+' : '') + z.deltaFrom5 + ' EV')) : z.shutterLabel;
        return (
          '<div class="meter-z-cell' + (z.isTarget ? ' is-target' : '') + '">' +
            '<span class="meter-z-name">' + esc(z.label) + '</span>' +
            '<span class="meter-z-ss">' + esc(zSs) + '</span>' +
            '<span class="meter-z-delta">' + esc(deltaTxt) + '</span>' +
          '</div>'
        );
      }).join('');
      if (zoneHtml !== meterLastZoneHtml) {
        meterLastZoneHtml = zoneHtml;
        scaleEl.innerHTML = zoneHtml;
      }
    }

    var comboEl = $('meter-combo-strip');
    if (comboEl) {
      var comboHtml = opt.ladder.combos.map(function (c) {
        var isSel = Math.abs(c.fNumber - sel.fNumber) < 0.05;
        var sText = c.shutterLabel;
        var outCls = !c.inRange ? ' is-out' : '';
        if (opt.videoInfo) {
          var vCheck = Calc.solveVideoNd({ fps: 24, fNumber: c.fNumber, profile: 'slog3', baseIso: m.iso, sceneEv: opt.ladder.targetEv100 }, GEAR);
          if (vCheck && vCheck.myVnd && vCheck.myVnd.status === 'in_range') {
            sText = '1/50·VND ' + vCheck.myVnd.dialStops.toFixed(1) + '스톱';
            outCls = '';
          } else if (vCheck && vCheck.myVnd && vCheck.myVnd.status === 'none') {
            sText = '1/50·필터빼';
            outCls = '';
          } else if (vCheck && vCheck.myVnd && vCheck.myVnd.status === 'below_min') {
            sText = '1/50·최소ND';
            outCls = '';
          } else {
            sText = '1/50·초과';
            outCls = ' is-out';
          }
        }
        return (
          '<button type="button" class="meter-combo-btn' + (isSel ? ' is-selected' : '') + outCls + '" data-mf="' + c.fNumber + '">' +
            '<span class="meter-combo-f">' + esc(c.fLabel) + '</span>' +
            '<span class="meter-combo-s">' + esc(sText) + '</span>' +
          '</button>'
        );
      }).join('');
      if (comboHtml !== meterLastComboHtml) {
        meterLastComboHtml = comboHtml;
        comboEl.innerHTML = comboHtml;
      }
    }

    var timerBar = $('meter-timer-bar');
    if (timerBar) {
      var showTimer = !opt.videoInfo && sel.rawShutterSec >= 0.4;
      timerBar.hidden = !showTimer;
      if (showTimer && !meterTimerId) {
        meterTimerTarget = Math.max(0.5, Math.round(sel.rawShutterSec * 10) / 10);
        meterTimerRemaining = meterTimerTarget;
        var tLbl = $('meter-timer-label');
        var tClk = $('meter-timer-clock');
        if (tLbl) tLbl.textContent = '장노출 타이머 · ' + meterTimerTarget.toFixed(1) + '초 (필터 ' + m.ndStops + '스톱)';
        if (tClk) tClk.textContent = meterTimerRemaining.toFixed(1) + 's';
      }
    }
    saveAppState();

    var abBar = $('meter-ab-bar');
    var abText = $('meter-ab-text');
    var spotBtn = $('btn-meter-spot-a');
    if (spotBtn) {
      spotBtn.textContent = m.spotA ? 'A 해제' : '기준 A';
      spotBtn.classList.toggle('is-active', !!m.spotA);
    }
    if (abBar && abText) {
      if (m.spotA) {
        var dr = Calc.evaluateMeterContrast(m.spotA, spot, m.formatId === 'video_slog3' ? 'video_slog3' : 'photo_raw', GEAR);
        abBar.hidden = false;
        abText.textContent = 'A↔B 명암차 ' + dr.stopDiff.toFixed(1) + '스톱 · ' + (dr.evaluation.verdictLabel || '확인');
      } else {
        abBar.hidden = true;
      }
    }
  }

  function toggleMeterLock() {
    var m = state.meter;
    if (m.active === 'photo') {
      startMeterCamera();
      return;
    }
    if (m.active !== 'camera') return;
    var video = $('meter-video');
    var freeze = $('meter-freeze-canvas');
    if (!m.locked) {
      if (video && freeze && video.videoWidth > 0) {
        freeze.width = video.videoWidth;
        freeze.height = video.videoHeight;
        freeze.getContext('2d').drawImage(video, 0, 0, freeze.width, freeze.height);
        freeze.hidden = false;
        video.hidden = true;
      }
      if (meterStream) {
        try {
          var track = meterStream.getVideoTracks()[0];
          if (track && track.applyConstraints) {
            track.applyConstraints({ advanced: [{ exposureMode: 'manual' }] }).catch(function () {});
          }
        } catch (e) {}
      }
      m.locked = true;
      stopMeterLoop();
      sampleMeterNow();
    } else {
      if (freeze) freeze.hidden = true;
      if (video) video.hidden = false;
      if (meterStream) {
        try {
          var track2 = meterStream.getVideoTracks()[0];
          if (track2 && track2.applyConstraints) {
            track2.applyConstraints({ advanced: [{ exposureMode: 'continuous' }] }).catch(function () {});
          }
        } catch (e) {}
      }
      m.locked = false;
      startMeterLoop();
    }
    renderMeterView();
  }

  function toggleMeterSpotA() {
    if (state.meter.spotA) {
      state.meter.spotA = null;
    } else {
      var srcCoords = state.meter.sourceNorm || { srcX: state.meter.normX, srcY: state.meter.normY };
      state.meter.spotA = {
        normX: state.meter.normX,
        normY: state.meter.normY,
        srcX: srcCoords.srcX,
        srcY: srcCoords.srcY,
        deltaEv: state.meter.spot.deltaEv,
        exactZone: state.meter.spot.exactZone,
        clipWarn: state.meter.spot.clipWarn,
        clippedChannelLabel: state.meter.spot.clippedChannelLabel
      };
      showToast('기준 A 고정 — 다른 지점(하늘/그림자)을 탭해 비교하세요');
    }
    renderMeterReadout();
  }

  function clearMeterState() {
    state.meter.spotA = null;
    state.meter.selectedFNumber = null;
    state.meter.normX = 0.5;
    state.meter.normY = 0.5;
    state.meter.sourceNorm = { srcX: 0.5, srcY: 0.5 };
    if (state.meter.active === 'camera' && state.meter.locked) {
      toggleMeterLock();
    } else {
      sampleMeterNow();
      renderMeterView();
    }
  }

  function buildMeterCardCanvas() {
    var src = getMeterSourceDimensions();
    if (!src) return null;
    var m = state.meter;
    var guide = Calc.buildSceneWeatherGuidance({
      sceneId: m.sceneId,
      weatherId: m.weatherId,
      focalMm: m.focalMm,
      subjectM: m.subjectM,
      bgM: m.bgM
    }, GEAR);
    var effectivePrefF = (m.sceneId === 'portrait_both' && guide.bothSharpF) ? guide.bothSharpF : m.selectedFNumber;
    var opt = Calc.optimizeColorZoneExposure({
      formatId: m.formatId,
      purpose: m.purpose,
      anchorEv: m.anchorEv,
      targetZone: m.targetZone,
      evComp: m.evComp,
      focalMm: m.focalMm || guide.scene.preferredFocalMm,
      spotA: m.spotA || m.spot,
      spotB: m.spotA ? m.spot : null,
      iso: m.iso,
      ndStops: m.ndStops,
      shutterMode: m.shutterMode,
      selectedFNumber: effectivePrefF,
      tripod: !!m.tripod
    }, GEAR);
    var sel = opt.ladder.selectedCombo;

    var cardW = 1080;
    var photoH = Math.round(cardW * (src.h / src.w));
    var footerH = 196;
    var canvas = document.createElement('canvas');
    canvas.width = cardW;
    canvas.height = photoH + footerH;
    var ctx = canvas.getContext('2d');
    var cardZoom = getMeterFocalZoom();
    var cScale = Math.max(cardW / src.w, photoH / src.h) * cardZoom;
    var cDw = src.w * cScale;
    var cDh = src.h * cScale;
    var cDx = (cardW - cDw) / 2;
    var cDy = (photoH - cDh) / 2;
    if (m.previewOn) {
      var prev = Calc.computeMeterPreviewCss({
        spotZone: m.spot.exactZone,
        targetZone: m.targetZone,
        manualEvComp: m.evComp,
        ettrShift: opt.ettrShift,
        weatherId: m.weatherId,
        lookId: guide.scene.lookId
      });
      ctx.save();
      ctx.filter = prev.cssFilter;
      ctx.drawImage(src.el, cDx, cDy, cDw, cDh);
      ctx.restore();
    } else {
      ctx.drawImage(src.el, cDx, cDy, cDw, cDh);
    }

    // Draw target reticle & optional Spot A pin on color frame
    if (m.meteringMode === 'spot') {
      var rx = (m.sourceNorm ? m.sourceNorm.srcX : m.normX) * cardW;
      var ry = (m.sourceNorm ? m.sourceNorm.srcY : m.normY) * photoH;
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(rx, ry, 24, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (m.spotA) {
      var ax = (typeof m.spotA.srcX === 'number' ? m.spotA.srcX : m.spotA.normX) * cardW;
      var ay = (typeof m.spotA.srcY === 'number' ? m.spotA.srcY : m.spotA.normY) * photoH;
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(ax, ay, 10, 0, Math.PI * 2);
      ctx.fill();
    }

    // Footer bar
    ctx.fillStyle = '#080A0F';
    ctx.fillRect(0, photoH, cardW, footerH);
    ctx.fillStyle = '#F8FAFC';
    ctx.font = 'bold 34px -apple-system, BlinkMacSystemFont, sans-serif';
    var ssLabel = opt.videoInfo ? (opt.videoInfo.shutterLabel + ' (24p)') : sel.shutterLabel;
    ctx.fillText('존 ' + m.spot.exactZone.toFixed(1) + ' · ' + sel.fLabel + ' · ' + ssLabel + ' · ISO ' + opt.ladder.iso, 36, photoH + 58, cardW - 72);

    ctx.fillStyle = opt.status === 'err' ? '#FB7185' : (opt.status === 'warn' ? '#FBBF24' : '#7DD3FC');
    ctx.font = '600 23px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText(opt.headline + ' · ' + opt.lookRecipe, 36, photoH + 104, cardW - 72);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '500 21px -apple-system, BlinkMacSystemFont, sans-serif';
    var d = new Date();
    var ts = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    ctx.fillText('Sony a7C II · Tamron 35-100 F/2.8 · ' + ts, 36, photoH + 154);

    return canvas;
  }

  function saveMeterCard() {
    var card = buildMeterCardCanvas();
    if (!card) {
      showToast('저장할 화면이 없습니다');
      return;
    }
    card.toBlob(function (blob) {
      if (!blob) {
        showToast('이미지 생성에 실패했습니다');
        return;
      }
      var filename = 'camtool-zone-' + todayIso() + '.jpg';
      var file = (typeof File === 'function') ? new File([blob], filename, { type: 'image/jpeg' }) : null;
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], title: '컬러 존 측광 카드' }).catch(function () {
          openMeterSaveSheet(blob, filename);
        });
        return;
      }
      openMeterSaveSheet(blob, filename);
    }, 'image/jpeg', 0.92);
  }

  function openMeterSaveSheet(blob, filename) {
    if (meterSaveBlobUrl) {
      try { URL.revokeObjectURL(meterSaveBlobUrl); } catch (e) {}
    }
    meterSaveBlobUrl = URL.createObjectURL(blob);
    openSheet({
      title: '컬러 존 측광 카드 저장',
      triggerEl: $('btn-meter-save'),
      bodyHtml:
        '<div class="meter-save-preview">' +
          '<img src="' + meterSaveBlobUrl + '" alt="컬러 존 측광 카드">' +
          '<p class="meter-save-hint">iPhone에서는 이미지를 길게 눌러 "사진 앱에 저장"하거나 아래 저장 버튼을 누르세요.</p>' +
          '<a class="primary-cta" href="' + meterSaveBlobUrl + '" download="' + esc(filename) + '" style="text-align:center;text-decoration:none;display:block">이미지 파일 저장</a>' +
        '</div>'
    });
  }

  function wireMeterEvents() {
    var startBtn = $('btn-meter-start');
    if (startBtn) startBtn.addEventListener('click', startMeterCamera);

    var snapBtn = $('btn-meter-snap');
    var snapReopen = $('btn-meter-snap-reopen');
    var snapInput = $('meter-snap-input');
    if (snapBtn && snapInput) snapBtn.addEventListener('click', function () { snapInput.click(); });
    if (snapReopen && snapInput) snapReopen.addEventListener('click', function () { snapInput.click(); });
    if (snapInput) {
      snapInput.addEventListener('change', function (e) {
        if (e.target.files && e.target.files[0]) {
          loadMeterPhotoFile(e.target.files[0]);
          e.target.value = '';
        }
      });
    }

    var photoTrigger = $('btn-meter-photo-trigger');
    var photoReopen = $('btn-meter-photo-reopen');
    var photoInput = $('meter-photo-input');
    if (photoTrigger && photoInput) photoTrigger.addEventListener('click', function () { photoInput.click(); });
    if (photoReopen && photoInput) photoReopen.addEventListener('click', function () { photoInput.click(); });
    if (photoInput) {
      photoInput.addEventListener('change', function (e) {
        if (e.target.files && e.target.files[0]) {
          loadMeterPhotoFile(e.target.files[0]);
          e.target.value = '';
        }
      });
    }

    var vfWrap = $('meter-vf-wrap');
    if (vfWrap) {
      vfWrap.addEventListener('pointerdown', function (e) {
        if (e.target.closest('button')) return;
        var mapped = mapContainerTapToSourceNorm(e.clientX, e.clientY);
        state.meter.normX = mapped.viewX;
        state.meter.normY = mapped.viewY;
        state.meter.sourceNorm = { srcX: mapped.srcX, srcY: mapped.srcY };
        var ret = $('meter-reticle');
        if (ret) {
          ret.classList.remove('is-tapped');
          void ret.offsetWidth;
          ret.classList.add('is-tapped');
        }
        sampleMeterNow();
      });
    }

    var fmtChips = $('meter-format-chips');
    if (fmtChips) {
      fmtChips.addEventListener('click', function (e) {
        var b = e.target.closest('.chip');
        if (!b) return;
        var prevFmt = state.meter.formatId;
        state.meter.formatId = b.getAttribute('data-mfmt');
        if (state.meter.formatId === 'video_slog3' && state.meter.iso < GEAR.camera.slog3_min_iso.value) {
          state.meter.iso = GEAR.camera.slog3_min_iso.value;
          syncInputValue($('meter-iso'), state.meter.iso);
          syncPickerTriggers();
        } else if (prevFmt === 'video_slog3' && state.meter.formatId !== 'video_slog3' && state.meter.iso === GEAR.camera.slog3_min_iso.value) {
          state.meter.iso = GEAR.camera.iso_photo.native[0];
          syncInputValue($('meter-iso'), state.meter.iso);
          syncPickerTriggers();
        }
        renderMeterView();
      });
    }

    var refNd = $('meter-ref-nd');
    if (refNd) refNd.addEventListener('change', function () {
      if (typeof state.meter.refEv100 !== 'number') return;
      state.meter.refFilterStops = Number(refNd.value) || 0;
      state.meter.anchorEv = clampAnchorEv(state.meter.refEv100 + state.meter.refFilterStops);
      saveAppState();
      syncPickerTriggers();
      renderMeterView();
      showToast('기준 사진 필터 ' + (state.meter.refFilterStops > 0 ? state.meter.refFilterStops + '스톱' : '없음') + ' → 장면 EV ' + state.meter.anchorEv.toFixed(1));
    });

    var vndChips = $('meter-vnd-chips');
    if (vndChips) {
      vndChips.addEventListener('click', function (e) {
        var b = e.target.closest('.chip[data-vnd]');
        if (!b) return;
        state.meter.ndStops = vndTotalStops(Number(b.getAttribute('data-vnd')));
        populateMeterNdOptions();
        syncInputValue($('meter-nd'), state.meter.ndStops);
        syncPickerTriggers();
        saveAppState();
        renderMeterView();
      });
    }

    var filterChips = $('meter-filter-chips');
    if (filterChips) {
      filterChips.addEventListener('click', function (e) {
        var b = e.target.closest('.chip[data-mnd]');
        if (!b) return;
        var v = Number(b.getAttribute('data-mnd'));
        state.meter.ndStops = (v > 1.0 && v < 1.5) ? state.cplStops : v;
        syncInputValue($('meter-nd'), state.meter.ndStops);
        syncPickerTriggers();
        renderMeterView();
      });
    }

    var cplMinus = $('btn-cpl-minus');
    var cplPlus = $('btn-cpl-plus');
    if (cplMinus) cplMinus.addEventListener('click', function () {
      var dialM = currentVndDial();
      var wasCplM = Math.abs(state.meter.ndStops - state.cplStops) < 0.06;
      state.cplStops = Math.max(0, Math.round((state.cplStops - 0.05) * 100) / 100);
      if (dialM !== null) state.meter.ndStops = vndTotalStops(dialM);
      else if (wasCplM) state.meter.ndStops = state.cplStops;
      renderMeterView();
      saveAppState();
    });
    if (cplPlus) cplPlus.addEventListener('click', function () {
      var dialP = currentVndDial();
      var wasCplP = Math.abs(state.meter.ndStops - state.cplStops) < 0.06;
      state.cplStops = Math.min(2.0, Math.round((state.cplStops + 0.05) * 100) / 100);
      if (dialP !== null) state.meter.ndStops = vndTotalStops(dialP);
      else if (wasCplP) state.meter.ndStops = state.cplStops;
      renderMeterView();
      saveAppState();
    });

    var timerToggle = $('btn-meter-timer-toggle');
    var timerReset = $('btn-meter-timer-reset');
    if (timerToggle) {
      timerToggle.addEventListener('click', function () {
        if (meterTimerId) {
          clearInterval(meterTimerId);
          meterTimerId = null;
          timerToggle.textContent = '계속';
          return;
        }
        if (meterTimerRemaining <= 0) meterTimerRemaining = meterTimerTarget || 1;
        timerToggle.textContent = '정지';
        meterTimerId = setInterval(function () {
          meterTimerRemaining = Math.max(0, Math.round((meterTimerRemaining - 0.1) * 10) / 10);
          var tClk = $('meter-timer-clock');
          if (tClk) tClk.textContent = meterTimerRemaining.toFixed(1) + 's';
          if (meterTimerRemaining <= 0) {
            clearInterval(meterTimerId);
            meterTimerId = null;
            timerToggle.textContent = '시작';
            showToast('장노출 촬영 완료!');
          }
        }, 100);
      });
    }
    if (timerReset) {
      timerReset.addEventListener('click', function () {
        if (meterTimerId) { clearInterval(meterTimerId); meterTimerId = null; }
        meterTimerRemaining = meterTimerTarget || 1;
        if (timerToggle) timerToggle.textContent = '시작';
        var tClk = $('meter-timer-clock');
        if (tClk) tClk.textContent = meterTimerRemaining.toFixed(1) + 's';
      });
    }

    var envPresetsEl = $('meter-env-presets');
    if (envPresetsEl) {
      envPresetsEl.addEventListener('click', function (e) {
        var b = e.target.closest('.chip[data-menv]');
        if (!b || !Calc.ENV_ONECLICK_PRESETS) return;
        var pid = b.getAttribute('data-menv');
        var p = Calc.ENV_ONECLICK_PRESETS.filter(function (x) { return x.id === pid; })[0];
        if (!p) return;
        var scene = Calc.COLOR_SCENE_MODES[p.sceneId];
        var w = Calc.WEATHER_PRESETS[p.weatherId];
        state.meter.meteringMode = p.meteringMode;
        state.meter.sceneId = p.sceneId;
        state.meter.weatherId = p.weatherId;
        state.meter.focalMm = p.focalMm;
        state.meter.targetZone = p.targetZone;
        state.meter.formatId = p.formatId;
        state.meter.iso = p.iso;
        state.meter.evComp = p.evComp;
        state.meter.selectedFNumber = p.selectedFNumber;
        state.meter.shutterMode = p.shutterMode || 'photo_mech';
        if (scene) state.meter.purpose = scene.purpose;
        if (w) { state.meter.anchorEv = w.ev; state.meter.anchorSource = 'preset'; }
        syncInputValue($('meter-purpose'), state.meter.purpose);
        syncInputValue($('meter-iso'), state.meter.iso);
        syncInputValue($('meter-shutter-mode'), state.meter.shutterMode);
        syncPickerTriggers();
        sampleMeterNow();
        renderMeterView();
        showToast(p.label + ' 적용: ' + p.note);
      });
    }

    var simToggle = $('btn-meter-sim');
    if (simToggle) simToggle.addEventListener('click', function () {
      state.meter.sim = state.meter.sim || { on: false, f: 8, ss: 1 / 60, iso: 800 };
      state.meter.sim.on = !state.meter.sim.on;
      saveAppState();
      renderMeterView();
    });
    [['meter-sim-f', 'f'], ['meter-sim-ss', 'ss'], ['meter-sim-iso', 'iso']].forEach(function (pair) {
      var el = $(pair[0]);
      if (el) el.addEventListener('change', function () {
        state.meter.sim = state.meter.sim || { on: false, f: 8, ss: 1 / 60, iso: 800 };
        state.meter.sim[pair[1]] = Number(el.value);
        saveAppState();
        syncPickerTriggers();
        renderMeterView();
      });
    });
    var simFromRec = $('btn-meter-sim-from-rec');
    if (simFromRec) simFromRec.addEventListener('click', function () {
      var r = lastMeterRecommendation;
      if (!r) return;
      state.meter.sim = { on: true, f: r.f, ss: r.ss, iso: r.iso };
      saveAppState();
      syncPickerTriggers();
      renderMeterView();
      showToast('추천값(f/' + r.f + ' · ' + r.label + ' · ISO ' + r.iso + ')으로 미리보기');
    });

    [['btn-meter-trim-minus', -1], ['btn-meter-trim-plus', 1]].forEach(function (pair) {
      var b = $(pair[0]);
      if (b) b.addEventListener('click', function () {
        var t = (Number(state.meter.phoneTrim) || 0) + pair[1] / 3;
        state.meter.phoneTrim = Math.max(-3, Math.min(3, Math.round(t * 3) / 3));
        if (state.meter.sim && !state.meter.sim.on) state.meter.sim.on = true;
        saveAppState();
        renderMeterView();
      });
    });
    var expoLock = $('btn-meter-expo-lock');
    if (expoLock) expoLock.addEventListener('click', toggleExposureLock);

    var anchorFix = $('btn-meter-anchor-fix');
    if (anchorFix) anchorFix.addEventListener('click', openMeterAnchorDrawer);

    var tripodToggle = $('btn-meter-tripod');
    if (tripodToggle) {
      tripodToggle.addEventListener('click', function () {
        state.meter.tripod = !state.meter.tripod;
        saveAppState();
        renderMeterView();
        showToast(state.meter.tripod ? '삼각대 모드: 느린 셔터 허용 (ISO 자동 상향 끔)' : '손으로 들고 찍기: 셔터가 느리면 ISO를 자동으로 올려요');
      });
    }

    var isoQuick = $('meter-iso-quick');
    if (isoQuick) {
      isoQuick.addEventListener('click', function (e) {
        var b = e.target.closest('.chip[data-miso]');
        if (!b) return;
        state.meter.iso = Number(b.getAttribute('data-miso'));
        syncInputValue($('meter-iso'), state.meter.iso);
        syncPickerTriggers();
        renderMeterView();
      });
    }

    var meteringChips = $('meter-metering-chips');
    if (meteringChips) {
      meteringChips.addEventListener('click', function (e) {
        var b = e.target.closest('.chip');
        if (!b) return;
        state.meter.meteringMode = b.getAttribute('data-mmode');
        sampleMeterNow();
        renderMeterView();
      });
    }

    var focalChips = $('meter-focal-chips');
    if (focalChips) {
      focalChips.addEventListener('click', function (e) {
        var b = e.target.closest('.chip');
        if (!b) return;
        state.meter.focalMm = Number(b.getAttribute('data-mfocal'));
        sampleMeterNow();
        renderMeterView();
      });
    }

    var subMEl = $('meter-sub-m');
    if (subMEl) subMEl.addEventListener('input', function (e) {
      var v = parseFloat(e.target.value);
      if (v > 0) { state.meter.subjectM = v; renderMeterView(); }
    });
    var bgMEl = $('meter-bg-m');
    if (bgMEl) bgMEl.addEventListener('input', function (e) {
      var v = parseFloat(e.target.value);
      if (v > state.meter.subjectM) { state.meter.bgM = v; renderMeterView(); }
    });

    var zebraToggle = $('btn-meter-zebra');
    if (zebraToggle) {
      zebraToggle.addEventListener('click', function () {
        state.meter.zebraOn = !state.meter.zebraOn;
        sampleMeterNow();
        renderMeterView();
      });
    }

    var calApply = $('btn-meter-cal-apply');
    if (calApply) {
      calApply.addEventListener('click', function () {
        var f = Number($('meter-cal-f') ? $('meter-cal-f').value : 2.8);
        var ss = Number($('meter-cal-ss') ? $('meter-cal-ss').value : 0.002);
        var ev = Calc.ev100(f, ss, state.meter.iso, state.meter.ndStops);
        if (isFinite(ev)) {
          state.meter.anchorEv = clampAnchorEv(Math.round(ev * 10) / 10);
          state.meter.anchorSource = 'camera';
          showToast('a7C II 다이얼 기준 EV ' + state.meter.anchorEv.toFixed(1) + ' 보정됨');
          renderMeterView();
        }
      });
    }

    var calCoach = $('btn-meter-cal-coach');
    if (calCoach) {
      calCoach.addEventListener('click', function () {
        if (!state.coach.loaded || !state.coach.pixels) return;
        var ex = state.coach.exif;
        var ev = (ex && ex.ev100 > 0) ? ex.ev100 : (ex && ex.fNumber > 0 && ex.shutterSec > 0 && ex.iso > 0 ? Calc.ev100(ex.fNumber, ex.shutterSec, ex.iso, 0) : null);
        if (ev) {
          state.meter.anchorEv = clampAnchorEv(Math.round(ev * 10) / 10);
          state.meter.anchorSource = 'exif';
          showToast('사진 코치 EV ' + state.meter.anchorEv.toFixed(1) + ' 가져옴');
          renderMeterView();
        } else {
          showToast('사진 코치에 EXIF 노출 정보가 없습니다');
        }
      });
    }

    var sceneChips = $('meter-scene-chips');
    if (sceneChips) {
      sceneChips.addEventListener('click', function (e) {
        var b = e.target.closest('.chip');
        if (!b) return;
        var sid = b.getAttribute('data-mscene');
        var scene = Calc.COLOR_SCENE_MODES[sid];
        if (!scene) return;
        state.meter.sceneId = sid;
        state.meter.targetZone = scene.targetZone;
        state.meter.purpose = scene.purpose;
        state.meter.focalMm = scene.preferredFocalMm || 35;
        state.meter.selectedFNumber = scene.preferredF;
        syncInputValue($('meter-purpose'), scene.purpose);
        syncPickerTriggers();
        renderMeterView();
      });
    }

    var weatherChips = $('meter-weather-chips');
    if (weatherChips) {
      weatherChips.addEventListener('click', function (e) {
        var b = e.target.closest('.chip');
        if (!b) return;
        var wid = b.getAttribute('data-mweather');
        var w = Calc.WEATHER_PRESETS[wid];
        if (!w) return;
        state.meter.weatherId = wid;
        state.meter.anchorEv = w.ev;
        state.meter.anchorSource = 'preset';
        state.meter.evComp = w.evComp;
        renderMeterView();
      });
    }

    var prevToggle = $('btn-meter-preview-toggle');
    if (prevToggle) {
      prevToggle.addEventListener('click', function () {
        state.meter.previewOn = !state.meter.previewOn;
        renderMeterView();
      });
    }

    var evCompEl = $('meter-ev-comp');
    if (evCompEl) {
      evCompEl.addEventListener('input', function (e) {
        var v = parseFloat(e.target.value);
        if (isFinite(v)) {
          state.meter.evComp = v;
          renderMeterView();
        }
      });
    }

    var targetChips = $('meter-target-chips');
    if (targetChips) {
      targetChips.addEventListener('click', function (e) {
        var b = e.target.closest('.chip');
        if (!b) return;
        state.meter.targetZone = Number(b.getAttribute('data-mtarget'));
        renderMeterView();
      });
    }

    var comboStrip = $('meter-combo-strip');
    if (comboStrip) {
      comboStrip.addEventListener('click', function (e) {
        var b = e.target.closest('.meter-combo-btn');
        if (!b) return;
        state.meter.selectedFNumber = Number(b.getAttribute('data-mf'));
        renderMeterReadout();
      });
    }

    var lockBtn = $('btn-meter-lock');
    if (lockBtn) lockBtn.addEventListener('click', toggleMeterLock);

    var spotABtn = $('btn-meter-spot-a');
    if (spotABtn) spotABtn.addEventListener('click', toggleMeterSpotA);

    var clearBtn = $('btn-meter-clear');
    if (clearBtn) clearBtn.addEventListener('click', clearMeterState);

    var saveBtn = $('btn-meter-save');
    if (saveBtn) saveBtn.addEventListener('click', saveMeterCard);

    var toBackBtn = $('btn-meter-to-backlight');
    if (toBackBtn) {
      toBackBtn.addEventListener('click', function () {
        if (!state.meter.spotA) return;
        var diff = Math.abs(state.meter.spot.deltaEv - state.meter.spotA.deltaEv);
        state.backlight.diff = Math.max(1, Math.min(10, Math.round(diff * 2) / 2));
        setView('setup');
        setSetupMode('backlight');
        showToast('측정한 명암차를 역광 탭에 적용했습니다');
      });
    }

    var toVideoBtn = $('btn-meter-to-video');
    if (toVideoBtn) {
      toVideoBtn.addEventListener('click', function () {
        var ev = state.meter.anchorEv + state.meter.spot.deltaEv - (state.meter.targetZone - 5) - state.meter.evComp;
        state.video.ev = Math.max(4, Math.min(17, Math.round(ev * 2) / 2));
        state.video.profile = state.meter.formatId === 'video_slog3' ? 'slog3' : 'std';
        if (state.meter.selectedFNumber) state.video.aperture = state.meter.selectedFNumber;
        setView('setup');
        setSetupMode('video');
        showToast('측광 EV(' + state.video.ev.toFixed(1) + ')를 영상 24p 탭에 적용했습니다');
      });
    }

    var evMinus = $('btn-meter-ev-minus');
    var evPlus = $('btn-meter-ev-plus');
    if (evMinus) evMinus.addEventListener('click', function () {
      state.meter.anchorEv = clampAnchorEv(Math.round((state.meter.anchorEv - 0.5) * 10) / 10);
      renderMeterView();
    });
    if (evPlus) evPlus.addEventListener('click', function () {
      state.meter.anchorEv = clampAnchorEv(Math.round((state.meter.anchorEv + 0.5) * 10) / 10);
      renderMeterView();
    });

    var evChips = $('meter-ev-chips');
    if (evChips) {
      evChips.addEventListener('click', function (e) {
        var b = e.target.closest('.chip');
        if (!b) return;
        state.meter.anchorEv = Number(b.getAttribute('data-mev'));
        state.meter.anchorSource = 'preset';
        renderMeterView();
      });
    }

    var purposeSel = $('meter-purpose');
    if (purposeSel) purposeSel.addEventListener('change', function (e) {
      state.meter.purpose = e.target.value;
      state.meter.selectedFNumber = null;
      renderMeterReadout();
    });

    var isoSel = $('meter-iso');
    if (isoSel) isoSel.addEventListener('change', function (e) {
      state.meter.iso = Number(e.target.value);
      renderMeterView();
    });

    var modeSel = $('meter-shutter-mode');
    if (modeSel) modeSel.addEventListener('change', function (e) {
      state.meter.shutterMode = e.target.value;
      renderMeterReadout();
    });

    var ndSel = $('meter-nd');
    if (ndSel) ndSel.addEventListener('change', function (e) {
      state.meter.ndStops = Number(e.target.value);
      renderMeterReadout();
    });
  }

  function registerSw() {
    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    }
  }

  function init() {
    restoreAppState();
    populateDynamicSelects();
    initOutdoorMode();
    initOnboarding();
    bindNumericFocusGuards();
    wireEvents();
    setView('setup');
    setSetupMode(state.setupMode || 'video');
    registerSw();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
