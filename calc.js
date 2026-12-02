(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.Calc = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var DEFAULT_GEAR = {
    camera: {
      name: 'Sony a7C II (ILCE-7CM2)',
      sensor_mm: { w: 35.9, h: 23.9, src: 'https://bhphotovideo.com/c/product/1784818-REG/sony_a7c_ii_mirrorless_camera.html' },
      resolution_px: { w: 7008, h: 4672, src: 'https://bhphotovideo.com/c/product/1784818-REG/sony_a7c_ii_mirrorless_camera.html' },
      iso_photo: { native: [100, 51200], extended: [50, 204800], src: 'https://bhphotovideo.com/c/product/1784818-REG/sony_a7c_ii_mirrorless_camera.html' },
      iso_video: { native: [100, 51200], extended: [50, 102400], src: 'https://bhphotovideo.com/c/product/1784818-REG/sony_a7c_ii_mirrorless_camera.html' },
      slog3_min_iso: { value: 800, verified: false, note: 'Commonly reported for this 33MP sensor family (a7 IV); not confirmed from an official spec page' },
      shutter: {
        mechanical: ['1/4000', '30'],
        electronic: ['1/8000', '30'],
        movie: ['1/8000', '1'],
        src: 'https://bhphotovideo.com/c/product/1784818-REG/sony_a7c_ii_mirrorless_camera.html'
      },
      video_modes: [
        { name: '4K 24/25/30p full-width (7K oversampled)', crop: 1.0 },
        { name: '4K 50/60p Super35', crop: 1.5 },
        { name: 'FHD 120p', crop: 1.0 }
      ],
      video_modes_src: 'https://camerahitech.com/2026/11/sony-a7c-ii-review-2026',
      ibis_stops: { value: 7, src: 'https://aperturenotes.com/articles/sony-a7c-ii' },
      active_stabilization_crop: { value: null, verified: false, note: 'Active mode adds a slight crop; exact factor not published here — do not hardcode' }
    },
    lens: {
      name: 'Tamron 35-100mm F/2.8 Di III VXD (A078)',
      focal_mm: [35, 100],
      aperture: { max: 2.8, min: 22, constant: true },
      blades: 9,
      min_focus_m: { '35': 0.22, '100': 0.65, between: 'not published — app must interpolate and label it as an estimate' },
      max_magnification: { '35': '1:3.3', '100': '1:5.9' },
      filter_mm: 67,
      weight_g: 565,
      ois: false,
      src: 'https://tamron.com/global/consumer/lenses/a078/spec.html'
    },
    defaults: {
      coc_mm: 0.03,
      coc_note: 'Standard full-frame circle of confusion; user can change it'
    }
  };

  var APERTURE_STOPS_THIRD = [
    2.8, 3.2, 3.5, 4, 4.5, 5, 5.6, 6.3, 7.1, 8,
    9, 10, 11, 13, 14, 16, 18, 20, 22
  ];

  var SHUTTER_STEPS = [
    { label: '1/8000', sec: 1 / 8000 },
    { label: '1/6400', sec: 1 / 6400 },
    { label: '1/5000', sec: 1 / 5000 },
    { label: '1/4000', sec: 1 / 4000 },
    { label: '1/3200', sec: 1 / 3200 },
    { label: '1/2500', sec: 1 / 2500 },
    { label: '1/2000', sec: 1 / 2000 },
    { label: '1/1600', sec: 1 / 1600 },
    { label: '1/1250', sec: 1 / 1250 },
    { label: '1/1000', sec: 1 / 1000 },
    { label: '1/800', sec: 1 / 800 },
    { label: '1/640', sec: 1 / 640 },
    { label: '1/500', sec: 1 / 500 },
    { label: '1/400', sec: 1 / 400 },
    { label: '1/320', sec: 1 / 320 },
    { label: '1/250', sec: 1 / 250 },
    { label: '1/200', sec: 1 / 200 },
    { label: '1/160', sec: 1 / 160 },
    { label: '1/125', sec: 1 / 125 },
    { label: '1/100', sec: 1 / 100 },
    { label: '1/80', sec: 1 / 80 },
    { label: '1/60', sec: 1 / 60 },
    { label: '1/50', sec: 1 / 50 },
    { label: '1/40', sec: 1 / 40 },
    { label: '1/30', sec: 1 / 30 },
    { label: '1/25', sec: 1 / 25 },
    { label: '1/20', sec: 1 / 20 },
    { label: '1/15', sec: 1 / 15 },
    { label: '1/13', sec: 1 / 13 },
    { label: '1/10', sec: 1 / 10 },
    { label: '1/8', sec: 1 / 8 },
    { label: '1/6', sec: 1 / 6 },
    { label: '1/5', sec: 1 / 5 },
    { label: '1/4', sec: 1 / 4 },
    { label: '1/3', sec: 1 / 3 },
    { label: '0.4"', sec: 0.4 },
    { label: '0.5"', sec: 0.5 },
    { label: '0.6"', sec: 0.6 },
    { label: '0.8"', sec: 0.8 },
    { label: '1"', sec: 1 },
    { label: '1.3"', sec: 1.3 },
    { label: '1.6"', sec: 1.6 },
    { label: '2"', sec: 2 },
    { label: '2.5"', sec: 2.5 },
    { label: '3.2"', sec: 3.2 },
    { label: '4"', sec: 4 },
    { label: '5"', sec: 5 },
    { label: '6"', sec: 6 },
    { label: '8"', sec: 8 },
    { label: '10"', sec: 10 },
    { label: '13"', sec: 13 },
    { label: '15"', sec: 15 },
    { label: '20"', sec: 20 },
    { label: '25"', sec: 25 },
    { label: '30"', sec: 30 }
  ];

  var ISO_STEPS_THIRD = [
    50, 64, 80, 100, 125, 160, 200, 250, 320, 400, 500, 640, 800,
    1000, 1250, 1600, 2000, 2500, 3200, 4000, 5000, 6400, 8000,
    10000, 12800, 16000, 20000, 25600, 32000, 40000, 51200,
    64000, 80000, 102400, 128000, 160000, 204800
  ];

  var ND_FILTERS = [
    { name: 'ND 없음', shortName: '없음', factor: 1, stops: 0 },
    { name: 'ND2', shortName: 'ND2', factor: 2, stops: 1 },
    { name: 'ND4', shortName: 'ND4', factor: 4, stops: 2 },
    { name: 'ND8', shortName: 'ND8', factor: 8, stops: 3 },
    { name: 'ND16', shortName: 'ND16', factor: 16, stops: 4 },
    { name: 'ND32', shortName: 'ND32', factor: 32, stops: 5 },
    { name: 'ND64', shortName: 'ND64', factor: 64, stops: 6 },
    { name: 'ND128', shortName: 'ND128', factor: 128, stops: 7 },
    { name: 'ND256', shortName: 'ND256', factor: 256, stops: 8 },
    { name: 'ND512', shortName: 'ND512', factor: 512, stops: 9 },
    { name: 'ND1000', shortName: 'ND1000', factor: 1000, stops: 10 }
  ];

  var SKY_SCENE_PRESETS = [
    { id: 'sunny_backlight', label: '맑은 날 역광', stopDiff: 5.5, desc: '태양이 인물 뒤에 있어 얼굴이 어둡고 하늘이 매우 밝음' },
    { id: 'sunny_front', label: '맑은 날 순광', stopDiff: 2.0, desc: '햇빛이 인물 정면을 비춰 하늘과 밝기 차이가 적음' },
    { id: 'overcast', label: '흐린 날', stopDiff: 3.0, desc: '구름이 빛을 퍼뜨리지만 흰 하늘은 인물보다 밝음' },
    { id: 'shade_bright_sky', label: '그늘 인물 + 밝은 하늘', stopDiff: 6.0, desc: '인물은 그늘에 있고 배경 하늘은 맑아 명암차가 큼' },
    { id: 'indoor_window', label: '실내 창가 역광', stopDiff: 7.0, desc: '어두운 실내와 밝은 바깥 하늘이 함께 들어오는 극한 상황' }
  ];

  var DR_MODES = {
    photo_raw: {
      id: 'photo_raw',
      label: '사진 (RAW)',
      totalDrLabel: '약 13~14 스톱 (대략 · 장면마다 다름)',
      usableDiffStops: 7.5,
      comfortableDiffStops: 6.0,
      zebra: '100+ (하이라이트 클리핑 경고 · 히스토그램 함께 확인)',
      note: 'RAW는 하이라이트·암부 복원 여유가 가장 넓습니다 (대략 · 장면마다 다름).'
    },
    video_std: {
      id: 'video_std',
      label: '영상 표준 (Rec.709 · S-Cinetone)',
      totalDrLabel: '약 9~10 스톱 (대략 · 장면마다 다름)',
      usableDiffStops: 4.5,
      comfortableDiffStops: 3.5,
      zebra: '하늘 날림 경고 100+ / 인물 피부 확인 70',
      note: '촬영 직후 색감이 좋지만 밝은 하늘 여유가 가장 좁습니다 (대략 · 장면마다 다름).'
    },
    video_slog3: {
      id: 'video_slog3',
      label: '영상 S-Log3',
      totalDrLabel: '약 13+ 스톱 (대략 · 장면마다 다름)',
      usableDiffStops: 6.5,
      comfortableDiffStops: 5.5,
      zebra: '하이라이트 경고 94+ / 인물 피부 확인 45~55',
      note: '표준 영상보다 하늘 여유가 약 2스톱 넓지만 후반 색보정이 필요합니다 (대략 · 장면마다 다름).'
    }
  };

  var EV_SCENE_PRESETS = [
    { id: 'sunny', label: '맑은 대낮', ev: 15, desc: '직사광선 야외 (EV 15)' },
    { id: 'partly_cloudy', label: '약간 흐림 · 구름', ev: 13.5, desc: '얇은 구름 야외 (EV 13~14)' },
    { id: 'overcast_shade', label: '흐림 · 그늘', ev: 12, desc: '완전 흐림 또는 야외 그늘 (EV 12)' },
    { id: 'sunset', label: '해질녘 · 황혼', ev: 10, desc: '일몰 직전·직후 (EV 10)' },
    { id: 'bright_indoor', label: '밝은 실내', ev: 8, desc: '창가·밝은 매장·조명 (EV 8)' },
    { id: 'normal_indoor', label: '일반 실내', ev: 6.5, desc: '가정집·카페 일반 조명 (EV 6~7)' }
  ];

  function getGear(gear) {
    return gear || DEFAULT_GEAR;
  }

  function log2(x) {
    return Math.log(x) / Math.LN2;
  }

  function parseShutter(val) {
    if (typeof val === 'number') {
      return val;
    }
    if (typeof val !== 'string') {
      return NaN;
    }
    var trimmed = val.trim().replace(/"$/, '');
    if (trimmed.indexOf('/') !== -1) {
      var parts = trimmed.split('/');
      var num = parseFloat(parts[0]);
      var den = parseFloat(parts[1]);
      if (!den) return NaN;
      return num / den;
    }
    return parseFloat(trimmed);
  }

  function formatShutter(sec) {
    if (!isFinite(sec) || sec <= 0) return '-';
    if (sec >= 0.35) {
      if (Math.abs(sec - Math.round(sec)) < 0.05) {
        return Math.round(sec) + '초';
      }
      return sec.toFixed(1) + '초';
    }
    var denom = Math.round(1 / sec);
    return '1/' + denom + '초';
  }

  function snapToStep(value, steps, mode) {
    // mode: 'nearest' | 'ceil' | 'floor'
    if (!steps || !steps.length || !isFinite(value)) return null;
    if (mode === 'ceil') {
      for (var i = 0; i < steps.length; i++) {
        if (steps[i] >= value - 1e-9) return steps[i];
      }
      return null;
    }
    if (mode === 'floor') {
      for (var j = steps.length - 1; j >= 0; j--) {
        if (steps[j] <= value + 1e-9) return steps[j];
      }
      return null;
    }
    var best = steps[0];
    var bestDist = Math.abs(Math.log(value / best));
    for (var k = 1; k < steps.length; k++) {
      var d = Math.abs(Math.log(value / steps[k]));
      if (d < bestDist) {
        bestDist = d;
        best = steps[k];
      }
    }
    return best;
  }

  function getIsoStepsForMode(mode, gear) {
    var g = getGear(gear);
    var isoRange = mode === 'movie' ? g.camera.iso_video : g.camera.iso_photo;
    var extMin = isoRange.extended[0];
    var extMax = isoRange.extended[1];
    return ISO_STEPS_THIRD.filter(function (iso) {
      return iso >= extMin && iso <= extMax;
    });
  }

  function getShutterStepsForMode(mode, gear) {
    var g = getGear(gear);
    var key = mode === 'movie' ? 'movie' : (mode === 'photo_elec' ? 'electronic' : 'mechanical');
    var limits = g.camera.shutter[key];
    var fastest = parseShutter(limits[0]);
    var slowest = parseShutter(limits[1]);
    return SHUTTER_STEPS.filter(function (s) {
      return s.sec >= fastest - 1e-9 && s.sec <= slowest + 1e-9;
    });
  }

  function getVideoModeForFps(fps, gear) {
    var g = getGear(gear);
    var modes = g.camera.video_modes || [];
    var re = new RegExp('(^|[^0-9])' + String(fps) + '(?=[/p]|$)');
    for (var i = 0; i < modes.length; i++) {
      if (re.test(modes[i].name)) {
        return modes[i];
      }
    }
    return null;
  }

  function getSuper35Crop(gear) {
    var g = getGear(gear);
    var modes = g.camera.video_modes || [];
    for (var i = 0; i < modes.length; i++) {
      if (modes[i].crop > 1.0) {
        return modes[i].crop;
      }
    }
    return 1.0;
  }

  function effectiveCoc(cocMm, crop, gear) {
    var g = getGear(gear);
    var base = (typeof cocMm === 'number' && cocMm > 0) ? cocMm : g.defaults.coc_mm;
    var cropFactor = (typeof crop === 'number' && crop > 0) ? crop : 1.0;
    return base / cropFactor;
  }

  function parseMagnificationDenom(magStr) {
    if (typeof magStr !== 'string') return NaN;
    var parts = magStr.split(':');
    if (parts.length !== 2) return NaN;
    var num = parseFloat(parts[0]);
    var den = parseFloat(parts[1]);
    if (!(num > 0 && den > 0)) return NaN;
    return den / num;
  }

  function maxMagnificationAt(focalMm, gear) {
    var g = getGear(gear);
    var lens = g.lens;
    var minF = lens.focal_mm[0];
    var maxF = lens.focal_mm[1];
    var magMap = lens.max_magnification || {};
    var wideDen = parseMagnificationDenom(magMap[String(minF)]);
    var teleDen = parseMagnificationDenom(magMap[String(maxF)]);
    if (!isFinite(wideDen) || !isFinite(teleDen)) return null;
    var clamped = Math.max(minF, Math.min(maxF, focalMm));
    var t = (clamped - minF) / (maxF - minF);
    var denom = wideDen + t * (teleDen - wideDen);
    var isEndpoint = Math.abs(focalMm - minF) < 1e-9 || Math.abs(focalMm - maxF) < 1e-9;
    return {
      denom: Number(denom.toFixed(2)),
      ratioLabel: '1:' + denom.toFixed(1),
      isEstimate: !isEndpoint,
      label: isEndpoint ? '공식 스펙' : '추정'
    };
  }

  function snapShutter(sec, steps) {
    var list = steps && steps.length ? steps : SHUTTER_STEPS;
    if (!isFinite(sec) || sec <= 0) return null;
    var best = list[0];
    var bestDist = Math.abs(Math.log(sec / best.sec));
    for (var i = 1; i < list.length; i++) {
      var d = Math.abs(Math.log(sec / list[i].sec));
      if (d < bestDist) {
        bestDist = d;
        best = list[i];
      }
    }
    return best;
  }

  function minFocusDistance(focalMm, gear) {
    var g = getGear(gear);
    var lens = g.lens;
    var minF = lens.focal_mm[0];
    var maxF = lens.focal_mm[1];
    var minAtWide = lens.min_focus_m[String(minF)];
    var minAtTele = lens.min_focus_m[String(maxF)];
    var outOfRange = focalMm < minF || focalMm > maxF;
    var clamped = Math.max(minF, Math.min(maxF, focalMm));
    var t = (clamped - minF) / (maxF - minF);
    var meters = minAtWide + t * (minAtTele - minAtWide);
    var isEndpoint = Math.abs(focalMm - minF) < 1e-9 || Math.abs(focalMm - maxF) < 1e-9;
    var isEstimate = !isEndpoint;
    var label = isEstimate ? '추정' : '공식 스펙';
    var note = outOfRange
      ? '렌즈 초점거리 범위(' + minF + '~' + maxF + 'mm) 밖입니다. 경계값 기준으로 추정했습니다.'
      : isEstimate
        ? '중간 초점거리 최소 초점거리는 미공개이므로 ' + minF + 'mm(' + minAtWide + 'm)~' + maxF + 'mm(' + minAtTele + 'm) 사이를 선형 보간한 추정값입니다.'
        : 'Tamron 공식 스펙 값입니다.';
    return {
      meters: Number(meters.toFixed(4)),
      isEstimate: isEstimate,
      outOfRange: outOfRange,
      label: label,
      note: note
    };
  }

  function hyperfocalDistance(focalMm, fNumber, cocMm) {
    var c = (typeof cocMm === 'number' && cocMm > 0) ? cocMm : DEFAULT_GEAR.defaults.coc_mm;
    if (!(focalMm > 0 && fNumber > 0 && c > 0)) return NaN;
    var hMm = (focalMm * focalMm) / (fNumber * c) + focalMm;
    return hMm / 1000;
  }

  function depthOfField(focalMm, fNumber, distanceM, cocMm, gear, crop) {
    var g = getGear(gear);
    var cropFactor = (typeof crop === 'number' && crop > 0) ? crop : 1.0;
    var baseCoc = (typeof cocMm === 'number' && cocMm > 0) ? cocMm : g.defaults.coc_mm;
    var c = baseCoc / cropFactor;
    var hM = hyperfocalDistance(focalMm, fNumber, c);
    var hMm = hM * 1000;
    var sMm = distanceM * 1000;
    var hMinusF = hMm - focalMm;
    var nearMm = (sMm * hMinusF) / (hMm + sMm - 2 * focalMm);
    var isFarInfinity = sMm >= hMm;
    var farMm = isFarInfinity ? Infinity : (sMm * hMinusF) / (hMm - sMm);
    var nearM = nearMm / 1000;
    var farM = isFarInfinity ? Infinity : farMm / 1000;
    var totalM = isFarInfinity ? Infinity : (farM - nearM);
    var inFrontM = distanceM - nearM;
    var behindM = isFarInfinity ? Infinity : (farM - distanceM);

    var mf = minFocusDistance(focalMm, g);
    var warnings = [];
    if (focalMm < g.lens.focal_mm[0] || focalMm > g.lens.focal_mm[1]) {
      warnings.push({
        level: 'error',
        code: 'FOCAL_OUT_OF_RANGE',
        message: '렌즈 초점거리 범위(' + g.lens.focal_mm[0] + '~' + g.lens.focal_mm[1] + 'mm)를 벗어났습니다.'
      });
    }
    if (fNumber < g.lens.aperture.max || fNumber > g.lens.aperture.min) {
      warnings.push({
        level: 'error',
        code: 'APERTURE_OUT_OF_RANGE',
        message: '렌즈 조리개 범위(f/' + g.lens.aperture.max + '~f/' + g.lens.aperture.min + ')를 벗어났습니다.'
      });
    }
    if (distanceM < mf.meters - 1e-9) {
      warnings.push({
        level: 'error',
        code: 'BELOW_MIN_FOCUS',
        message: '초점거리 ' + focalMm + 'mm의 최소 초점거리 ' + mf.meters.toFixed(2) + 'm(' + mf.label + ')보다 가까워 초점이 맞지 않습니다.'
      });
    }
    if (fNumber > 11 && fNumber <= g.lens.aperture.min) {
      warnings.push({
        level: 'warn',
        code: 'DIFFRACTION',
        message: 'f/11보다 어두워 33MP 센서에서 회절로 살짝 무르게 보일 수 있습니다.'
      });
    }

    return {
      hyperfocalM: hM,
      nearM: nearM,
      farM: farM,
      totalM: totalM,
      inFrontM: inFrontM,
      behindM: behindM,
      isFarInfinity: isFarInfinity,
      crop: cropFactor,
      effectiveCocMm: c,
      minFocus: mf,
      warnings: warnings
    };
  }

  function exactBothSharpFNumber(focalMm, d1Mm, d2Mm, isInfinity, effCoc) {
    if (isInfinity) {
      var denomInf = effCoc * (2 * d1Mm - focalMm);
      if (!(denomInf > 0)) return Infinity;
      return (focalMm * focalMm) / denomInf;
    }
    var sMm = (2 * d1Mm * d2Mm) / (d1Mm + d2Mm);
    if (!(sMm > focalMm)) return Infinity;
    var approxN = (focalMm * focalMm * (d2Mm - d1Mm)) / (2 * effCoc * d1Mm * d2Mm);
    return approxN * (sMm / (sMm - focalMm));
  }

  function solveBothSharp(focalMm, subjectM, backgroundM, cocMm, gear, crop) {
    var g = getGear(gear);
    var cropFactor = (typeof crop === 'number' && crop > 0) ? crop : 1.0;
    var baseCoc = (typeof cocMm === 'number' && cocMm > 0) ? cocMm : g.defaults.coc_mm;
    var c = baseCoc / cropFactor;
    var isInfinity = backgroundM === Infinity || backgroundM === null || backgroundM === 'infinity';
    var warnings = [];
    var alternatives = [];
    var mf = minFocusDistance(focalMm, g);

    if (focalMm < g.lens.focal_mm[0] || focalMm > g.lens.focal_mm[1]) {
      warnings.push({
        level: 'error',
        code: 'FOCAL_OUT_OF_RANGE',
        message: '렌즈 초점거리 범위(' + g.lens.focal_mm[0] + '~' + g.lens.focal_mm[1] + 'mm)를 벗어났습니다.'
      });
    }

    if (!(subjectM > 0)) {
      return {
        valid: false,
        warnings: [{ level: 'error', code: 'INVALID_SUBJECT', message: '인물 거리는 0보다 커야 합니다.' }]
      };
    }

    if (!isInfinity && !(backgroundM > subjectM)) {
      return {
        valid: false,
        warnings: [{ level: 'error', code: 'INVALID_BACKGROUND', message: '배경 거리는 인물 거리보다 멀어야 합니다.' }]
      };
    }

    var d1Mm = subjectM * 1000;
    var d2Mm = isInfinity ? Infinity : backgroundM * 1000;
    var focusM = isInfinity ? (2 * subjectM) : ((2 * subjectM * backgroundM) / (subjectM + backgroundM));
    var requiredFNumber = exactBothSharpFNumber(focalMm, d1Mm, d2Mm, isInfinity, c);

    // Min-focus check based on actual focus distance (focusM) first, then subjectM warning
    if (focusM < mf.meters - 1e-9) {
      warnings.push({
        level: 'error',
        code: 'BELOW_MIN_FOCUS',
        message: '초점 맞출 거리(' + focusM.toFixed(2) + 'm)가 ' + focalMm + 'mm 최소 초점거리 ' + mf.meters.toFixed(2) + 'm(' + mf.label + ')보다 가까워 초점을 맞출 수 없습니다.'
      });
    } else if (subjectM < mf.meters - 1e-9) {
      warnings.push({
        level: 'warn',
        code: 'SUBJECT_CLOSER_THAN_MIN_FOCUS',
        message: '인물 거리(' + subjectM.toFixed(2) + 'm)는 최소 초점거리 ' + mf.meters.toFixed(2) + 'm(' + mf.label + ')보다 가깝지만, 실제 초점(' + focusM.toFixed(2) + 'm)은 가능 범위입니다. 추천 조리개의 심도 안에 인물이 들어오는지 확인하세요.'
      });
    }

    var maxAp = g.lens.aperture.max;
    var minAp = g.lens.aperture.min;
    var achievable = isFinite(requiredFNumber) && requiredFNumber <= minAp + 1e-9;
    var recommendedFNumber = achievable
      ? snapToStep(Math.max(requiredFNumber, maxAp), APERTURE_STOPS_THIRD, 'ceil')
      : null;

    var dofCheck = null;
    if (recommendedFNumber) {
      dofCheck = depthOfField(focalMm, recommendedFNumber, focusM, baseCoc, g, cropFactor);
      // Guarantee recommended aperture's DoF covers [subjectM, backgroundM]
      var idx = APERTURE_STOPS_THIRD.indexOf(recommendedFNumber);
      while (idx !== -1 && idx < APERTURE_STOPS_THIRD.length - 1) {
        var coversNear = dofCheck.nearM <= subjectM + 1e-5;
        var coversFar = isInfinity ? dofCheck.isFarInfinity : (dofCheck.farM >= backgroundM - 1e-5);
        if (coversNear && coversFar) break;
        idx++;
        recommendedFNumber = APERTURE_STOPS_THIRD[idx];
        dofCheck = depthOfField(focalMm, recommendedFNumber, focusM, baseCoc, g, cropFactor);
      }
    }

    var diffractionWarning = requiredFNumber > 11 && achievable;
    if (diffractionWarning) {
      warnings.push({
        level: 'warn',
        code: 'DIFFRACTION',
        message: '필요 조리개(f/' + requiredFNumber.toFixed(1) + ')가 f/11보다 어두워 33MP 센서에서 회절로 약간 무를 수 있습니다.'
      });
    }

    if (!achievable) {
      warnings.push({
        level: 'error',
        code: 'EXCEEDS_MIN_APERTURE',
        message: '이 조건으론 불가 (필요 f/' + (isFinite(requiredFNumber) ? requiredFNumber.toFixed(1) : '∞') + ' > 렌즈 한계 f/' + minAp + ').'
      });

      if (focalMm > g.lens.focal_mm[0]) {
        var wideF = g.lens.focal_mm[0];
        var wideReq = exactBothSharpFNumber(wideF, d1Mm, d2Mm, isInfinity, c);
        alternatives.push(
          wideF + 'mm 광각으로 넓히기 (필요 조리개가 약 f/' + (isFinite(wideReq) ? wideReq.toFixed(1) : '∞') + '로 완화' + (wideReq <= minAp ? ' → 가능!' : '') + ')'
        );
      } else {
        alternatives.push('이미 가장 넓은 ' + g.lens.focal_mm[0] + 'mm입니다 — 거리를 조정해야 합니다.');
      }
      alternatives.push('촬영자가 뒤로 물러나기 (인물과 배경 모두 멀어지면 심도가 급격히 깊어짐)');
      alternatives.push('인물을 배경 쪽으로 옮겨 앞뒤 거리 차이를 줄이기');
      alternatives.push('(사진일 때) a7C II 초점 브라케팅으로 2~3장 찍어 합성하기');
    }

    return {
      valid: true,
      isInfinity: isInfinity,
      crop: cropFactor,
      effectiveCocMm: c,
      focusM: focusM,
      requiredFNumber: requiredFNumber,
      recommendedFNumber: recommendedFNumber,
      achievable: achievable,
      diffractionWarning: diffractionWarning,
      minFocus: mf,
      dofCheck: dofCheck,
      alternatives: alternatives,
      warnings: warnings
    };
  }

  function fieldOfView(focalMm, crop, distanceM, gear, opts) {
    var g = getGear(gear);
    var options = typeof opts === 'string' ? { aspect: opts } : (opts || {});
    var aspect = options.aspect === '16:9' ? '16:9' : '3:2';
    var cropFactor = (typeof crop === 'number' && crop > 0) ? crop : 1.0;
    var w = g.camera.sensor_mm.w / cropFactor;
    var hNative = g.camera.sensor_mm.h / cropFactor;
    var h = aspect === '16:9' ? Math.min(hNative, (w * 9) / 16) : hNative;
    var d = Math.sqrt(w * w + h * h);

    var radToDeg = 180 / Math.PI;
    var hDeg = 2 * Math.atan(w / (2 * focalMm)) * radToDeg;
    var vDeg = 2 * Math.atan(h / (2 * focalMm)) * radToDeg;
    var dDeg = 2 * Math.atan(d / (2 * focalMm)) * radToDeg;

    var dist = (typeof distanceM === 'number' && distanceM > 0) ? distanceM : null;
    var widthM = dist ? (dist * w) / focalMm : null;
    var heightM = dist ? (dist * h) / focalMm : null;

    var mf = minFocusDistance(focalMm, g);
    var maxMag = maxMagnificationAt(focalMm, g);
    var minFocusWidthM = maxMag ? (w * maxMag.denom) / 1000 : null;
    var minFocusHeightM = maxMag ? (h * maxMag.denom) / 1000 : null;
    var warnings = [];

    if (focalMm < g.lens.focal_mm[0] || focalMm > g.lens.focal_mm[1]) {
      warnings.push({
        level: 'error',
        code: 'FOCAL_OUT_OF_RANGE',
        message: '렌즈 초점거리 범위(' + g.lens.focal_mm[0] + '~' + g.lens.focal_mm[1] + 'mm)를 벗어났습니다.'
      });
    }
    if (dist !== null && dist < mf.meters - 1e-9) {
      warnings.push({
        level: 'error',
        code: 'BELOW_MIN_FOCUS',
        message: '피사체 거리(' + dist.toFixed(2) + 'm)가 ' + focalMm + 'mm 최소 초점거리 ' + mf.meters.toFixed(2) + 'm(' + mf.label + ')보다 가까워 초점이 맞지 않습니다.'
      });
    } else if (dist !== null && dist < (focalMm / 1000) * 15) {
      var magNote = maxMag && minFocusWidthM
        ? ' (' + focalMm + 'mm 최소거리 ' + mf.meters.toFixed(2) + 'm·최대배율 ' + maxMag.ratioLabel + '(' + maxMag.label + ') 기준 실폭 약 ' + minFocusWidthM.toFixed(2) + 'm)'
        : '';
      warnings.push({
        level: 'warn',
        code: 'CLOSE_FOCUS_APPROX',
        message: '근거리에서는 배율·초점 브리딩 때문에 원거리 근사식 폭이 실제보다 크게 나옵니다' + magNote + '.'
      });
    }

    return {
      focalMm: focalMm,
      crop: cropFactor,
      aspect: aspect,
      equivFocalMm: focalMm * cropFactor,
      sensorEffW: w,
      sensorEffH: h,
      hDeg: hDeg,
      vDeg: vDeg,
      dDeg: dDeg,
      distanceM: dist,
      widthM: widthM,
      heightM: heightM,
      minFocus: mf,
      maxMag: maxMag,
      minFocusWidthM: minFocusWidthM,
      minFocusHeightM: minFocusHeightM,
      warnings: warnings
    };
  }

  function ndFactorToStops(factor) {
    if (!(factor > 0)) return NaN;
    return log2(factor);
  }

  function stopsToNdFactor(stops) {
    return Math.pow(2, stops);
  }

  function recommendNdFilter(neededStops, gear) {
    var g = getGear(gear);
    var filterMm = g.lens.filter_mm;
    var tol = 0.15;
    if (!(neededStops > tol)) {
      return {
        neededStops: Math.max(0, neededStops),
        filter: ND_FILTERS[0],
        nearestStops: 0,
        residualStops: neededStops,
        exceedsSingleFilter: false,
        vndSuggestion: 'ND 필터 필요 없음',
        stackSuggestion: null
      };
    }
    var maxStops = ND_FILTERS[ND_FILTERS.length - 1].stops;
    var ceiled = Math.ceil(neededStops - tol);
    var clamped = Math.max(1, Math.min(maxStops, ceiled));
    var filter = ND_FILTERS[clamped];
    var residualStops = neededStops - filter.stops;
    var exceedsSingleFilter = neededStops > maxStops + tol;

    var vndSuggestion;
    if (neededStops <= 5) {
      vndSuggestion = filterMm + 'mm 가변 ND (ND2~ND32, 1~5스톱)';
    } else if (neededStops <= 7) {
      vndSuggestion = filterMm + 'mm 가변 ND (ND8~ND128 또는 ND4~ND64, 3~7스톱)';
    } else {
      vndSuggestion = filterMm + 'mm ND64(6스톱) + 가변 ND(2~5스톱) 조합 또는 ND1000';
    }

    var stackSuggestion = null;
    if (neededStops > 6 + tol) {
      var extra = Math.max(1, Math.min(maxStops, Math.ceil(neededStops - 6 - tol)));
      var extraFilter = ND_FILTERS[extra];
      stackSuggestion = 'ND64(6스톱) + ' + extraFilter.name + '(' + extraFilter.stops + '스톱) = ' + (6 + extraFilter.stops) + '스톱';
    }

    return {
      neededStops: neededStops,
      filter: filter,
      nearestStops: filter.stops,
      residualStops: residualStops,
      exceedsSingleFilter: exceedsSingleFilter,
      vndSuggestion: vndSuggestion,
      stackSuggestion: stackSuggestion
    };
  }

  function ev100(fNumber, shutterSec, iso, ndStops) {
    var nd = typeof ndStops === 'number' ? ndStops : 0;
    if (!(fNumber > 0 && shutterSec > 0 && iso > 0)) return NaN;
    return log2((fNumber * fNumber) / shutterSec) - log2(iso / 100) + nd;
  }

  function validateExposure(params, gear) {
    var g = getGear(gear);
    var warnings = [];
    var mode = params.mode || 'photo_mech'; // 'photo_mech' | 'photo_elec' | 'movie'
    var profile = params.profile || 'std'; // 'std' | 'slog3'
    var fNumber = params.fNumber;
    var shutterSec = params.shutterSec;
    var iso = params.iso;
    var fps = params.fps;

    if (typeof fNumber === 'number' && isFinite(fNumber)) {
      if (fNumber < g.lens.aperture.max - 1e-6) {
        warnings.push({
          level: 'error',
          code: 'APERTURE_TOO_WIDE',
          message: '렌즈 최대 개방(f/' + g.lens.aperture.max + ')보다 밝은 조리개는 불가능합니다.'
        });
      } else if (fNumber > g.lens.aperture.min + 1e-6) {
        warnings.push({
          level: 'error',
          code: 'APERTURE_TOO_NARROW',
          message: '렌즈 최소 조리개(f/' + g.lens.aperture.min + ')를 초과합니다.'
        });
      }
    }

    if (typeof shutterSec === 'number' && isFinite(shutterSec)) {
      var shutterKey = mode === 'movie' ? 'movie' : (mode === 'photo_elec' ? 'electronic' : 'mechanical');
      var limits = g.camera.shutter[shutterKey];
      var fastest = parseShutter(limits[0]);
      var slowest = parseShutter(limits[1]);

      if (shutterSec < fastest - 1e-9) {
        if (shutterKey === 'mechanical') {
          warnings.push({
            level: 'error',
            code: 'SHUTTER_EXCEEDS_MECHANICAL',
            message: '기계식 셔터 한계(' + limits[0] + '초)를 초과합니다. 전자 셔터(최대 1/8000초)로 전환하거나 ND 필터를 쓰세요.'
          });
        } else {
          warnings.push({
            level: 'error',
            code: 'SHUTTER_TOO_FAST',
            message: '카메라 셔터 최고 속도(' + limits[0] + '초)를 초과합니다.'
          });
        }
      }
      if (shutterSec > slowest + 1e-9) {
        warnings.push({
          level: 'error',
          code: 'SHUTTER_TOO_SLOW',
          message: mode === 'movie'
            ? '영상 모드 최장 셔터(' + limits[1] + '초)를 초과합니다.'
            : '기본 최장 셔터(' + limits[1] + '초)를 초과합니다 (벌브 모드 필요).'
        });
      }
      if (mode === 'movie' && fps && shutterSec > (1 / fps) + 1e-6) {
        warnings.push({
          level: 'warn',
          code: 'SHUTTER_SLOWER_THAN_FPS',
          message: '셔터가 1/' + fps + '초보다 느려 프레임이 끊겨 보일 수 있습니다.'
        });
      }
    }

    if (typeof iso === 'number' && isFinite(iso)) {
      var isMovie = mode === 'movie';
      var isoRange = isMovie ? g.camera.iso_video : g.camera.iso_photo;
      var natMin = isoRange.native[0];
      var natMax = isoRange.native[1];
      var extMin = isoRange.extended[0];
      var extMax = isoRange.extended[1];

      if (iso < extMin - 1e-6) {
        warnings.push({
          level: 'error',
          code: 'ISO_BELOW_EXTENDED',
          message: 'ISO ' + Math.round(iso) + '는 지원 범위(최저 확장 ISO ' + extMin + ') 미만입니다.'
        });
      } else if (iso < natMin - 1e-6) {
        warnings.push({
          level: 'warn',
          code: isMovie ? 'ISO_VIDEO_BELOW_NATIVE' : 'ISO_PHOTO_BELOW_NATIVE',
          message: isMovie
            ? '영상 네이티브 최소 ISO는 ' + natMin + '입니다. ISO ' + Math.round(iso) + '는 확장 영역이라 하이라이트 손실·일부 영상 모드 미지원에 주의하세요.'
            : '사진 네이티브 최소 ISO는 ' + natMin + '입니다. 확장 저감도(ISO ' + Math.round(iso) + ')는 하이라이트 여유가 줄어듭니다.'
        });
      }

      if (iso > extMax + 1e-6) {
        warnings.push({
          level: 'error',
          code: 'ISO_ABOVE_EXTENDED',
          message: 'ISO ' + Math.round(iso) + '는 ' + (isMovie ? '영상' : '사진') + ' 최대 확장 한계(ISO ' + extMax + ')를 초과합니다.'
        });
      } else if (iso > natMax + 1e-6) {
        warnings.push({
          level: 'warn',
          code: 'ISO_ABOVE_NATIVE',
          message: '네이티브 상한(ISO ' + natMax + ')을 넘은 확장 고감도입니다. 노이즈가 매우 큽니다.'
        });
      } else if (iso > 12800) {
        warnings.push({
          level: 'warn',
          code: 'ISO_HIGH_NOISE',
          message: 'ISO 12800을 초과해 노이즈가 눈에 띕니다. 조명을 보태거나 조리개·셔터를 조정하세요.'
        });
      }

      if (isMovie && profile === 'slog3' && iso < g.camera.slog3_min_iso.value - 1e-6) {
        warnings.push({
          level: 'warn',
          code: 'SLOG3_BELOW_MIN_ISO',
          message: 'S-Log3 최소 ISO는 ' + g.camera.slog3_min_iso.value + '(확인 필요)로 알려져 있습니다. 그 아래에선 로그 특성을 쓰기 어렵습니다.'
        });
      }
    }

    return warnings;
  }

  function solveExposure(opts, gear) {
    var g = getGear(gear);
    var mode = opts.mode || 'photo_mech';
    var profile = opts.profile || 'std';
    var solveFor = opts.solveFor || 'ev';
    var nd = typeof opts.ndStops === 'number' ? opts.ndStops : 0;
    var ev = opts.ev;
    var fNumber = opts.fNumber;
    var shutterSec = opts.shutterSec;
    var iso = opts.iso;

    if (solveFor === 'ev') {
      ev = ev100(fNumber, shutterSec, iso, nd);
    } else if (solveFor === 'aperture') {
      fNumber = Math.sqrt(shutterSec * Math.pow(2, ev + log2(iso / 100) - nd));
    } else if (solveFor === 'shutter') {
      shutterSec = (fNumber * fNumber) / Math.pow(2, ev + log2(iso / 100) - nd);
    } else if (solveFor === 'iso') {
      iso = 100 * Math.pow(2, log2((fNumber * fNumber) / shutterSec) + nd - ev);
    }

    var warnings = validateExposure({
      fNumber: fNumber,
      shutterSec: shutterSec,
      iso: iso,
      mode: mode,
      profile: profile,
      fps: opts.fps
    }, g);

    // Only snap when the solved/target value is actually within hardware limits
    var apInRange = isFinite(fNumber) && fNumber >= g.lens.aperture.max - 1e-6 && fNumber <= g.lens.aperture.min + 1e-6;
    var shutterKey = mode === 'movie' ? 'movie' : (mode === 'photo_elec' ? 'electronic' : 'mechanical');
    var shLimits = g.camera.shutter[shutterKey];
    var shFastest = parseShutter(shLimits[0]);
    var shSlowest = parseShutter(shLimits[1]);
    var shInRange = isFinite(shutterSec) && shutterSec >= shFastest - 1e-9 && shutterSec <= shSlowest + 1e-9;

    var isoRange = mode === 'movie' ? g.camera.iso_video : g.camera.iso_photo;
    var isoInRange = isFinite(iso) && iso >= isoRange.extended[0] - 1e-6 && iso <= isoRange.extended[1] + 1e-6;

    var modeShutterSteps = getShutterStepsForMode(mode, g);
    var modeIsoSteps = getIsoStepsForMode(mode, g);

    return {
      solveFor: solveFor,
      ev: ev,
      fNumber: fNumber,
      shutterSec: shutterSec,
      shutterLabel: formatShutter(shutterSec),
      iso: iso,
      ndStops: nd,
      apertureInRange: apInRange,
      shutterInRange: shInRange,
      isoInRange: isoInRange,
      snappedAperture: apInRange ? snapToStep(fNumber, APERTURE_STOPS_THIRD, 'nearest') : null,
      snappedShutter: shInRange ? snapShutter(shutterSec, modeShutterSteps) : null,
      snappedIso: isoInRange ? snapToStep(iso, modeIsoSteps, 'nearest') : null,
      warnings: warnings
    };
  }

  function videoShutterForFps(fps, shutterAngle) {
    var angle = (typeof shutterAngle === 'number' && shutterAngle > 0) ? shutterAngle : 180;
    var idealSec = angle / (360 * fps);
    var idealDenom = Math.round(1 / idealSec);

    if (Math.abs(angle - 180) < 1e-6) {
      var presets180 = {
        24: { sec: 1 / 50, label: '1/50', note: 'a7C II에는 1/48이 없어 가장 가까운 1/50을 사용합니다 (약 173°).' },
        25: { sec: 1 / 50, label: '1/50', note: '정확한 180° 셔터 규칙입니다.' },
        30: { sec: 1 / 60, label: '1/60', note: '정확한 180° 셔터 규칙입니다.' },
        50: { sec: 1 / 100, label: '1/100', note: '정확한 180° 셔터 규칙입니다.' },
        60: { sec: 1 / 125, label: '1/125', note: '1/120 대신 카메라 기본 스텝 1/125을 사용합니다 (약 173°).' },
        120: { sec: 1 / 250, label: '1/250', note: '1/240 대신 카메라 기본 스텝 1/250을 사용합니다 (약 173°).' }
      };
      if (presets180[fps]) {
        var p = presets180[fps];
        return {
          fps: fps,
          idealSec: idealSec,
          idealDenom: idealDenom,
          shutterSec: p.sec,
          label: p.label,
          actualAngleDeg: fps * p.sec * 360,
          note: p.note
        };
      }
    }

    var snapped = snapShutter(idealSec);
    return {
      fps: fps,
      idealSec: idealSec,
      idealDenom: idealDenom,
      shutterSec: snapped.sec,
      label: snapped.label,
      actualAngleDeg: fps * snapped.sec * 360,
      note: angle + '° 규칙 기준 가장 가까운 카메라 스텝(' + snapped.label + ')입니다.'
    };
  }

  function solveVideoNd(opts, gear) {
    var g = getGear(gear);
    var fps = opts.fps || 24;
    var fNumber = opts.fNumber || 2.8;
    var sceneEv = typeof opts.sceneEv === 'number' ? opts.sceneEv : 15;
    var profile = opts.profile || 'std'; // 'std' | 'slog3'
    var shutterRule = opts.shutterRule || '180'; // '180' | 'custom'
    var shutterInfo = shutterRule === 'custom' && opts.shutterSec
      ? {
          fps: fps,
          idealSec: 1 / (2 * fps),
          idealDenom: 2 * fps,
          shutterSec: opts.shutterSec,
          label: formatShutter(opts.shutterSec).replace(/초$/, ''),
          actualAngleDeg: fps * opts.shutterSec * 360,
          note: '직접 지정한 셔터 속도입니다.'
        }
      : videoShutterForFps(fps, opts.shutterAngle || 180);

    var baseIso = profile === 'slog3' ? g.camera.slog3_min_iso.value : g.camera.iso_video.native[0];
    var evCamAtBase = ev100(fNumber, shutterInfo.shutterSec, baseIso, 0);
    var neededNdStops = sceneEv - evCamAtBase;

    var isBright = neededNdStops > 0.15;
    var ndRec = recommendNdFilter(Math.max(0, neededNdStops), g);

    var videoIsoSteps = getIsoStepsForMode('movie', g);
    var videoMaxExtIso = g.camera.iso_video.extended[1];

    // ISO needed if no ND is used (dark scenes) or after applying recommended ND
    var isoNoNd = 100 * Math.pow(2, log2((fNumber * fNumber) / shutterInfo.shutterSec) - sceneEv);
    var isoWithRecNd = 100 * Math.pow(2, log2((fNumber * fNumber) / shutterInfo.shutterSec) + ndRec.nearestStops - sceneEv);
    var clampedIsoWithNd = Math.max(baseIso, isoWithRecNd);
    var snappedIsoWithNd = clampedIsoWithNd <= videoMaxExtIso + 1e-6
      ? snapToStep(clampedIsoWithNd, videoIsoSteps, 'nearest')
      : null;

    // Fallback aperture if user has limited ND (default: 0 stops / no ND, or user's availableNdStops)
    var availNd = typeof opts.availableNdStops === 'number' ? opts.availableNdStops : 0;
    var fallbackAperture = Math.sqrt(shutterInfo.shutterSec * Math.pow(2, sceneEv + log2(baseIso / 100) - availNd));
    var fallbackApertureSnapped = fallbackAperture <= g.lens.aperture.min
      ? snapToStep(Math.max(g.lens.aperture.max, fallbackAperture), APERTURE_STOPS_THIRD, 'ceil')
      : null;

    var finalIso = isBright ? clampedIsoWithNd : Math.max(baseIso, isoNoNd);
    var isoExceedsLimit = finalIso > videoMaxExtIso + 1e-6;
    var isoFinalSnapped = isoExceedsLimit ? null : snapToStep(finalIso, videoIsoSteps, 'nearest');

    var warnings = validateExposure({
      fNumber: fNumber,
      shutterSec: shutterInfo.shutterSec,
      iso: finalIso,
      mode: 'movie',
      profile: profile,
      fps: fps
    }, g);

    if (isBright && ndRec.residualStops > 0.15) {
      warnings.push({
        level: 'warn',
        code: 'ND_OVEREXPOSED',
        message: ndRec.filter.name + '만으로는 약 +' + ndRec.residualStops.toFixed(1) + '스톱 과노출됩니다. ' +
          (ndRec.stackSuggestion ? ndRec.stackSuggestion + ' 조합을 쓰거나 ' : '') + '조리개를 조이세요.'
      });
    }

    if (profile === 'slog3' && !g.camera.slog3_min_iso.verified) {
      var slogExtraStops = log2(baseIso / g.camera.iso_video.native[0]);
      warnings.push({
        level: 'warn',
        code: 'SLOG3_UNVERIFIED',
        message: 'S-Log3 최소 ISO ' + baseIso + '은 공식 스펙 미확인 값(확인 필요)입니다. ISO ' +
          g.camera.iso_video.native[0] + ' 대비 ND가 ' + slogExtraStops.toFixed(1).replace(/\.0$/, '') + '스톱 더 필요합니다.'
      });
    }

    var videoMode = getVideoModeForFps(fps, g);
    if (videoMode && videoMode.crop > 1.0) {
      var eqMin = (g.lens.focal_mm[0] * videoMode.crop).toFixed(1).replace(/\.0$/, '');
      var eqMax = (g.lens.focal_mm[1] * videoMode.crop).toFixed(1).replace(/\.0$/, '');
      warnings.push({
        level: 'warn',
        code: 'SUPER35_CROP',
        message: videoMode.name + ' 모드는 ' + videoMode.crop + '× 크롭이 적용됩니다 (' +
          g.lens.focal_mm[0] + '~' + g.lens.focal_mm[1] + 'mm → 환산 ' + eqMin + '~' + eqMax + 'mm).'
      });
    }

    return {
      fps: fps,
      profile: profile,
      baseIso: baseIso,
      baseIsoVerified: profile === 'slog3' ? g.camera.slog3_min_iso.verified : true,
      videoMode: videoMode,
      shutter: shutterInfo,
      sceneEv: sceneEv,
      fNumber: fNumber,
      evCamAtBase: evCamAtBase,
      neededNdStops: neededNdStops,
      isBright: isBright,
      nd: ndRec,
      isoNoNd: isoNoNd,
      isoWithRecNd: isoWithRecNd,
      snappedIsoWithNd: snappedIsoWithNd,
      isoFinal: finalIso,
      isoFinalSnapped: isoFinalSnapped,
      isoExceedsLimit: isoExceedsLimit,
      availableNdStops: availNd,
      fallbackAperture: fallbackAperture,
      fallbackApertureSnapped: fallbackApertureSnapped,
      fallbackExceedsLens: fallbackAperture > g.lens.aperture.min,
      warnings: warnings
    };
  }

  function evaluateSkySubject(opts, gear) {
    var g = getGear(gear);
    var stopDiff = typeof opts.stopDiff === 'number' ? opts.stopDiff : 5.5;
    var modeId = opts.mode || 'video_std';
    var mode = DR_MODES[modeId] || DR_MODES.video_std;
    var margin = mode.usableDiffStops - stopDiff;

    var verdict;
    var verdictLabel;
    var summary;
    if (stopDiff <= mode.comfortableDiffStops) {
      verdict = 'fits';
      verdictLabel = '한 장에 담김';
      summary = '하늘과 인물 차이(약 ' + stopDiff.toFixed(1) + '스톱)가 현재 방식의 여유 안에 들어옵니다.';
    } else if (stopDiff <= mode.usableDiffStops) {
      verdict = 'tight';
      verdictLabel = '아슬아슬 · 노출 주의';
      summary = '하늘에 맞춰 약간 어둡게 찍고 인물을 살려야 간신히 함께 담깁니다.';
    } else {
      verdict = 'overflow';
      verdictLabel = '한 장에 안 담김';
      summary = '현재 방식보다 명암차가 약 ' + Math.abs(margin).toFixed(1) + '스톱 더 커서 하늘이 날아가거나 인물이 까맣게 나옵니다.';
    }

    var solutions = [];
    if (verdict !== 'fits') {
      solutions.push({
        order: 1,
        title: '얼굴 기준 노출 + 반사판·보조광',
        detail: '인물 얼굴을 밝게 비춰 하늘과의 밝기 차이 자체를 2~3스톱 줄이는 가장 확실한 방법입니다.'
      });
      solutions.push({
        order: 2,
        title: '촬영 방향·시간대 바꾸기',
        detail: '역광을 측광·순광으로 돌리거나 해가 낮아지는 시간대로 옮기면 명암차가 크게 줄어듭니다.'
      });
      if (modeId === 'photo_raw') {
        solutions.push({
          order: 3,
          title: '노출 브라케팅 (사진 HDR)',
          detail: 'a7C II 브라케팅(±2EV 3장)으로 하늘용·인물용을 따로 찍어 합성하세요.'
        });
      }
      if (modeId === 'video_std') {
        solutions.push({
          order: solutions.length + 1,
          title: 'S-Log3로 전환 (영상)',
          detail: '표준(Rec.709)보다 하이라이트 여유가 약 2스톱(대략) 넓어져 하늘이 덜 날아갑니다.'
        });
      }
      solutions.push({
        order: solutions.length + 1,
        title: g.lens.filter_mm + 'mm 그라데이션 ND(GND) 필터',
        detail: '위쪽 하늘만 2~3스톱 어둡게 눌러 하늘과 인물 밝기를 한 번에 맞춥니다 (Tamron 구경 ' + g.lens.filter_mm + 'mm).'
      });
    }

    var metering;
    var evComp;
    if (verdict === 'fits') {
      metering = '멀티 측광 + 얼굴 우선 측광 ON';
      evComp = '0.0 EV (하늘이 거슬리면 -0.3 EV)';
    } else if (modeId === 'photo_raw') {
      metering = '하이라이트 중점 측광 (하늘 날림 방지)';
      evComp = '-0.7 ~ -1.3 EV (RAW로 인물 암부 복원)';
    } else if (modeId === 'video_slog3') {
      metering = '하이라이트 중점 또는 멀티 + 지브라 94+ 확인';
      evComp = '0.0 ~ +0.7 EV (S-Log3는 암부 노이즈 방지를 위해 살짝 밝게, 단 하늘 94+ 주의)';
    } else {
      metering = '인물 우선: 멀티+얼굴 우선 / 하늘 우선: 하이라이트 중점';
      evComp = '얼굴 우선 시 +0.3~+0.7 EV (하늘 포기) · 하늘 보존 시 -0.7~-1.0 EV (보조광 필요)';
    }

    return {
      stopDiff: stopDiff,
      mode: mode,
      verdict: verdict,
      verdictLabel: verdictLabel,
      marginStops: margin,
      summary: summary,
      drDisclaimer: '모든 다이내믹 레인지 수치는 대략적인 참고값이며 장면·ISO·조명에 따라 달라집니다.',
      solutions: solutions,
      cameraSettings: {
        zebra: mode.zebra,
        metering: metering,
        evComp: evComp
      }
    };
  }

  return {
    DEFAULT_GEAR: DEFAULT_GEAR,
    APERTURE_STOPS_THIRD: APERTURE_STOPS_THIRD,
    SHUTTER_STEPS: SHUTTER_STEPS,
    ISO_STEPS_THIRD: ISO_STEPS_THIRD,
    ND_FILTERS: ND_FILTERS,
    SKY_SCENE_PRESETS: SKY_SCENE_PRESETS,
    DR_MODES: DR_MODES,
    EV_SCENE_PRESETS: EV_SCENE_PRESETS,
    parseShutter: parseShutter,
    formatShutter: formatShutter,
    getIsoStepsForMode: getIsoStepsForMode,
    getShutterStepsForMode: getShutterStepsForMode,
    getVideoModeForFps: getVideoModeForFps,
    getSuper35Crop: getSuper35Crop,
    effectiveCoc: effectiveCoc,
    maxMagnificationAt: maxMagnificationAt,
    snapToStep: snapToStep,
    snapShutter: snapShutter,
    minFocusDistance: minFocusDistance,
    hyperfocalDistance: hyperfocalDistance,
    depthOfField: depthOfField,
    solveBothSharp: solveBothSharp,
    fieldOfView: fieldOfView,
    ndFactorToStops: ndFactorToStops,
    stopsToNdFactor: stopsToNdFactor,
    recommendNdFilter: recommendNdFilter,
    ev100: ev100,
    validateExposure: validateExposure,
    solveExposure: solveExposure,
    videoShutterForFps: videoShutterForFps,
    solveVideoNd: solveVideoNd,
    evaluateSkySubject: evaluateSkySubject
  };
});
