(function () {
  'use strict';

  var Calc = window.Calc;
  var GEAR = Calc.DEFAULT_GEAR;
  var STORAGE_KEY = 'my_camtool_state_v2';
  var VALID_VIEWS = ['home', 'tab-a', 'tab-b', 'tab-c', 'tab-d', 'tab-e'];
  var SUPER35_CROP = Calc.getSuper35Crop(GEAR);
  var DEFAULT_CPL_STOPS = (GEAR.filter && GEAR.filter.cpl_stops) ? GEAR.filter.cpl_stops.default : 1.25;

  // Build FOV modes dynamically from gear.json (photo 3:2 + video modes in 16:9)
  var FOV_MODES = (function () {
    var list = [
      { id: 'photo_ff', label: '사진 3:2', crop: 1.0, aspect: '3:2', desc: '사진 3:2 (1.0×)' }
    ];
    var vModes = GEAR.camera.video_modes || [];
    for (var i = 0; i < vModes.length; i++) {
      var m = vModes[i];
      var shortLabel = m.name
        .replace(/ full-width.*$/i, '')
        .replace(/ Super35/i, ' S35')
        .replace('24/25/30p', '24/30p')
        .replace('50/60p', '60p');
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
    tabA: {
      sub: 'dr',
      mode: 'photo_raw',
      presetId: 'sunny_backlight',
      stopDiff: 5.5,
      sunCityId: 'seoul',
      sunCityName: '서울',
      sunLat: 37.5665,
      sunLon: 126.9780,
      sunTzMin: 540,
      sunDate: '',
      sunMinutes: null,
      coachGoal: 'auto',
      coachFilterStops: 0,
      coachLook: 'FL',
      coachVideoProfile: 'slog3',
      coachVideoFps: 24
    },
    tabB: { focalMm: GEAR.lens.focal_mm[0], subjectM: 2, backgroundM: 10, isInf: false, cocMm: GEAR.defaults.coc_mm, crop: 1.0 },
    tabC: {
      fps: 24,
      profile: 'slog3',
      fNumber: GEAR.lens.aperture.max,
      sceneEv: 15,
      shutterRule: '180',
      customShutterSec: 1 / 50,
      availableNdStops: 0,
      cplStops: DEFAULT_CPL_STOPS
    },
    tabD: {
      sub: 'exp',
      exp: {
        mode: 'photo_mech',
        profile: 'slog3',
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

      var tabCMerged = Object.assign({}, defaultState.tabC, parsed.tabC || {});
      if (typeof tabCMerged.cplStops !== 'number' || !isFinite(tabCMerged.cplStops)) {
        tabCMerged.cplStops = DEFAULT_CPL_STOPS;
      }

      var tabAMerged = Object.assign({}, defaultState.tabA, parsed.tabA || {});
      tabAMerged.sub = (tabAMerged.sub === 'sun' || tabAMerged.sub === 'coach') ? tabAMerged.sub : 'dr';
      if (typeof tabAMerged.sunLat !== 'number' || !isFinite(tabAMerged.sunLat)) tabAMerged.sunLat = defaultState.tabA.sunLat;
      if (typeof tabAMerged.sunLon !== 'number' || !isFinite(tabAMerged.sunLon)) tabAMerged.sunLon = defaultState.tabA.sunLon;
      if (typeof tabAMerged.sunTzMin !== 'number' || !isFinite(tabAMerged.sunTzMin)) tabAMerged.sunTzMin = defaultState.tabA.sunTzMin;
      if (typeof tabAMerged.coachFilterStops !== 'number' || !isFinite(tabAMerged.coachFilterStops)) tabAMerged.coachFilterStops = 0;
      if (typeof tabAMerged.coachVideoFps !== 'number' || !isFinite(tabAMerged.coachVideoFps)) tabAMerged.coachVideoFps = 24;

      return {
        // Always open on 'home' (상황 고르기) per FEATURES.md
        view: 'home',
        tabA: tabAMerged,
        tabB: Object.assign({}, defaultState.tabB, parsed.tabB || {}),
        tabC: tabCMerged,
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
  var typingInputEl = null;
  var compassHeading = null;
  var compassActive = false;
  var compassHandler = null;
  var compassRafPending = false;
  var lastCoachPhoto = null;
  var coachResultTab = 'photo';
  var USER_PRESETS_KEY = 'myCamtoolUserPresets';
  var toastTimer = null;
  var toastUndoFn = null;
  var lastReadoutHeadlines = {};

  // ---------- Toast (with optional 1-tap Undo) ----------
  function hideToast() {
    var el = $('app-toast');
    if (!el) return;
    el.classList.remove('is-open');
    toastUndoFn = null;
    if (toastTimer) {
      window.clearTimeout(toastTimer);
      toastTimer = null;
    }
    window.setTimeout(function () {
      if (!el.classList.contains('is-open')) el.hidden = true;
    }, 160);
  }

  function showToast(msg, undoFn) {
    var el = $('app-toast');
    var msgEl = $('toast-msg');
    var undoBtn = $('toast-undo');
    if (!el || !msgEl) return;
    if (toastTimer) window.clearTimeout(toastTimer);
    msgEl.textContent = msg;
    toastUndoFn = typeof undoFn === 'function' ? undoFn : null;
    if (undoBtn) undoBtn.hidden = !toastUndoFn;
    el.hidden = false;
    window.requestAnimationFrame(function () {
      el.classList.add('is-open');
    });
    toastTimer = window.setTimeout(hideToast, toastUndoFn ? 4200 : 2200);
  }

  // ---------- Sliding Liquid Glass Pills + Live Slider Fill + Readout Pulse ----------
  function syncSliderFill(el) {
    if (!el) return;
    var min = parseFloat(el.min);
    var max = parseFloat(el.max);
    var val = parseFloat(el.value);
    if (!isFinite(min) || !isFinite(max) || max <= min || !isFinite(val)) return;
    var pct = Math.max(0, Math.min(100, ((val - min) / (max - min)) * 100));
    el.style.setProperty('--slider-pct', pct.toFixed(1) + '%');
  }

  function syncAllSliders() {
    var ranges = document.querySelectorAll('input[type="range"]');
    for (var i = 0; i < ranges.length; i++) syncSliderFill(ranges[i]);
  }

  function syncSegThumb(ctrl) {
    if (!ctrl || ctrl.offsetParent === null) return;
    var active = ctrl.querySelector('.seg-btn.active');
    var thumb = ctrl.querySelector('.seg-thumb');
    if (!thumb) {
      thumb = document.createElement('span');
      thumb.className = 'seg-thumb';
      thumb.setAttribute('aria-hidden', 'true');
      ctrl.insertBefore(thumb, ctrl.firstChild);
    }
    ctrl.classList.add('has-thumb');
    if (!active) {
      thumb.classList.remove('is-ready');
      return;
    }
    var x = active.offsetLeft;
    var w = active.offsetWidth;
    if (w > 0) {
      thumb.style.width = w + 'px';
      thumb.style.transform = 'translateX(' + x + 'px)';
      thumb.classList.add('is-ready');
    }
  }

  function syncNavThumb() {
    var nav = document.querySelector('.bottom-nav');
    if (!nav) return;
    var active = nav.querySelector('.nav-btn.active');
    var thumb = nav.querySelector('.nav-thumb');
    if (!thumb) {
      thumb = document.createElement('span');
      thumb.className = 'nav-thumb';
      thumb.setAttribute('aria-hidden', 'true');
      nav.insertBefore(thumb, nav.firstChild);
    }
    nav.classList.add('has-thumb');
    if (!active) {
      thumb.classList.remove('is-ready');
      return;
    }
    var x = active.offsetLeft;
    var w = active.offsetWidth;
    if (w > 0) {
      thumb.style.width = w + 'px';
      thumb.style.transform = 'translateX(' + x + 'px)';
      thumb.classList.add('is-ready');
    }
  }

  function syncAriaPressed() {
    var ctrls = document.querySelectorAll('.seg-btn, .chip');
    for (var i = 0; i < ctrls.length; i++) {
      ctrls[i].setAttribute('aria-pressed', ctrls[i].classList.contains('active') ? 'true' : 'false');
    }
  }

  function syncVisualMotion() {
    syncAllSliders();
    syncAriaPressed();
    var segs = document.querySelectorAll('.seg-control');
    for (var i = 0; i < segs.length; i++) syncSegThumb(segs[i]);
    syncNavThumb();
  }

  function pulseReadoutIfChanged(cardId, headline) {
    var prev = lastReadoutHeadlines[cardId];
    lastReadoutHeadlines[cardId] = headline;
    if (prev === undefined || prev === headline) return;
    var card = $(cardId);
    var h = card ? card.querySelector('.result-headline') : null;
    if (!h) return;
    h.classList.remove('is-pulsing');
    void h.offsetWidth;
    h.classList.add('is-pulsing');
  }

  // ---------- Custom User Presets (100% offline localStorage) ----------
  function readUserPresets() {
    try {
      var raw = window.localStorage.getItem(USER_PRESETS_KEY);
      if (!raw) return [];
      var arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr.slice(0, 6) : [];
    } catch (e) {
      return [];
    }
  }

  function writeUserPresets(list) {
    try {
      window.localStorage.setItem(USER_PRESETS_KEY, JSON.stringify(list.slice(0, 6)));
    } catch (e) {
      // ignore storage errors
    }
  }

  function renderHomeUserPresets() {
    var wrap = $('home-user-presets');
    if (!wrap) return;
    var list = readUserPresets();
    if (!list.length) {
      wrap.hidden = true;
      wrap.innerHTML = '';
      return;
    }
    wrap.hidden = false;
    wrap.innerHTML =
      '<h2 class="home-section-label">내 프리셋</h2>' +
      '<div class="user-presets-list">' +
        list.map(function (p) {
          return '<div class="user-preset-row">' +
            '<button type="button" class="user-preset-open" data-user-preset-id="' + esc(p.id) + '">' +
              '<span class="sit-badge">' + ico(pickBySub(VIEW_ICONS, p.view, p.sub || '') || 'save') + '</span>' +
              '<span class="user-preset-body">' +
                '<strong class="user-preset-title">' + esc(p.title) + '</strong>' +
                '<span class="user-preset-sub">' + esc(p.summary) + '</span>' +
              '</span>' +
            '</button>' +
            '<button type="button" class="user-preset-del" data-del-preset-id="' + esc(p.id) + '" aria-label="' + esc(p.title) + ' 프리셋 삭제">' + ico('close', 'ico-sm') + '</button>' +
          '</div>';
        }).join('') +
      '</div>';
  }

  function updateHeaderButtons() {
    var v = state.view;
    var homePill = $('btn-home-pill');
    var resetBtn = $('btn-reset-tab');
    var saveBtn = $('btn-save-preset');
    if (homePill) homePill.hidden = (v === 'home');
    if (resetBtn) resetBtn.hidden = !(v === 'tab-a' || v === 'tab-b' || v === 'tab-c' || v === 'tab-d');
    var canSave = (v === 'tab-b' || v === 'tab-c' || (v === 'tab-a' && state.tabA.sub === 'dr'));
    if (saveBtn) {
      saveBtn.hidden = !canSave;
      saveBtn.classList.remove('is-saved');
    }
  }

  function saveCurrentUserPreset() {
    var v = state.view;
    var item = null;
    if (v === 'tab-c') {
      var c = state.tabC;
      var profName = c.profile === 'slog3' ? 'S-Log3' : '표준';
      var stC = $('c-sticky');
      var sumC = stC ? ((stC.querySelector('.sticky-text') || {}).textContent || '') : '';
      item = {
        id: 'up_' + Date.now(),
        view: 'tab-c',
        sub: '',
        title: c.fps + 'p ' + profName + ' · ' + fmtF(c.fNumber) + ' · EV ' + c.sceneEv.toFixed(1),
        summary: sumC || '영상 셔터 · VND',
        patch: { tabC: JSON.parse(JSON.stringify(c)) }
      };
    } else if (v === 'tab-b') {
      var b = state.tabB;
      var stB = $('b-sticky');
      var sumB = stB ? ((stB.querySelector('.sticky-text') || {}).textContent || '') : '';
      item = {
        id: 'up_' + Date.now(),
        view: 'tab-b',
        sub: '',
        title: b.focalMm + 'mm · ' + b.subjectM.toFixed(1) + 'm ~ ' + (b.isInf ? '∞' : b.backgroundM.toFixed(1) + 'm'),
        summary: sumB || '둘 다 선명',
        patch: { tabB: JSON.parse(JSON.stringify(b)) }
      };
    } else if (v === 'tab-a' && state.tabA.sub === 'dr') {
      var a = state.tabA;
      var mName = a.mode === 'photo_raw' ? 'RAW' : (a.mode === 'video_slog3' ? 'S-Log3' : 'S-Cinetone');
      var stA = $('a-sticky');
      var sumA = stA ? ((stA.querySelector('.sticky-text') || {}).textContent || '') : '';
      item = {
        id: 'up_' + Date.now(),
        view: 'tab-a',
        sub: 'dr',
        title: '하늘·인물 ' + mName + ' · +' + a.stopDiff.toFixed(1) + '스톱',
        summary: sumA || 'DR 판정',
        patch: { tabA: { sub: 'dr', mode: a.mode, presetId: a.presetId, stopDiff: a.stopDiff } }
      };
    }
    if (!item) return;
    var list = readUserPresets().filter(function (x) { return x.title !== item.title || x.view !== item.view; });
    list.unshift(item);
    writeUserPresets(list);
    var btn = $('btn-save-preset');
    if (btn) btn.classList.add('is-saved');
    showToast('내 프리셋에 저장됨');
  }

  function resetCurrentTab() {
    var v = state.view;
    var snap = JSON.parse(JSON.stringify(state));
    if (v === 'tab-a') {
      var curSub = state.tabA.sub;
      if (curSub === 'dr') {
        state.tabA.mode = defaultState.tabA.mode;
        state.tabA.presetId = defaultState.tabA.presetId;
        state.tabA.stopDiff = defaultState.tabA.stopDiff;
      } else if (curSub === 'sun') {
        state.tabA.sunCityId = defaultState.tabA.sunCityId;
        state.tabA.sunCityName = defaultState.tabA.sunCityName;
        state.tabA.sunLat = defaultState.tabA.sunLat;
        state.tabA.sunLon = defaultState.tabA.sunLon;
        state.tabA.sunTzMin = defaultState.tabA.sunTzMin;
        state.tabA.sunDate = '';
        state.tabA.sunMinutes = null;
        stopCompass();
      } else {
        state.tabA.coachGoal = defaultState.tabA.coachGoal;
        state.tabA.coachFilterStops = defaultState.tabA.coachFilterStops;
        state.tabA.coachLook = defaultState.tabA.coachLook;
        state.tabA.coachVideoProfile = defaultState.tabA.coachVideoProfile;
        state.tabA.coachVideoFps = defaultState.tabA.coachVideoFps;
      }
      saveState();
      renderTabA();
    } else if (v === 'tab-b') {
      state.tabB = JSON.parse(JSON.stringify(defaultState.tabB));
      saveState();
      renderTabB();
    } else if (v === 'tab-c') {
      state.tabC = JSON.parse(JSON.stringify(defaultState.tabC));
      saveState();
      renderTabC();
    } else if (v === 'tab-d') {
      var dSub = state.tabD.sub;
      state.tabD[dSub] = JSON.parse(JSON.stringify(defaultState.tabD[dSub]));
      saveState();
      renderTabD();
    } else {
      return;
    }
    showToast('기본값으로 초기화됨', function () {
      state = snap;
      saveState();
      renderAll();
      showToast('이전 세팅으로 복원됨');
    });
  }

  function syncInputValue(el, val) {
    if (!el) return;
    if (el === typingInputEl) return;
    if (document.activeElement === el && el.value !== '' && Math.abs(parseFloat(el.value) - Number(val)) < 1e-9) return;
    el.value = val;
  }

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

  // Inline optical icon from the in-document <symbol> set (index.html). No external assets.
  function ico(name, extraCls) {
    return '<svg class="ico' + (extraCls ? ' ' + extraCls : '') + '" aria-hidden="true" focusable="false"><use href="#i-' + name + '"/></svg>';
  }

  function alertHtml(cls, text) {
    var glyph = cls === 'alert-err' ? 'err' : (cls === 'alert-info' ? 'info' : 'warn');
    return '<div class="alert-item ' + cls + '"><span class="alert-ico">' + ico(glyph) + '</span><span class="alert-text">' + text + '</span></div>';
  }

  function setCompassBtnLabel(btn, on) {
    if (!btn) return;
    btn.innerHTML = ico('compass') + '<span>' + (on ? '나침반 켜짐' : '나침반 켜기') + '</span>';
  }

  function renderWarnings(warnings) {
    if (!warnings || !warnings.length) return '';
    return '<div class="alert-list">' + warnings.map(function (w) {
      var cls = w.level === 'error' ? 'alert-err' : (w.level === 'info' ? 'alert-info' : 'alert-warn');
      return alertHtml(cls, esc(w.message));
    }).join('') + '</div>';
  }

  // Safety-critical lines (error / warn) stay inline; 'info' prose moves into the why-drawer.
  function criticalWarnings(warnings) {
    return renderWarnings((warnings || []).filter(function (w) { return w.level !== 'info'; }));
  }

  function infoWarnings(warnings) {
    return renderWarnings((warnings || []).filter(function (w) { return w.level === 'info'; }));
  }

  // Collapsible disclosure drawer. Keeps its open state across live re-renders.
  function drawerHtml(containerId, key, title, badgeText, badgeCls, inner, cls) {
    if (!inner) return '';
    var host = $(containerId);
    var prev = host ? host.querySelector('details[data-drawer="' + key + '"]') : null;
    var badge = badgeText
      ? '<span class="drawer-badge' + (badgeCls ? ' ' + badgeCls : '') + '">' + esc(badgeText) + '</span>'
      : '';
    return '<details class="' + (cls || 'why-drawer') + (badge ? ' has-badge' : '') + '" data-drawer="' + esc(key) + '"' + (prev && prev.open ? ' open' : '') + '>' +
      '<summary><span class="fine-label">' + esc(title) + '</span>' + badge + '</summary>' +
      '<div class="why-body">' + inner + '</div>' +
    '</details>';
  }

  function whyDrawerHtml(cardId, inner, title) {
    return drawerHtml(cardId, 'why', title || '상세 해설', '', '', inner, 'why-drawer');
  }

  function statusPillHtml(text, cls) {
    if (!text) return '';
    return '<span class="status-pill' + (cls ? ' ' + cls : '') + '">' + esc(text) + '</span>';
  }

  function setSticky(id, statusCls, headline, sub) {
    var el = $(id);
    if (!el) return;
    el.className = 'sticky-answer ' + statusCls + (stickyStuck ? ' is-stuck' : '');
    el.innerHTML =
      '<div class="sticky-main">' +
        '<span class="sticky-dot" aria-hidden="true"></span>' +
        '<span class="sticky-text">' + esc(headline) + '</span>' +
      '</div>' +
      (sub ? '<span class="sticky-sub">' + esc(sub) + '</span>' : '');
    if (id === activeStickyId()) recordLastUsed();
  }

  // ---------- Floating glass readout: reveal only after scrolling past the hero ----------
  var STICKY_REVEAL_Y = 100;
  var stickyStuck = false;
  var stickyRafPending = false;

  function updateStickyStuck(force) {
    var stuck = (window.scrollY || window.pageYOffset || 0) > STICKY_REVEAL_Y;
    if (!force && stuck === stickyStuck) return;
    stickyStuck = stuck;
    var bars = document.querySelectorAll('.sticky-answer');
    for (var i = 0; i < bars.length; i++) {
      bars[i].classList.toggle('is-stuck', stuck);
    }
  }

  function onScrollReveal() {
    if (stickyRafPending) return;
    stickyRafPending = true;
    window.requestAnimationFrame(function () {
      stickyRafPending = false;
      updateStickyStuck(false);
    });
  }

  // ---------- 최근 사용 (1-tap resume) ----------
  var LAST_USED_KEY = 'myCamtoolLastUsed';
  var RESUME_SUBS = { 'tab-a': ['dr', 'sun', 'coach'], 'tab-d': ['exp', 'dof', 'fov'] };
  var STICKY_IDS = {
    'tab-a': { dr: 'a-sticky', sun: 'a-sun-sticky', coach: 'a-coach-sticky' },
    'tab-b': 'b-sticky',
    'tab-c': 'c-sticky',
    'tab-d': { exp: 'd-exp-sticky', dof: 'd-dof-sticky', fov: 'd-fov-sticky' }
  };
  var VIEW_LABELS = {
    'tab-a': { dr: '하늘 vs 인물 DR', sun: '태양 · 골든아워 · CPL', coach: '사진 분석 코치' },
    'tab-b': '인물 + 배경 둘 다 선명',
    'tab-c': '영상 24p · ND · ISO',
    'tab-d': { exp: '노출 · EV 계산', dof: '심도 계산', fov: '화각 계산' },
    'tab-e': '내 장비 스펙'
  };
  var VIEW_ICONS = {
    'tab-a': { dr: 'dr', sun: 'sun', coach: 'frame' },
    'tab-b': 'focus',
    'tab-c': 'cine',
    'tab-d': 'meter',
    'tab-e': 'lens'
  };

  function currentSub(view) {
    if (view === 'tab-a') return state.tabA.sub;
    if (view === 'tab-d') return state.tabD.sub;
    return '';
  }

  function pickBySub(map, view, sub) {
    var v = map[view];
    if (v && typeof v === 'object') return v[sub] || '';
    return v || '';
  }

  function activeStickyId() {
    if (!state || state.view === 'home') return '';
    return pickBySub(STICKY_IDS, state.view, currentSub(state.view));
  }

  function isValidResume(view, sub) {
    if (VALID_VIEWS.indexOf(view) === -1 || view === 'home') return false;
    if (RESUME_SUBS[view]) return RESUME_SUBS[view].indexOf(sub) !== -1;
    return true;
  }

  function recordLastUsed(labelOverride) {
    if (!state || state.view === 'home') return;
    var view = state.view;
    var sub = currentSub(view);
    var summary = '';
    var stickyEl = $(pickBySub(STICKY_IDS, view, sub));
    if (stickyEl) {
      var t = stickyEl.querySelector('.sticky-text');
      var st = stickyEl.querySelector('.sticky-sub');
      summary = (t ? t.textContent : '') + (st && st.textContent ? ' · ' + st.textContent : '');
    } else if (view === 'tab-e') {
      summary = GEAR.camera.name + ' · ' + GEAR.lens.name;
    }
    var prev = readLastUsed();
    var label = labelOverride ||
      ((prev && prev.view === view && prev.sub === sub && prev.preset) ? prev.label : pickBySub(VIEW_LABELS, view, sub));
    var entry = {
      view: view,
      sub: sub,
      summary: summary,
      label: label,
      preset: !!(labelOverride || (prev && prev.view === view && prev.sub === sub && prev.preset)),
      ts: Date.now()
    };
    try {
      window.localStorage.setItem(LAST_USED_KEY, JSON.stringify(entry));
    } catch (e) {
      // Ignore storage quota or private mode errors
    }
  }

  function readLastUsed() {
    try {
      var raw = window.localStorage.getItem(LAST_USED_KEY);
      if (!raw) return null;
      var obj = JSON.parse(raw);
      if (!obj || typeof obj !== 'object') return null;
      if (!isValidResume(obj.view, obj.sub || '')) return null;
      return obj;
    } catch (e) {
      return null;
    }
  }

  function timeAgoKo(ts) {
    var diff = Date.now() - Number(ts || 0);
    if (!isFinite(diff) || diff < 0) return '';
    var min = Math.floor(diff / 60000);
    if (min < 1) return '방금';
    if (min < 60) return min + '분 전';
    var hr = Math.floor(min / 60);
    if (hr < 24) return hr + '시간 전';
    return Math.floor(hr / 24) + '일 전';
  }

  function renderHomeLastUsed() {
    var wrap = $('home-last-used');
    if (!wrap) return;
    var lu = readLastUsed();
    if (!lu) {
      wrap.hidden = true;
      wrap.innerHTML = '';
      return;
    }
    var sub = lu.sub || '';
    var summary = String(lu.summary || '');
    if (lu.view === 'tab-a' && sub === 'coach' && !lastCoachPhoto) {
      summary = '사진을 다시 불러와 분석하세요';
    }
    var when = timeAgoKo(lu.ts);
    wrap.hidden = false;
    wrap.innerHTML =
      '<button type="button" class="resume-card" data-resume-view="' + esc(lu.view) + '" data-resume-sub="' + esc(sub) + '">' +
        '<span class="resume-ico">' + ico(pickBySub(VIEW_ICONS, lu.view, sub) || 'grid') + '</span>' +
        '<span class="resume-body">' +
          '<strong class="resume-title">' + esc(lu.label || pickBySub(VIEW_LABELS, lu.view, sub)) + '</strong>' +
          (summary ? '<span class="resume-sum">' + esc(summary) + '</span>' : '') +
        '</span>' +
        '<span class="resume-go">' + (when ? esc(when) + ' · ' : '') + '이어서' + ico('chev', 'ico-sm') + '</span>' +
      '</button>';
  }

  // ---------- Chip grids: no horizontal scroll jump ----------
  function refreshStrips() {}
  function initChipStrips() {}

  function tzLabel(tzMin) {
    var m = Math.round(Number(tzMin) || 0);
    var sign = m < 0 ? '−' : '+';
    var abs = Math.abs(m);
    var h = Math.floor(abs / 60);
    var mm = abs % 60;
    return 'UTC' + sign + h + (mm ? ':' + (mm < 10 ? '0' : '') + mm : '');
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
      var isCur = navBtns[j].getAttribute('data-tab') === safeView;
      navBtns[j].classList.toggle('active', isCur);
      if (isCur) navBtns[j].setAttribute('aria-current', 'page');
      else navBtns[j].removeAttribute('aria-current');
    }

    updateHeaderButtons();
    var headerEl = document.querySelector('.app-header');
    if (headerEl) headerEl.classList.toggle('is-tab-view', safeView !== 'home');
    if (safeView !== 'tab-a') stopCompass();
    window.scrollTo(0, 0);
    updateStickyStuck(true);
    if (safeView === 'home') {
      renderHomeLastUsed();
      renderHomeUserPresets();
    } else {
      recordLastUsed();
      refreshStrips(false);
    }
    window.requestAnimationFrame(syncVisualMotion);
  }

  function stopCompass() {
    if (compassHandler) {
      window.removeEventListener('deviceorientationabsolute', compassHandler);
      window.removeEventListener('deviceorientation', compassHandler);
      compassHandler = null;
    }
    compassActive = false;
    compassHeading = null;
    var btn = $('a-sun-compass-btn');
    if (btn) {
      btn.classList.remove('active');
      setCompassBtnLabel(btn, false);
    }
  }

  function startCompass() {
    var statusEl = $('a-sun-loc-status');
    if (typeof window.DeviceOrientationEvent === 'undefined') {
      if (statusEl) statusEl.textContent = '이 브라우저는 나침반 센서를 지원하지 않습니다. 위쪽 북(N) 기준 다이어그램으로 방향을 확인하세요.';
      return;
    }

    function attach() {
      stopCompass();
      compassActive = true;
      var btn = $('a-sun-compass-btn');
      if (btn) {
        btn.classList.add('active');
        setCompassBtnLabel(btn, true);
      }
      if (statusEl) statusEl.textContent = '폰을 돌리면 내 방향과 CPL 최적 각도가 실시간 표시됩니다.';

      compassHandler = function (ev) {
        var h = null;
        if (typeof ev.webkitCompassHeading === 'number' && isFinite(ev.webkitCompassHeading)) {
          h = ev.webkitCompassHeading;
        } else if (ev.absolute && typeof ev.alpha === 'number' && isFinite(ev.alpha)) {
          h = (360 - ev.alpha) % 360;
        }
        if (h === null) return;
        if (compassHeading !== null && Math.abs(h - compassHeading) < 1) return;
        compassHeading = ((h % 360) + 360) % 360;
        if (!compassRafPending) {
          compassRafPending = true;
          window.requestAnimationFrame(function () {
            compassRafPending = false;
            if (state.view === 'tab-a' && state.tabA.sub === 'sun') {
              renderTabASun();
            }
          });
        }
      };

      window.addEventListener('deviceorientationabsolute', compassHandler, true);
      window.addEventListener('deviceorientation', compassHandler, true);

      window.setTimeout(function () {
        if (compassActive && compassHeading === null && $('a-sun-loc-status')) {
          $('a-sun-loc-status').textContent = '나침반 센서 응답이 없으면(PC·HTTP 등) 위쪽 북(N) 기준 다이어그램을 참고하세요.';
        }
      }, 1200);
    }

    if (typeof window.DeviceOrientationEvent.requestPermission === 'function') {
      window.DeviceOrientationEvent.requestPermission().then(function (perm) {
        if (perm === 'granted') {
          attach();
        } else if (statusEl) {
          statusEl.textContent = '나침반 권한이 거부되었거나 HTTPS 환경이 필요합니다. 북(N) 기준 다이어그램은 그대로 쓸 수 있습니다.';
        }
      }).catch(function () {
        if (statusEl) statusEl.textContent = 'iOS 나침반은 HTTPS 환경에서 허용 시 동작합니다. 북(N) 기준 다이어그램은 그대로 쓸 수 있습니다.';
      });
    } else {
      attach();
    }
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
    return '<button type="button" class="seg-btn" data-val="1">풀프레임</button>' +
      '<button type="button" class="seg-btn" data-val="' + SUPER35_CROP + '">Super35 ' + SUPER35_CROP + '×</button>';
  }

  function buildProfileSegHtml() {
    var stdIso = GEAR.camera.iso_video.native[0];
    var slogIso = GEAR.camera.slog3_min_iso.value;
    return '<button type="button" class="seg-btn" data-val="std">표준 · ISO ' + stdIso + '</button>' +
      '<button type="button" class="seg-btn" data-val="slog3">S-Log3 · ISO ' + slogIso + '</button>';
  }

  function buildFpsChipsHtml() {
    var fpsList = [24, 25, 30, 60, 120];
    return fpsList.map(function (fps) {
      return '<button type="button" class="chip" data-val="' + fps + '">' + fps + 'p</button>';
    }).join('');
  }

  function syncDExpModeOptions(mode) {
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

    var shSteps = Calc.getShutterStepsForMode(mode, GEAR);
    $('d-exp-shutter').innerHTML = shSteps.map(function (s) {
      return '<option value="' + s.sec + '">' + s.label + '초</option>';
    }).join('');
    var fastest = shSteps[0].sec;
    var slowest = shSteps[shSteps.length - 1].sec;
    if (state.tabD.exp.shutterSec < fastest - 1e-9 || state.tabD.exp.shutterSec > slowest + 1e-9) {
      var snapped = Calc.snapShutter(state.tabD.exp.shutterSec, shSteps);
      state.tabD.exp.shutterSec = snapped ? snapped.sec : shSteps[0].sec;
    }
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

    syncDExpModeOptions(state.tabD.exp.mode);

    var coc15Chip = $('b-coc-chips').querySelector('[data-val="0.015"]');
    if (coc15Chip) coc15Chip.textContent = '0.015 (' + Calc.cameraMegapixels(GEAR) + 'MP)';

    var shortHomeDesc = {
      portrait_photo_backlight: '맑은 역광 · 하늘 DR · CPL',
      portrait_video_24p: '대낮 f/2.8 · VND 부족 대안',
      travel_photo_both_sharp: '35mm · 인물 2m ~ 배경 ∞',
      travel_video_sky: '그늘 인물 + 밝은 하늘 DR'
    };
    $('home-preset-grid').innerHTML = Calc.HOME_PRESETS.map(function (p) {
      var isVideo = p.media !== 'photo';
      var desc = shortHomeDesc[p.id] || p.desc;
      return '<button type="button" class="preset-card ' + (isVideo ? 'is-video' : 'is-photo') + '" data-preset-id="' + esc(p.id) + '" aria-label="' + esc(p.mediaLabel + ' · ' + p.title + ' · ' + desc) + '">' +
        '<span class="preset-tag" aria-hidden="true">' + esc(p.mediaLabel) + '</span>' +
        '<strong class="preset-title">' + esc(p.title).replace(/-/g, '\u2011') + '</strong>' +
        '<span class="preset-desc">' + esc(desc) + '</span>' +
      '</button>';
    }).join('');

    var apMin = GEAR.lens.aperture.max;
    var apMax = GEAR.lens.aperture.min;
    var cApList = [apMin, 4, 5.6, 8, 11].filter(function (v, idx, arr) {
      return v >= apMin - 1e-6 && v <= apMax + 1e-6 && arr.indexOf(v) === idx;
    });
    $('c-aperture-chips').innerHTML = cApList.map(function (v) {
      return '<button type="button" class="chip" data-val="' + v + '">' + fmtF(v) + '</button>';
    }).join('');

    var cplSpec = GEAR.filter ? GEAR.filter.cpl_stops : { min: 1.0, default: 1.25, max: 1.5 };
    var cplChoices = [
      { val: cplSpec.min, label: cplSpec.min.toFixed(1) + '스톱' },
      { val: cplSpec.default, label: cplSpec.default + '스톱 (기본)' },
      { val: cplSpec.max, label: cplSpec.max.toFixed(1) + '스톱' }
    ];
    $('c-cpl-group').innerHTML = cplChoices.map(function (c) {
      return '<button type="button" class="seg-btn" data-val="' + c.val + '">' + esc(c.label) + '</button>';
    }).join('');

    var ndOptions = Calc.ND_FILTERS.map(function (nd) {
      var label = nd.stops === 0 ? 'ND 없음 (0스톱)' : nd.name + ' (' + nd.stops + '스톱)';
      return '<option value="' + nd.stops + '">' + label + '</option>';
    }).join('');
    $('c-avail-nd').innerHTML = ndOptions;

    var fSpec = GEAR.filter;
    var vndMinS = Math.log(fSpec.vnd_factor[0]) / Math.LN2;
    var vndMaxS = Math.log(fSpec.vnd_factor[1]) / Math.LN2;
    var cplDef = fSpec.cpl_stops.default;
    var myFilterMin = Number((vndMinS + cplDef).toFixed(2));
    var myFilterMid = Number((((vndMinS + vndMaxS) / 2) + cplDef).toFixed(2));
    var myFilterMax = Number((vndMaxS + cplDef).toFixed(2));
    var myNdGroup = '<optgroup label="내 H&Y VND+CPL (확인필요)">' +
      '<option value="' + myFilterMin + '">H&amp;Y 최소 ND' + fSpec.vnd_factor[0] + '+CPL (약 ' + myFilterMin.toFixed(1) + '스톱)</option>' +
      '<option value="' + myFilterMid + '">H&amp;Y 중간+CPL (약 ' + myFilterMid.toFixed(1) + '스톱)</option>' +
      '<option value="' + myFilterMax + '">H&amp;Y 최대 ND' + fSpec.vnd_factor[1] + '+CPL (약 ' + myFilterMax.toFixed(1) + '스톱)</option>' +
    '</optgroup>';
    $('d-exp-nd').innerHTML = '<optgroup label="표준 고정 ND">' + ndOptions + '</optgroup>' + myNdGroup;

    var shortSkyLabel = {
      sunny_backlight: '맑은 역광',
      sunny_front: '맑은 순광',
      overcast: '흐린 날',
      shade_bright_sky: '그늘+하늘',
      indoor_window: '창가 역광'
    };
    $('a-preset-chips').innerHTML = Calc.SKY_SCENE_PRESETS.map(function (p) {
      return '<button type="button" class="chip" data-id="' + p.id + '" data-diff="' + p.stopDiff + '">' +
        esc(shortSkyLabel[p.id] || p.label) + '</button>';
    }).join('');

    var quickCityIds = ['seoul', 'jeju', 'busan', 'tokyo', 'osaka', 'paris'];
    $('a-sun-city-chips').innerHTML = Calc.TRAVEL_CITIES.filter(function (c) {
      return quickCityIds.indexOf(c.id) !== -1;
    }).map(function (c) {
      return '<button type="button" class="chip" data-city-id="' + esc(c.id) + '">' + esc(c.name) + '</button>';
    }).join('');

    $('a-sun-city-count').textContent = String(Calc.TRAVEL_CITIES.length);
    $('a-coach-look-count').textContent = String(Calc.CREATIVE_LOOKS.length);
    $('a-sun-city-select').innerHTML = Calc.TRAVEL_CITIES.map(function (c) {
      return '<option value="' + esc(c.id) + '">' + esc(c.name) + ' (' + esc(c.tzNote) + ')</option>';
    }).join('') +
      '<option value="gps" disabled>현재 위치 (GPS)</option>' +
      '<option value="custom" disabled>직접 좌표 입력</option>';

    var coachFilterChoices = [
      { val: 0, label: '미장착 (0)' },
      { val: myFilterMin, label: 'H&Y 최소 (' + myFilterMin.toFixed(1) + ')' },
      { val: myFilterMid, label: 'H&Y 중간 (' + myFilterMid.toFixed(1) + ')' },
      { val: myFilterMax, label: 'H&Y 최대 (' + myFilterMax.toFixed(1) + ')' }
    ];
    $('a-coach-filter-group').innerHTML = coachFilterChoices.map(function (fc) {
      return '<button type="button" class="chip" data-stops="' + fc.val + '">' + esc(fc.label) + '</button>';
    }).join('');

    var quickLookIds = ['FL', 'PT', 'ST', 'VV', 'IN', 'NT'];
    $('a-coach-look-chips').innerHTML = Calc.CREATIVE_LOOKS.filter(function (lk) {
      return quickLookIds.indexOf(lk.id) !== -1;
    }).map(function (lk) {
      return '<button type="button" class="chip" data-look="' + esc(lk.id) + '">' + esc(lk.id) + '</button>';
    }).join('');
    $('a-coach-look-select').innerHTML = Calc.CREATIVE_LOOKS.map(function (lk) {
      return '<option value="' + esc(lk.id) + '">' + esc(lk.name) + ' — ' + esc(lk.desc) + '</option>';
    }).join('');
    $('a-coach-vprof-group').innerHTML = profileHtml;
    $('a-coach-man-ap').innerHTML = apOptions;
    $('a-coach-man-sh').innerHTML = Calc.getShutterStepsForMode('photo_elec', GEAR).map(function (s) {
      return '<option value="' + s.sec + '">' + s.label + '초</option>';
    }).join('');
    $('a-coach-man-sh').value = String(1 / 500);
    $('a-coach-man-iso').innerHTML = Calc.getIsoStepsForMode('photo_mech', GEAR).map(function (iso) {
      return '<option value="' + iso + '">ISO ' + iso + '</option>';
    }).join('');
    $('a-coach-man-iso').value = String(GEAR.camera.iso_photo.native[0]);

    var shortEvLabel = {
      15: '대낮 15',
      13.5: '구름 13.5',
      12: '흐림 12',
      10: '노을 10',
      8: '밝은실내 8',
      6.5: '실내 6.5'
    };
    $('c-ev-chips').innerHTML = Calc.EV_SCENE_PRESETS.map(function (p) {
      return '<button type="button" class="chip" data-ev="' + p.ev + '">' +
        esc(shortEvLabel[p.ev] || (p.label + ' ' + p.ev)) + '</button>';
    }).join('');
  }

  // ---------- TAB A: 하늘 vs 인물 + 태양·CPL 90° + 사진 분석 ----------
  function renderTabA() {
    var s = state.tabA;
    var subBtns = $('a-subtab-bar').querySelectorAll('.seg-btn');
    for (var i = 0; i < subBtns.length; i++) {
      subBtns[i].classList.toggle('active', subBtns[i].getAttribute('data-sub') === s.sub);
    }
    $('a-sub-dr').hidden = (s.sub !== 'dr');
    $('a-sub-sun').hidden = (s.sub !== 'sun');
    $('a-sub-coach').hidden = (s.sub !== 'coach');
    updateHeaderButtons();

    if (s.sub === 'sun') {
      renderTabASun();
    } else if (s.sub === 'coach') {
      renderTabACoach();
    } else {
      renderTabADr();
    }
    window.requestAnimationFrame(syncVisualMotion);
  }

  function readFileAsArrayBuffer(file) {
    if (typeof file.arrayBuffer === 'function') {
      return file.arrayBuffer();
    }
    return new Promise(function (resolve, reject) {
      var fr = new FileReader();
      fr.onload = function () { resolve(fr.result); };
      fr.onerror = function () { reject(fr.error || new Error('File read failed')); };
      fr.readAsArrayBuffer(file);
    });
  }

  function handleCoachFile(file) {
    if (!file) return;
    var statusEl = $('a-coach-file-status');
    if (statusEl) statusEl.textContent = '사진과 EXIF를 분석 중… (외부 전송 없음)';

    readFileAsArrayBuffer(file).then(function (buf) {
      var exif = Calc.parseJpegExif(buf);
      var objUrl = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        try {
          var prevCanvas = $('a-coach-preview');
          var maxW = 320;
          var scale = img.naturalWidth > maxW ? (maxW / img.naturalWidth) : 1;
          var pw = Math.max(1, Math.round(img.naturalWidth * scale));
          var ph = Math.max(1, Math.round(img.naturalHeight * scale));
          prevCanvas.width = pw;
          prevCanvas.height = ph;
          prevCanvas.getContext('2d').drawImage(img, 0, 0, pw, ph);
          prevCanvas.hidden = false;

          var workCanvas = document.createElement('canvas');
          var ww = 160;
          var wh = 120;
          workCanvas.width = ww;
          workCanvas.height = wh;
          var wctx = workCanvas.getContext('2d');
          wctx.drawImage(img, 0, 0, ww, wh);
          var imgData = wctx.getImageData(0, 0, ww, wh);
          var pixels = Calc.analyzePhotoPixels(imgData.data, ww, wh);

          lastCoachPhoto = {
            fileName: file.name || '사진',
            exif: exif,
            pixels: pixels
          };
          if (exif.found && exif.fNumber && exif.shutterSec && exif.iso) {
            if (statusEl) statusEl.textContent = (file.name || '사진') + ' · EXIF 읽기 완료 (' + fmtF(exif.fNumber) + ' · ' + exif.shutterLabel + ' · ISO ' + exif.iso + ')';
          } else {
            if (statusEl) statusEl.textContent = (file.name || '사진') + ' · EXIF 노출값 없음 (픽셀 분석 적용 · 아래 수동 노출 입력 가능)';
          }
          renderTabACoach();
        } finally {
          URL.revokeObjectURL(objUrl);
        }
      };
      img.onerror = function () {
        URL.revokeObjectURL(objUrl);
        if (statusEl) statusEl.textContent = '이미지를 읽을 수 없습니다. JPEG 사진으로 다시 시도해 주세요.';
      };
      img.src = objUrl;
    }).catch(function () {
      if (statusEl) statusEl.textContent = '파일을 읽는 중 오류가 발생했습니다.';
    });
  }

  function renderTabACoach() {
    var s = state.tabA;

    var goalBtns = $('a-coach-goal-group').querySelectorAll('.seg-btn');
    for (var gi = 0; gi < goalBtns.length; gi++) {
      goalBtns[gi].classList.toggle('active', goalBtns[gi].getAttribute('data-goal') === s.coachGoal);
    }
    var filterBtns = $('a-coach-filter-group').querySelectorAll('.chip');
    for (var fi = 0; fi < filterBtns.length; fi++) {
      filterBtns[fi].classList.toggle('active', Math.abs(parseFloat(filterBtns[fi].getAttribute('data-stops')) - s.coachFilterStops) < 0.05);
    }
    var lookBtns = $('a-coach-look-chips').querySelectorAll('.chip');
    for (var li = 0; li < lookBtns.length; li++) {
      lookBtns[li].classList.toggle('active', lookBtns[li].getAttribute('data-look') === s.coachLook);
    }
    $('a-coach-look-select').value = s.coachLook;
    $('a-coach-look-fine-val').textContent = s.coachLook;

    var vpBtns = $('a-coach-vprof-group').querySelectorAll('.seg-btn');
    for (var vi = 0; vi < vpBtns.length; vi++) {
      vpBtns[vi].classList.toggle('active', vpBtns[vi].getAttribute('data-val') === s.coachVideoProfile);
    }
    var vfBtns = $('a-coach-vfps-chips').querySelectorAll('.chip');
    for (var vfi = 0; vfi < vfBtns.length; vfi++) {
      vfBtns[vfi].classList.toggle('active', Number(vfBtns[vfi].getAttribute('data-fps')) === s.coachVideoFps);
    }

    var card = $('a-coach-result');
    if (!lastCoachPhoto || !lastCoachPhoto.pixels || !lastCoachPhoto.pixels.valid) {
      setSticky('a-coach-sticky', 'status-ok', '사진 1장 넣고 분석', s.coachLook + ' · ' + s.coachVideoFps + 'p');
      card.hidden = true;
      card.innerHTML = '';
      return;
    }
    card.hidden = false;

    var rec = Calc.analyzePhotoAndRecommend({
      pixels: lastCoachPhoto.pixels,
      exif: lastCoachPhoto.exif,
      mountedFilterStops: s.coachFilterStops,
      goal: s.coachGoal,
      baseLook: s.coachLook,
      videoProfile: s.coachVideoProfile,
      videoFps: s.coachVideoFps
    }, GEAR);

    setSticky('a-coach-sticky', rec.statusCls, rec.stickyText, rec.stickySub);
    card.className = 'result-card ' + rec.statusCls;

    var ex = lastCoachPhoto.exif || {};
    var px = lastCoachPhoto.pixels;
    var exifChipsHtml = '';
    if (rec.hasExifExposure) {
      var chips = [];
      if (ex.model) chips.push(ex.model);
      if (ex.focalMm) chips.push(ex.focalMm + 'mm');
      chips.push(fmtF(ex.fNumber));
      chips.push(ex.shutterLabel);
      chips.push('ISO ' + ex.iso);
      if (typeof ex.exposureBias === 'number') chips.push((ex.exposureBias > 0 ? '+' : '') + ex.exposureBias + 'EV');
      if (ex.meteringLabel) chips.push(ex.meteringLabel);
      if (ex.whiteBalanceLabel) chips.push(ex.whiteBalanceLabel);
      exifChipsHtml = '<div class="exif-chips">' + chips.map(function (c) {
        return '<span class="exif-chip">' + esc(c) + '</span>';
      }).join('') + '</div>';
    } else {
      exifChipsHtml = '<div class="alert-list">' + alertHtml('alert-info', 'EXIF 노출값이 없는 파일입니다. 아래 수동 노출 입력 칸에 값을 넣으면 정확한 EV와 셔터/VND까지 계산합니다.') + '</div>';
    }

    var histHtml = '<div class="hist-box">' +
      '<div class="dr-meter-labels"><span>암부 ' + px.shadowCrushPct.toFixed(0) + '%</span><span>중간톤</span><span>하이라이트 ' + px.highlightClipPct.toFixed(0) + '%</span></div>' +
      '<div class="hist-bars">' +
        px.bins16.map(function (pct, idx) {
          var cls = idx < 4 ? 'is-shadow' : (idx >= 12 ? 'is-high' : 'is-mid');
          return '<span class="hist-bar ' + cls + '" style="height:' + Math.max(6, pct) + '%"></span>';
        }).join('') +
      '</div>' +
    '</div>';

    var cl = rec.creativeLook;
    var lookItemsHtml = cl.changedItems.length
      ? '<div class="look-adj-grid">' + cl.changedItems.map(function (it) {
          return '<div class="look-adj-item">' +
            '<div class="look-adj-head"><span class="look-adj-name">' + esc(it.label) + '</span><span class="look-adj-val">' + esc(it.formatted) + '</span></div>' +
            '<span class="look-adj-reason">' + esc(it.reason) + ' (' + esc(it.rangeLabel) + ')</span>' +
          '</div>';
        }).join('') + '</div>'
      : '<p class="sol-detail" style="margin-top:6px">' + esc(cl.baseLook.id) + ' 기본 수치 유지 (지금 빛의 대비·톤이 안정적입니다).</p>';

    var photoSecHtml = '<div class="coach-section">' +
      '<h3 class="coach-section-title">' + ico('frame') + '최고 사진 세팅 추천</h3>';
    if (rec.photoRec.available) {
      photoSecHtml += '<div class="metric-grid cols-3">' +
        '<div class="metric-box"><span class="metric-label">조리개</span><span class="metric-val">' + fmtF(rec.photoRec.fNumber) + '</span><span class="metric-sub">' + esc(s.coachGoal === 'landscape' ? '선예도 구간' : (s.coachGoal === 'portrait' ? '인물 배경흐림' : '장면 맞춤')) + '</span></div>' +
        '<div class="metric-box"><span class="metric-label">셔터 속도</span><span class="metric-val">' + esc(rec.photoRec.shutter.label) + '</span><span class="metric-sub">' + esc(rec.photoRec.shutterModeNote) + '</span></div>' +
        '<div class="metric-box"><span class="metric-label">ISO</span><span class="metric-val">' + rec.photoRec.iso + '</span><span class="metric-sub">' + (rec.photoRec.iso === GEAR.camera.iso_photo.native[0] ? '최저 화질' : '노이즈 균형') + '</span></div>' +
      '</div>';
    }
    photoSecHtml +=
      '<ul class="setting-list">' +
        '<li class="setting-item"><div class="setting-key">측광 · 노출 보정</div><div class="setting-val">' + esc(rec.photoRec.meteringAdvice) + ' · ' + esc(rec.photoRec.evCompAdvice) + '</div></li>' +
        (rec.photoRec.cplTip ? '<li class="setting-item"><div class="setting-key">CPL 활용 팁</div><div class="setting-val">' + esc(rec.photoRec.cplTip) + '</div></li>' : '') +
      '</ul>' +
      '<div class="hint-line" style="margin-top:10px"><strong>크리에이티브 룩 (' + esc(cl.baseLook.name) + ')</strong> · ' + esc(cl.wbShift.label) + ' (' + esc(cl.wbShift.reason) + ')</div>' +
      lookItemsHtml +
      '<div class="hint-line" style="margin-top:8px">' + esc(cl.ppWarning) + '</div>' +
    '</div>';

    var videoSecHtml = '<div class="coach-section coach-section-video">' +
      '<h3 class="coach-section-title">' + ico('cine') + '같은 장소 최고 영상 세팅 (' + s.coachVideoFps + 'p)</h3>';
    if (rec.videoRec.available) {
      var vd = rec.videoRec.display;
      var vs = rec.videoRec.solve;
      videoSecHtml +=
        '<p class="sol-detail" style="color:var(--text);font-weight:700">' + esc(vd.headline) + ' (' + fmtF(rec.videoRec.fNumber) + ' 목표)</p>' +
        '<p class="sol-detail" style="margin-top:4px">' + esc(vd.why) + '</p>' +
        '<div class="metric-grid">' +
          '<div class="metric-box"><span class="metric-label">H&amp;Y VND 다이얼</span><span class="metric-val" style="font-size:17px">' + esc(vd.vndVal) + '</span><span class="metric-sub">' + esc(vd.vndSub) + '</span></div>' +
          '<div class="metric-box"><span class="metric-label">영상 ISO · 조리개</span><span class="metric-val" style="font-size:17px">' + esc(vd.isoValText) + '</span><span class="metric-sub">' + esc(vd.isoSub) + '</span></div>' +
        '</div>' +
        ((vd.m2Desc || vd.wideAngleCaution)
          ? '<div class="alert-list">' +
              (vd.wideAngleCaution ? alertHtml('alert-warn', esc(vd.wideAngleCaution)) : '') +
              (vd.m2Desc ? alertHtml('alert-info', esc(vd.m2Desc)) : '') +
            '</div>'
          : '') +
        (vs.myVnd.status === 'in_range' ? '' : '');
    } else {
      videoSecHtml += '<p class="sol-detail">' + esc(rec.videoRec.reason) + '</p>';
    }
    videoSecHtml += '</div>';

    var handoffHtml = '<div class="coach-handoff-row">' +
      '<button type="button" class="step-btn" id="a-coach-apply-dr" data-diff="' + px.estimatedStopDiff.toFixed(1) + '">A탭 DR +' + px.estimatedStopDiff.toFixed(1) + ' 적용' + ico('chev', 'ico-sm') + '</button>' +
      (rec.videoRec.available
        ? '<button type="button" class="step-btn" id="a-coach-apply-c" data-ev="' + rec.measuredSceneEv.toFixed(1) + '">C탭 EV ' + rec.measuredSceneEv.toFixed(1) + ' 적용' + ico('chev', 'ico-sm') + '</button>'
        : '<button type="button" class="step-btn" data-goto="tab-c">C탭 직접 열기' + ico('chev', 'ico-sm') + '</button>') +
    '</div>';

    var coachTabsHtml =
      '<div class="coach-tabs-wrap">' +
        '<div class="seg-control" id="a-coach-result-tabs" role="tablist" aria-label="분석 결과 전환">' +
          '<button type="button" class="seg-btn' + (coachResultTab !== 'video' ? ' active' : '') + '" data-ctab="photo">사진 · 룩</button>' +
          '<button type="button" class="seg-btn' + (coachResultTab === 'video' ? ' active' : '') + '" data-ctab="video">영상 ' + s.coachVideoFps + 'p · VND</button>' +
        '</div>' +
        '<div id="a-coach-pane-photo"' + (coachResultTab === 'video' ? ' hidden' : '') + '>' + photoSecHtml + '</div>' +
        '<div id="a-coach-pane-video"' + (coachResultTab !== 'video' ? ' hidden' : '') + '>' + videoSecHtml + '</div>' +
      '</div>';

    card.innerHTML =
      '<span class="status-tag ' + rec.tagCls + '">' + (rec.measuredSceneEv !== null ? ('측정 밝기 EV ' + rec.measuredSceneEv.toFixed(1)) : '픽셀 기반 분석') + ' · 명암차 +' + px.estimatedStopDiff.toFixed(1) + '스톱</span>' +
      '<h2 class="result-headline">' + esc(rec.headline) + '</h2>' +
      '<div class="metric-grid cols-3">' +
        '<div class="metric-box"><span class="metric-label">하이라이트 날림</span><span class="metric-val">' + px.highlightClipPct.toFixed(1) + '%</span><span class="metric-sub">' + (px.highlightClipPct >= 8 ? '하늘 보호 필요' : '양호') + '</span></div>' +
        '<div class="metric-box"><span class="metric-label">암부 뭉개짐</span><span class="metric-val">' + px.shadowCrushPct.toFixed(1) + '%</span><span class="metric-sub">' + (px.shadowCrushPct >= 18 ? '암부 복원 필요' : '양호') + '</span></div>' +
        '<div class="metric-box"><span class="metric-label">추정 명암차</span><span class="metric-val">+' + px.estimatedStopDiff.toFixed(1) + '스톱</span><span class="metric-sub">' + (px.isBacklit ? '상단 역광 감지' : '장면 대비 기준') + '</span></div>' +
      '</div>' +
      criticalWarnings(rec.issues) +
      exifChipsHtml +
      histHtml +
      handoffHtml +
      coachTabsHtml +
      whyDrawerHtml('a-coach-result', '<p class="result-why">' + esc(rec.why) + '</p>' + infoWarnings(rec.issues));
    window.requestAnimationFrame(syncVisualMotion);
  }

  function getSunDateParts(s) {
    var now = new Date();
    var year = now.getFullYear();
    var month = now.getMonth() + 1;
    var day = now.getDate();
    if (s.sunDate && /^\d{4}-\d{2}-\d{2}$/.test(s.sunDate)) {
      var p = s.sunDate.split('-');
      year = parseInt(p[0], 10);
      month = parseInt(p[1], 10);
      day = parseInt(p[2], 10);
    }
    var dateStr = year + '-' + (month < 10 ? '0' : '') + month + '-' + (day < 10 ? '0' : '') + day;
    var minutesLocal = (typeof s.sunMinutes === 'number' && isFinite(s.sunMinutes))
      ? s.sunMinutes
      : (now.getHours() * 60 + now.getMinutes());
    return { year: year, month: month, day: day, dateStr: dateStr, minutesLocal: minutesLocal };
  }

  function renderSunCompassSvg(sunRes, headingDeg) {
    var cx = 126;
    var cy = 114;
    var rimR = 76;

    function pt(azDeg, r) {
      var rad = ((azDeg - 90) * Math.PI) / 180;
      return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
    }

    function wedgePath(centerAz, halfAngle, r) {
      var p1 = pt(centerAz - halfAngle, r);
      var p2 = pt(centerAz + halfAngle, r);
      return 'M ' + cx + ' ' + cy + ' L ' + p1.x.toFixed(1) + ' ' + p1.y.toFixed(1) +
        ' A ' + r + ' ' + r + ' 0 0 1 ' + p2.x.toFixed(1) + ' ' + p2.y.toFixed(1) + ' Z';
    }

    var svg = '<svg class="sun-compass-svg" viewBox="0 0 252 228" role="img" aria-label="태양 방위 및 H&amp;Y CPL 90도 방향 나침반">';
    svg += '<circle cx="' + cx + '" cy="' + cy + '" r="' + rimR + '" fill="rgba(11,12,14,0.75)" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>';
    svg += '<circle cx="' + cx + '" cy="' + cy + '" r="50" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>';
    svg += '<circle cx="' + cx + '" cy="' + cy + '" r="25" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>';
    svg += '<line x1="' + cx + '" y1="' + (cy - rimR) + '" x2="' + cx + '" y2="' + (cy + rimR) + '" stroke="rgba(255,255,255,0.08)"/>';
    svg += '<line x1="' + (cx - rimR) + '" y1="' + cy + '" x2="' + (cx + rimR) + '" y2="' + cy + '" stroke="rgba(255,255,255,0.08)"/>';
    // Bezel ticks: every 5°, longer every 30°, cardinals brightest
    for (var tk = 0; tk < 360; tk += 5) {
      var isCard = tk % 90 === 0;
      var isMajor = tk % 30 === 0;
      var tIn = pt(tk, rimR - (isCard ? 9 : (isMajor ? 6 : 3)));
      var tOut = pt(tk, rimR);
      svg += '<line x1="' + tIn.x.toFixed(1) + '" y1="' + tIn.y.toFixed(1) + '" x2="' + tOut.x.toFixed(1) + '" y2="' + tOut.y.toFixed(1) +
        '" stroke="' + (isCard ? 'rgba(255,255,255,0.78)' : (isMajor ? 'rgba(255,255,255,0.38)' : 'rgba(255,255,255,0.14)')) +
        '" stroke-width="' + (isCard ? 1.6 : 1) + '"/>';
    }

    if (sunRes.cplActive) {
      svg += '<path d="' + wedgePath(sunRes.cplAz1, 20, rimR) + '" fill="rgba(147,197,253,0.16)" stroke="rgba(147,197,253,0.72)" stroke-width="1"/>';
      svg += '<path d="' + wedgePath(sunRes.cplAz2, 20, rimR) + '" fill="rgba(147,197,253,0.16)" stroke="rgba(147,197,253,0.72)" stroke-width="1"/>';
      var lbl1 = pt(sunRes.cplAz1, 54);
      var lbl2 = pt(sunRes.cplAz2, 54);
      svg += '<text x="' + lbl1.x.toFixed(1) + '" y="' + (lbl1.y + 4).toFixed(1) + '" text-anchor="middle" fill="#93C5FD" font-size="10" font-weight="800" letter-spacing="0.06em">CPL</text>';
      svg += '<text x="' + lbl2.x.toFixed(1) + '" y="' + (lbl2.y + 4).toFixed(1) + '" text-anchor="middle" fill="#93C5FD" font-size="10" font-weight="800" letter-spacing="0.06em">CPL</text>';
    }

    if (sunRes.events.sunriseAzDeg !== null) {
      var srPt = pt(sunRes.events.sunriseAzDeg, rimR);
      svg += '<line x1="' + cx + '" y1="' + cy + '" x2="' + srPt.x.toFixed(1) + '" y2="' + srPt.y.toFixed(1) + '" stroke="rgba(255,255,255,0.28)" stroke-dasharray="3 3"/>';
    }
    if (sunRes.events.sunsetAzDeg !== null) {
      var ssPt = pt(sunRes.events.sunsetAzDeg, rimR);
      svg += '<line x1="' + cx + '" y1="' + cy + '" x2="' + ssPt.x.toFixed(1) + '" y2="' + ssPt.y.toFixed(1) + '" stroke="rgba(255,255,255,0.28)" stroke-dasharray="3 3"/>';
    }

    var elev = sunRes.position.elevationDeg;
    var sunR = elev >= 0 ? Math.max(10, (1 - Math.min(90, elev) / 90) * (rimR - 4)) : (rimR + 7);
    var sunPt = pt(sunRes.sunAzDeg, sunR);
    svg += '<line x1="' + cx + '" y1="' + cy + '" x2="' + sunPt.x.toFixed(1) + '" y2="' + sunPt.y.toFixed(1) + '" stroke="' + (elev >= 0 ? '#FFFFFF' : '#555A65') + '" stroke-width="2"/>';
    svg += '<circle cx="' + sunPt.x.toFixed(1) + '" cy="' + sunPt.y.toFixed(1) + '" r="7.5" fill="' + (elev >= 0 ? '#FFFFFF' : '#3A3E47') + '" stroke="#0B0C0E" stroke-width="2"/>';

    if (typeof headingDeg === 'number' && isFinite(headingDeg)) {
      var hdPt = pt(headingDeg, rimR - 6);
      svg += '<line x1="' + cx + '" y1="' + cy + '" x2="' + hdPt.x.toFixed(1) + '" y2="' + hdPt.y.toFixed(1) + '" stroke="#5EEAD4" stroke-width="2.5" stroke-linecap="round"/>';
      svg += '<circle cx="' + hdPt.x.toFixed(1) + '" cy="' + hdPt.y.toFixed(1) + '" r="4.5" fill="#5EEAD4"/>';
    }

    svg += '<text x="' + cx + '" y="22" text-anchor="middle" fill="#F5F6F8" font-size="11" font-weight="800">북(N)</text>';
    svg += '<text x="210" y="' + (cy + 4) + '" text-anchor="start" fill="#828792" font-size="11" font-weight="700">동(E)</text>';
    svg += '<text x="' + cx + '" y="213" text-anchor="middle" fill="#828792" font-size="11" font-weight="700">남(S)</text>';
    svg += '<text x="42" y="' + (cy + 4) + '" text-anchor="end" fill="#828792" font-size="11" font-weight="700">서(W)</text>';
    svg += '<circle cx="' + cx + '" cy="' + cy + '" r="3" fill="#F5F6F8"/>';
    svg += '</svg>';
    return svg;
  }

  function renderTabASun() {
    var s = state.tabA;
    var parts = getSunDateParts(s);
    var res = Calc.evaluateSunAndCpl({
      lat: s.sunLat,
      lon: s.sunLon,
      year: parts.year,
      month: parts.month,
      day: parts.day,
      minutesLocal: parts.minutesLocal,
      tzOffsetMin: s.sunTzMin,
      headingDeg: compassHeading
    }, GEAR);

    $('a-sun-time-range').value = Math.round(parts.minutesLocal / 5) * 5;
    $('a-sun-time-display').textContent = Calc.formatMinutesHHMM(parts.minutesLocal) + (s.sunMinutes === null ? ' (지금)' : '');
    $('a-sun-date').value = parts.dateStr;
    syncInputValue($('a-sun-lat'), s.sunLat);
    syncInputValue($('a-sun-lon'), s.sunLon);
    syncInputValue($('a-sun-tz'), Number((s.sunTzMin / 60).toFixed(2)));

    var cityBtns = $('a-sun-city-chips').querySelectorAll('.chip');
    for (var ci = 0; ci < cityBtns.length; ci++) {
      cityBtns[ci].classList.toggle('active', cityBtns[ci].getAttribute('data-city-id') === s.sunCityId);
    }
    $('a-sun-city-select').value = s.sunCityId || 'custom';
    $('a-sun-loc-fine-val').textContent = s.sunCityName + ' (' + tzLabel(s.sunTzMin) + ')';
    if ($('a-sun-loc-status') && !$('a-sun-loc-status').textContent) {
      $('a-sun-loc-status').textContent = s.sunCityName + ' (' + tzLabel(s.sunTzMin) + ')';
    }

    var timeBtns = $('a-sun-time-chips').querySelectorAll('.chip');
    for (var ti = 0; ti < timeBtns.length; ti++) {
      var p = timeBtns[ti].getAttribute('data-preset');
      timeBtns[ti].classList.toggle('active', p === 'now' && s.sunMinutes === null);
    }

    var cBtn = $('a-sun-compass-btn');
    if (cBtn) {
      cBtn.classList.toggle('active', compassActive);
      if (cBtn.getAttribute('data-on') !== String(compassActive)) {
        cBtn.setAttribute('data-on', String(compassActive));
        setCompassBtnLabel(cBtn, compassActive);
      }
    }

    setSticky('a-sun-sticky', res.statusCls, res.stickyText, res.stickySub);

    var dayLenText = res.events.dayLengthMin !== null
      ? (Math.floor(res.events.dayLengthMin / 60) + '시간 ' + Math.round(res.events.dayLengthMin % 60) + '분')
      : '-';

    var sunPillText = res.facing
      ? (Math.round(compassHeading) + '° ' + res.facing.label)
      : ('고도 ' + res.position.elevationDeg.toFixed(1) + '°');
    var sunPillCls = res.statusCls === 'status-ok' ? 'pill-ok' : (res.statusCls === 'status-warn' ? 'pill-warn' : '');

    var card = $('a-sun-result');
    card.className = 'result-card is-fixed readout-sun ' + res.statusCls;
    card.innerHTML =
      '<div class="readout-top">' +
        '<span class="status-tag ' + res.tagCls + '">' + esc(s.sunCityName) + ' · ' + esc(res.phaseLabel) + '</span>' +
        statusPillHtml(sunPillText, sunPillCls) +
      '</div>' +
      '<h2 class="result-headline">' + esc(res.headline) + '</h2>' +
      '<div class="sun-compass-wrap">' + renderSunCompassSvg(res, compassHeading) + '</div>' +
      '<div class="kpi-strip">' +
        '<div class="kpi-cell"><span class="kpi-k">태양 방위</span><span class="kpi-v">' + esc(res.position.compassKo) + ' ' + Math.round(res.sunAzDeg) + '°</span></div>' +
        '<div class="kpi-cell"><span class="kpi-k">CPL 90°</span><span class="kpi-v">' + (res.cplActive ? (Math.round(res.cplAz1) + '°·' + Math.round(res.cplAz2) + '°') : '효과 없음') + '</span></div>' +
        '<div class="kpi-cell"><span class="kpi-k">인물 순광</span><span class="kpi-v">' + Calc.formatCompassKorean(res.frontlightAz) + ' ' + Math.round(res.frontlightAz) + '°</span></div>' +
      '</div>';

    var handoffHtml = res.clearSkyEvHint !== null
      ? '<button type="button" class="step-btn sun-handoff-btn" id="a-sun-apply-c" data-ev="' + res.clearSkyEvHint + '">' +
          '<span>C탭(24p·ND)에 추정 EV ' + res.clearSkyEvHint.toFixed(1) + ' 적용</span>' + ico('chev', 'ico-sm') +
        '</button>'
      : '';

    var schedInner =
      '<div class="sun-schedule">' +
        '<div class="sun-slot"><span class="sun-slot-label">아침 블루 · 일출</span><span class="sun-slot-val">' + res.events.blueMorningStartLabel + ' · ' + res.events.sunriseLabel + '</span></div>' +
        '<div class="sun-slot"><span class="sun-slot-label">아침 골든아워</span><span class="sun-slot-val">' + res.events.sunriseLabel + ' ~ ' + res.events.goldenMorningEndLabel + '</span></div>' +
        '<div class="sun-slot"><span class="sun-slot-label">저녁 골든아워</span><span class="sun-slot-val">' + res.events.goldenEveningStartLabel + ' ~ ' + res.events.sunsetLabel + '</span></div>' +
        '<div class="sun-slot"><span class="sun-slot-label">일몰 · 저녁 블루</span><span class="sun-slot-val">' + res.events.sunsetLabel + ' ~ ' + res.events.blueEveningEndLabel + '</span></div>' +
      '</div>' +
      '<div class="hint-line">정오 ' + res.events.solarNoonLabel + ' (최고 ' + res.events.noonElevationDeg.toFixed(1) + '°) · 낮 ' + dayLenText + '</div>' +
      handoffHtml;

    var noteInner =
      '<p class="result-why">' + esc(res.why) + '</p>' +
      '<div class="alert-list">' +
        alertHtml('alert-warn', esc(res.wideAngleNote)) +
        alertHtml('alert-info', esc(res.cplNote)) +
      '</div>';

    $('a-sun-details').innerHTML =
      drawerHtml('a-sun-details', 'sun-sched', '일출·일몰 · 골든아워 시간표', res.events.sunriseLabel + '–' + res.events.sunsetLabel, '', schedInner, 'info-drawer') +
      drawerHtml('a-sun-details', 'sun-why', 'CPL 주의사항 · 상세 해설', '', '', noteInner, 'why-drawer');
    pulseReadoutIfChanged('a-sun-result', res.headline);
    syncVisualMotion();
  }

  function renderTabADr() {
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
    var pillCls = res.verdict === 'fits' ? 'pill-ok' : (res.verdict === 'tight' ? 'pill-warn' : 'pill-err');
    var fillCls = res.verdict === 'fits' ? 'ok' : (res.verdict === 'tight' ? 'warn' : 'err');
    var maxScale = 10;
    var limitPct = Math.min(100, (res.mode.usableDiffStops / maxScale) * 100);
    var scenePct = Math.min(100, (s.stopDiff / maxScale) * 100);
    var marginText = (res.marginStops >= 0 ? '+' : '') + res.marginStops.toFixed(1) + '스톱';

    setSticky('a-sticky', statusCls, res.verdictLabel, '+' + s.stopDiff.toFixed(1) + '스톱');

    var shortModeName = s.mode === 'photo_raw' ? '사진 RAW' : (s.mode === 'video_slog3' ? '영상 S-Log3' : '영상 S-Cinetone');
    var footText = res.verdict === 'fits'
      ? '한 컷 가능 · 필요 시 −0.3EV 또는 CPL 90°'
      : (res.verdict === 'tight' ? '하이라이트 중점 측광 · 지브라 확인' : '빛 방향 변경 또는 얼굴 우선 측광 권장');

    var card = $('a-result');
    card.className = 'result-card is-fixed readout-dr ' + statusCls;
    card.innerHTML =
      '<div class="readout-top">' +
        '<span class="status-tag ' + tagCls + '">' + esc(shortModeName) + '</span>' +
        statusPillHtml('여유 ' + marginText, pillCls) +
      '</div>' +
      '<h2 class="result-headline">' + esc(res.verdictLabel) + '</h2>' +
      '<div class="dr-meter">' +
        '<div class="dr-meter-labels">' +
          '<span>명암차 +' + s.stopDiff.toFixed(1) + '스톱</span>' +
          '<span>허용 ~' + res.mode.usableDiffStops.toFixed(1) + '스톱</span>' +
        '</div>' +
        '<div class="dr-track">' +
          '<div class="dr-fill-limit" style="transform:scaleX(' + (limitPct / 100).toFixed(4) + ')"></div>' +
          '<div class="dr-fill-scene ' + fillCls + '" style="transform:scaleX(' + (scenePct / 100).toFixed(4) + ')"></div>' +
        '</div>' +
      '</div>' +
      '<p class="result-foot' + (res.verdict === 'fits' ? '' : (res.verdict === 'tight' ? ' is-warn' : ' is-err')) + '">' + esc(footText) + '</p>';

    var camInner =
      '<ul class="setting-list">' +
        '<li class="setting-item"><div class="setting-key">지브라 레벨</div><div class="setting-val">' + esc(res.cameraSettings.zebra) + '</div></li>' +
        '<li class="setting-item"><div class="setting-key">측광 모드</div><div class="setting-val">' + esc(res.cameraSettings.metering) + '</div></li>' +
        '<li class="setting-item"><div class="setting-key">노출 보정 제안</div><div class="setting-val">' + esc(res.cameraSettings.evComp) + '</div></li>' +
      '</ul>';
    $('a-camera-panel').innerHTML = drawerHtml('a-camera-panel', 'dr-cam', 'a7C II 추천 설정', '3항목', '', camInner, 'info-drawer');

    var solPanel = $('a-solutions-panel');
    solPanel.hidden = false;
    if (res.solutions.length) {
      var solInner =
        '<ol class="solution-list">' +
        res.solutions.map(function (sol) {
          var optCls = sol.optional ? ' is-optional' : '';
          var badge = sol.optional ? '<span class="sol-opt-badge">선택</span>' : '';
          return '<li class="solution-item' + optCls + '">' +
            '<div class="sol-head"><span class="sol-num">' + sol.order + '</span><span class="sol-title">' + esc(sol.title) + '</span>' + badge + '</div>' +
            '<p class="sol-detail">' + esc(sol.detail) + '</p>' +
          '</li>';
        }).join('') +
        '</ol>';
      solPanel.innerHTML = drawerHtml('a-solutions-panel', 'dr-sol', '해결책 (자연광 우선)', res.solutions.length + '가지', res.verdict === 'exceeds' ? 'is-err' : 'is-warn', solInner, 'info-drawer');
    } else {
      var tipInner = '<p class="sol-detail">현재 설정으로 한 컷에 무리 없이 담깁니다. 하늘이 살짝 밝게 느껴지면 노출 보정을 −0.3EV 내리거나 H&amp;Y CPL을 해와 90° 방향에서 돌려 하늘을 어둡게 찍으세요 (' + GEAR.lens.focal_mm[0] + 'mm 광각에선 하늘 얼룩 확인).</p>';
      solPanel.innerHTML = drawerHtml('a-solutions-panel', 'dr-sol', '현장 팁', '여유', '', tipInner, 'info-drawer');
    }

    $('a-dr-why-slot').innerHTML = drawerHtml(
      'a-dr-why-slot',
      'dr-why',
      'DR 기준 · 상세 해설',
      res.mode.totalDrLabel.replace(/\s*\(.*\)$/, ''),
      '',
      '<p class="result-why">' + esc(res.summary) + '</p>' +
      '<p class="disclaimer">' + esc(res.mode.note) + ' · ' + esc(res.drDisclaimer) + '</p>',
      'why-drawer'
    );
    pulseReadoutIfChanged('a-result', res.verdictLabel);
    syncVisualMotion();
  }

  // ---------- TAB B: 둘 다 선명 ----------
  function renderDistanceScale(subjectM, focusM, backgroundM, isInfinity, dofCheck, dim) {
    if (dim) {
      return '<div class="dist-scale is-dim">' +
        '<div class="dist-track"></div>' +
        '<div class="dist-legend">' +
          '<span class="lg lg-subject">인물 <strong>' + fmtM(subjectM) + '</strong></span>' +
          '<span class="lg lg-focus">초점 <strong>-</strong></span>' +
          '<span class="lg lg-bg">배경 <strong>' + (isInfinity ? '∞' : fmtM(backgroundM)) + '</strong></span>' +
        '</div>' +
      '</div>';
    }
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
      '<div class="dist-track">' +
        (dofCheck ? '<div class="dist-sharp-band" style="left:' + nearPct + '%;width:' + Math.max(2, farPct - nearPct) + '%"></div>' : '') +
        '<span class="dist-marker m-subject" style="left:' + subPct + '%" title="인물"></span>' +
        '<span class="dist-marker m-focus" style="left:' + focPct + '%" title="초점"></span>' +
        '<span class="dist-marker m-bg" style="left:' + bgPct + '%" title="배경"></span>' +
      '</div>' +
      '<div class="dist-legend">' +
        '<span class="lg lg-subject">인물 <strong>' + fmtM(subjectM) + '</strong></span>' +
        '<span class="lg lg-focus">초점 <strong>' + fmtM(focusM) + '</strong></span>' +
        '<span class="lg lg-bg">배경 <strong>' + (isInfinity ? '∞' : fmtM(backgroundM)) + '</strong></span>' +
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
    $('b-min-focus-hint').textContent = '최소 초점거리 ' + mf.meters.toFixed(2) + 'm (' + mf.label + ')';

    var fChips = $('b-focal-chips').querySelectorAll('.chip');
    for (var i = 0; i < fChips.length; i++) {
      fChips[i].classList.toggle('active', Number(fChips[i].getAttribute('data-val')) === s.focalMm);
    }

    syncInputValue($('b-subject-input'), s.subjectM);
    $('b-subject-display').textContent = s.subjectM.toFixed(1) + ' m';
    var sChips = $('b-subject-chips').querySelectorAll('.chip');
    for (var j = 0; j < sChips.length; j++) {
      sChips[j].classList.toggle('active', Math.abs(Number(sChips[j].getAttribute('data-val')) - s.subjectM) < 0.01);
    }

    $('b-bg-display').textContent = s.isInf ? '무한대 ∞' : s.backgroundM.toFixed(1) + ' m';
    syncInputValue($('b-bg-input'), s.backgroundM);
    $('b-bg-stepper').style.opacity = s.isInf ? '0.42' : '1';
    $('b-bg-input').disabled = s.isInf;
    $('b-bg-minus').disabled = s.isInf;
    $('b-bg-plus').disabled = s.isInf;

    var bgChips = $('b-bg-chips').querySelectorAll('.chip');
    for (var k = 0; k < bgChips.length; k++) {
      var v = bgChips[k].getAttribute('data-val');
      bgChips[k].classList.toggle('active', s.isInf ? v === 'inf' : (v !== 'inf' && Math.abs(Number(v) - s.backgroundM) < 0.01));
    }

    var effCoc = Calc.effectiveCoc(s.cocMm, s.crop, GEAR);
    syncInputValue($('b-coc-input'), s.cocMm);
    $('b-coc-summary').textContent = s.crop > 1
      ? s.cocMm.toFixed(3) + '→' + effCoc.toFixed(3) + 'mm'
      : s.cocMm.toFixed(3) + 'mm';
    var cChips = $('b-coc-chips').querySelectorAll('.chip');
    for (var m = 0; m < cChips.length; m++) {
      cChips[m].classList.toggle('active', Math.abs(Number(cChips[m].getAttribute('data-val')) - s.cocMm) < 0.0005);
    }

    var card = $('b-result');
    var detailsEl = $('b-details');
    if (!res.valid) {
      var errMsg = (res.warnings && res.warnings[0]) ? res.warnings[0].message : '인물 거리가 배경보다 가까워야 합니다.';
      setSticky('b-sticky', 'status-err', '거리 확인 필요', '');
      card.className = 'result-card is-fixed readout-b status-err';
      card.innerHTML =
        '<div class="readout-top">' +
          '<span class="status-tag tag-err">입력 확인</span>' +
          statusPillHtml('거리 오류', 'pill-err') +
        '</div>' +
        '<h2 class="result-headline">거리를 다시 확인하세요</h2>' +
        renderDistanceScale(s.subjectM, s.subjectM, s.backgroundM, s.isInf, null, true) +
        '<p class="result-foot is-err">' + esc(errMsg) + '</p>';
      detailsEl.innerHTML = drawerHtml('b-details', 'b-why', '오류 상세', '1건', 'is-err', renderWarnings(res.warnings), 'why-drawer');
      return;
    }

    var hasErr = !res.achievable || res.warnings.some(function (w) { return w.level === 'error'; });
    var hasWarn = res.diffractionWarning || res.warnings.some(function (w) { return w.level === 'warn'; });
    var statusCls = hasErr ? 'status-err' : (hasWarn ? 'status-warn' : 'status-ok');
    var pillText = !res.achievable ? '한계 초과' : (res.diffractionWarning ? '회절 주의' : (hasWarn ? '주의' : '적정'));
    var pillCls = hasErr ? 'pill-err' : (hasWarn ? 'pill-warn' : 'pill-ok');

    var headline;
    var why;
    if (!res.achievable) {
      headline = '불가 · 필요 ' + fmtF(res.requiredFNumber);
      why = '렌즈 최소 조리개 f/' + GEAR.lens.aperture.min + '를 넘습니다. 아래 대안을 확인하세요.';
    } else {
      headline = fmtF(res.recommendedFNumber) + ' · 초점 ' + fmtM(res.focusM);
      why = res.isInfinity
        ? '무한대 배경 → 과초점거리(' + fmtM(res.focusM) + ')에 맞추면 ' + fmtM(s.subjectM) + '부터 끝까지 선명합니다.'
        : '인물(' + fmtM(s.subjectM) + ')과 배경(' + fmtM(s.backgroundM) + ')의 조화평균 지점에 초점을 맞추세요.';
    }

    setSticky('b-sticky', statusCls, headline, s.focalMm + 'mm' + (s.crop > 1 ? ' S35' : ''));

    var footText = res.dofCheck
      ? '선명 구간 ' + fmtM(res.dofCheck.nearM) + ' ~ ' + fmtM(res.dofCheck.farM) + ' · 정확 ' + fmtF(res.requiredFNumber)
      : 'f/' + GEAR.lens.aperture.min + ' 초과 · 아래 대안 확인';

    card.className = 'result-card is-fixed readout-b ' + statusCls;
    card.innerHTML =
      '<div class="readout-top">' +
        '<span class="status-tag ' + (hasErr ? 'tag-err' : (hasWarn ? 'tag-warn' : 'tag-ok')) + '">' +
          (res.isInfinity ? '과초점' : '조화평균') + (s.crop > 1 ? ' · S35 ' + s.crop + '×' : ' · ' + s.focalMm + 'mm') +
        '</span>' +
        statusPillHtml(pillText, pillCls) +
      '</div>' +
      '<h2 class="result-headline">' + esc(headline) + '</h2>' +
      renderDistanceScale(s.subjectM, res.focusM, s.backgroundM, res.isInfinity, res.dofCheck, false) +
      '<p class="result-foot' + (hasErr ? ' is-err' : (hasWarn ? ' is-warn' : '')) + '">' + esc(footText) + '</p>';

    var altHtml = '';
    if (res.alternatives && res.alternatives.length) {
      altHtml = '<span class="block-label">해결 대안</span><ol class="alt-list">' +
        res.alternatives.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') +
        '</ol>';
    }
    var critCount = (res.warnings || []).filter(function (w) { return w.level !== 'info'; }).length + (res.alternatives ? res.alternatives.length : 0);
    var detailBadge = critCount ? (hasErr ? '대안 확인' : '주의 ' + critCount) : '';
    var detailBadgeCls = hasErr ? 'is-err' : (hasWarn ? 'is-warn' : '');
    detailsEl.innerHTML = drawerHtml(
      'b-details',
      'b-why',
      '경고 · 해결 대안 · 상세',
      detailBadge,
      detailBadgeCls,
      criticalWarnings(res.warnings) + altHtml + '<p class="result-why" style="margin-top:8px">' + esc(why) + '</p>' + infoWarnings(res.warnings),
      'why-drawer'
    );
    pulseReadoutIfChanged('b-result', headline);
    syncVisualMotion();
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
      availableNdStops: s.availableNdStops,
      cplStops: s.cplStops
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
    $('c-ap-fine-val').textContent = fmtF(s.fNumber);

    var evBtns = $('c-ev-chips').querySelectorAll('.chip');
    for (var m = 0; m < evBtns.length; m++) {
      evBtns[m].classList.toggle('active', Math.abs(Number(evBtns[m].getAttribute('data-ev')) - s.sceneEv) < 0.1);
    }
    $('c-ev-range').value = s.sceneEv;
    $('c-ev-display').textContent = 'EV ' + s.sceneEv.toFixed(1);

    var cplBtns = $('c-cpl-group').querySelectorAll('.seg-btn');
    for (var ci = 0; ci < cplBtns.length; ci++) {
      cplBtns[ci].classList.toggle('active', Math.abs(parseFloat(cplBtns[ci].getAttribute('data-val')) - s.cplStops) < 0.05);
    }

    var ruleBtns = $('c-shutter-rule-group').querySelectorAll('.seg-btn');
    for (var r = 0; r < ruleBtns.length; r++) {
      ruleBtns[r].classList.toggle('active', ruleBtns[r].getAttribute('data-val') === s.shutterRule);
    }
    $('c-shutter-custom').hidden = (s.shutterRule !== 'custom');
    $('c-shutter-custom').value = String(s.customShutterSec);
    $('c-avail-nd').value = String(s.availableNdStops);

    var disp = Calc.formatTabCDisplay(res, GEAR);
    setSticky('c-sticky', disp.statusCls, disp.stickyText, disp.stickySub);

    var vm = Calc.getVideoModeForFps(s.fps, GEAR);
    var cropTag = (vm && vm.crop > 1.0) ? ' · S35' : '';
    var profShort = s.profile === 'slog3' ? 'S-Log3' : '표준';
    var pillText = '적정';
    var pillCls = 'pill-ok';
    if (disp.statusCls === 'status-err') {
      pillText = res.isoExceedsLimit ? '광량 부족' : '조리개 한계';
      pillCls = 'pill-err';
    } else if (disp.statusCls === 'status-warn') {
      if (res.myVnd.status === 'exceeds') pillText = res.myVnd.shortfallStops.toFixed(1) + '스톱 부족';
      else if (res.myVnd.status === 'below_min') pillText = '필터 빼기';
      else pillText = '주의';
      pillCls = 'pill-warn';
    }

    // Compact 1-line KPI values (zero multi-line wrapping)
    var compactVnd = disp.vndVal.replace(/\s*\(.*\)$/, '');
    var footText = '';
    if (res.myVnd.status === 'exceeds' && disp.m2Desc) {
      footText = 'S-Cinetone 전환 시 f/2.8 대안 · 35mm X자 주의';
    } else if (disp.wideAngleCaution) {
      footText = '35mm 광각 CPL·VND X자 얼룩 확인';
    } else if (disp.visibleWarnings && disp.visibleWarnings.length) {
      var firstCrit = disp.visibleWarnings.filter(function (w) { return w.level !== 'info'; })[0];
      footText = firstCrit ? firstCrit.message : ('H&Y VND 범위 내 · EV ' + s.sceneEv.toFixed(1));
    } else {
      footText = 'H&Y VND+CPL 범위 내 적정 · EV ' + s.sceneEv.toFixed(1);
    }

    var card = $('c-result');
    card.className = 'result-card is-fixed readout-c ' + disp.statusCls;
    card.innerHTML =
      '<div class="readout-top">' +
        '<span class="status-tag ' + disp.tagCls + '">' + s.fps + 'p' + cropTag + ' · ' + profShort + '</span>' +
        statusPillHtml(pillText, pillCls) +
      '</div>' +
      '<h2 class="result-headline">' + esc(disp.headline) + '</h2>' +
      '<div class="kpi-strip">' +
        '<div class="kpi-cell"><span class="kpi-k">셔터</span><span class="kpi-v">' + esc(res.shutter.label) + '</span></div>' +
        '<div class="kpi-cell"><span class="kpi-k">H&amp;Y VND</span><span class="kpi-v">' + esc(compactVnd) + '</span></div>' +
        '<div class="kpi-cell"><span class="kpi-k">ISO · 대안</span><span class="kpi-v">' + esc(disp.isoValText) + '</span></div>' +
      '</div>' +
      '<p class="result-foot' + (disp.statusCls === 'status-err' ? ' is-err' : (disp.statusCls === 'status-warn' ? ' is-warn' : '')) + '">' + esc(footText) + '</p>';

    var vndActionsHtml = '';
    if (disp.m1Desc) {
      var m2Html = disp.m2Desc
        ? '<div class="vnd-action-item">' +
            '<span class="vnd-action-title">방법 2 · S-Cinetone 전환 (조리개 열기)</span>' +
            '<p class="vnd-action-desc">' + esc(disp.m2Desc) + '</p>' +
          '</div>'
        : '';
      vndActionsHtml =
        '<div class="vnd-actions-box">' +
          '<div class="vnd-action-item">' +
            '<span class="vnd-action-title">방법 1 · 현재 색 방식 유지 (조리개 조이기)</span>' +
            '<p class="vnd-action-desc">' + esc(disp.m1Desc) + '</p>' +
          '</div>' +
          m2Html +
        '</div>';
    }
    var wideCautionHtml = disp.wideAngleCaution
      ? '<div class="alert-list">' + alertHtml('alert-warn', esc(disp.wideAngleCaution)) + '</div>'
      : '';
    var cplNoteHtml = disp.cplBorderlineNote
      ? '<div class="alert-list">' + alertHtml('alert-info', esc(disp.cplBorderlineNote)) + '</div>'
      : '';

    var fallbackHtml = '';
    if (res.isBright && s.availableNdStops > 0 && res.neededNdStops > s.availableNdStops + 0.15) {
      var availName = '선택한 고정 ND(' + s.availableNdStops + '스톱)만 쓴다면';
      var fbText = res.fallbackExceedsLens
        ? availName + ' f/' + GEAR.lens.aperture.min + '까지 조여도 과노출(필요 ' + fmtF(res.fallbackAperture) + ')됩니다. 더 진한 ND 필터가 꼭 필요합니다.'
        : availName + ' 조리개를 ' + fmtF(res.fallbackApertureSnapped) + '까지 조이세요 (배경 흐림 줄어듦).';
      fallbackHtml = '<div class="alert-list">' + alertHtml('alert-info', '별도 ND 대안: ' + esc(fbText)) + '</div>';
    }

    var stackText = '';
    if (res.nd.stackSuggestion) {
      stackText = '<br>겹침 조합: ' + esc(res.nd.stackSuggestion) +
        (res.snappedIsoWithStack ? ' + 추천 ISO ' + res.snappedIsoWithStack : '');
    }
    var ndGuideHtml = res.isBright
      ? '<details class="compact-details nd-guide-details">' +
          '<summary>표준 고정 ND 참고 (' + GEAR.lens.filter_mm + 'mm · 별도 구매 시)</summary>' +
          '<div class="nd-guide-box">' +
            '단일: ' + esc(res.nd.filter.name) + ' (' + res.nd.nearestStops + '스톱)' +
            (res.snappedIsoWithNd && !res.nd.exceedsSingleFilter ? ' · ISO ' + res.snappedIsoWithNd : '') +
            ' · 정확 필요 ' + res.neededNdStops.toFixed(1) + '스톱' +
            stackText +
          '</div>' +
          renderWarnings(disp.fixedNdWarnings) +
        '</details>'
      : '';

    var critN = (disp.visibleWarnings || []).filter(function (w) { return w.level !== 'info'; }).length + (disp.wideAngleCaution ? 1 : 0);
    var cBadge = disp.m1Desc ? '대안 2' : (critN ? '주의 ' + critN : '');
    var cBadgeCls = disp.statusCls === 'status-err' ? 'is-err' : (disp.statusCls === 'status-warn' ? 'is-warn' : '');
    var cWhyInner =
      vndActionsHtml +
      criticalWarnings(disp.visibleWarnings) +
      wideCautionHtml +
      '<p class="result-why" style="margin-top:8px">' + esc(disp.why) + '</p>' +
      '<p class="disclaimer">' + esc(res.shutter.note) + ' · ' + esc(disp.vndSub) + '</p>' +
      cplNoteHtml +
      fallbackHtml +
      infoWarnings(disp.visibleWarnings);

    $('c-details').innerHTML =
      drawerHtml('c-details', 'c-why', '대안 비교 · 주의사항 · 상세', cBadge, cBadgeCls, cWhyInner, 'why-drawer') +
      ndGuideHtml;
    pulseReadoutIfChanged('c-result', disp.headline);
    syncVisualMotion();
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
    window.requestAnimationFrame(syncVisualMotion);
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
    syncDExpModeOptions(e.mode);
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

    syncInputValue($('d-exp-ev'), isFinite(res.ev) ? Number(res.ev.toFixed(2)) : e.ev);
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

    var disp = Calc.formatTabDExpDisplay(res, { mode: e.mode, fps: e.fps });
    setSticky('d-exp-sticky', disp.statusCls, disp.stickyText, disp.stickySub);

    var dCrit = (res.warnings || []).filter(function (w) { return w.level !== 'info'; });
    var dPillText = disp.statusCls === 'status-err' ? '범위 초과' : (disp.statusCls === 'status-warn' ? '한계 주의' : '적정');
    var dPillCls = disp.statusCls === 'status-err' ? 'pill-err' : (disp.statusCls === 'status-warn' ? 'pill-warn' : 'pill-ok');
    var dFoot;
    if (dCrit.length) {
      var w0 = dCrit[0];
      if (w0.code === 'ISO_BELOW_SLOG3') dFoot = 'S-Log3 최소 ISO 800 미만 · 아래 경고 확인';
      else if (w0.code === 'ISO_BELOW_NATIVE') dFoot = '네이티브 최소 ISO 미만(확장 영역) · 아래 확인';
      else if (w0.code === 'ISO_ABOVE_EXTENDED' || w0.code === 'ISO_HIGH_NOISE') dFoot = '고ISO 한계/노이즈 주의 · 아래 경고 확인';
      else if (w0.code === 'SHUTTER_SLOWER_THAN_FPS' || w0.code === 'SHUTTER_OUT_OF_RANGE') dFoot = '셔터 속도 범위 주의 · 아래 경고 확인';
      else if (w0.code === 'APERTURE_OUT_OF_RANGE') dFoot = '렌즈 조리개 한계 초과 · 아래 경고 확인';
      else dFoot = '장비 한계 주의 ' + dCrit.length + '건 · 아래 상세 확인';
    } else {
      dFoot = 'EV ' + (isFinite(res.ev) ? res.ev.toFixed(1) : '-') + ' · ' + fmtF(res.snappedAperture || e.fNumber) + ' · ISO ' + (res.snappedIso || e.iso);
    }

    var card = $('d-exp-result');
    card.className = 'result-card is-fixed readout-exp ' + disp.statusCls;
    card.innerHTML =
      '<div class="readout-top">' +
        '<span class="status-tag ' + disp.tagCls + '">노출 · EV</span>' +
        statusPillHtml(dPillText, dPillCls) +
      '</div>' +
      '<h2 class="result-headline">' + esc(disp.headline) + '</h2>' +
      '<p class="result-foot' + (disp.statusCls === 'status-err' ? ' is-err' : (disp.statusCls === 'status-warn' ? ' is-warn' : '')) + '">' + esc(dFoot) + '</p>';

    $('d-exp-details').innerHTML = drawerHtml(
      'd-exp-details',
      'd-exp-why',
      '경고 · 상세 해설',
      dCrit.length ? ('주의 ' + dCrit.length) : '',
      disp.statusCls === 'status-err' ? 'is-err' : (dCrit.length ? 'is-warn' : ''),
      criticalWarnings(res.warnings) + '<p class="result-why" style="margin-top:6px">' + esc(disp.why) + '</p>' + infoWarnings(res.warnings),
      'why-drawer'
    );
    pulseReadoutIfChanged('d-exp-result', disp.headline);
    syncVisualMotion();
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
    $('d-dof-min-focus-hint').textContent = '최소 초점거리 ' + res.minFocus.meters.toFixed(2) + 'm (' + res.minFocus.label + ')' +
      (d.crop > 1 ? ' · S35 CoC ' + res.effectiveCocMm.toFixed(3) + 'mm' : '');
    $('d-dof-aperture').value = String(d.fNumber);
    syncInputValue($('d-dof-dist'), d.distM);
    syncInputValue($('d-dof-coc'), d.cocMm);

    var hasErr = res.warnings.some(function (w) { return w.level === 'error'; });
    var hasWarn = res.warnings.some(function (w) { return w.level === 'warn'; });
    var statusCls = hasErr ? 'status-err' : (hasWarn ? 'status-warn' : 'status-ok');
    var headline = fmtM(res.nearM) + ' ~ ' + fmtM(res.farM);
    var dofCrit = res.warnings.filter(function (w) { return w.level !== 'info'; });

    setSticky('d-dof-sticky', statusCls, headline, '총 ' + fmtM(res.totalM));

    var card = $('d-dof-result');
    card.className = 'result-card is-fixed readout-dof ' + statusCls;
    card.innerHTML =
      '<div class="readout-top">' +
        '<span class="status-tag ' + (hasErr ? 'tag-err' : (hasWarn ? 'tag-warn' : 'tag-ok')) + '">심도 · ' + d.focalMm + 'mm ' + fmtF(d.fNumber) + (d.crop > 1 ? ' S35' : '') + '</span>' +
        statusPillHtml(hasErr ? '거리 오류' : (hasWarn ? '회절 주의' : '적정'), hasErr ? 'pill-err' : (hasWarn ? 'pill-warn' : 'pill-ok')) +
      '</div>' +
      '<h2 class="result-headline">' + esc(headline) + '</h2>' +
      '<div class="kpi-strip">' +
        '<div class="kpi-cell"><span class="kpi-k">선명 폭</span><span class="kpi-v">' + fmtM(res.totalM) + '</span></div>' +
        '<div class="kpi-cell"><span class="kpi-k">과초점</span><span class="kpi-v">' + fmtM(res.hyperfocalM) + '</span></div>' +
        '<div class="kpi-cell"><span class="kpi-k">최소초점</span><span class="kpi-v">' + res.minFocus.meters.toFixed(2) + ' m</span></div>' +
      '</div>';

    $('d-dof-details').innerHTML = drawerHtml(
      'd-dof-details',
      'd-dof-why',
      '심도 상세 · 주의사항',
      dofCrit.length ? ('주의 ' + dofCrit.length) : '',
      hasErr ? 'is-err' : (hasWarn ? 'is-warn' : ''),
      criticalWarnings(res.warnings) +
      '<p class="result-why" style="margin-top:6px">초점 앞 ' + fmtM(res.inFrontM) + ' / 뒤 ' + fmtM(res.behindM) + ' · 과초점거리(' + fmtM(res.hyperfocalM) + ')에 맞추면 ' + fmtM(res.hyperfocalM / 2) + ' ~ ∞ 선명</p>' +
      infoWarnings(res.warnings),
      'why-drawer'
    );
    pulseReadoutIfChanged('d-dof-result', headline);
    syncVisualMotion();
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
    $('d-fov-min-focus-hint').textContent = '최소 초점거리 ' + res.minFocus.meters.toFixed(2) + 'm (' + res.minFocus.label + ')' +
      (res.maxMag ? ' · 최대배율 ' + res.maxMag.ratioLabel : '');
    syncInputValue($('d-fov-dist'), f.distM);

    var hasErr = res.warnings.some(function (w) { return w.level === 'error'; });
    var hasWarn = res.warnings.some(function (w) { return w.level === 'warn'; });
    var statusCls = hasErr ? 'status-err' : (hasWarn ? 'status-warn' : 'status-ok');
    var headline = res.hDeg.toFixed(1) + '° × ' + res.vDeg.toFixed(1) + '°';

    setSticky('d-fov-sticky', statusCls, headline, fmtM(res.widthM) + ' × ' + fmtM(res.heightM));

    var card = $('d-fov-result');
    card.className = 'result-card is-fixed readout-fov ' + statusCls;
    card.innerHTML =
      '<div class="readout-top">' +
        '<span class="status-tag ' + (hasErr ? 'tag-err' : (hasWarn ? 'tag-warn' : 'tag-info')) + '">' + esc(modeObj.label) + ' · ' + res.aspect + '</span>' +
        statusPillHtml('환산 ' + res.equivFocalMm.toFixed(1).replace(/\.0$/, '') + 'mm', '') +
      '</div>' +
      '<h2 class="result-headline">' + esc(headline) + '</h2>' +
      '<div class="kpi-strip">' +
        '<div class="kpi-cell"><span class="kpi-k">대각 화각</span><span class="kpi-v">' + res.dDeg.toFixed(1) + '°</span></div>' +
        '<div class="kpi-cell"><span class="kpi-k">가로 폭</span><span class="kpi-v">' + fmtM(res.widthM) + '</span></div>' +
        '<div class="kpi-cell"><span class="kpi-k">세로 높이</span><span class="kpi-v">' + fmtM(res.heightM) + '</span></div>' +
      '</div>';

    $('d-fov-details').innerHTML = drawerHtml(
      'd-fov-details',
      'd-fov-why',
      '센서 영역 · 상세',
      '',
      '',
      criticalWarnings(res.warnings) +
      '<p class="result-why">거리 ' + fmtM(f.distM) + ' 기준 · 유효 센서 ' + res.sensorEffW.toFixed(1) + '×' + res.sensorEffH.toFixed(1) + 'mm (' + res.aspect + ')</p>' +
      infoWarnings(res.warnings) +
      '<div class="alert-list">' + alertHtml('alert-info', '액티브 손떨림 보정 사용 시 약간의 추가 크롭이 발생합니다 (gear.json상 정확한 배율 미공개).') + '</div>',
      'why-drawer'
    );
    pulseReadoutIfChanged('d-fov-result', headline);
    syncVisualMotion();
  }

  // ---------- TAB E: 내 장비 ----------
  function renderTabE() {
    var c = GEAR.camera;
    var l = GEAR.lens;
    var f = GEAR.filter;
    var vndMinS = (Math.log(f.vnd_factor[0]) / Math.LN2).toFixed(1);
    var vndMaxS = (Math.log(f.vnd_factor[1]) / Math.LN2).toFixed(1);
    var sources = [
      { label: 'Sony a7C II 스펙 (B&H)', url: c.sensor_mm.src },
      { label: 'Sony a7C II 영상 모드 리뷰', url: c.video_modes_src },
      { label: 'Sony a7C II IBIS 참고', url: c.ibis_stops.src },
      { label: 'Tamron 35-100mm F/2.8 (A078) 공식 스펙', url: l.src }
    ];

    var slogNoteKo = (c.slog3_min_iso.note && /Commonly reported/i.test(c.slog3_min_iso.note))
      ? '33MP 센서군(a7 IV 등) 통상 기준 · 공식 스펙 페이지 미확인'
      : c.slog3_min_iso.note;

    $('e-gear-content').innerHTML =
      '<div class="gear-card">' +
        '<h2 class="panel-title">내 필터 · 촬영 환경</h2>' +
        '<table class="spec-table">' +
          '<tr><th>보유 필터</th><td>' + esc(f.name) + ' (' + f.size_mm + 'mm 일체형)</td></tr>' +
          '<tr><th>가변 ND 범위</th><td>ND' + f.vnd_factor[0] + '~ND' + f.vnd_factor[1] + ' (약 ' + vndMinS + '~' + vndMaxS + '스톱)</td></tr>' +
          '<tr><th>CPL 추가 감광</th><td>약 ' + f.cpl_stops.min + '~' + f.cpl_stops.max + '스톱 (기본 ' + f.cpl_stops.default + '스톱) ' + statusPillHtml('확인 필요', 'pill-warn') + '<div class="hint-line">' + esc(f.cpl_stops.note) + ' · 해와 90° 방향에서 하늘 감광 최대</div></td></tr>' +
          '<tr><th>조명 · 반사판</th><td>' + esc(f.lighting) + '</td></tr>' +
          '<tr><th>주 촬영 · 비중</th><td>인물(인터뷰·포트레이트), 여행·풍경 · 사진≈영상 · 영상은 S-Log3 위주</td></tr>' +
        '</table>' +
      '</div>' +

      '<div class="gear-card">' +
        '<h2 class="panel-title">카메라: ' + esc(c.name) + '</h2>' +
        '<table class="spec-table">' +
          '<tr><th>센서 크기</th><td>' + c.sensor_mm.w + ' × ' + c.sensor_mm.h + ' mm (풀프레임)</td></tr>' +
          '<tr><th>해상도</th><td>' + c.resolution_px.w + ' × ' + c.resolution_px.h + ' px (약 ' + Calc.cameraMegapixels(GEAR) + 'MP)</td></tr>' +
          '<tr><th>사진 ISO</th><td>네이티브 ' + c.iso_photo.native[0] + '~' + c.iso_photo.native[1] + ' / 확장 ' + c.iso_photo.extended[0] + '~' + c.iso_photo.extended[1] + '</td></tr>' +
          '<tr><th>영상 ISO</th><td>네이티브 ' + c.iso_video.native[0] + '~' + c.iso_video.native[1] + ' / 확장 ' + c.iso_video.extended[0] + '~' + c.iso_video.extended[1] + '</td></tr>' +
          '<tr><th>S-Log3 최소 ISO</th><td>' + c.slog3_min_iso.value + ' ' + statusPillHtml('확인 필요', 'pill-warn') + '<div class="hint-line">' + esc(slogNoteKo) + '</div></td></tr>' +
          '<tr><th>셔터 속도</th><td>기계식 ' + c.shutter.mechanical[0] + '~' + c.shutter.mechanical[1] + '초<br>전자식 ' + c.shutter.electronic[0] + '~' + c.shutter.electronic[1] + '초<br>영상 ' + c.shutter.movie[0] + '~' + c.shutter.movie[1] + '초</td></tr>' +
          '<tr><th>영상 크롭</th><td>' + c.video_modes.map(function (m) { return esc(m.name) + ' (' + m.crop.toFixed(1) + '×)'; }).join('<br>') + '</td></tr>' +
          '<tr><th>바디 손떨방(IBIS)</th><td>' + c.ibis_stops.value + ' 스톱</td></tr>' +
          '<tr><th>액티브 보정 크롭</th><td>미공개 (추가 크롭 발생 · 하드코딩 안 함)</td></tr>' +
        '</table>' +
      '</div>' +

      '<div class="gear-card">' +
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

      '<div class="gear-card">' +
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
    if ($('btn-reset-tab')) $('btn-reset-tab').addEventListener('click', resetCurrentTab);
    if ($('btn-save-preset')) $('btn-save-preset').addEventListener('click', saveCurrentUserPreset);
    if ($('toast-undo')) {
      $('toast-undo').addEventListener('click', function () {
        var fn = toastUndoFn;
        hideToast();
        if (fn) fn();
      });
    }
    if ($('home-user-presets')) {
      $('home-user-presets').addEventListener('click', function (ev) {
        var delBtn = ev.target.closest('.user-preset-del');
        if (delBtn) {
          var delId = delBtn.getAttribute('data-del-preset-id');
          var before = readUserPresets();
          var next = before.filter(function (x) { return x.id !== delId; });
          writeUserPresets(next);
          renderHomeUserPresets();
          showToast('프리셋 삭제됨', function () {
            writeUserPresets(before);
            renderHomeUserPresets();
            showToast('프리셋 복원됨');
          });
          return;
        }
        var openBtn = ev.target.closest('.user-preset-open');
        if (!openBtn) return;
        var pid = openBtn.getAttribute('data-user-preset-id');
        var list = readUserPresets();
        var item = null;
        for (var ui = 0; ui < list.length; ui++) {
          if (list[ui].id === pid) { item = list[ui]; break; }
        }
        if (!item) return;
        if (item.patch && item.patch.tabA) Object.assign(state.tabA, item.patch.tabA);
        if (item.patch && item.patch.tabB) Object.assign(state.tabB, item.patch.tabB);
        if (item.patch && item.patch.tabC) Object.assign(state.tabC, item.patch.tabC);
        saveState();
        if (item.view === 'tab-a') renderTabA();
        else if (item.view === 'tab-b') renderTabB();
        else if (item.view === 'tab-c') renderTabC();
        setView(item.view);
        recordLastUsed(item.title);
      });
    }
    window.addEventListener('resize', function () {
      window.requestAnimationFrame(syncVisualMotion);
    });

    $('home-preset-grid').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.preset-card');
      if (!btn) return;
      var pid = btn.getAttribute('data-preset-id');
      var preset = null;
      for (var pIdx = 0; pIdx < Calc.HOME_PRESETS.length; pIdx++) {
        if (Calc.HOME_PRESETS[pIdx].id === pid) {
          preset = Calc.HOME_PRESETS[pIdx];
          break;
        }
      }
      if (!preset) return;
      if (preset.patch.tabA) Object.assign(state.tabA, preset.patch.tabA);
      if (preset.patch.tabB) Object.assign(state.tabB, preset.patch.tabB);
      if (preset.patch.tabC) Object.assign(state.tabC, preset.patch.tabC);
      saveState();
      if (preset.targetTab === 'tab-a') renderTabA();
      else if (preset.targetTab === 'tab-b') renderTabB();
      else if (preset.targetTab === 'tab-c') renderTabC();
      setView(preset.targetTab);
      recordLastUsed(preset.title);
    });

    $('home-last-used').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.resume-card');
      if (!btn) return;
      var view = btn.getAttribute('data-resume-view');
      var sub = btn.getAttribute('data-resume-sub') || '';
      if (!isValidResume(view, sub)) return;
      if (view === 'tab-a') {
        state.tabA.sub = sub;
        if (sub !== 'sun') stopCompass();
        saveState();
        renderTabA();
      } else if (view === 'tab-d') {
        state.tabD.sub = sub;
        saveState();
        renderTabD();
      }
      setView(view);
    });

    window.addEventListener('scroll', onScrollReveal, { passive: true });

    var gotoBtns = document.querySelectorAll('[data-goto]');
    for (var i = 0; i < gotoBtns.length; i++) {
      gotoBtns[i].addEventListener('click', function () {
        var target = this.getAttribute('data-goto');
        var sub = this.getAttribute('data-sub');
        if (target === 'tab-a' && (sub === 'dr' || sub === 'sun' || sub === 'coach')) {
          state.tabA.sub = sub;
          if (sub !== 'sun') stopCompass();
          saveState();
          renderTabA();
        }
        setView(target);
      });
    }

    var navBtns = document.querySelectorAll('.nav-btn');
    for (var j = 0; j < navBtns.length; j++) {
      navBtns[j].addEventListener('click', function () {
        setView(this.getAttribute('data-tab'));
      });
    }

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stopCompass();
    });

    // Tab A subtab & Sun events
    $('a-subtab-bar').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.seg-btn');
      if (!btn) return;
      var nextSub = btn.getAttribute('data-sub');
      state.tabA.sub = nextSub;
      if (nextSub !== 'sun') stopCompass();
      saveState();
      renderTabA();
      recordLastUsed();
      refreshStrips(false);
    });
    $('a-sun-time-chips').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.chip');
      if (!btn) return;
      var preset = btn.getAttribute('data-preset');
      if (preset === 'now') {
        state.tabA.sunMinutes = null;
      } else {
        var parts = getSunDateParts(state.tabA);
        var events = Calc.solarEventsForDate({
          lat: state.tabA.sunLat,
          lon: state.tabA.sunLon,
          year: parts.year,
          month: parts.month,
          day: parts.day,
          tzOffsetMin: state.tabA.sunTzMin
        });
        if (preset === 'morning_golden' && events.sunriseMin !== null) {
          state.tabA.sunMinutes = Math.round(events.sunriseMin + 25);
        } else if (preset === 'noon') {
          state.tabA.sunMinutes = Math.round(events.solarNoonMin);
        } else if (preset === 'evening_golden' && events.sunsetMin !== null) {
          state.tabA.sunMinutes = Math.round(events.sunsetMin - 30);
        } else if (preset === 'blue' && events.sunsetMin !== null) {
          state.tabA.sunMinutes = Math.round(events.sunsetMin + 15);
        }
      }
      saveState();
      renderTabASun();
    });
    $('a-sun-time-range').addEventListener('input', function () {
      state.tabA.sunMinutes = Number(this.value);
      saveState();
      renderTabASun();
    });
    $('a-sun-time-minus').addEventListener('click', function () {
      var cur = getSunDateParts(state.tabA).minutesLocal;
      state.tabA.sunMinutes = ((Math.round(cur) - 30) % 1440 + 1440) % 1440;
      saveState();
      renderTabASun();
    });
    $('a-sun-time-plus').addEventListener('click', function () {
      var cur = getSunDateParts(state.tabA).minutesLocal;
      state.tabA.sunMinutes = (Math.round(cur) + 30) % 1440;
      saveState();
      renderTabASun();
    });
    $('a-sun-date').addEventListener('change', function () {
      state.tabA.sunDate = this.value;
      saveState();
      renderTabASun();
    });
    $('a-sun-date-today').addEventListener('click', function () {
      state.tabA.sunDate = '';
      saveState();
      renderTabASun();
    });
    $('a-sun-date-tomorrow').addEventListener('click', function () {
      var d = new Date();
      d.setDate(d.getDate() + 1);
      var y = d.getFullYear();
      var m = d.getMonth() + 1;
      var day = d.getDate();
      state.tabA.sunDate = y + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
      saveState();
      renderTabASun();
    });
    $('a-sun-gps-btn').addEventListener('click', function () {
      var statusEl = $('a-sun-loc-status');
      if (!navigator.geolocation) {
        if (statusEl) statusEl.textContent = '위치 정보(GPS)를 지원하지 않는 환경입니다. 아래 도시 버튼을 선택하세요.';
        return;
      }
      if (statusEl) statusEl.textContent = '현재 위치(GPS) 확인 중…';
      navigator.geolocation.getCurrentPosition(function (pos) {
        state.tabA.sunLat = Number(pos.coords.latitude.toFixed(4));
        state.tabA.sunLon = Number(pos.coords.longitude.toFixed(4));
        state.tabA.sunTzMin = -new Date().getTimezoneOffset();
        state.tabA.sunCityId = 'gps';
        state.tabA.sunCityName = '현재 위치(GPS)';
        if (statusEl) statusEl.textContent = 'GPS 좌표를 적용했습니다 (' + state.tabA.sunLat + ', ' + state.tabA.sunLon + ').';
        saveState();
        renderTabASun();
      }, function () {
        if (statusEl) statusEl.textContent = '현재 위치를 가져오지 못했습니다 (HTTPS·위치 권한 확인). 아래 도시 버튼을 선택하세요.';
      }, { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 });
    });
    $('a-sun-compass-btn').addEventListener('click', function () {
      if (compassActive) {
        stopCompass();
        renderTabASun();
      } else {
        startCompass();
      }
    });
    function selectSunCity(cityId) {
      var city = null;
      for (var ci = 0; ci < Calc.TRAVEL_CITIES.length; ci++) {
        if (Calc.TRAVEL_CITIES[ci].id === cityId) {
          city = Calc.TRAVEL_CITIES[ci];
          break;
        }
      }
      if (!city) return;
      state.tabA.sunCityId = city.id;
      state.tabA.sunCityName = city.name;
      state.tabA.sunLat = city.lat;
      state.tabA.sunLon = city.lon;
      state.tabA.sunTzMin = city.tzOffsetMin;
      if ($('a-sun-loc-status')) {
        $('a-sun-loc-status').textContent = city.name + ' (' + tzLabel(city.tzOffsetMin) + ')';
      }
      saveState();
      renderTabASun();
    }
    $('a-sun-city-chips').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.chip');
      if (!btn) return;
      selectSunCity(btn.getAttribute('data-city-id'));
    });
    $('a-sun-city-select').addEventListener('change', function () {
      selectSunCity(this.value);
    });
    $('a-sun-lat').addEventListener('input', function () {
      var v = parseFloat(this.value);
      if (isFinite(v) && v >= -89 && v <= 89) {
        state.tabA.sunLat = v;
        state.tabA.sunCityId = 'custom';
        state.tabA.sunCityName = '직접 좌표';
        saveState();
        typingInputEl = this;
        try {
          renderTabASun();
        } finally {
          typingInputEl = null;
        }
      }
    });
    $('a-sun-lat').addEventListener('blur', function () { renderTabASun(); });
    $('a-sun-lon').addEventListener('input', function () {
      var v = parseFloat(this.value);
      if (isFinite(v) && v >= -180 && v <= 180) {
        state.tabA.sunLon = v;
        state.tabA.sunCityId = 'custom';
        state.tabA.sunCityName = '직접 좌표';
        saveState();
        typingInputEl = this;
        try {
          renderTabASun();
        } finally {
          typingInputEl = null;
        }
      }
    });
    $('a-sun-lon').addEventListener('blur', function () { renderTabASun(); });
    $('a-sun-tz').addEventListener('input', function () {
      var v = parseFloat(this.value);
      if (isFinite(v) && v >= -12 && v <= 14) {
        state.tabA.sunTzMin = Math.round(v * 60);
        state.tabA.sunCityId = 'custom';
        state.tabA.sunCityName = '직접 좌표';
        saveState();
        typingInputEl = this;
        try {
          renderTabASun();
        } finally {
          typingInputEl = null;
        }
      }
    });
    $('a-sun-tz').addEventListener('blur', function () { renderTabASun(); });
    $('a-sun-details').addEventListener('click', function (ev) {
      var btn = ev.target.closest('#a-sun-apply-c');
      if (!btn) return;
      var evVal = parseFloat(btn.getAttribute('data-ev'));
      if (isFinite(evVal)) {
        state.tabC.sceneEv = evVal;
        saveState();
        renderTabC();
        setView('tab-c');
        showToast('C탭 밝기를 EV ' + evVal.toFixed(1) + '로 적용함');
      }
    });

    // Tab A Photo Coach events
    $('a-coach-file-btn').addEventListener('click', function () {
      $('a-coach-file').click();
    });
    $('a-coach-file').addEventListener('change', function () {
      if (this.files && this.files[0]) {
        handleCoachFile(this.files[0]);
      }
    });
    $('a-coach-goal-group').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.seg-btn');
      if (!btn) return;
      state.tabA.coachGoal = btn.getAttribute('data-goal');
      saveState();
      renderTabACoach();
    });
    $('a-coach-filter-group').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.chip');
      if (!btn) return;
      state.tabA.coachFilterStops = parseFloat(btn.getAttribute('data-stops'));
      saveState();
      renderTabACoach();
    });
    $('a-coach-look-chips').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.chip');
      if (!btn) return;
      state.tabA.coachLook = btn.getAttribute('data-look');
      saveState();
      renderTabACoach();
    });
    $('a-coach-look-select').addEventListener('change', function () {
      state.tabA.coachLook = this.value;
      saveState();
      renderTabACoach();
    });
    $('a-coach-vprof-group').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.seg-btn');
      if (!btn) return;
      state.tabA.coachVideoProfile = btn.getAttribute('data-val');
      saveState();
      renderTabACoach();
    });
    $('a-coach-vfps-chips').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.chip');
      if (!btn) return;
      state.tabA.coachVideoFps = Number(btn.getAttribute('data-fps'));
      saveState();
      renderTabACoach();
    });
    $('a-coach-man-apply').addEventListener('click', function () {
      if (!lastCoachPhoto) {
        if ($('a-coach-file-status')) $('a-coach-file-status').textContent = '먼저 위 버튼으로 사진 1장을 불러와 주세요.';
        return;
      }
      var ap = parseFloat($('a-coach-man-ap').value);
      var sh = parseFloat($('a-coach-man-sh').value);
      var iso = parseFloat($('a-coach-man-iso').value);
      lastCoachPhoto.exif = Object.assign({}, lastCoachPhoto.exif || {}, {
        found: true,
        fNumber: ap,
        shutterSec: sh,
        shutterLabel: Calc.formatShutter(sh),
        iso: iso
      });
      renderTabACoach();
    });
    $('a-coach-result').addEventListener('click', function (ev) {
      var ctabBtn = ev.target.closest('#a-coach-result-tabs .seg-btn');
      if (ctabBtn) {
        coachResultTab = ctabBtn.getAttribute('data-ctab') === 'video' ? 'video' : 'photo';
        var btns = $('a-coach-result-tabs').querySelectorAll('.seg-btn');
        for (var ci = 0; ci < btns.length; ci++) {
          btns[ci].classList.toggle('active', btns[ci].getAttribute('data-ctab') === coachResultTab);
        }
        if ($('a-coach-pane-photo')) $('a-coach-pane-photo').hidden = (coachResultTab === 'video');
        if ($('a-coach-pane-video')) $('a-coach-pane-video').hidden = (coachResultTab !== 'video');
        syncVisualMotion();
        return;
      }
      var drBtn = ev.target.closest('#a-coach-apply-dr');
      if (drBtn) {
        var diff = parseFloat(drBtn.getAttribute('data-diff'));
        if (isFinite(diff)) {
          state.tabA.presetId = null;
          state.tabA.stopDiff = diff;
          state.tabA.sub = 'dr';
          saveState();
          renderTabA();
          window.scrollTo(0, 0);
          updateStickyStuck(true);
          refreshStrips(false);
          showToast('하늘·인물 명암차 +' + diff.toFixed(1) + '스톱 적용됨');
        }
        return;
      }
      var cBtn = ev.target.closest('#a-coach-apply-c');
      if (cBtn) {
        var evVal = parseFloat(cBtn.getAttribute('data-ev'));
        if (isFinite(evVal)) {
          state.tabC.sceneEv = evVal;
          state.tabC.profile = state.tabA.coachVideoProfile;
          state.tabC.fps = state.tabA.coachVideoFps;
          saveState();
          renderTabC();
          setView('tab-c');
          showToast('C탭 밝기를 EV ' + evVal.toFixed(1) + '로 적용함');
        }
        return;
      }
      var gotoC = ev.target.closest('[data-goto="tab-c"]');
      if (gotoC) {
        setView('tab-c');
      }
    });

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
      var nextSub = Number(btn.getAttribute('data-val'));
      state.tabB.subjectM = nextSub;
      if (!state.tabB.isInf && nextSub >= state.tabB.backgroundM) {
        state.tabB.isInf = true;
        showToast('배경 거리를 ∞로 자동 맞춤');
      }
      saveState();
      renderTabB();
    });
    $('b-subject-input').addEventListener('input', function () {
      var v = parseFloat(this.value);
      if (v > 0) {
        state.tabB.subjectM = v;
        saveState();
        typingInputEl = this;
        try {
          renderTabB();
        } finally {
          typingInputEl = null;
        }
      }
    });
    $('b-subject-input').addEventListener('blur', function () {
      renderTabB();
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
        var nextBg = Number(val);
        state.tabB.isInf = false;
        state.tabB.backgroundM = nextBg;
        if (state.tabB.subjectM >= nextBg) {
          var fallback = nextBg <= 1 ? Math.max(0.3, Number((nextBg / 2).toFixed(1))) : Math.min(2, Number((nextBg / 2).toFixed(1)));
          state.tabB.subjectM = fallback;
          showToast('인물 거리를 ' + fallback + 'm로 자동 맞춤');
        }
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
        typingInputEl = this;
        try {
          renderTabB();
        } finally {
          typingInputEl = null;
        }
      }
    });
    $('b-bg-input').addEventListener('blur', function () {
      renderTabB();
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
        typingInputEl = this;
        try {
          renderTabB();
        } finally {
          typingInputEl = null;
        }
      }
    });
    $('b-coc-input').addEventListener('blur', function () {
      renderTabB();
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
    $('c-cpl-group').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.seg-btn');
      if (!btn) return;
      state.tabC.cplStops = parseFloat(btn.getAttribute('data-val'));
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
      recordLastUsed();
      refreshStrips(false);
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
        typingInputEl = this;
        try {
          renderTabDExp();
        } finally {
          typingInputEl = null;
        }
      }
    });
    $('d-exp-ev').addEventListener('blur', function () {
      renderTabDExp();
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
        typingInputEl = this;
        try {
          renderTabDDof();
        } finally {
          typingInputEl = null;
        }
      }
    });
    $('d-dof-dist').addEventListener('blur', function () {
      renderTabDDof();
    });
    $('d-dof-coc').addEventListener('input', function () {
      var v = parseFloat(this.value);
      if (v >= 0.005) {
        state.tabD.dof.cocMm = v;
        saveState();
        typingInputEl = this;
        try {
          renderTabDDof();
        } finally {
          typingInputEl = null;
        }
      }
    });
    $('d-dof-coc').addEventListener('blur', function () {
      renderTabDDof();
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
        typingInputEl = this;
        try {
          renderTabDFov();
        } finally {
          typingInputEl = null;
        }
      }
    });
    $('d-fov-dist').addEventListener('blur', function () {
      renderTabDFov();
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
  initChipStrips();
  renderAll();
  registerSW();
})();
