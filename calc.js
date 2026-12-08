(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.Calc = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var DEFAULT_GEAR = {
    "camera": {
      "name": "Sony a7C II (ILCE-7CM2)",
      "sensor_mm": {
        "w": 35.9,
        "h": 23.9,
        "src": "https://bhphotovideo.com/c/product/1784818-REG/sony_a7c_ii_mirrorless_camera.html"
      },
      "resolution_px": {
        "w": 7008,
        "h": 4672,
        "src": "https://bhphotovideo.com/c/product/1784818-REG/sony_a7c_ii_mirrorless_camera.html"
      },
      "iso_photo": {
        "native": [
          100,
          51200
        ],
        "extended": [
          50,
          204800
        ],
        "src": "https://www.sony.co.uk/interchangeable-lens-cameras/products/ilce-7cm2/spec",
        "auto_default": [
          100,
          12800
        ]
      },
      "iso_video": {
        "native": [
          100,
          51200
        ],
        "extended": [
          100,
          102400
        ],
        "auto_default": [
          100,
          12800
        ],
        "src": "https://www.sony.co.uk/interchangeable-lens-cameras/products/ilce-7cm2/spec"
      },
      "slog3_min_iso": {
        "value": 800,
        "verified": false,
        "note": "Commonly reported for this 33MP sensor family (a7 IV); not confirmed from an official spec page"
      },
      "shutter": {
        "mechanical": [
          "1/4000",
          "30"
        ],
        "electronic": [
          "1/8000",
          "30"
        ],
        "movie": [
          "1/8000",
          "1"
        ],
        "src": "https://www.sony.co.uk/interchangeable-lens-cameras/products/ilce-7cm2/spec",
        "bulb": true,
        "flash_sync": "1/160"
      },
      "video_modes": [
        {
          "name": "4K 24/25/30p full-width (7K oversampled)",
          "crop": 1.0
        },
        {
          "name": "4K 50/60p Super35",
          "crop": 1.5
        },
        {
          "name": "FHD 120p",
          "crop": 1.0
        }
      ],
      "video_modes_src": "https://camerahitech.com/2026/11/sony-a7c-ii-review-2026",
      "ibis_stops": {
        "value": 7,
        "cipa": true,
        "note": "CIPA, pitch/yaw, tested with FE 50mm F1.2 GM. Tamron A078 has no OIS, so body IBIS does all stabilization. Movie: Active/Standard/Off.",
        "src": "https://www.sony.co.uk/interchangeable-lens-cameras/products/ilce-7cm2/spec"
      },
      "active_stabilization_crop": {
        "value": null,
        "verified": false,
        "note": "Active mode adds a slight crop; exact factor not published here — do not hardcode"
      },
      "metering_ev": {
        "range": [
          -3,
          20
        ],
        "zones": 1200,
        "src": "https://www.sony.co.uk/interchangeable-lens-cameras/products/ilce-7cm2/spec"
      },
      "af": {
        "low_light_ev": -4,
        "recognition": [
          "Human",
          "Animal",
          "Bird",
          "Insect",
          "Car",
          "Train",
          "Airplane"
        ],
        "movie_extras": [
          "Focus Map",
          "AF Assist",
          "Breathing Compensation"
        ],
        "src": "https://www.sony.co.uk/interchangeable-lens-cameras/products/ilce-7cm2/spec"
      },
      "burst_fps": {
        "value": 10,
        "mode": "Hi+",
        "raw_buffer": 44,
        "src": "https://www.sony.co.uk/interchangeable-lens-cameras/products/ilce-7cm2/spec"
      },
      "clear_image_zoom": {
        "photo": 2.0,
        "movie_4k": 1.5,
        "movie_hd": 2.0,
        "src": "https://www.sony.co.uk/interchangeable-lens-cameras/products/ilce-7cm2/spec"
      },
      "memory_slots": {
        "body": 3,
        "card": 4,
        "note": "Body 1/2/3 per Still/Movie/S&Q mode via mode dial; M1-M4 need a memory card",
        "src": "https://helpguide.sony.net/ilc/2360/v1/en/contents/0413_setting_memory.html"
      },
      "battery": {
        "model": "NP-FZ100",
        "cipa_shots_evf": 530,
        "movie_continuous_min": 165,
        "src": "https://www.sony.co.uk/interchangeable-lens-cameras/products/ilce-7cm2/spec"
      }
    },
    "lens": {
      "name": "Tamron 35-100mm F/2.8 Di III VXD (A078)",
      "focal_mm": [
        35,
        100
      ],
      "aperture": {
        "max": 2.8,
        "min": 22,
        "constant": true
      },
      "blades": 9,
      "min_focus_m": {
        "35": 0.22,
        "100": 0.65,
        "between": "not published — app must interpolate and label it as an estimate"
      },
      "max_magnification": {
        "35": "1:3.3",
        "100": "1:5.9"
      },
      "filter_mm": 67,
      "weight_g": 565,
      "ois": false,
      "src": "https://www.tamron.com/global/consumer/lenses/a078/spec.html",
      "weather_resistant": true,
      "fluorine_coating": true,
      "angle_of_view_deg": [
        63.43,
        24.42
      ],
      "camera_features": [
        "Fast Hybrid AF",
        "Eye AF",
        "Direct Manual Focus (DMF)",
        "In-camera Lens Correction",
        "AF Assist"
      ],
      "lens_utility": "TAMRON Lens Utility (smartphone/PC) for custom functions"
    },
    "filter": {
      "name": "H&Y HD NOVA 가변 ND3-32 + CPL 슬림 (67mm)",
      "size_mm": 67,
      "vnd_factor": [
        3,
        32
      ],
      "combined_with_cpl": true,
      "cpl_stops": {
        "min": 0,
        "max": 0.25,
        "default": 0,
        "verified": true,
        "note": "실측 2026-12-09: 다이얼 1.5에서 맨렌즈 대비 총 1.45±0.25스톱 — 2-in-1 구조라 CPL 감광이 다이얼 눈금에 이미 포함됨. 추가 감광 0으로 계산"
      },
      "lighting": "자연광만 (조명·반사판 없음)",
      "vnd_stops_approx": [
        1.5,
        5
      ],
      "cpl_independent_lock": true,
      "notes": "CPL built into the same magnetic filter, rotated separately with a lock; front element one size larger to reduce vignetting",
      "src": "https://www.cined.com/hy-nova-series-hd-magnetic-variable-nd3-32-cpl-filter-kit-announced/"
    },
    "defaults": {
      "coc_mm": 0.03,
      "coc_note": "Standard full-frame circle of confusion; user can change it"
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
      zebra: '100+ (하이라이트 클리핑 경고 · 히스토그램 함께 확인 · 참고값)',
      note: 'RAW는 하이라이트·암부 복원 여유가 가장 넓습니다 (대략 · 장면마다 다름).'
    },
    video_std: {
      id: 'video_std',
      label: '영상 표준 (Rec.709 · S-Cinetone)',
      totalDrLabel: '약 9~10 스톱 (대략 · 장면마다 다름)',
      usableDiffStops: 4.5,
      comfortableDiffStops: 3.5,
      zebra: '하늘 날림 경고 100+ / 인물 피부 확인 70 (Rec.709 일반 기준 · 참고값)',
      note: '촬영 직후 색감이 좋지만 밝은 하늘 여유가 가장 좁습니다 (대략 · 장면마다 다름).'
    },
    video_slog3: {
      id: 'video_slog3',
      label: '영상 S-Log3',
      totalDrLabel: '약 13+ 스톱 (대략 · 장면마다 다름)',
      usableDiffStops: 6.5,
      comfortableDiffStops: 5.5,
      zebra: '하이라이트 경고 94+ / 인물 피부 45~55 (Sony S-Log3 일반 기준 · 확인 필요 · 장면마다 다름)',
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

  var HOME_PRESETS = [
    {
      id: 'portrait_photo_backlight',
      category: '인물',
      media: 'photo',
      mediaLabel: '사진',
      title: '인물 야외 역광 (RAW)',
      desc: '맑은 날 역광 · 하늘 vs 인물 · CPL 팁',
      targetTab: 'tab-a',
      patch: { tabA: { mode: 'photo_raw', presetId: 'sunny_backlight', stopDiff: 5.5 } }
    },
    {
      id: 'portrait_video_24p',
      category: '인물',
      media: 'video',
      mediaLabel: '영상',
      title: '인물·인터뷰 24p (S-Log3)',
      desc: '대낮 f/2.8 · H&Y VND+CPL 부족 대안 바로 확인',
      targetTab: 'tab-c',
      patch: { tabC: { fps: 24, profile: 'slog3', fNumber: 2.8, sceneEv: 15, shutterRule: '180' } }
    },
    {
      id: 'travel_photo_both_sharp',
      category: '여행·풍경',
      media: 'photo',
      mediaLabel: '사진',
      title: '여행 인물 + 풍경 동시 선명',
      desc: '35mm · 인물 2m + 먼 배경 ∞ · 과초점 풀이',
      targetTab: 'tab-b',
      patch: { tabB: { focalMm: 35, subjectM: 2, backgroundM: 50, isInf: true, crop: 1.0 } }
    },
    {
      id: 'travel_video_sky',
      category: '여행·풍경',
      media: 'video',
      mediaLabel: '영상',
      title: '여행 야외 풍경 (S-Log3)',
      desc: '그늘 인물+밝은 하늘 DR · CPL 90° 활용',
      targetTab: 'tab-a',
      patch: { tabA: { mode: 'video_slog3', presetId: 'shade_bright_sky', stopDiff: 6.0 } }
    }
  ];

  var CREATIVE_LOOK_LIMITS = {
    contrast: [-9, 9],
    highlights: [-9, 9],
    shadows: [-9, 9],
    fade: [0, 9],
    saturation: [-9, 9],
    sharpness: [0, 9],
    sharpnessRange: [1, 5],
    clarity: [0, 9]
  };

  var CREATIVE_LOOKS = [
    { id: 'FL', name: 'FL (필름)', desc: '차분한 하늘·필름 대비 (여행·풍경·스냅 추천)', mono: false },
    { id: 'PT', name: 'PT (인물)', desc: '부드러운 피부톤과 자연스러운 명암 (인물 추천)', mono: false },
    { id: 'ST', name: 'ST (표준)', desc: '균형 잡힌 표준 색감·범용 사용', mono: false },
    { id: 'NT', name: 'NT (뉴트럴)', desc: '채도·대비를 낮춰 후반 보정·역광에 유리', mono: false },
    { id: 'VV', name: 'VV (선명)', desc: '화사한 하늘·녹음·여행 풍경 강조', mono: false },
    { id: 'VV2', name: 'VV2 (맑은 선명)', desc: '밝고 투명한 톤의 선명한 색감', mono: false },
    { id: 'IN', name: 'IN (인스턴트)', desc: '매트하고 빈티지한 스냅 감성', mono: false },
    { id: 'SH', name: 'SH (소프트 하이키)', desc: '밝고 화사한 파스텔 인물·카페', mono: false },
    { id: 'BW', name: 'BW (흑백)', desc: '고전 흑백 톤', mono: true },
    { id: 'SE', name: 'SE (세피아)', desc: '따뜻한 모노톤 세피아', mono: true }
  ];

  var SRGB_TO_LIN_LUT = (function () {
    var lut = [];
    for (var i = 0; i < 256; i++) {
      var v = i / 255;
      lut.push(v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
    }
    return lut;
  })();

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

  function fmtF(n) {
    if (!isFinite(n)) return '-';
    var s = n < 10 ? n.toFixed(1) : Math.round(n).toString();
    return 'f/' + s.replace(/\.0$/, '');
  }

  function fmtStops(n) {
    if (!isFinite(n)) return '-';
    return n.toFixed(1).replace(/\.0$/, '');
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

  function cameraMegapixels(gear) {
    var g = getGear(gear);
    return Math.round((g.camera.resolution_px.w * g.camera.resolution_px.h) / 1e6);
  }

  function diffractionLimitFNumber(gear) {
    var g = getGear(gear);
    if (g.defaults && typeof g.defaults.diffraction_f_limit === 'number' && g.defaults.diffraction_f_limit > 0) {
      return g.defaults.diffraction_f_limit;
    }
    var pitchUm = (g.camera.sensor_mm.w * 1000) / g.camera.resolution_px.w;
    var rawLimit = (3 * pitchUm) / (2.44 * 0.55); // Airy disk ~ 3x pixel pitch (Bayer practical onset)
    var snapped = snapToStep(rawLimit, APERTURE_STOPS_THIRD, 'floor');
    return snapped || Math.round(rawLimit);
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
    var diffLimit = diffractionLimitFNumber(g);
    var mp = cameraMegapixels(g);
    if (fNumber > diffLimit && fNumber <= g.lens.aperture.min) {
      warnings.push({
        level: 'warn',
        code: 'DIFFRACTION',
        message: 'f/' + diffLimit + '보다 어두워 ' + mp + 'MP 센서에서 회절로 살짝 무르게 보일 수 있습니다.'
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

    var diffLimit = diffractionLimitFNumber(g);
    var mp = cameraMegapixels(g);
    var diffractionWarning = achievable && recommendedFNumber !== null && recommendedFNumber > diffLimit;
    if (diffractionWarning) {
      warnings.push({
        level: 'warn',
        code: 'DIFFRACTION',
        message: '추천 조리개(f/' + recommendedFNumber + ')가 f/' + diffLimit + '보다 어두워 ' + mp + 'MP 센서에서 회절로 약간 무를 수 있습니다.'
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
        stackSuggestion: null,
        stackStops: null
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
    var stackStops = null;
    if (neededStops > 6 + tol) {
      var extra = Math.max(1, Math.min(maxStops, Math.ceil(neededStops - 6 - tol)));
      var extraFilter = ND_FILTERS[extra];
      stackStops = 6 + extraFilter.stops;
      stackSuggestion = 'ND64(6스톱) + ' + extraFilter.name + '(' + extraFilter.stops + '스톱) = ' + stackStops + '스톱';
    }

    return {
      neededStops: neededStops,
      filter: filter,
      nearestStops: filter.stops,
      residualStops: residualStops,
      exceedsSingleFilter: exceedsSingleFilter,
      vndSuggestion: vndSuggestion,
      stackSuggestion: stackSuggestion,
      stackStops: stackStops
    };
  }

  function solveMyVnd(neededStops, ctx, gear) {
    var context = ctx || {};
    var g = getGear(gear);
    var f = (g && g.filter) ? g.filter : DEFAULT_GEAR.filter;
    var vndMinFactor = f.vnd_factor[0];
    var vndMaxFactor = f.vnd_factor[1];
    var vndMinStops = log2(vndMinFactor);
    var vndMaxStops = log2(vndMaxFactor);
    var cplMin = f.cpl_stops.min;
    var cplMax = f.cpl_stops.max;
    var cplDefault = f.cpl_stops.default;
    var cplVerified = !!f.cpl_stops.verified;
    var cplStops = (typeof context.cplStops === 'number' && isFinite(context.cplStops) && context.cplStops >= 0)
      ? context.cplStops
      : cplDefault;

    var totalMinStops = vndMinStops + cplStops;
    var totalMaxStops = vndMaxStops + cplStops;
    var tol = 0.15;
    var maxAp = g.lens.aperture.max;
    var minAp = g.lens.aperture.min;
    var videoIsoSteps = getIsoStepsForMode('movie', g);
    var videoMaxExtIso = g.camera.iso_video.extended[1];

    var profile = context.profile || 'std';
    var baseIso = (typeof context.baseIso === 'number' && context.baseIso > 0)
      ? context.baseIso
      : (profile === 'slog3' ? g.camera.slog3_min_iso.value : g.camera.iso_video.native[0]);
    var fNumber = (typeof context.fNumber === 'number' && context.fNumber > 0) ? context.fNumber : maxAp;
    var shutterSec = (typeof context.shutterSec === 'number' && context.shutterSec > 0) ? context.shutterSec : (1 / 50);
    var sceneEv = (typeof context.sceneEv === 'number' && isFinite(context.sceneEv))
      ? context.sceneEv
      : (ev100(fNumber, shutterSec, baseIso, 0) + neededStops);

    var status;
    var dialStops = 0;
    var dialRange = null;
    var effectiveFilterStops = 0;
    var residualStops = neededStops;
    var shortfallStops = 0;
    var shortfallRange = null;
    var compensatedIso = baseIso;
    var compensatedIsoSnapped = baseIso;
    var noFilterAperture = null;
    var noFilterApertureSnapped = null;
    var stopDownAperture = null;
    var stopDownApertureSnapped = null;
    var stopDownApertureRange = null;
    var stopDownExceedsLens = false;
    var stopDownDialStops = null;
    var cplBorderlineNote = null;

    if (!(neededStops > tol)) {
      status = 'none';
      var isoNoNd = 100 * Math.pow(2, log2((fNumber * fNumber) / shutterSec) - sceneEv);
      compensatedIso = Math.max(baseIso, isoNoNd);
      compensatedIsoSnapped = compensatedIso <= videoMaxExtIso + 1e-6
        ? snapToStep(compensatedIso, videoIsoSteps, 'nearest')
        : null;
    } else if (neededStops < totalMinStops - tol) {
      status = 'below_min';
      dialStops = vndMinStops;
      effectiveFilterStops = totalMinStops;
      residualStops = neededStops - totalMinStops;
      compensatedIso = baseIso * Math.pow(2, totalMinStops - neededStops);
      compensatedIsoSnapped = compensatedIso <= videoMaxExtIso + 1e-6
        ? snapToStep(compensatedIso, videoIsoSteps, 'nearest')
        : null;
      noFilterAperture = Math.sqrt(shutterSec * Math.pow(2, sceneEv + log2(baseIso / 100)));
      noFilterApertureSnapped = noFilterAperture <= minAp + 1e-6
        ? snapToStep(Math.max(maxAp, noFilterAperture), APERTURE_STOPS_THIRD, 'ceil')
        : null;
    } else if (neededStops <= totalMaxStops + tol) {
      status = 'in_range';
      dialStops = Math.max(vndMinStops, Math.min(vndMaxStops, neededStops - cplStops));
      dialRange = {
        min: Math.max(vndMinStops, Math.min(vndMaxStops, neededStops - cplMax)),
        max: Math.max(vndMinStops, Math.min(vndMaxStops, neededStops - cplMin))
      };
      effectiveFilterStops = dialStops + cplStops;
      residualStops = neededStops - effectiveFilterStops;
      if (neededStops > vndMaxStops + cplMin + tol) {
        var borderlineAp = Math.sqrt(shutterSec * Math.pow(2, sceneEv + log2(baseIso / 100) - (vndMaxStops + cplMin)));
        var borderlineApSnapped = borderlineAp <= minAp + 1e-6
          ? snapToStep(Math.max(maxAp, borderlineAp), APERTURE_STOPS_THIRD, 'ceil')
          : null;
        if (borderlineApSnapped && borderlineApSnapped > fNumber) {
          cplBorderlineNote = 'CPL 실제 감광량이 ' + cplMin.toFixed(1) + '스톱에 가까우면 VND 최대(ND' + vndMaxFactor + ')에서 조리개를 f/' +
            borderlineApSnapped + '까지 1/3~2/3스톱 조여야 안전합니다.';
        }
      }
    } else {
      status = 'exceeds';
      dialStops = vndMaxStops;
      effectiveFilterStops = totalMaxStops;
      shortfallStops = neededStops - totalMaxStops;
      shortfallRange = {
        min: Math.max(0, neededStops - (vndMaxStops + cplMax)),
        max: Math.max(0, neededStops - (vndMaxStops + cplMin))
      };
      residualStops = shortfallStops;
      stopDownAperture = Math.sqrt(shutterSec * Math.pow(2, sceneEv + log2(baseIso / 100) - totalMaxStops));
      stopDownExceedsLens = stopDownAperture > minAp + 1e-6;
      stopDownApertureSnapped = !stopDownExceedsLens
        ? snapToStep(Math.max(maxAp, stopDownAperture), APERTURE_STOPS_THIRD, 'ceil')
        : null;

      var apAtCplMax = Math.sqrt(shutterSec * Math.pow(2, sceneEv + log2(baseIso / 100) - (vndMaxStops + cplMax)));
      var apAtCplMin = Math.sqrt(shutterSec * Math.pow(2, sceneEv + log2(baseIso / 100) - (vndMaxStops + cplMin)));
      stopDownApertureRange = {
        minSnapped: apAtCplMax <= minAp + 1e-6 ? snapToStep(Math.max(maxAp, apAtCplMax), APERTURE_STOPS_THIRD, 'ceil') : null,
        maxSnapped: apAtCplMin <= minAp + 1e-6 ? snapToStep(Math.max(maxAp, apAtCplMin), APERTURE_STOPS_THIRD, 'ceil') : null
      };

      if (stopDownApertureSnapped) {
        var neededAtStopDown = sceneEv - ev100(stopDownApertureSnapped, shutterSec, baseIso, 0);
        stopDownDialStops = Math.max(vndMinStops, Math.min(vndMaxStops, neededAtStopDown - cplStops));
      } else {
        stopDownDialStops = vndMaxStops;
      }
    }

    var switchToStd = null;
    if (profile === 'slog3' && neededStops > tol) {
      var stdIso = g.camera.iso_video.native[0];
      var savedStops = log2(baseIso / stdIso);
      var stdNeededStops = Math.max(0, neededStops - savedStops);
      var stdFitsVnd = stdNeededStops <= totalMaxStops + tol;
      var stdAperture = Math.sqrt(shutterSec * Math.pow(2, sceneEv + log2(stdIso / 100) - totalMaxStops));
      var stdApertureSnapped = stdAperture <= minAp + 1e-6
        ? snapToStep(Math.max(maxAp, stdAperture), APERTURE_STOPS_THIRD, 'ceil')
        : null;
      var stdDialStops = stdNeededStops <= tol
        ? 0
        : (stdFitsVnd ? Math.max(vndMinStops, Math.min(vndMaxStops, stdNeededStops - cplStops)) : vndMaxStops);
      var stdDialRange = (stdFitsVnd && stdNeededStops > tol)
        ? {
            min: Math.max(vndMinStops, Math.min(vndMaxStops, stdNeededStops - cplMax)),
            max: Math.max(vndMinStops, Math.min(vndMaxStops, stdNeededStops - cplMin))
          }
        : null;
      var stdStopDownDialStops = vndMaxStops;
      if (!stdFitsVnd && stdApertureSnapped) {
        var neededAtStdStopDown = sceneEv - ev100(stdApertureSnapped, shutterSec, stdIso, 0);
        stdStopDownDialStops = Math.max(vndMinStops, Math.min(vndMaxStops, neededAtStdStopDown - cplStops));
      }
      switchToStd = {
        stdIso: stdIso,
        savedStops: savedStops,
        neededStops: stdNeededStops,
        fitsVnd: stdFitsVnd,
        dialStops: stdDialStops,
        dialFactor: Math.pow(2, stdDialStops),
        dialRange: stdDialRange,
        stopDownDialStops: stdStopDownDialStops,
        aperture: stdAperture,
        apertureSnapped: stdApertureSnapped
      };
    }

    var wideMm = g.lens.focal_mm[0];
    var wideAngleCaution = (status === 'exceeds' || (status === 'in_range' && dialStops >= vndMaxStops - 0.5))
      ? (wideMm + 'mm 광각에선 CPL 하늘 얼룩·VND 최대 근처 X자 얼룩을 뷰파인더로 확인하세요.')
      : null;

    return {
      filterName: f.name,
      vndMinFactor: vndMinFactor,
      vndMaxFactor: vndMaxFactor,
      vndMinStops: vndMinStops,
      vndMaxStops: vndMaxStops,
      cplStops: cplStops,
      cplMin: cplMin,
      cplMax: cplMax,
      cplVerified: cplVerified,
      totalMinStops: totalMinStops,
      totalMaxStops: totalMaxStops,
      status: status,
      dialStops: dialStops,
      dialFactor: Math.pow(2, dialStops),
      dialRange: dialRange,
      effectiveFilterStops: effectiveFilterStops,
      residualStops: residualStops,
      shortfallStops: shortfallStops,
      shortfallRange: shortfallRange,
      compensatedIso: compensatedIso,
      compensatedIsoSnapped: compensatedIsoSnapped,
      noFilterAperture: noFilterAperture,
      noFilterApertureSnapped: noFilterApertureSnapped,
      stopDownAperture: stopDownAperture,
      stopDownApertureSnapped: stopDownApertureSnapped,
      stopDownApertureRange: stopDownApertureRange,
      stopDownExceedsLens: stopDownExceedsLens,
      stopDownDialStops: stopDownDialStops,
      stopDownDialFactor: stopDownDialStops !== null ? Math.pow(2, stopDownDialStops) : null,
      cplBorderlineNote: cplBorderlineNote,
      wideAngleCaution: wideAngleCaution,
      switchToStd: switchToStd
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
            message: '기계식 셔터 한계(' + limits[0] + '초)를 초과합니다. 전자 셔터(최대 ' + g.camera.shutter.electronic[0] + '초)로 전환하거나 ND 필터를 쓰세요.'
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

    var baseIso = (typeof opts.baseIso === 'number' && opts.baseIso > 0)
      ? opts.baseIso
      : (profile === 'slog3' ? g.camera.slog3_min_iso.value : g.camera.iso_video.native[0]);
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

    var snappedIsoWithStack = null;
    if (ndRec.stackStops) {
      var isoWithStack = Math.max(
        baseIso,
        100 * Math.pow(2, log2((fNumber * fNumber) / shutterInfo.shutterSec) + ndRec.stackStops - sceneEv)
      );
      snappedIsoWithStack = isoWithStack <= videoMaxExtIso + 1e-6
        ? snapToStep(isoWithStack, videoIsoSteps, 'nearest')
        : null;
    }

    var myVnd = solveMyVnd(neededNdStops, {
      fNumber: fNumber,
      shutterSec: shutterInfo.shutterSec,
      sceneEv: sceneEv,
      profile: profile,
      baseIso: baseIso,
      cplStops: opts.cplStops
    }, g);

    // Fallback aperture if user has limited ND (default: 0 stops / no ND, or user's availableNdStops)
    var availNd = typeof opts.availableNdStops === 'number' ? opts.availableNdStops : 0;
    var fallbackAperture = Math.sqrt(shutterInfo.shutterSec * Math.pow(2, sceneEv + log2(baseIso / 100) - availNd));
    var fallbackApertureSnapped = fallbackAperture <= g.lens.aperture.min
      ? snapToStep(Math.max(g.lens.aperture.max, fallbackAperture), APERTURE_STOPS_THIRD, 'ceil')
      : null;

    var finalIso;
    if (myVnd.status === 'none') {
      finalIso = myVnd.compensatedIso;
    } else if (myVnd.status === 'below_min') {
      finalIso = myVnd.compensatedIso <= 12800 ? myVnd.compensatedIso : baseIso;
    } else {
      finalIso = baseIso;
    }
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

    if (myVnd.status === 'exceeds') {
      warnings.push({
        level: myVnd.stopDownExceedsLens ? 'error' : 'warn',
        code: 'VND_EXCEEDS_RANGE',
        message: '보유 ' + myVnd.filterName + ' 최대(' + myVnd.totalMaxStops.toFixed(1) + '스톱 추정)보다 약 ' +
          myVnd.shortfallStops.toFixed(1) + '스톱 더 깎아야 합니다. ' +
          (myVnd.stopDownExceedsLens
            ? 'f/' + g.lens.aperture.min + '까지 조여도 부족합니다.'
            : 'VND 약 ' + myVnd.stopDownDialStops.toFixed(1) + '스톱 + 조리개를 f/' + myVnd.stopDownApertureSnapped + '까지 조이세요.') +
          (myVnd.switchToStd
            ? ' 또는 S-Cinetone(ISO ' + g.camera.iso_video.native[0] + ')으로 바꾸면 ' +
              myVnd.switchToStd.savedStops.toFixed(0) + '스톱 여유가 생깁니다.'
            : '')
      });
    } else if (myVnd.status === 'below_min' && myVnd.compensatedIso > 12800) {
      warnings.push({
        level: 'warn',
        code: 'VND_BELOW_MIN_HIGH_ISO',
        message: 'VND 최소(ND' + myVnd.vndMinFactor + ')+CPL을 끼우면 ISO가 ' +
          Math.round(myVnd.compensatedIso) + '까지 올라갑니다. 필터를 빼고 촬영하는 편이 깨끗합니다.'
      });
    }

    if (isBright && ndRec.residualStops > 0.15) {
      warnings.push({
        level: 'info',
        code: 'ND_OVEREXPOSED',
        message: '[고정 ND 참고] ' + ndRec.filter.name + '만으로는 약 +' + ndRec.residualStops.toFixed(1) + '스톱 과노출됩니다. ' +
          (ndRec.stackSuggestion ? ndRec.stackSuggestion + ' 조합을 쓰거나 ' : '') + '조리개를 조이세요.'
      });
    }

    if (profile === 'slog3' && !g.camera.slog3_min_iso.verified) {
      var slogExtraStops = log2(baseIso / g.camera.iso_video.native[0]);
      warnings.push({
        level: 'info',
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
        level: 'info',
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
      myVnd: myVnd,
      isoNoNd: isoNoNd,
      isoWithRecNd: isoWithRecNd,
      snappedIsoWithNd: snappedIsoWithNd,
      snappedIsoWithStack: snappedIsoWithStack,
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
    var f = (g && g.filter) ? g.filter : DEFAULT_GEAR.filter;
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
        id: 'direction_time',
        optional: false,
        title: '촬영 방향·시간대 바꾸기',
        detail: '조명·반사판이 없는 자연광 환경에서는 빛 방향을 바꾸는 게 가장 효과적입니다. 역광을 측광·순광으로 돌리거나 해가 낮은 시간대(골든아워)로 옮겨 하늘과 인물의 밝기 차이를 줄이세요.'
      });
      solutions.push({
        order: 2,
        id: 'expose_face',
        optional: false,
        title: '노출을 얼굴에 맞추기',
        detail: '한 장에 다 안 담길 때는 인물 표정·피부가 우선입니다. 멀티+얼굴 우선 측광으로 얼굴을 적정 노출에 맞추고, 줌(70~100mm)이나 각도로 밝은 하늘 면적을 줄이세요.'
      });
      if (modeId === 'video_std') {
        solutions.push({
          order: 3,
          id: 'slog3_dr',
          optional: false,
          title: 'S-Log3로 전환해 다이내믹 레인지 확보',
          detail: '표준(S-Cinetone·Rec.709)보다 하이라이트 여유가 약 2스톱(대략) 넓어져 하늘이 덜 날아갑니다. (S-Log3 최소 ISO ' + g.camera.slog3_min_iso.value + ' 확인필요 → 대낮엔 C탭에서 VND·조리개 확인)'
        });
      } else if (modeId === 'video_slog3') {
        solutions.push({
          order: 3,
          id: 'slog3_dr',
          optional: false,
          title: 'S-Log3 다이내믹 레인지 최대 활용',
          detail: '이미 S-Log3 모드입니다. 하늘에 지브라 94+(일반 기준)가 뜨지 않는 한도까지 살짝 밝게 찍고 후반 색보정에서 하이라이트를 내리세요.'
        });
      } else {
        solutions.push({
          order: 3,
          id: 'bracketing',
          optional: false,
          title: '노출 브라케팅 (사진 HDR 합성)',
          detail: 'a7C II 브라케팅(±2EV 3장)으로 하늘용·인물용을 나눠 찍어 후반 합성하면 조명 없이도 둘 다 살릴 수 있습니다.'
        });
      }
      solutions.push({
        order: solutions.length + 1,
        id: 'cpl_sky',
        optional: false,
        title: '보유 CPL 필터로 하늘 어둡게 하기 (해와 90° 방향)',
        detail: f.name + '의 CPL 링을 돌려 파란 하늘을 어둡게 누르면 하늘 날아감을 줄일 수 있습니다. 태양과 90° 방향(측광)에서 효과가 가장 크며, 정역광·흐린 날에는 효과가 약합니다 (편광된 하늘만 추가로 어두워지고, 전체 감광은 VND 다이얼 눈금에 이미 포함). ' + g.lens.focal_mm[0] + 'mm 광각에선 하늘이 고르지 않게 어두워질 수 있어 얼룩을 확인하세요.'
      });
      solutions.push({
        order: solutions.length + 1,
        id: 'optional_reflector',
        optional: true,
        title: '있으면 좋음: 반사판·흰 벽 반사광',
        detail: '현재 장비에 조명·반사판은 없지만, 주변에 밝은 벽면이나 흰 바닥이 있으면 얼굴 쪽 반사광으로 활용해 명암차를 1~2스톱 줄일 수 있습니다 (추후 휴대용 반사판이 있으면 유리).'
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
      metering = '하이라이트 중점 또는 멀티 + 지브라 94+(일반 기준) 확인';
      evComp = '0.0 ~ +0.7 EV (S-Log3는 암부 노이즈 방지를 위해 살짝 밝게, 단 하늘 94+(일반 기준) 주의)';
    } else {
      metering = '인물 우선: 멀티+얼굴 우선 / 하늘 우선: 하이라이트 중점';
      evComp = '얼굴 우선 시 +0.3~+0.7 EV (하늘 포기) · 하늘 보존 시 -0.7~-1.0 EV (얼굴 어두움 → S-Log3 전환·방향 변경 권장)';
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

  function formatTabCDisplay(res, gear) {
    var g = getGear(gear);
    var vnd = res.myVnd;
    var maxVideoIso = g.camera.iso_video.extended[1];
    var vndMaxStopsStr = fmtStops(vnd.vndMaxStops);

    var visibleWarnings = [];
    var fixedNdWarnings = [];
    for (var i = 0; i < res.warnings.length; i++) {
      if (res.warnings[i].code === 'ND_OVEREXPOSED') {
        fixedNdWarnings.push(res.warnings[i]);
      } else {
        visibleWarnings.push(res.warnings[i]);
      }
    }

    var hasErr = visibleWarnings.some(function (w) { return w.level === 'error'; }) ||
      (vnd.status === 'exceeds' && vnd.stopDownExceedsLens) ||
      res.isoExceedsLimit;
    var hasWarn = visibleWarnings.some(function (w) { return w.level === 'warn'; }) ||
      (vnd.status === 'exceeds' && !vnd.stopDownExceedsLens);
    var statusCls = hasErr ? 'status-err' : (hasWarn ? 'status-warn' : 'status-ok');
    var tagCls = hasErr ? 'tag-err' : (hasWarn ? 'tag-warn' : 'tag-ok');
    var stickySub = res.shutter.label + ' · EV' + fmtStops(res.sceneEv);

    var headline;
    var stickyText;
    var why;
    var vndVal;
    var vndSub;
    var isoValText;
    var isoSub;
    var m1Desc = null;
    var m2Desc = null;

    if (vnd.status === 'none') {
      if (res.isoExceedsLimit) {
        headline = res.shutter.label + '초 · ISO 한계 초과 (최대 ' + maxVideoIso + ')';
        stickyText = '불가 · ISO 한계 초과';
        why = 'EV ' + res.sceneEv.toFixed(1) + '는 영상 최대 확장 ISO ' + maxVideoIso + '을 넘습니다 (필요 약 ISO ' + Math.round(res.isoFinal) + ').';
        vndVal = '필터 빼기';
        vndSub = 'ND 불필요 (어두운 장면)';
        isoValText = '한계 초과';
        isoSub = '필요 ISO ' + Math.round(res.isoFinal) + ' > 영상 상한 ' + maxVideoIso;
      } else {
        headline = res.shutter.label + '초 · 필터 빼기 · ISO ' + vnd.compensatedIsoSnapped;
        stickyText = '필터 빼기 · ISO ' + vnd.compensatedIsoSnapped;
        why = '어두운 장면(EV ' + res.sceneEv.toFixed(1) + ')이라 H&Y VND+CPL을 빼고 ISO를 올려 노출을 맞춥니다.';
        vndVal = '필터 빼기';
        vndSub = 'VND 최소보다 빛이 적음';
        isoValText = 'ISO ' + vnd.compensatedIsoSnapped;
        isoSub = '계산값 ISO ' + Math.round(vnd.compensatedIso) + (vnd.compensatedIso > 12800 ? ' (노이즈 주의)' : ' (적정 범위)');
      }
    } else if (vnd.status === 'below_min') {
      if (vnd.compensatedIsoSnapped && vnd.compensatedIso <= 12800) {
        headline = res.shutter.label + '초 · VND 최소(ND' + vnd.vndMinFactor + ') · ISO ' + vnd.compensatedIsoSnapped;
        stickyText = 'VND 최소 · ISO ' + vnd.compensatedIsoSnapped;
        why = '필요 감광(' + res.neededNdStops.toFixed(1) + '스톱)이 H&Y 최소(ND' + vnd.vndMinFactor + '+CPL 약 ' + vnd.totalMinStops.toFixed(1) + '스톱)보다 적어 ISO를 올리거나 필터를 빼고 조리개를 조이세요.';
        vndVal = 'ND' + vnd.vndMinFactor + ' 최소';
        vndSub = 'CPL 포함 약 ' + vnd.totalMinStops.toFixed(1) + '스톱 (확인필요)';
        isoValText = 'ISO ' + vnd.compensatedIsoSnapped;
        isoSub = vnd.noFilterApertureSnapped ? '또는 필터 빼고 ' + fmtF(vnd.noFilterApertureSnapped) : 'ISO 보정 적용';
      } else {
        var nfText = vnd.noFilterApertureSnapped ? fmtF(vnd.noFilterApertureSnapped) : '조리개 조이기';
        headline = res.shutter.label + '초 · 필터 빼고 ' + nfText;
        stickyText = '필터 빼기 · ' + nfText;
        why = 'VND 최소(ND' + vnd.vndMinFactor + '+CPL)를 쓰면 ISO가 ' + Math.round(vnd.compensatedIso) + '까지 올라가므로 필터를 빼고 조리개로 맞추는 편이 낫습니다.';
        vndVal = '필터 빼기 권장';
        vndSub = '최소 장착 시 ISO ' + Math.round(vnd.compensatedIso);
        isoValText = 'ISO ' + res.baseIso;
        isoSub = '필터 없이 ' + nfText;
      }
    } else if (vnd.status === 'in_range') {
      var vndFactorLbl = 'ND' + Math.round(vnd.dialFactor);
      headline = res.shutter.label + '초 · VND ' + vnd.dialStops.toFixed(1) + '스톱 (≈' + vndFactorLbl + ') · ISO ' + res.baseIso;
      stickyText = 'VND ' + vnd.dialStops.toFixed(1) + ' · ISO ' + res.baseIso;
      why = 'EV ' + res.sceneEv.toFixed(1) + '에서 ' + fmtF(res.fNumber) + '·' + res.shutter.label + '·ISO ' + res.baseIso +
        ' 기준 총 ' + res.neededNdStops.toFixed(1) + '스톱 필요' + (vnd.cplStops > 0.05 ? ' (CPL 약 ' + vnd.cplStops.toFixed(2).replace(/0$/, '') + '스톱 포함).' : '.');
      vndVal = vnd.dialStops.toFixed(1) + '스톱 (≈' + vndFactorLbl + ')';
      vndSub = '다이얼 ' + vnd.dialRange.min.toFixed(1) + '~' + vnd.dialRange.max.toFixed(1) + '스톱 (CPL ' + vnd.cplMin + '~' + vnd.cplMax + ' 추정)';
      isoValText = 'ISO ' + res.baseIso;
      isoSub = 'H&Y VND+CPL 범위 안 적정 노출';
    } else {
      var apText = vnd.stopDownExceedsLens ? '한계 초과' : fmtF(vnd.stopDownApertureSnapped);
      why = '총 ' + res.neededNdStops.toFixed(1) + '스톱이 필요하지만 H&Y VND+CPL 최대는 약 ' +
        vnd.totalMaxStops.toFixed(1) + '스톱이라 약 ' + vnd.shortfallStops.toFixed(1) + '스톱 부족합니다.';

      if (vnd.stopDownExceedsLens) {
        headline = res.shutter.label + '초 · VND 최대(ND' + vnd.vndMaxFactor + ') + f/' + g.lens.aperture.min + ' 초과';
        stickyText = '불가 · f/' + g.lens.aperture.min + ' 초과';
        vndVal = '최대 ND' + vnd.vndMaxFactor + ' (' + vndMaxStopsStr + '스톱)';
        vndSub = 'CPL 합산 약 ' + vnd.totalMaxStops.toFixed(1) + '스톱 (약 ' + vnd.shortfallStops.toFixed(1) + '스톱 부족)';
        isoValText = 'ISO ' + res.baseIso;
        isoSub = '필요 ' + fmtF(vnd.stopDownAperture);
        m1Desc = 'VND 최대(ND' + vnd.vndMaxFactor + ', ' + vndMaxStopsStr + '스톱)에서 f/' + g.lens.aperture.min +
          '까지 조여도 과노출(필요 ' + fmtF(vnd.stopDownAperture) + ')됩니다. 아래 방법 2 또는 추가 ND가 필요합니다.';
      } else {
        var sdStops = vnd.stopDownDialStops;
        var sdFactorLbl = 'ND' + Math.round(vnd.stopDownDialFactor || Math.pow(2, sdStops));
        var isAtMax = sdStops >= vnd.vndMaxStops - 0.05;
        var isNearMax = !isAtMax && sdStops >= vnd.vndMaxStops - 0.35;
        var dialPhrase = isAtMax
          ? ('최대 ND' + vnd.vndMaxFactor + ' (' + vndMaxStopsStr + '스톱)')
          : ('약 ' + sdStops.toFixed(1) + '스톱 (≈' + sdFactorLbl + (isNearMax ? ' · 최대 직전' : '') + ')');
        headline = res.shutter.label + '초 · VND ' + (isAtMax ? ('최대(ND' + vnd.vndMaxFactor + ')') : ('약 ' + sdStops.toFixed(1) + '스톱')) + ' + ' + apText;
        stickyText = 'VND ' + sdStops.toFixed(1) + ' · ' + apText;
        vndVal = dialPhrase;
        vndSub = '최대 ND' + vnd.vndMaxFactor + '(' + vndMaxStopsStr + '스톱)+CPL 약 ' + vnd.totalMaxStops.toFixed(1) +
          '스톱 (' + fmtF(res.fNumber) + ' 대비 ' + vnd.shortfallStops.toFixed(1) + '스톱 부족)';
        isoValText = 'ISO ' + res.baseIso + ' · ' + apText;
        isoSub = (vnd.stopDownApertureRange && vnd.stopDownApertureRange.minSnapped && vnd.stopDownApertureRange.maxSnapped)
          ? ('CPL 오차 시 f/' + vnd.stopDownApertureRange.minSnapped + '~f/' + vnd.stopDownApertureRange.maxSnapped)
          : ('필요 ' + fmtF(vnd.stopDownAperture));
        m1Desc = 'VND ' + dialPhrase + ' + 조리개를 ' + apText + '까지 조이세요' +
          ((vnd.stopDownApertureRange && vnd.stopDownApertureRange.minSnapped && vnd.stopDownApertureRange.maxSnapped)
            ? ' (CPL 감광량에 따라 f/' + vnd.stopDownApertureRange.minSnapped + '~f/' + vnd.stopDownApertureRange.maxSnapped + ' · 배경 흐림 줄어듦)'
            : ' (배경 흐림 줄어듦)') + '.';
      }

      if (vnd.switchToStd) {
        if (vnd.switchToStd.fitsVnd) {
          var sDial = vnd.switchToStd.dialStops;
          var sFactorLbl = 'ND' + Math.round(vnd.switchToStd.dialFactor);
          var sAtMax = sDial >= vnd.vndMaxStops - 0.05;
          var sDialPhrase = sDial <= 0.15
            ? '필터 없이'
            : (sAtMax
              ? ('VND 약 ' + sDial.toFixed(1) + '스톱(≈' + sFactorLbl + ' · 최대)')
              : ('VND 약 ' + sDial.toFixed(1) + '스톱(≈' + sFactorLbl + ')'));
          m2Desc = 'S-Cinetone(ISO ' + vnd.switchToStd.stdIso + ')으로 바꾸면 ' + vnd.switchToStd.savedStops.toFixed(0) + '스톱 여유 → 필요 ' +
            vnd.switchToStd.neededStops.toFixed(1) + '스톱! ' + sDialPhrase + ' · ISO ' + vnd.switchToStd.stdIso + '으로 ' + fmtF(res.fNumber) +
            (sAtMax && vnd.switchToStd.apertureSnapped && vnd.switchToStd.apertureSnapped > res.fNumber ? ' (~' + fmtF(vnd.switchToStd.apertureSnapped) + ')' : '') + ' 촬영 가능';
        } else {
          var sAp = vnd.switchToStd.apertureSnapped ? fmtF(vnd.switchToStd.apertureSnapped) : fmtF(vnd.switchToStd.aperture);
          m2Desc = 'S-Cinetone(ISO ' + vnd.switchToStd.stdIso + ')으로 바꾸면 ' + vnd.switchToStd.savedStops.toFixed(0) +
            '스톱 여유 → VND 약 ' + vnd.switchToStd.stopDownDialStops.toFixed(1) + '스톱 + ' + sAp + '까지 조리개 부담이 크게 줄어듭니다.';
        }
      }
    }

    return {
      statusCls: statusCls,
      tagCls: tagCls,
      headline: headline,
      stickyText: stickyText,
      stickySub: stickySub,
      why: why,
      vndVal: vndVal,
      vndSub: vndSub,
      isoValText: isoValText,
      isoSub: isoSub,
      m1Desc: m1Desc,
      m2Desc: m2Desc,
      cplBorderlineNote: vnd.cplBorderlineNote,
      wideAngleCaution: vnd.wideAngleCaution,
      visibleWarnings: visibleWarnings,
      fixedNdWarnings: fixedNdWarnings
    };
  }

  function formatTabDExpDisplay(res, opts) {
    var options = opts || {};
    var hasErr = res.warnings.some(function (w) { return w.level === 'error'; });
    var hasWarn = res.warnings.some(function (w) { return w.level === 'warn'; });
    var statusCls = hasErr ? 'status-err' : (hasWarn ? 'status-warn' : 'status-ok');
    var tagCls = hasErr ? 'tag-err' : (hasWarn ? 'tag-warn' : 'tag-ok');
    var moviePrefix = (options.mode === 'movie' && options.fps) ? (options.fps + 'p · ') : '';

    var headline;
    var why;
    var stickyText;
    var stickySub;

    if (res.solveFor === 'ev') {
      headline = 'EV100 = ' + res.ev.toFixed(2);
      why = fmtF(res.fNumber) + ' · ' + res.shutterLabel + ' · ISO ' + res.iso + (res.ndStops ? ' · ND ' + res.ndStops + '스톱' : '') + ' 기준 장면 밝기입니다.';
      stickyText = 'EV100 = ' + res.ev.toFixed(2);
      stickySub = (options.mode === 'movie' && options.fps) ? (options.fps + 'p') : '';
    } else if (res.solveFor === 'aperture') {
      headline = '필요 조리개 ' + fmtF(res.fNumber) + (res.snappedAperture ? ' (추천 f/' + res.snappedAperture + ')' : ' (렌즈 한계 초과 · 불가)');
      why = 'EV ' + res.ev.toFixed(1) + '에서 ' + res.shutterLabel + '·ISO ' + res.iso + '을 맞추는 조리개입니다.';
      stickyText = res.snappedAperture ? ('조리개 f/' + res.snappedAperture) : ('불가 · ' + fmtF(res.fNumber));
      stickySub = res.snappedAperture ? (moviePrefix + 'EV ' + res.ev.toFixed(1)) : '한계 초과';
    } else if (res.solveFor === 'shutter') {
      headline = '필요 셔터 ' + res.shutterLabel + (res.snappedShutter ? ' (스텝 ' + res.snappedShutter.label + ')' : ' (셔터 한계 초과 · 불가)');
      why = 'EV ' + res.ev.toFixed(1) + '에서 ' + fmtF(res.fNumber) + '·ISO ' + res.iso + '을 맞추는 셔터 속도입니다.';
      stickyText = res.snappedShutter ? ('셔터 ' + res.snappedShutter.label + '초') : ('불가 · ' + res.shutterLabel);
      stickySub = res.snappedShutter ? (moviePrefix + 'EV ' + res.ev.toFixed(1)) : '한계 초과';
    } else {
      headline = '필요 ISO ' + Math.round(res.iso) + (res.snappedIso ? ' (스텝 ' + res.snappedIso + ')' : ' (ISO 한계 초과 · 불가)');
      why = 'EV ' + res.ev.toFixed(1) + '에서 ' + fmtF(res.fNumber) + '·' + res.shutterLabel + '을 맞추는 감도입니다.';
      stickyText = res.snappedIso ? ('ISO ' + res.snappedIso) : ('불가 · ISO ' + Math.round(res.iso));
      stickySub = res.snappedIso ? (moviePrefix + 'EV ' + res.ev.toFixed(1)) : '한계 초과';
    }

    return {
      statusCls: statusCls,
      tagCls: tagCls,
      headline: headline,
      why: why,
      stickyText: stickyText,
      stickySub: stickySub
    };
  }

  var TRAVEL_CITIES = [
    { id: 'seoul', name: '서울', lat: 37.5665, lon: 126.9780, tzOffsetMin: 540, tzNote: 'UTC+9', dstRule: null },
    { id: 'incheon', name: '인천', lat: 37.4563, lon: 126.7052, tzOffsetMin: 540, tzNote: 'UTC+9', dstRule: null },
    { id: 'gangneung', name: '강릉', lat: 37.7519, lon: 128.8761, tzOffsetMin: 540, tzNote: 'UTC+9', dstRule: null },
    { id: 'sokcho', name: '속초·설악산', lat: 38.2070, lon: 128.5918, tzOffsetMin: 540, tzNote: 'UTC+9', dstRule: null },
    { id: 'daejeon', name: '대전', lat: 36.3504, lon: 127.3845, tzOffsetMin: 540, tzNote: 'UTC+9', dstRule: null },
    { id: 'daegu', name: '대구', lat: 35.8714, lon: 128.6014, tzOffsetMin: 540, tzNote: 'UTC+9', dstRule: null },
    { id: 'gyeongju', name: '경주', lat: 35.8562, lon: 129.2247, tzOffsetMin: 540, tzNote: 'UTC+9', dstRule: null },
    { id: 'busan', name: '부산', lat: 35.1796, lon: 129.0756, tzOffsetMin: 540, tzNote: 'UTC+9', dstRule: null },
    { id: 'gwangju', name: '광주', lat: 35.1595, lon: 126.8526, tzOffsetMin: 540, tzNote: 'UTC+9', dstRule: null },
    { id: 'yeosu', name: '여수', lat: 34.7604, lon: 127.6622, tzOffsetMin: 540, tzNote: 'UTC+9', dstRule: null },
    { id: 'jeju', name: '제주', lat: 33.4996, lon: 126.5312, tzOffsetMin: 540, tzNote: 'UTC+9', dstRule: null },
    { id: 'tokyo', name: '도쿄', lat: 35.6762, lon: 139.6503, tzOffsetMin: 540, tzNote: 'UTC+9', dstRule: null },
    { id: 'osaka', name: '오사카', lat: 34.6937, lon: 135.5023, tzOffsetMin: 540, tzNote: 'UTC+9', dstRule: null },
    { id: 'sapporo', name: '삿포로', lat: 43.0618, lon: 141.3545, tzOffsetMin: 540, tzNote: 'UTC+9', dstRule: null },
    { id: 'taipei', name: '타이베이', lat: 25.0330, lon: 121.5654, tzOffsetMin: 480, tzNote: 'UTC+8', dstRule: null },
    { id: 'bangkok', name: '방콕', lat: 13.7563, lon: 100.5018, tzOffsetMin: 420, tzNote: 'UTC+7', dstRule: null },
    { id: 'danang', name: '다낭', lat: 16.0544, lon: 108.2022, tzOffsetMin: 420, tzNote: 'UTC+7', dstRule: null },
    { id: 'paris', name: '파리', lat: 48.8566, lon: 2.3522, tzOffsetMin: 60, tzNote: 'UTC+1 · 서머타임 +2', dstRule: 'eu' },
    { id: 'london', name: '런던', lat: 51.5074, lon: -0.1278, tzOffsetMin: 0, tzNote: 'UTC+0 · 서머타임 +1', dstRule: 'eu' },
    { id: 'rome', name: '로마', lat: 41.9028, lon: 12.4964, tzOffsetMin: 60, tzNote: 'UTC+1 · 서머타임 +2', dstRule: 'eu' },
    { id: 'newyork', name: '뉴욕', lat: 40.7128, lon: -74.0060, tzOffsetMin: -300, tzNote: 'UTC-5 · 서머타임 -4', dstRule: 'us' },
    { id: 'la', name: '로스앤젤레스', lat: 34.0522, lon: -118.2437, tzOffsetMin: -480, tzNote: 'UTC-8 · 서머타임 -7', dstRule: 'us' },
    { id: 'sydney', name: '시드니', lat: -33.8688, lon: 151.2093, tzOffsetMin: 600, tzNote: 'UTC+10 · 서머타임 +11', dstRule: 'au' }
  ];

  function lastSundayOfMonth(year, month) {
    var d = new Date(Date.UTC(year, month, 0));
    return d.getUTCDate() - d.getUTCDay();
  }

  function nthSundayOfMonth(year, month, n) {
    var firstDow = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
    return 1 + ((7 - firstDow) % 7) + (n - 1) * 7;
  }

  function effectiveTzOffsetMin(city, year, month, day) {
    if (!city || typeof city.tzOffsetMin !== 'number') return 540;
    var rule = city.dstRule;
    if (!rule || !year || !month || !day) return city.tzOffsetMin;
    var md = month * 100 + day;
    if (rule === 'eu') {
      var startEu = 300 + lastSundayOfMonth(year, 3);
      var endEu = 1000 + lastSundayOfMonth(year, 10);
      return (md >= startEu && md < endEu) ? city.tzOffsetMin + 60 : city.tzOffsetMin;
    }
    if (rule === 'us') {
      var startUs = 300 + nthSundayOfMonth(year, 3, 2);
      var endUs = 1100 + nthSundayOfMonth(year, 11, 1);
      return (md >= startUs && md < endUs) ? city.tzOffsetMin + 60 : city.tzOffsetMin;
    }
    if (rule === 'au') {
      var startAu = 1000 + nthSundayOfMonth(year, 10, 1);
      var endAu = 400 + nthSundayOfMonth(year, 4, 1);
      return (md >= startAu || md < endAu) ? city.tzOffsetMin + 60 : city.tzOffsetMin;
    }
    return city.tzOffsetMin;
  }

  function normDeg(d) {
    return ((d % 360) + 360) % 360;
  }

  function formatCompassKorean(azDeg) {
    var dirs = ['북', '북동', '동', '남동', '남', '남서', '서', '북서'];
    return dirs[Math.round(normDeg(azDeg) / 45) % 8];
  }

  function formatMinutesHHMM(min) {
    if (min === null || typeof min !== 'number' || !isFinite(min)) return '-';
    var m = ((Math.round(min) % 1440) + 1440) % 1440;
    var hh = Math.floor(m / 60);
    var mm = m % 60;
    return (hh < 10 ? '0' : '') + hh + ':' + (mm < 10 ? '0' : '') + mm;
  }

  function toJulianDay(year, month, day, utcHours) {
    var y = year;
    var m = month;
    if (m <= 2) {
      y -= 1;
      m += 12;
    }
    var A = Math.floor(y / 100);
    var B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + (utcHours / 24) + B - 1524.5;
  }

  function solarCore(jd) {
    var rad = Math.PI / 180;
    var T = (jd - 2451545.0) / 36525.0;
    var L0 = normDeg(280.46646 + T * (36000.76983 + T * 0.0003032));
    var M = 357.52911 + T * (35999.05029 - 0.0001537 * T);
    var e = 0.016708634 - T * (0.000042037 + 0.0000001267 * T);
    var sinM = Math.sin(M * rad);
    var sin2M = Math.sin(2 * M * rad);
    var sin3M = Math.sin(3 * M * rad);
    var C = sinM * (1.914602 - T * (0.004817 + 0.000014 * T)) +
      sin2M * (0.019993 - 0.000101 * T) +
      sin3M * 0.000289;
    var trueLong = L0 + C;
    var omega = 125.04 - 1934.136 * T;
    var lambda = trueLong - 0.00569 - 0.00478 * Math.sin(omega * rad);
    var eps0 = 23 + (26 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60) / 60;
    var eps = eps0 + 0.00256 * Math.cos(omega * rad);
    var declRad = Math.asin(Math.sin(eps * rad) * Math.sin(lambda * rad));
    var yVar = Math.tan((eps / 2) * rad);
    yVar = yVar * yVar;
    var L0r = L0 * rad;
    var Mr = M * rad;
    var eqTime = 4 * (180 / Math.PI) * (
      yVar * Math.sin(2 * L0r) -
      2 * e * Math.sin(Mr) +
      4 * e * yVar * Math.sin(Mr) * Math.cos(2 * L0r) -
      0.5 * yVar * yVar * Math.sin(4 * L0r) -
      1.25 * e * e * Math.sin(2 * Mr)
    );
    return {
      declRad: declRad,
      declDeg: declRad * (180 / Math.PI),
      eqTime: eqTime
    };
  }

  function solarPosition(opts) {
    var rad = Math.PI / 180;
    var deg = 180 / Math.PI;
    var lat = opts.lat;
    var lon = opts.lon;
    var tzOffsetMin = typeof opts.tzOffsetMin === 'number' ? opts.tzOffsetMin : 540;
    var minutesLocal = typeof opts.minutesLocal === 'number' ? opts.minutesLocal : 720;
    var utcHours = (minutesLocal - tzOffsetMin) / 60;
    var jd = toJulianDay(opts.year, opts.month, opts.day, utcHours);
    var core = solarCore(jd);
    var tst = ((minutesLocal + core.eqTime + 4 * lon - tzOffsetMin) % 1440 + 1440) % 1440;
    var haDeg = tst / 4 - 180;
    var latRad = lat * rad;
    var cosZenith = Math.sin(latRad) * Math.sin(core.declRad) +
      Math.cos(latRad) * Math.cos(core.declRad) * Math.cos(haDeg * rad);
    cosZenith = Math.max(-1, Math.min(1, cosZenith));
    var zenithRad = Math.acos(cosZenith);
    var zenithDeg = zenithRad * deg;
    var trueElevDeg = 90 - zenithDeg;

    var refractionDeg = 0;
    if (trueElevDeg > 85) {
      refractionDeg = 0;
    } else if (trueElevDeg > 5) {
      var te = Math.tan(trueElevDeg * rad);
      refractionDeg = (58.1 / te - 0.07 / (te * te * te) + 0.000086 / Math.pow(te, 5)) / 3600;
    } else if (trueElevDeg > -0.575) {
      refractionDeg = (1735 + trueElevDeg * (-518.2 + trueElevDeg * (103.4 + trueElevDeg * (-12.79 + trueElevDeg * 0.711)))) / 3600;
    } else {
      refractionDeg = (-20.772 / Math.tan(trueElevDeg * rad)) / 3600;
    }
    var elevationDeg = trueElevDeg + refractionDeg;

    var azimuthDeg;
    var denom = Math.cos(latRad) * Math.sin(zenithRad);
    if (Math.abs(denom) < 1e-9) {
      azimuthDeg = lat >= 0 ? 180 : 0;
    } else {
      var cosAz = (Math.sin(latRad) * Math.cos(zenithRad) - Math.sin(core.declRad)) / denom;
      cosAz = Math.max(-1, Math.min(1, cosAz));
      var azOffset = Math.acos(cosAz) * deg;
      azimuthDeg = haDeg > 0 ? normDeg(azOffset + 180) : normDeg(540 - azOffset);
    }

    return {
      azimuthDeg: azimuthDeg,
      elevationDeg: elevationDeg,
      trueElevationDeg: trueElevDeg,
      zenithDeg: zenithDeg,
      declDeg: core.declDeg,
      eqTimeMin: core.eqTime,
      compassKo: formatCompassKorean(azimuthDeg)
    };
  }

  function solarEventsForDate(opts) {
    var rad = Math.PI / 180;
    var deg = 180 / Math.PI;
    var lat = opts.lat;
    var lon = opts.lon;
    var tzOffsetMin = typeof opts.tzOffsetMin === 'number' ? opts.tzOffsetMin : 540;
    var latRad = lat * rad;

    var noonCore = solarCore(toJulianDay(opts.year, opts.month, opts.day, (720 - tzOffsetMin) / 60));
    var solarNoonMin = 720 - 4 * lon - noonCore.eqTime + tzOffsetMin;
    var core = solarCore(toJulianDay(opts.year, opts.month, opts.day, (solarNoonMin - tzOffsetMin) / 60));
    solarNoonMin = 720 - 4 * lon - core.eqTime + tzOffsetMin;

    function solveEventPair(zenithDeg) {
      var cosHA = (Math.cos(zenithDeg * rad) / (Math.cos(latRad) * Math.cos(core.declRad))) -
        Math.tan(latRad) * Math.tan(core.declRad);
      if (!isFinite(cosHA) || cosHA > 1 || cosHA < -1) {
        return { am: null, pm: null };
      }
      var haDeg = Math.acos(cosHA) * deg;
      return {
        am: solarNoonMin - 4 * haDeg,
        pm: solarNoonMin + 4 * haDeg
      };
    }

    var sun = solveEventPair(90.833);
    var civil = solveEventPair(96.0);
    var golden = solveEventPair(84.0);

    var sunrisePos = sun.am !== null
      ? solarPosition({ lat: lat, lon: lon, year: opts.year, month: opts.month, day: opts.day, minutesLocal: sun.am, tzOffsetMin: tzOffsetMin })
      : null;
    var sunsetPos = sun.pm !== null
      ? solarPosition({ lat: lat, lon: lon, year: opts.year, month: opts.month, day: opts.day, minutesLocal: sun.pm, tzOffsetMin: tzOffsetMin })
      : null;
    var noonPos = solarPosition({ lat: lat, lon: lon, year: opts.year, month: opts.month, day: opts.day, minutesLocal: solarNoonMin, tzOffsetMin: tzOffsetMin });

    return {
      solarNoonMin: solarNoonMin,
      sunriseMin: sun.am,
      sunsetMin: sun.pm,
      blueMorningStartMin: civil.am,
      blueEveningEndMin: civil.pm,
      goldenMorningEndMin: golden.am,
      goldenEveningStartMin: golden.pm,
      solarNoonLabel: formatMinutesHHMM(solarNoonMin),
      sunriseLabel: formatMinutesHHMM(sun.am),
      sunsetLabel: formatMinutesHHMM(sun.pm),
      blueMorningStartLabel: formatMinutesHHMM(civil.am),
      blueEveningEndLabel: formatMinutesHHMM(civil.pm),
      goldenMorningEndLabel: formatMinutesHHMM(golden.am),
      goldenEveningStartLabel: formatMinutesHHMM(golden.pm),
      sunriseAzDeg: sunrisePos ? sunrisePos.azimuthDeg : null,
      sunsetAzDeg: sunsetPos ? sunsetPos.azimuthDeg : null,
      noonElevationDeg: noonPos.elevationDeg,
      dayLengthMin: (sun.am !== null && sun.pm !== null) ? (sun.pm - sun.am) : null
    };
  }

  function classifyFacingRelativeToSun(headingDeg, sunAzDeg, elevDeg) {
    if (elevDeg <= 0) {
      return {
        kind: 'night',
        diffDeg: null,
        label: '해가 지평선 아래 (CPL 하늘 효과 없음)',
        statusCls: 'status-ok'
      };
    }
    var diff = Math.abs(((headingDeg - sunAzDeg + 540) % 360) - 180);
    if (Math.abs(diff - 90) <= 20) {
      return {
        kind: 'cpl_optimal',
        diffDeg: diff,
        label: '측광 · H&Y CPL 하늘 감광 최대 방향!',
        statusCls: 'status-ok'
      };
    }
    if (diff <= 30) {
      return {
        kind: 'backlight',
        diffDeg: diff,
        label: '역광 방향 (하늘 날림 주의 · CPL 효과 약함)',
        statusCls: 'status-warn'
      };
    }
    if (diff >= 150) {
      return {
        kind: 'frontlight',
        diffDeg: diff,
        label: '순광 방향 (얼굴 노출 가장 안정적)',
        statusCls: 'status-ok'
      };
    }
    return {
      kind: 'angled',
      diffDeg: diff,
      label: '사광 방향 (입체감 양호 · CPL 중간 효과)',
      statusCls: 'status-ok'
    };
  }

  function evaluateSunAndCpl(opts, gear) {
    var g = getGear(gear);
    var wideMm = g.lens.focal_mm[0];
    var pos = solarPosition(opts);
    var events = solarEventsForDate(opts);

    var sunAz = pos.azimuthDeg;
    var cplAz1 = normDeg(sunAz + 90);
    var cplAz2 = normDeg(sunAz + 270);
    var frontlightAz = normDeg(sunAz + 180);
    var backlightAz = sunAz;

    var phase;
    var phaseLabel;
    var statusCls;
    var tagCls;
    var clearSkyEvHint;
    var cplActive;

    if (pos.elevationDeg < -6) {
      phase = 'night';
      phaseLabel = '야간';
      statusCls = 'status-ok';
      tagCls = 'tag-info';
      clearSkyEvHint = null;
      cplActive = false;
    } else if (pos.elevationDeg < 0) {
      phase = 'blue_hour';
      phaseLabel = '블루아워';
      statusCls = 'status-ok';
      tagCls = 'tag-info';
      clearSkyEvHint = 8.5;
      cplActive = false;
    } else if (pos.elevationDeg <= 6) {
      phase = 'golden_hour';
      phaseLabel = '골든아워 · 최고 자연광';
      statusCls = 'status-ok';
      tagCls = 'tag-ok';
      clearSkyEvHint = 11.5;
      cplActive = true;
    } else if (pos.elevationDeg <= 25) {
      phase = 'soft_day';
      phaseLabel = '부드러운 사광 시간대';
      statusCls = 'status-ok';
      tagCls = 'tag-ok';
      clearSkyEvHint = 13.5;
      cplActive = true;
    } else if (pos.elevationDeg <= 50) {
      phase = 'day';
      phaseLabel = '주간 직사광';
      statusCls = 'status-warn';
      tagCls = 'tag-warn';
      clearSkyEvHint = 14.5;
      cplActive = true;
    } else {
      phase = 'harsh_noon';
      phaseLabel = '정오 강한 탑라이트';
      statusCls = 'status-warn';
      tagCls = 'tag-warn';
      clearSkyEvHint = 15.0;
      cplActive = true;
    }

    var headline;
    var stickyText;
    var why;
    var cplNote;

    if (!cplActive) {
      headline = phaseLabel + ' · 해 고도 ' + pos.elevationDeg.toFixed(1) + '°';
      stickyText = phase === 'blue_hour'
        ? ('블루아워 · ' + formatMinutesHHMM(opts.minutesLocal))
        : ('야간 · 일출 ' + formatMinutesHHMM(events.sunriseMin));
      why = phase === 'blue_hour'
        ? '해가 지평선 바로 아래(0°~-6°)라 하늘이 깊고 푸르며 인물·풍경 명암차가 부드럽습니다.'
        : '해가 지평선 -6° 아래 야간입니다. 다음 일출(' + events.sunriseLabel + ')·골든아워 일정을 확인하세요.';
      cplNote = '해가 지평선 아래라 CPL 하늘 감광 효과는 없습니다 (수면·유리 반사 제거에만 유효).';
    } else {
      var c1 = Math.round(cplAz1);
      var c2 = Math.round(cplAz2);
      headline = '해 ' + pos.compassKo + ' ' + Math.round(sunAz) + '° · CPL ' + c1 + '°/' + c2 + '°';
      stickyText = 'CPL ' + c1 + '°/' + c2 + '° · 해' + Math.round(pos.elevationDeg) + '°';
      why = '해는 ' + pos.compassKo + '쪽(' + Math.round(sunAz) + '°, 고도 ' + pos.elevationDeg.toFixed(1) + '°)에 있습니다. 인물은 해를 등진 순광(' +
        formatCompassKorean(frontlightAz) + ' ' + Math.round(frontlightAz) + '° 방향 보기)이 안정적이고, 하늘은 ' +
        formatCompassKorean(cplAz1) + '·' + formatCompassKorean(cplAz2) + ' 방향에서 CPL 효과가 가장 큽니다.';
      cplNote = pos.elevationDeg > 50
        ? '해가 높아(50° 초과) CPL 편광 띠가 지평선 근처에 낮게 형성됩니다. 그늘·골든아워 이동이 유리합니다.'
        : '태양과 ±90° 방향(' + formatCompassKorean(cplAz1) + ' ' + c1 + '° / ' + formatCompassKorean(cplAz2) + ' ' + c2 + '°) 하늘을 향할 때 H&Y CPL 하늘 감광 효과가 최대입니다.';
    }

    var stickySub = formatMinutesHHMM(opts.minutesLocal) + ' · ' + pos.compassKo;
    var wideAngleNote = wideMm + 'mm 광각으로 CPL 90° 하늘을 넓게 잡으면 하늘이 한쪽만 어두워질 수 있으니 뷰파인더로 얼룩을 확인하세요.';
    var facing = (typeof opts.headingDeg === 'number' && isFinite(opts.headingDeg))
      ? classifyFacingRelativeToSun(opts.headingDeg, sunAz, pos.elevationDeg)
      : null;

    return {
      position: pos,
      events: events,
      sunAzDeg: sunAz,
      cplAz1: cplAz1,
      cplAz2: cplAz2,
      frontlightAz: frontlightAz,
      backlightAz: backlightAz,
      phase: phase,
      phaseLabel: phaseLabel,
      statusCls: statusCls,
      tagCls: tagCls,
      cplActive: cplActive,
      clearSkyEvHint: clearSkyEvHint,
      headline: headline,
      stickyText: stickyText,
      stickySub: stickySub,
      why: why,
      cplNote: cplNote,
      wideAngleNote: wideAngleNote,
      facing: facing
    };
  }

  function parseTiffExifAt(bytes, dv, tiffStart) {
    if (tiffStart + 8 > bytes.length) return { found: false, reason: 'BAD_TIFF' };
    var byteOrder = dv.getUint16(tiffStart, false);
    var le;
    if (byteOrder === 0x4949) le = true;
    else if (byteOrder === 0x4D4D) le = false;
    else return { found: false, reason: 'BAD_ENDIAN' };

    if (dv.getUint16(tiffStart + 2, le) !== 42) {
      return { found: false, reason: 'BAD_MAGIC' };
    }
    var ifd0Rel = dv.getUint32(tiffStart + 4, le);
    var typeSizes = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8 };

    function readIfd(ifdAbs) {
      var map = {};
      var nextRel = 0;
      if (ifdAbs < tiffStart || ifdAbs + 2 > bytes.length) return { map: map, nextRel: 0 };
      var count = dv.getUint16(ifdAbs, le);
      for (var ei = 0; ei < count; ei++) {
        var ep = ifdAbs + 2 + ei * 12;
        if (ep + 12 > bytes.length) break;
        var tag = dv.getUint16(ep, le);
        var type = dv.getUint16(ep + 2, le);
        var cnt = dv.getUint32(ep + 4, le);
        var unit = typeSizes[type];
        if (!unit || cnt === 0) continue;
        var totalBytes = cnt * unit;
        var dataAbs = totalBytes <= 4 ? (ep + 8) : (tiffStart + dv.getUint32(ep + 8, le));
        if (dataAbs < tiffStart || dataAbs + totalBytes > bytes.length) continue;

        if (type === 2) {
          var s = '';
          for (var ci = 0; ci < cnt; ci++) {
            var ch = bytes[dataAbs + ci];
            if (ch === 0) break;
            s += String.fromCharCode(ch);
          }
          map[tag] = s.trim();
        } else if (type === 3) {
          map[tag] = dv.getUint16(dataAbs, le);
        } else if (type === 4) {
          if (tag === 0x014A && cnt > 1) {
            var arr = [];
            for (var si = 0; si < cnt; si++) arr.push(dv.getUint32(dataAbs + si * 4, le));
            map[tag] = arr;
          } else {
            map[tag] = dv.getUint32(dataAbs, le);
          }
        } else if (type === 9) {
          map[tag] = dv.getInt32(dataAbs, le);
        } else if (type === 5) {
          var uNum = dv.getUint32(dataAbs, le);
          var uDen = dv.getUint32(dataAbs + 4, le);
          map[tag] = uDen ? (uNum / uDen) : NaN;
        } else if (type === 10) {
          var sNum = dv.getInt32(dataAbs, le);
          var sDen = dv.getInt32(dataAbs + 4, le);
          map[tag] = sDen ? (sNum / sDen) : NaN;
        }
      }
      var nextPtrPos = ifdAbs + 2 + count * 12;
      if (nextPtrPos + 4 <= bytes.length) {
        nextRel = dv.getUint32(nextPtrPos, le);
      }
      return { map: map, nextRel: nextRel };
    }

    var ifd0Res = readIfd(tiffStart + ifd0Rel);
    var ifd0 = ifd0Res.map;
    var exifPtr = ifd0[0x8769];
    var exifIfd = (typeof exifPtr === 'number' && isFinite(exifPtr)) ? readIfd(tiffStart + exifPtr).map : {};

    var shutterSec = (typeof exifIfd[0x829A] === 'number' && isFinite(exifIfd[0x829A]) && exifIfd[0x829A] > 0) ? exifIfd[0x829A] : null;
    var fNumber = (typeof exifIfd[0x829D] === 'number' && isFinite(exifIfd[0x829D]) && exifIfd[0x829D] > 0) ? Number(exifIfd[0x829D].toFixed(2)) : null;
    var isoPrimary = (typeof exifIfd[0x8827] === 'number' && isFinite(exifIfd[0x8827]) && exifIfd[0x8827] > 0) ? exifIfd[0x8827] : null;
    var isoRei = (typeof exifIfd[0x8832] === 'number' && isFinite(exifIfd[0x8832]) && exifIfd[0x8832] > 0) ? exifIfd[0x8832] : null;
    var iso = (isoPrimary && isoPrimary < 65535) ? isoPrimary : (isoRei || isoPrimary);
    var exposureBias = (typeof exifIfd[0x9204] === 'number' && isFinite(exifIfd[0x9204])) ? Number(exifIfd[0x9204].toFixed(2)) : null;
    var focalMm = (typeof exifIfd[0x920A] === 'number' && isFinite(exifIfd[0x920A]) && exifIfd[0x920A] > 0) ? Number(exifIfd[0x920A].toFixed(1)) : null;
    var focal35Mm = (typeof exifIfd[0xA405] === 'number' && isFinite(exifIfd[0xA405]) && exifIfd[0xA405] > 0) ? exifIfd[0xA405] : null;
    var meteringMode = typeof exifIfd[0x9207] === 'number' ? exifIfd[0x9207] : null;
    var whiteBalance = typeof exifIfd[0xA403] === 'number' ? exifIfd[0xA403] : null;
    var exposureProgram = typeof exifIfd[0x8822] === 'number' ? exifIfd[0x8822] : null;

    var meteringNames = { 1: '평균', 2: '중앙 중점', 3: '스팟', 4: '멀티 스팟', 5: '멀티', 6: '부분', 255: '하이라이트 중점' };
    var wbNames = { 0: '자동 WB', 1: '수동 WB' };
    var progNames = { 1: '수동(M)', 2: '프로그램(P)', 3: '조리개 우선(A)', 4: '셔터 우선(S)' };

    // Collect largest valid embedded JPEG preview (used for Sony .ARW / TIFF RAW)
    var bestPreview = null;
    function considerPreview(ifdMap) {
      var off = ifdMap[0x0201];
      var len = ifdMap[0x0202];
      if (typeof off === 'number' && typeof len === 'number' && off > 0 && len > 1024) {
        var absOff = tiffStart + off;
        if (absOff + len <= bytes.length && bytes[absOff] === 0xFF && bytes[absOff + 1] === 0xD8) {
          if (!bestPreview || len > bestPreview.length) {
            bestPreview = { offset: absOff, length: len };
          }
        }
      }
    }
    considerPreview(ifd0);
    if (ifd0Res.nextRel > 0 && tiffStart + ifd0Res.nextRel < bytes.length) {
      considerPreview(readIfd(tiffStart + ifd0Res.nextRel).map);
    }
    var subIfds = ifd0[0x014A];
    if (typeof subIfds === 'number') subIfds = [subIfds];
    if (Array.isArray(subIfds)) {
      for (var sbi = 0; sbi < subIfds.length; sbi++) {
        if (typeof subIfds[sbi] === 'number' && tiffStart + subIfds[sbi] < bytes.length) {
          considerPreview(readIfd(tiffStart + subIfds[sbi]).map);
        }
      }
    }

    var computedEv = (fNumber > 0 && shutterSec > 0 && iso > 0)
      ? ev100(fNumber, shutterSec, iso, 0)
      : null;

    return {
      found: true,
      make: ifd0[0x010F] || '',
      model: ifd0[0x0110] || '',
      orientation: ifd0[0x0112] || 1,
      lensModel: exifIfd[0xA434] || '',
      fNumber: fNumber,
      shutterSec: shutterSec,
      shutterLabel: shutterSec ? formatShutter(shutterSec) : null,
      iso: iso,
      ev100: computedEv,
      exposureBias: exposureBias,
      focalMm: focalMm,
      focal35Mm: focal35Mm,
      meteringMode: meteringMode,
      meteringLabel: meteringNames[meteringMode] || null,
      whiteBalance: whiteBalance,
      whiteBalanceLabel: wbNames[whiteBalance] || null,
      exposureProgram: exposureProgram,
      exposureProgramLabel: progNames[exposureProgram] || null,
      embeddedJpeg: bestPreview
    };
  }

  function parseHeicExif(bytes, dv) {
    if (!bytes || !dv || bytes.length < 16) return { found: false, reason: 'TOO_SHORT' };

    function readU32BE(off) {
      if (off < 0 || off + 4 > bytes.length) return 0;
      return dv.getUint32(off, false);
    }

    function readStr4(off) {
      if (off < 0 || off + 4 > bytes.length) return '';
      return String.fromCharCode(bytes[off], bytes[off + 1], bytes[off + 2], bytes[off + 3]);
    }

    function readUintBE(off, nBytes) {
      if (nBytes <= 0) return 0;
      if (off < 0 || off + nBytes > bytes.length) return NaN;
      var v = 0;
      for (var i = 0; i < nBytes; i++) {
        v = v * 256 + bytes[off + i];
      }
      return v;
    }

    function isTiffHeaderAt(pos) {
      if (pos < 0 || pos + 8 > bytes.length) return false;
      var le = bytes[pos] === 0x49 && bytes[pos + 1] === 0x49 && bytes[pos + 2] === 0x2A && bytes[pos + 3] === 0x00;
      var be = bytes[pos] === 0x4D && bytes[pos + 1] === 0x4D && bytes[pos + 2] === 0x00 && bytes[pos + 3] === 0x2A;
      return le || be;
    }

    function hasHeifBrand() {
      if (readStr4(4) !== 'ftyp') return false;
      var ftypSize = readU32BE(0);
      if (ftypSize < 12 || ftypSize > bytes.length) return false;
      var brands = ['heic', 'heix', 'hevc', 'hevx', 'mif1', 'msf1'];
      var major = readStr4(8);
      if (brands.indexOf(major) !== -1) return true;
      for (var off = 16; off + 4 <= ftypSize; off += 4) {
        if (brands.indexOf(readStr4(off)) !== -1) return true;
      }
      return false;
    }

    if (!hasHeifBrand()) {
      return { found: false, reason: 'NOT_HEIC' };
    }

    function readBoxHeader(pos, limit) {
      if (pos + 8 > limit) return null;
      var size = readU32BE(pos);
      var type = readStr4(pos + 4);
      var hdrSize = 8;
      if (size === 1) {
        if (pos + 16 > limit) return null;
        size = readUintBE(pos + 8, 8);
        hdrSize = 16;
      } else if (size === 0) {
        size = limit - pos;
      }
      if (!isFinite(size) || size < hdrSize || pos + size > limit) return null;
      return { start: pos, size: size, end: pos + size, type: type, hdrSize: hdrSize };
    }

    // 1. Primary ISO-BMFF path: meta -> iinf -> iloc -> TIFF offset
    var pos = 0;
    var metaBox = null;
    while (pos + 8 <= bytes.length) {
      var box = readBoxHeader(pos, bytes.length);
      if (!box) break;
      if (box.type === 'meta') {
        metaBox = box;
        break;
      }
      pos = box.end;
    }

    if (metaBox && metaBox.start + metaBox.hdrSize + 4 <= metaBox.end) {
      var childPos = metaBox.start + metaBox.hdrSize + 4; // FullBox version+flags
      var iinfBox = null;
      var ilocBox = null;
      while (childPos + 8 <= metaBox.end) {
        var child = readBoxHeader(childPos, metaBox.end);
        if (!child) break;
        if (child.type === 'iinf') iinfBox = child;
        else if (child.type === 'iloc') ilocBox = child;
        childPos = child.end;
      }

      var exifItemId = null;
      if (iinfBox && iinfBox.start + 14 <= iinfBox.end) {
        var iinfVer = bytes[iinfBox.start + 8];
        var entryCount = iinfVer === 0
          ? dv.getUint16(iinfBox.start + 12, false)
          : readU32BE(iinfBox.start + 12);
        var infePos = iinfBox.start + (iinfVer === 0 ? 14 : 16);
        for (var ei = 0; ei < entryCount && infePos + 8 <= iinfBox.end; ei++) {
          var infe = readBoxHeader(infePos, iinfBox.end);
          if (!infe) break;
          if (infe.type === 'infe' && infe.start + 20 <= infe.end) {
            var infeVer = bytes[infe.start + 8];
            if (infeVer === 2 && infe.start + 20 <= infe.end) {
              var id2 = dv.getUint16(infe.start + 12, false);
              if (readStr4(infe.start + 16) === 'Exif') {
                exifItemId = id2;
                break;
              }
            } else if (infeVer === 3 && infe.start + 22 <= infe.end) {
              var id3 = readU32BE(infe.start + 12);
              if (readStr4(infe.start + 18) === 'Exif') {
                exifItemId = id3;
                break;
              }
            }
          }
          infePos = infe.end;
        }
      }

      if (exifItemId !== null && ilocBox && ilocBox.start + 16 <= ilocBox.end) {
        var ilocVer = bytes[ilocBox.start + 8];
        var szByte1 = bytes[ilocBox.start + 12];
        var szByte2 = bytes[ilocBox.start + 13];
        var offsetSize = (szByte1 >> 4) & 0x0F;
        var lengthSize = szByte1 & 0x0F;
        var baseOffsetSize = (szByte2 >> 4) & 0x0F;
        var indexSize = (ilocVer === 1 || ilocVer === 2) ? (szByte2 & 0x0F) : 0;
        var itemCount = ilocVer < 2
          ? dv.getUint16(ilocBox.start + 14, false)
          : readU32BE(ilocBox.start + 14);
        var ip = ilocBox.start + (ilocVer < 2 ? 16 : 18);

        for (var ii = 0; ii < itemCount && ip < ilocBox.end; ii++) {
          var itemId = ilocVer < 2 ? dv.getUint16(ip, false) : readU32BE(ip);
          ip += (ilocVer < 2 ? 2 : 4);
          var constructionMethod = 0;
          if (ilocVer === 1 || ilocVer === 2) {
            if (ip + 2 > ilocBox.end) break;
            constructionMethod = dv.getUint16(ip, false) & 0x0F;
            ip += 2;
          }
          if (ip + 2 + baseOffsetSize + 2 > ilocBox.end) break;
          ip += 2; // dataReferenceIndex
          var baseOffset = readUintBE(ip, baseOffsetSize);
          ip += baseOffsetSize;
          var extentCount = dv.getUint16(ip, false);
          ip += 2;

          for (var xi = 0; xi < extentCount && ip < ilocBox.end; xi++) {
            if ((ilocVer === 1 || ilocVer === 2) && indexSize > 0) ip += indexSize;
            if (ip + offsetSize + lengthSize > ilocBox.end) break;
            var extentOffset = readUintBE(ip, offsetSize);
            ip += offsetSize + lengthSize;

            if (xi === 0 && itemId === exifItemId && constructionMethod === 0) {
              var itemAbs = baseOffset + extentOffset;
              if (isFinite(itemAbs) && itemAbs >= 0 && itemAbs + 4 <= bytes.length) {
                var exifRel = readU32BE(itemAbs);
                var tiffStart = itemAbs + 4 + exifRel;
                if (isTiffHeaderAt(tiffStart)) {
                  return parseTiffExifAt(bytes, dv, tiffStart);
                }
              }
            }
          }
        }
      }
    }

    // 2. Resilient fallback inside verified HEIC: scan for 'Exif\0\0' followed by TIFF header
    for (var si = 0; si <= bytes.length - 14; si++) {
      if (
        bytes[si] === 0x45 &&
        bytes[si + 1] === 0x78 &&
        bytes[si + 2] === 0x69 &&
        bytes[si + 3] === 0x66 &&
        bytes[si + 4] === 0x00 &&
        bytes[si + 5] === 0x00 &&
        isTiffHeaderAt(si + 6)
      ) {
        return parseTiffExifAt(bytes, dv, si + 6);
      }
    }

    return { found: false, reason: 'NO_EXIF' };
  }

  function parsePhotoContainer(input) {
    if (!input) return { format: 'unknown', exif: { found: false, reason: 'EMPTY' }, embeddedJpeg: null };
    var bytes;
    if (input instanceof ArrayBuffer) {
      bytes = new Uint8Array(input);
    } else if (ArrayBuffer.isView(input)) {
      bytes = new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
    } else {
      return { format: 'unknown', exif: { found: false, reason: 'INVALID_INPUT' }, embeddedJpeg: null };
    }
    if (bytes.length < 8) {
      return { format: 'unknown', exif: { found: false, reason: 'TOO_SHORT' }, embeddedJpeg: null };
    }

    if (bytes[0] === 0xFF && bytes[1] === 0xD8) {
      return { format: 'jpeg', exif: parseJpegExif(bytes), embeddedJpeg: null };
    }

    var isTiffLe = bytes[0] === 0x49 && bytes[1] === 0x49 && bytes[2] === 0x2A && bytes[3] === 0x00;
    var isTiffBe = bytes[0] === 0x4D && bytes[1] === 0x4D && bytes[2] === 0x00 && bytes[3] === 0x2A;
    if (isTiffLe || isTiffBe) {
      var dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
      var parsed = parseTiffExifAt(bytes, dv, 0);
      return {
        format: 'arw',
        exif: parsed,
        embeddedJpeg: parsed.embeddedJpeg || null
      };
    }

    if (bytes.length >= 16 && bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70) {
      var dvHeic = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
      var heicRes = parseHeicExif(bytes, dvHeic);
      if (heicRes.reason !== 'NOT_HEIC') {
        return {
          format: 'heic',
          exif: heicRes,
          embeddedJpeg: null
        };
      }
    }

    return { format: 'other', exif: { found: false, reason: 'UNSUPPORTED_CONTAINER' }, embeddedJpeg: null };
  }

  function parseJpegExif(input) {
    if (!input) return { found: false, reason: 'EMPTY' };
    var bytes;
    if (input instanceof ArrayBuffer) {
      bytes = new Uint8Array(input);
    } else if (ArrayBuffer.isView(input)) {
      bytes = new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
    } else {
      return { found: false, reason: 'INVALID_INPUT' };
    }

    if (bytes.length < 4 || bytes[0] !== 0xFF || bytes[1] !== 0xD8) {
      return { found: false, reason: 'NOT_JPEG' };
    }

    var dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    var offset = 2;

    while (offset + 1 < bytes.length) {
      if (bytes[offset] !== 0xFF) {
        offset++;
        continue;
      }
      while (offset < bytes.length && bytes[offset] === 0xFF) {
        offset++;
      }
      if (offset >= bytes.length) break;
      var marker = bytes[offset];
      offset++;

      if (marker === 0xD9 || marker === 0xDA) break;
      if (marker === 0x00 || marker === 0x01 || (marker >= 0xD0 && marker <= 0xD8)) continue;
      if (offset + 2 > bytes.length) break;

      var segLen = dv.getUint16(offset, false);
      if (segLen < 2 || offset + segLen > bytes.length) break;
      var payloadStart = offset + 2;

      if (
        marker === 0xE1 &&
        segLen >= 8 &&
        bytes[payloadStart] === 0x45 &&
        bytes[payloadStart + 1] === 0x78 &&
        bytes[payloadStart + 2] === 0x69 &&
        bytes[payloadStart + 3] === 0x66 &&
        bytes[payloadStart + 4] === 0x00 &&
        bytes[payloadStart + 5] === 0x00
      ) {
        return parseTiffExifAt(bytes, dv, payloadStart + 6);
      }

      offset += segLen;
    }

    return { found: false, reason: 'NO_EXIF' };
  }

  function analyzePhotoPixels(rgba, width, height) {
    if (!rgba || !(width > 0) || !(height > 0) || rgba.length < width * height * 4) {
      return { valid: false };
    }
    var total = width * height;
    var hist = new Array(256);
    for (var hi = 0; hi < 256; hi++) hist[hi] = 0;
    var binsRaw = new Array(16);
    for (var bi = 0; bi < 16; bi++) binsRaw[bi] = 0;

    var sumY = 0;
    var sumYLin = 0;
    var highlightClipCount = 0;
    var brightCount = 0;
    var shadowCrushCount = 0;
    var darkCount = 0;

    var topEndRow = Math.ceil(height * 0.35);
    var subStartRow = Math.floor(height * 0.40);
    var topSumY = 0;
    var topSumLin = 0;
    var topCount = 0;
    var subSumY = 0;
    var subSumLin = 0;
    var subCount = 0;

    var midR = 0;
    var midG = 0;
    var midB = 0;
    var midSatSum = 0;
    var midCount = 0;
    var allR = 0;
    var allG = 0;
    var allB = 0;
    var allSatSum = 0;

    for (var row = 0; row < height; row++) {
      for (var col = 0; col < width; col++) {
        var idx = (row * width + col) * 4;
        var r = rgba[idx];
        var g = rgba[idx + 1];
        var b = rgba[idx + 2];

        var y = Math.max(0, Math.min(255, Math.round(0.2126 * r + 0.7152 * g + 0.0722 * b)));
        var lr = SRGB_TO_LIN_LUT[r];
        var lg = SRGB_TO_LIN_LUT[g];
        var lb = SRGB_TO_LIN_LUT[b];
        var yLin = 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;

        hist[y]++;
        binsRaw[Math.min(15, y >> 4)]++;
        sumY += y;
        sumYLin += yLin;

        var maxC = Math.max(r, g, b);
        var minC = Math.min(r, g, b);
        var sat = maxC > 0 ? (maxC - minC) / maxC : 0;

        if (maxC >= 248 || y >= 245) highlightClipCount++;
        if (y >= 215) brightCount++;
        if (y <= 20) shadowCrushCount++;
        if (y <= 55) darkCount++;

        if (row < topEndRow) {
          topSumY += y;
          topSumLin += yLin;
          topCount++;
        }
        if (row >= subStartRow) {
          subSumY += y;
          subSumLin += yLin;
          subCount++;
        }

        allR += lr;
        allG += lg;
        allB += lb;
        allSatSum += sat;
        if (y >= 40 && y <= 220) {
          midR += lr;
          midG += lg;
          midB += lb;
          midSatSum += sat;
          midCount++;
        }
      }
    }

    function percentile(pct) {
      var target = total * pct;
      var acc = 0;
      for (var i = 0; i < 256; i++) {
        acc += hist[i];
        if (acc >= target) return i;
      }
      return 255;
    }

    var p05 = percentile(0.05);
    var p50 = percentile(0.50);
    var p95 = percentile(0.95);
    var contrastSpread = p95 - p05;

    var highlightClipPct = (highlightClipCount / total) * 100;
    var brightPct = (brightCount / total) * 100;
    var shadowCrushPct = (shadowCrushCount / total) * 100;
    var darkPct = (darkCount / total) * 100;

    var meanY = sumY / total;
    var meanLin = Math.max(0.01, Math.min(0.95, sumYLin / total));
    var topMeanY = topCount ? (topSumY / topCount) : meanY;
    var topMeanLin = topCount ? (topSumLin / topCount) : meanLin;
    var subjectMeanY = subCount ? (subSumY / subCount) : meanY;
    var subjectMeanLin = subCount ? (subSumLin / subCount) : meanLin;

    var skySubjectStops = log2((topMeanLin + 0.005) / (subjectMeanLin + 0.005));
    var isBacklit = topMeanY > subjectMeanY + 25 && skySubjectStops >= 1.2 && brightPct >= 10;

    var linP05 = Math.max(0.003, SRGB_TO_LIN_LUT[p05]);
    var linP95 = Math.max(linP05, SRGB_TO_LIN_LUT[p95]);
    var rawSpread = log2(linP95 / linP05);
    var clipBonus = Math.min(2.2, (highlightClipPct / 15) + (shadowCrushPct / 18));
    var estRaw = Math.max(rawSpread * 0.70 + clipBonus, isBacklit ? (skySubjectStops * 1.1 + clipBonus * 0.6) : 0);
    var estimatedStopDiff = Math.max(1.0, Math.min(9.0, Math.round(estRaw * 2) / 2));

    var rawErr = log2(meanLin / 0.181);
    var exposureErrorStops;
    if (highlightClipPct >= 12 && rawErr > 0.25) {
      exposureErrorStops = Math.max(0.3, Math.min(2.0, rawErr));
    } else if (shadowCrushPct >= 20 && rawErr < -0.25) {
      exposureErrorStops = Math.min(-0.3, Math.max(-2.0, rawErr));
    } else {
      exposureErrorStops = Math.max(-1.0, Math.min(1.0, rawErr * 0.5));
    }

    var useMid = midCount >= Math.max(1, total * 0.05);
    var cDen = useMid ? midCount : total;
    var mR = (useMid ? midR : allR) / cDen;
    var mG = (useMid ? midG : allG) / cDen;
    var mB = (useMid ? midB : allB) / cDen;
    var rgbSum = mR + mG + mB + 1e-6;
    var warmth = (mR - mB) / rgbSum;
    var tint = (mG - (mR + mB) / 2) / rgbSum;
    var meanSat = (useMid ? midSatSum : allSatSum) / cDen;

    var maxBin = 1;
    for (var mi = 0; mi < 16; mi++) {
      if (binsRaw[mi] > maxBin) maxBin = binsRaw[mi];
    }
    var bins16 = [];
    for (var ni = 0; ni < 16; ni++) {
      bins16.push(Math.round((binsRaw[ni] / maxBin) * 100));
    }

    return {
      valid: true,
      meanY: meanY,
      p05: p05,
      p50: p50,
      p95: p95,
      contrastSpread: contrastSpread,
      highlightClipPct: highlightClipPct,
      brightPct: brightPct,
      shadowCrushPct: shadowCrushPct,
      darkPct: darkPct,
      topMeanY: topMeanY,
      subjectMeanY: subjectMeanY,
      isBacklit: isBacklit,
      skySubjectStops: skySubjectStops,
      estimatedStopDiff: estimatedStopDiff,
      exposureErrorStops: exposureErrorStops,
      warmth: warmth,
      tint: tint,
      meanSat: meanSat,
      bins16: bins16
    };
  }

  function analyzePhotoAndRecommend(opts, gear) {
    var g = getGear(gear);
    var pixels = opts && opts.pixels;
    if (!pixels || !pixels.valid) {
      return { valid: false };
    }

    var exif = (opts && opts.exif) || {};
    var mountedFilterStops = (opts && typeof opts.mountedFilterStops === 'number' && isFinite(opts.mountedFilterStops))
      ? opts.mountedFilterStops
      : 0;
    var goal = (opts && opts.goal) || 'auto'; // 'auto' | 'portrait' | 'landscape'
    var baseLookId = (opts && opts.baseLook) || 'FL';
    var look = CREATIVE_LOOKS[0];
    for (var li = 0; li < CREATIVE_LOOKS.length; li++) {
      if (CREATIVE_LOOKS[li].id === baseLookId) {
        look = CREATIVE_LOOKS[li];
        break;
      }
    }
    var videoProfile = (opts && opts.videoProfile) || 'slog3';
    var videoFps = (opts && opts.videoFps) || 24;

    var diffLimit = diffractionLimitFNumber(g);
    var mp = cameraMegapixels(g);
    var maxAp = g.lens.aperture.max;
    var minAp = g.lens.aperture.min;
    var wideMm = g.lens.focal_mm[0];

    var hasExifExposure = (typeof exif.fNumber === 'number' && exif.fNumber > 0 &&
      typeof exif.shutterSec === 'number' && exif.shutterSec > 0 &&
      typeof exif.iso === 'number' && exif.iso > 0);

    var evFromExif = hasExifExposure
      ? ev100(exif.fNumber, exif.shutterSec, exif.iso, mountedFilterStops)
      : null;
    var measuredSceneEv = evFromExif !== null
      ? Math.max(0, Math.min(17, Number((evFromExif + pixels.exposureErrorStops).toFixed(1))))
      : null;

    var issues = [];
    if (pixels.highlightClipPct >= 8) {
      issues.push({
        level: 'warn',
        code: 'HIGHLIGHT_CLIP',
        message: '하늘·하이라이트 약 ' + pixels.highlightClipPct.toFixed(0) + '%가 하얗게 날아갔습니다.'
      });
    }
    if (pixels.shadowCrushPct >= 18) {
      issues.push({
        level: 'warn',
        code: 'SHADOW_CRUSH',
        message: '어두운 암부 비중(' + pixels.shadowCrushPct.toFixed(0) + '%)이 커서 디테일이 묻힙니다.'
      });
    }
    if (pixels.isBacklit && pixels.estimatedStopDiff >= 5.5) {
      issues.push({
        level: 'warn',
        code: 'BACKLIGHT_DR',
        message: '상단 하늘과 피사체 명암차가 약 ' + pixels.estimatedStopDiff.toFixed(1) + '스톱인 역광입니다.'
      });
    }
    if (hasExifExposure && exif.fNumber > diffLimit) {
      issues.push({
        level: 'warn',
        code: 'DIFFRACTION',
        message: '조리개 ' + fmtF(exif.fNumber) + '는 f/' + diffLimit + '보다 어두워 ' + mp + 'MP 센서 회절로 살짝 무릅니다.'
      });
    }
    if (hasExifExposure && exif.iso > 12800) {
      issues.push({
        level: 'warn',
        code: 'HIGH_ISO',
        message: 'ISO ' + exif.iso + '로 노이즈가 크게 낍니다. 조리개를 열거나 셔터·빛을 확보하세요.'
      });
    }
    var focal = (exif.focalMm && exif.focalMm > 0) ? exif.focalMm : wideMm;
    var motionThresh = goal === 'portrait' ? (1 / 125) : (1 / 30);
    if (hasExifExposure && exif.shutterSec > motionThresh + 1e-9) {
      issues.push({
        level: 'warn',
        code: 'SLOW_SHUTTER',
        message: '셔터 ' + formatShutter(exif.shutterSec) + '는 ' + focal + 'mm 촬영 시 바디 IBIS(' + g.camera.ibis_stops.value + '스톱)가 있어도 피사체 움직임이 흔들릴 수 있습니다.'
      });
    }
    if (pixels.contrastSpread < 115 && pixels.highlightClipPct < 5) {
      issues.push({
        level: 'info',
        code: 'LOW_CONTRAST',
        message: '흐린 날·그늘처럼 대비가 평탄한 장면입니다. 명암·명료도를 살짝 올리면 또렷해집니다.'
      });
    }
    if (pixels.warmth < -0.05 || pixels.tint > 0.045) {
      issues.push({
        level: 'info',
        code: 'COLOR_CAST',
        message: '화면이 다소 차갑거나(푸른기) 녹색 치우침이 감지되어 WB 미세 보정을 권합니다.'
      });
    }

    function clampLook(v, range) {
      return Math.max(range[0], Math.min(range[1], Math.round(v)));
    }

    var adjHighlights = 0;
    if (pixels.highlightClipPct >= 20) adjHighlights = -7;
    else if (pixels.highlightClipPct >= 10) adjHighlights = -5;
    else if (pixels.highlightClipPct >= 4) adjHighlights = -3;
    else if (pixels.contrastSpread < 110 && pixels.brightPct < 10) adjHighlights = 1;
    adjHighlights = clampLook(adjHighlights, CREATIVE_LOOK_LIMITS.highlights);

    var adjShadows = 0;
    if (pixels.isBacklit && pixels.shadowCrushPct >= 10) adjShadows = 6;
    else if (pixels.isBacklit || pixels.shadowCrushPct >= 15) adjShadows = 4;
    else if (pixels.shadowCrushPct >= 6) adjShadows = 2;
    else if (pixels.contrastSpread < 100 && pixels.darkPct < 8) adjShadows = -2;
    adjShadows = clampLook(adjShadows, CREATIVE_LOOK_LIMITS.shadows);

    var adjContrast = 0;
    if (pixels.estimatedStopDiff >= 6.0) adjContrast = (goal === 'portrait' || look.id === 'PT' || look.id === 'SH') ? -2 : -3;
    else if (pixels.estimatedStopDiff >= 5.0) adjContrast = -2;
    else if (pixels.contrastSpread < 95) adjContrast = 3;
    else if (pixels.contrastSpread < 118) adjContrast = 2;
    adjContrast = clampLook(adjContrast, CREATIVE_LOOK_LIMITS.contrast);

    var adjClarity = 0;
    if (goal !== 'portrait' && look.id !== 'PT' && look.id !== 'SH') {
      if (pixels.contrastSpread < 95) adjClarity = 3;
      else if (pixels.contrastSpread < 118) adjClarity = 2;
    }
    adjClarity = clampLook(adjClarity, CREATIVE_LOOK_LIMITS.clarity);

    var adjSaturation = null;
    if (!look.mono) {
      var satVal = 0;
      if (pixels.meanSat < 0.18 && pixels.contrastSpread < 125) satVal = 2;
      else if (pixels.meanSat > 0.48) satVal = -1;
      adjSaturation = clampLook(satVal, CREATIVE_LOOK_LIMITS.saturation);
    }

    var adjFade = clampLook(0, CREATIVE_LOOK_LIMITS.fade);

    var wbAb = pixels.warmth < -0.10 ? 'A2' : (pixels.warmth < -0.04 ? 'A1' : (pixels.warmth > 0.14 ? 'B1' : '0'));
    var wbGm = pixels.tint > 0.08 ? 'M2' : (pixels.tint > 0.04 ? 'M1' : (pixels.tint < -0.06 ? 'G1' : '0'));
    var wbParts = [];
    if (wbAb !== '0') wbParts.push(wbAb);
    if (wbGm !== '0') wbParts.push(wbGm);
    var wbLabel = wbParts.length ? ('WB 시프트 ' + wbParts.join(' · ')) : 'WB 기본 유지';
    var wbReason = wbParts.length
      ? (wbAb === 'B1' ? '과한 주황기를 살짝 눌러 피부·색 균형 유지' : '흐린 날 푸른기/그늘 녹색기 중화')
      : '색 치우침이 크지 않습니다.';

    var changedItems = [];
    function pushChange(key, shortKey, label, val, range, reason) {
      if (val === null || val === 0) return;
      changedItems.push({
        key: key,
        shortKey: shortKey,
        label: label,
        value: val,
        formatted: (val > 0 ? '+' : '') + val,
        rangeLabel: range[0] + '~' + (range[1] > 0 ? '+' + range[1] : range[1]),
        reason: reason
      });
    }
    pushChange('highlights', 'H', '하이라이트', adjHighlights, CREATIVE_LOOK_LIMITS.highlights, adjHighlights < 0 ? '하늘·밝은 부분 디테일 보호' : '밝은 톤 생기 추가');
    pushChange('shadows', 'S', '섀도우', adjShadows, CREATIVE_LOOK_LIMITS.shadows, adjShadows > 0 ? '어두운 얼굴·암부 살리기' : '검은 톤 깊이 강조');
    pushChange('contrast', 'C', '명암', adjContrast, CREATIVE_LOOK_LIMITS.contrast, adjContrast < 0 ? '강한 명암차 완화해 DR 확보' : '평탄한 빛에 입체감 보강');
    pushChange('clarity', 'Cl', '명료도', adjClarity, CREATIVE_LOOK_LIMITS.clarity, '흐린 풍경 윤곽 보강 (사진 전용)');
    pushChange('saturation', 'Sat', '채도', adjSaturation, CREATIVE_LOOK_LIMITS.saturation, adjSaturation > 0 ? '흐린 날 탁한 색감 보강' : '강한 색 포화 억제');

    var photoRec = null;
    if (measuredSceneEv !== null) {
      var targetF;
      if (goal === 'portrait') {
        targetF = maxAp;
      } else if (goal === 'landscape') {
        targetF = Math.min(8, minAp);
      } else if (exif.fNumber > diffLimit) {
        targetF = Math.min(8, minAp);
      } else if (exif.iso > 3200 && exif.fNumber > maxAp) {
        targetF = maxAp;
      } else {
        targetF = snapToStep(Math.max(maxAp, Math.min(minAp, exif.fNumber)), APERTURE_STOPS_THIRD, 'nearest');
      }

      var protectStops = pixels.highlightClipPct >= 15 ? 0.7 : (pixels.highlightClipPct >= 8 ? 0.3 : 0);
      var effectiveCamEv = measuredSceneEv + protectStops;
      var minSafeSec = goal === 'portrait' ? (focal >= 70 ? (1 / 250) : (1 / 125)) : (focal >= 70 ? (1 / 125) : (1 / 60));
      var natIso = g.camera.iso_photo.native[0];
      var shAtBase = (targetF * targetF) / Math.pow(2, effectiveCamEv);

      var targetShutter;
      var targetIso;
      var shutterModeNote;

      if (shAtBase <= minSafeSec) {
        targetIso = natIso;
        var needElec = shAtBase < parseShutter(g.camera.shutter.mechanical[0]) - 1e-9;
        var shSteps = getShutterStepsForMode(needElec ? 'photo_elec' : 'photo_mech', g);
        targetShutter = snapShutter(shAtBase, shSteps);
        shutterModeNote = needElec ? ('전자 셔터 전환 (' + g.camera.shutter.mechanical[0] + '초 초과)') : '기계식 셔터';
      } else {
        var mechSteps = getShutterStepsForMode('photo_mech', g);
        targetShutter = snapShutter(minSafeSec, mechSteps);
        var rawIso = 100 * Math.pow(2, log2((targetF * targetF) / targetShutter.sec) - effectiveCamEv);
        var photoIsos = getIsoStepsForMode('photo_mech', g);
        targetIso = snapToStep(Math.max(natIso, Math.min(g.camera.iso_photo.extended[1], rawIso)), photoIsos, 'nearest');
        shutterModeNote = '기계식 셔터 (흔들림 방지 하한 고정)';
      }

      var meteringAdvice;
      var evCompAdvice;
      if (pixels.estimatedStopDiff >= 6.0 && pixels.highlightClipPct >= 10) {
        meteringAdvice = '하이라이트 중점 측광 + 브라케팅(±2EV 3장)';
        evCompAdvice = '-0.7 EV (하늘 보호 후 RAW 암부 복원 또는 HDR 합성)';
      } else if (pixels.highlightClipPct >= 8) {
        meteringAdvice = '하이라이트 중점 측광';
        evCompAdvice = pixels.highlightClipPct >= 15 ? '-0.7 EV (날아간 하늘 방지)' : '-0.3 EV (하이라이트 보호)';
      } else if (pixels.shadowCrushPct >= 20) {
        meteringAdvice = '멀티 + 얼굴 우선 측광';
        evCompAdvice = '+0.3 ~ +0.7 EV (어두운 피사체 살리기)';
      } else {
        meteringAdvice = '멀티 + 얼굴 우선 측광';
        evCompAdvice = '0.0 EV (현재 노출 균형 양호)';
      }

      photoRec = {
        available: true,
        fNumber: targetF,
        shutter: targetShutter,
        iso: targetIso,
        shutterModeNote: shutterModeNote,
        meteringAdvice: meteringAdvice,
        evCompAdvice: evCompAdvice,
        cplTip: (pixels.highlightClipPct >= 8 || pixels.isBacklit)
          ? ('해와 90° 방향에서 H&Y CPL로 하늘 감광 가능 (' + wideMm + 'mm 광각 얼룩 확인)')
          : null
      };
    } else {
      photoRec = {
        available: false,
        fNumber: null,
        shutter: null,
        iso: null,
        meteringAdvice: pixels.highlightClipPct >= 8 ? '하이라이트 중점 측광' : '멀티 + 얼굴 우선 측광',
        evCompAdvice: pixels.highlightClipPct >= 12 ? '-0.7 EV 권장' : (pixels.shadowCrushPct >= 20 ? '+0.5 EV 권장' : '0.0 EV'),
        cplTip: (pixels.highlightClipPct >= 8 || pixels.isBacklit)
          ? ('해와 90° 방향에서 H&Y CPL 활용 (' + wideMm + 'mm 광각 얼룩 확인)')
          : null
      };
    }

    var videoRec;
    if (measuredSceneEv !== null) {
      var vidAp = goal === 'landscape' ? Math.min(5.6, minAp) : maxAp;
      var vidSolve = solveVideoNd({
        fps: videoFps,
        fNumber: vidAp,
        sceneEv: measuredSceneEv,
        profile: videoProfile
      }, g);
      var vidDisplay = formatTabCDisplay(vidSolve, g);
      videoRec = {
        available: true,
        measuredSceneEv: measuredSceneEv,
        fNumber: vidAp,
        fps: videoFps,
        profile: videoProfile,
        solve: vidSolve,
        display: vidDisplay
      };
    } else {
      videoRec = {
        available: false,
        reason: 'EXIF 노출값(조리개·셔터·ISO)이 없어 자동 EV 역산이 어렵습니다. 아래 수동 입력이나 C탭을 이용하세요.'
      };
    }

    var hasWarn = issues.some(function (it) { return it.level === 'warn'; });
    var statusCls = hasWarn ? 'status-warn' : 'status-ok';
    var tagCls = hasWarn ? 'tag-warn' : 'tag-ok';

    var headline;
    var stickyText;
    if (photoRec.available) {
      var shShort = photoRec.shutter.label.replace(/초$/, '');
      headline = fmtF(photoRec.fNumber) + ' · ' + photoRec.shutter.label + ' · ISO ' + photoRec.iso;
      stickyText = fmtF(photoRec.fNumber) + ' · ' + shShort + ' · ' + photoRec.iso;
      if (stickyText.length > 22) {
        stickyText = fmtF(photoRec.fNumber) + ' ' + shShort + ' I' + photoRec.iso;
      }
    } else if (changedItems.length) {
      headline = changedItems.slice(0, 3).map(function (c) { return c.label + ' ' + c.formatted; }).join(' · ');
      stickyText = changedItems.slice(0, 3).map(function (c) { return c.shortKey + c.formatted; }).join(' · ');
      if (stickyText.length > 22) {
        stickyText = changedItems.slice(0, 2).map(function (c) { return c.shortKey + c.formatted; }).join(' ');
      }
    } else {
      headline = look.id + ' 기본 유지 (노출·톤 양호)';
      stickyText = look.id + ' 기본 유지';
    }

    var stickySub = measuredSceneEv !== null
      ? ('EV' + measuredSceneEv.toFixed(1) + ' · +' + pixels.estimatedStopDiff.toFixed(1))
      : ('명암 +' + pixels.estimatedStopDiff.toFixed(1) + '스톱');

    var why = measuredSceneEv !== null
      ? ('EXIF·픽셀 역산 장면 밝기 EV ' + measuredSceneEv.toFixed(1) + ' · 명암차 약 ' + pixels.estimatedStopDiff.toFixed(1) + '스톱 기준 추천 세팅입니다.')
      : ('EXIF 없는 이미지라 화면 픽셀(명암차 약 ' + pixels.estimatedStopDiff.toFixed(1) + '스톱)만으로 룩·노출 보정을 안내합니다.');

    return {
      valid: true,
      hasExifExposure: hasExifExposure,
      evFromExif: evFromExif,
      measuredSceneEv: measuredSceneEv,
      statusCls: statusCls,
      tagCls: tagCls,
      headline: headline,
      stickyText: stickyText,
      stickySub: stickySub,
      why: why,
      issues: issues,
      creativeLook: {
        baseLook: look,
        adjustments: {
          contrast: adjContrast,
          highlights: adjHighlights,
          shadows: adjShadows,
          fade: adjFade,
          saturation: adjSaturation,
          clarity: adjClarity
        },
        wbShift: { ab: wbAb, gm: wbGm, label: wbLabel, reason: wbReason },
        changedItems: changedItems,
        ppWarning: '크리에이티브 룩은 픽처 프로파일(S-Log3·S-Cinetone) OFF에서만 적용됩니다. 명료도(Clarity)는 사진 전용입니다.'
      },
      photoRec: photoRec,
      videoRec: videoRec
    };
  }

  // --- Color Zone / Spot Meter (Live Viewfinder & Photo) ---

  var COLOR_ZONE_TABLE = [
    { zone: 0, roman: '0', name: '완전 블랙', colorHint: '디테일 없는 순수 검정' },
    { zone: 1, roman: 'I', name: '거의 검정', colorHint: '질감 거의 없음' },
    { zone: 2, roman: 'II', name: '짙은 그림자', colorHint: '어두운 질감 시작' },
    { zone: 3, roman: 'III', name: '암부 디테일', colorHint: '컬러 암부 질감 하한' },
    { zone: 4, roman: 'IV', name: '어두운 중간톤', colorHint: '그늘·짙은 녹음·어두운 피부' },
    { zone: 5, roman: 'V', name: '18% 기준 회색', colorHint: '중간톤·맑은 파란 하늘' },
    { zone: 6, roman: 'VI', name: '밝은 피부·피사체', colorHint: '컬러 인물 피부 추천 존' },
    { zone: 7, roman: 'VII', name: '밝은 하이라이트', colorHint: '흰 옷·컬러 클리핑 안전선' },
    { zone: 8, roman: 'VIII', name: '매우 밝은 톤', colorHint: '하이라이트 질감 한계' },
    { zone: 9, roman: 'IX', name: '거의 화이트', colorHint: '채널 클리핑 위험' },
    { zone: 10, roman: 'X', name: '순수 화이트', colorHint: '완전 날림 (정보 없음)' }
  ];

  var COLOR_ZONE_TARGETS = {
    table: COLOR_ZONE_TABLE,
    quickTargets: [
      { zone: 3, label: '존 3', role: '암부 질감', deltaFrom5: -2 },
      { zone: 4, label: '존 4', role: '그늘·녹음', deltaFrom5: -1 },
      { zone: 5, label: '존 5', role: '중간·하늘', deltaFrom5: 0 },
      { zone: 6, label: '존 6', role: '인물 피부', deltaFrom5: 1 },
      { zone: 7, label: '존 7', role: '하이라이트 보존', deltaFrom5: 2 }
    ]
  };

  var COLOR_METER_FORMATS = {
    photo_raw: {
      id: 'photo_raw',
      label: '사진 RAW',
      highlightCeiling: 8.2,
      shadowFloor: 2.0,
      comfortableSpread: 6.2
    },
    photo_jpeg: {
      id: 'photo_jpeg',
      label: '사진 JPEG · 룩',
      highlightCeiling: 7.3,
      shadowFloor: 3.0,
      comfortableSpread: 4.3
    },
    video_slog3: {
      id: 'video_slog3',
      label: '영상 S-Log3',
      highlightCeiling: 9.0,
      shadowFloor: 2.2,
      comfortableSpread: 6.8
    }
  };

  var COLOR_SUBJECT_PRESETS = [
    { id: 'skin', label: '피부', targetZone: 5.7, role: '인물 피부 최적', deltaFrom5: 0.7 },
    { id: 'standard', label: '표준·색감', targetZone: 5.0, role: '풍경·파란 하늘·18%', deltaFrom5: 0.0 },
    { id: 'highlight', label: '하늘·흰색', targetZone: 7.0, role: '하이라이트 보호 ETTR', deltaFrom5: 2.0 },
    { id: 'shadow', label: '암부 질감', targetZone: 3.0, role: '어두운 색감·질감', deltaFrom5: -2.0 }
  ];

  var COLOR_SCENE_MODES = {
    landscape_sky: {
      id: 'landscape_sky',
      label: '하늘·산 풍경',
      targetZone: 7.0,
      purpose: 'landscape',
      preferredF: 8,
      preferredFocalMm: 35,
      lookId: 'VV',
      metering: '하이라이트 중점',
      tip: '하늘·구름은 존 7.0 이하로 지켜 색 날림을 막고, f/5.6~f/8로 산 능선까지 선명하게 담습니다. 해 90° 방향에서 CPL을 돌리면 하늘·녹음이 깊어집니다.'
    },
    portrait_subject: {
      id: 'portrait_subject',
      label: '인물 살리기',
      targetZone: 5.7,
      purpose: 'portrait',
      preferredF: 2.8,
      preferredFocalMm: 85,
      lookId: 'PT',
      metering: '얼굴 우선 다중',
      tip: 'f/2.8 최대 개방 + 70~100mm 망원으로 배경을 부드럽게 날리고, 피부톤을 존 5.7에 맞춰 화사하게 살립니다.'
    },
    portrait_both: {
      id: 'portrait_both',
      label: '인물+배경 둘 다',
      targetZone: 5.7,
      purpose: 'landscape',
      preferredF: 10,
      preferredFocalMm: 35,
      lookId: 'NT',
      metering: '다중 측광',
      tip: '35mm 광각 + f/8~f/10으로 조화평균 초점거리에 맞추면 인물(2m)과 배경(20m)이 동시에 선명해집니다. (f/11 초과 회절 주의)'
    },
    standard: {
      id: 'standard',
      label: '자유 측광',
      targetZone: 5.0,
      purpose: 'general',
      preferredF: null,
      preferredFocalMm: 35,
      lookId: 'FL',
      metering: '다중 측광',
      tip: '원하는 지점을 탭하고 목표 존·조리개를 직접 조절해 노출 변화를 미리 확인합니다.'
    }
  };

  var WEATHER_PRESETS = {
    sunny: {
      id: 'sunny',
      label: '맑은 대낮',
      ev: 15.0,
      evComp: -0.3,
      wbHint: '태양광 (5500K)',
      filterHint: 'CPL 권장 (하늘 반사 제거)',
      contrastAdj: 1.06,
      saturateAdj: 1.05,
      warmSepia: 0.0
    },
    cloudy: {
      id: 'cloudy',
      label: '구름·흐림',
      ev: 13.0,
      evComp: 0.0,
      wbHint: '흐림 / A1 따뜻하게',
      filterHint: '필터 없음 또는 CPL',
      contrastAdj: 1.08,
      saturateAdj: 1.12,
      warmSepia: 0.06
    },
    sunset: {
      id: 'sunset',
      label: '노을·역광',
      ev: 10.5,
      evComp: -0.7,
      wbHint: '태양광 고정 (노을 색감 유지)',
      filterHint: 'CPL 90° 또는 그라데이션 주의',
      contrastAdj: 1.10,
      saturateAdj: 1.15,
      warmSepia: 0.14
    },
    indoor: {
      id: 'indoor',
      label: '그늘·실내',
      ev: 8.0,
      evComp: 0.3,
      wbHint: 'AWB-W (화이트 우선) 또는 A1',
      filterHint: 'ND/CPL 제거 (빛 손실 방지)',
      contrastAdj: 0.98,
      saturateAdj: 1.02,
      warmSepia: 0.04
    }
  };

  var ENV_ONECLICK_PRESETS = [
    {
      id: 'sunny_landscape',
      label: '☀️ 맑은 날·풍경/산',
      meteringMode: 'highlight',
      sceneId: 'landscape_sky',
      weatherId: 'sunny',
      focalMm: 35,
      targetZone: 7.0,
      formatId: 'photo_raw',
      iso: 100,
      evComp: -0.3,
      selectedFNumber: 8,
      shutterMode: 'photo_mech',
      note: '35mm · f/8 · 하이라이트 중점 · 하늘/산 색감 보호 (CPL 90° 권장)'
    },
    {
      id: 'sunny_backlight_portrait',
      label: '☀️ 맑은 날·역광 인물',
      meteringMode: 'spot',
      sceneId: 'portrait_subject',
      weatherId: 'sunny',
      focalMm: 85,
      targetZone: 5.7,
      formatId: 'photo_raw',
      iso: 100,
      evComp: 0.3,
      selectedFNumber: 2.8,
      shutterMode: 'photo_elec',
      note: '85mm · f/2.8 · 얼굴 스팟(존 5.7) · 전자셔터 1/8000 지원'
    },
    {
      id: 'travel_both_sharp',
      label: '🏔️ 인물+배경 둘 다',
      meteringMode: 'multi',
      sceneId: 'portrait_both',
      weatherId: 'sunny',
      focalMm: 35,
      targetZone: 5.7,
      formatId: 'photo_raw',
      iso: 100,
      evComp: 0.0,
      selectedFNumber: 10,
      shutterMode: 'photo_mech',
      note: '35mm · f/10 · 멀티 측광 · 인물(2m)+배경(20m) 동시 선명'
    },
    {
      id: 'cloudy_snap',
      label: '☁️ 흐린 날·인물/스냅',
      meteringMode: 'multi',
      sceneId: 'portrait_subject',
      weatherId: 'cloudy',
      focalMm: 50,
      targetZone: 5.7,
      formatId: 'photo_raw',
      iso: 100,
      evComp: 0.0,
      selectedFNumber: 2.8,
      shutterMode: 'photo_mech',
      note: '50mm · f/2.8 · 멀티 측광 · 확산광 피부톤 최적'
    },
    {
      id: 'sunset_golden',
      label: '🌅 노을·골든아워',
      meteringMode: 'highlight',
      sceneId: 'landscape_sky',
      weatherId: 'sunset',
      focalMm: 50,
      targetZone: 7.0,
      formatId: 'photo_raw',
      iso: 200,
      evComp: -0.7,
      selectedFNumber: 5.6,
      shutterMode: 'photo_mech',
      note: '50mm · f/5.6 · 하이라이트 중점(-0.7 EV) · 태양광 WB 고정'
    },
    {
      id: 'outdoor_video_slog3',
      label: '🎬 야외 24p 영상',
      meteringMode: 'highlight',
      sceneId: 'portrait_subject',
      weatherId: 'sunny',
      focalMm: 35,
      targetZone: 5.7,
      formatId: 'video_slog3',
      iso: 800,
      evComp: 0.0,
      selectedFNumber: 2.8,
      shutterMode: 'photo_mech',
      note: '24p 1/50 · S-Log3 ISO 800 · H&Y VND 다이얼 자동 계산'
    }
  ];

  function clampByte(v) {
    var n = Math.round(Number(v) || 0);
    return n < 0 ? 0 : (n > 255 ? 255 : n);
  }

  function srgbRgbToLuminance(r, g, b) {
    var rb = clampByte(r);
    var gb = clampByte(g);
    var bb = clampByte(b);
    var lr = SRGB_TO_LIN_LUT[rb];
    var lg = SRGB_TO_LIN_LUT[gb];
    var lb = SRGB_TO_LIN_LUT[bb];
    var yLin = 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
    var ySrgb = (0.2126 * rb + 0.7152 * gb + 0.0722 * bb) / 255;
    var clippedChannels = [];
    if (rb >= 248) clippedChannels.push('R');
    if (gb >= 248) clippedChannels.push('G');
    if (bb >= 248) clippedChannels.push('B');
    return {
      yLin: yLin,
      ySrgb: ySrgb,
      maxChannel: Math.max(rb, gb, bb),
      minChannel: Math.min(rb, gb, bb),
      clippedChannels: clippedChannels,
      crushed: rb <= 8 && gb <= 8 && bb <= 8
    };
  }

  function sampleSpotFromRgba(rgba, width, height, normX, normY, radiusPx) {
    if (!rgba || !width || !height) {
      return {
        yLin: 0.18,
        meanR: 118,
        meanG: 118,
        meanB: 118,
        clipWarn: false,
        clippedChannelLabel: '',
        crushWarn: false,
        pixelCount: 0
      };
    }
    var nx = (typeof normX === 'number' && isFinite(normX)) ? Math.max(0, Math.min(1, normX)) : 0.5;
    var ny = (typeof normY === 'number' && isFinite(normY)) ? Math.max(0, Math.min(1, normY)) : 0.5;
    var rad = (typeof radiusPx === 'number' && isFinite(radiusPx) && radiusPx >= 0) ? Math.round(radiusPx) : 3;
    var cx = Math.min(width - 1, Math.max(0, Math.round(nx * (width - 1))));
    var cy = Math.min(height - 1, Math.max(0, Math.round(ny * (height - 1))));
    var x0 = Math.max(0, cx - rad);
    var x1 = Math.min(width - 1, cx + rad);
    var y0 = Math.max(0, cy - rad);
    var y1 = Math.min(height - 1, cy + rad);

    var sumLr = 0;
    var sumLg = 0;
    var sumLb = 0;
    var sumR = 0;
    var sumG = 0;
    var sumB = 0;
    var clipR = 0;
    var clipG = 0;
    var clipB = 0;
    var count = 0;

    for (var py = y0; py <= y1; py++) {
      var rowOff = py * width * 4;
      for (var px = x0; px <= x1; px++) {
        var idx = rowOff + px * 4;
        var r = clampByte(rgba[idx]);
        var g = clampByte(rgba[idx + 1]);
        var b = clampByte(rgba[idx + 2]);
        sumLr += SRGB_TO_LIN_LUT[r];
        sumLg += SRGB_TO_LIN_LUT[g];
        sumLb += SRGB_TO_LIN_LUT[b];
        sumR += r;
        sumG += g;
        sumB += b;
        if (r >= 248) clipR++;
        if (g >= 248) clipG++;
        if (b >= 248) clipB++;
        count++;
      }
    }

    if (count === 0) count = 1;
    var meanLr = sumLr / count;
    var meanLg = sumLg / count;
    var meanLb = sumLb / count;
    var yLin = 0.2126 * meanLr + 0.7152 * meanLg + 0.0722 * meanLb;
    var meanR = Math.round(sumR / count);
    var meanG = Math.round(sumG / count);
    var meanB = Math.round(sumB / count);

    var clipped = [];
    if (meanR >= 245 || clipR / count >= 0.25) clipped.push('R');
    if (meanG >= 245 || clipG / count >= 0.25) clipped.push('G');
    if (meanB >= 245 || clipB / count >= 0.25) clipped.push('B');

    return {
      yLin: yLin,
      meanR: meanR,
      meanG: meanG,
      meanB: meanB,
      clipWarn: clipped.length > 0,
      clippedChannelLabel: clipped.join(''),
      crushWarn: yLin <= 0.004,
      pixelCount: count
    };
  }

  var SONY_METERING_MODES = [
    { id: 'spot', label: '스팟', desc: '탭한 1점만 정밀 측광' },
    { id: 'multi', label: '멀티', desc: '화면 전체 균형 분할 측광' },
    { id: 'center', label: '중앙 중점', desc: '화면 중앙(65%) 중심 측광' },
    { id: 'highlight', label: '하이라이트 중점', desc: '가장 밝은 하늘·하이라이트 보존' },
    { id: 'average', label: '전체 평균', desc: '화면 전체 균일 평균' }
  ];

  function sampleMeteringModeFromRgba(rgba, width, height, modeId, normX, normY) {
    var mId = modeId || 'spot';
    if (mId === 'spot' || !rgba || !width || !height) {
      var sp = sampleSpotFromRgba(rgba, width, height, normX, normY, 3);
      sp.modeId = 'spot';
      sp.modeLabel = '스팟';
      return sp;
    }

    var sumLr = 0, sumLg = 0, sumLb = 0, sumW = 0;
    var sumR = 0, sumG = 0, sumB = 0;
    var clipR = 0, clipG = 0, clipB = 0;
    var count = 0;
    var lumList = mId === 'highlight' ? [] : null;
    var cx = (width - 1) * 0.5;
    var cy = (height - 1) * 0.5;
    var maxDist = Math.sqrt(cx * cx + cy * cy) || 1;
    var step = (width * height > 20000) ? 2 : 1;

    for (var py = 0; py < height; py += step) {
      var rowOff = py * width * 4;
      for (var px = 0; px < width; px += step) {
        var idx = rowOff + px * 4;
        var r = clampByte(rgba[idx]);
        var g = clampByte(rgba[idx + 1]);
        var b = clampByte(rgba[idx + 2]);
        var lr = SRGB_TO_LIN_LUT[r];
        var lg = SRGB_TO_LIN_LUT[g];
        var lb = SRGB_TO_LIN_LUT[b];

        if (mId === 'highlight') {
          var pyLin = 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
          lumList.push({ yLin: pyLin, r: r, g: g, b: b });
        } else {
          var w = 1.0;
          if (mId === 'center') {
            var dx = px - cx;
            var dy = py - cy;
            var dist = Math.sqrt(dx * dx + dy * dy) / maxDist;
            w = dist <= 0.42 ? 2.6 : 0.6;
          } else if (mId === 'multi') {
            var nx = px / width;
            var ny = py / height;
            var inMidX = nx >= 0.2 && nx <= 0.8;
            var inMidY = ny >= 0.2 && ny <= 0.8;
            w = (inMidX && inMidY) ? 1.5 : 0.85;
          }
          sumLr += lr * w;
          sumLg += lg * w;
          sumLb += lb * w;
          sumR += r * w;
          sumG += g * w;
          sumB += b * w;
          sumW += w;
        }
        if (r >= 248) clipR++;
        if (g >= 248) clipG++;
        if (b >= 248) clipB++;
        count++;
      }
    }

    if (count === 0) count = 1;
    var yLin, meanR, meanG, meanB;
    if (mId === 'highlight' && lumList.length > 0) {
      lumList.sort(function (a, b) { return a.yLin - b.yLin; });
      var startIdx = Math.max(0, Math.floor(lumList.length * 0.90));
      var endIdx = Math.min(lumList.length - 1, Math.floor(lumList.length * 0.98));
      var hSumY = 0, hR = 0, hG = 0, hB = 0, hCnt = 0;
      for (var hi = startIdx; hi <= endIdx; hi++) {
        hSumY += lumList[hi].yLin;
        hR += lumList[hi].r;
        hG += lumList[hi].g;
        hB += lumList[hi].b;
        hCnt++;
      }
      if (hCnt === 0) hCnt = 1;
      yLin = hSumY / hCnt;
      meanR = Math.round(hR / hCnt);
      meanG = Math.round(hG / hCnt);
      meanB = Math.round(hB / hCnt);
    } else {
      if (sumW === 0) sumW = 1;
      yLin = 0.2126 * (sumLr / sumW) + 0.7152 * (sumLg / sumW) + 0.0722 * (sumLb / sumW);
      meanR = Math.round(sumR / sumW);
      meanG = Math.round(sumG / sumW);
      meanB = Math.round(sumB / sumW);
    }

    var clipped = [];
    if (meanR >= 245 || clipR / count >= 0.15) clipped.push('R');
    if (meanG >= 245 || clipG / count >= 0.15) clipped.push('G');
    if (meanB >= 245 || clipB / count >= 0.15) clipped.push('B');
    var modeName = '멀티';
    for (var mi = 0; mi < SONY_METERING_MODES.length; mi++) {
      if (SONY_METERING_MODES[mi].id === mId) { modeName = SONY_METERING_MODES[mi].label; break; }
    }
    return {
      yLin: yLin,
      meanR: meanR,
      meanG: meanG,
      meanB: meanB,
      clipWarn: clipped.length > 0,
      clippedChannelLabel: clipped.join(''),
      crushWarn: yLin <= 0.004,
      pixelCount: count,
      modeId: mId,
      modeLabel: modeName
    };
  }

  function luminanceToZone(yLin, refYLin) {
    var ref = (typeof refYLin === 'number' && isFinite(refYLin) && refYLin > 0) ? refYLin : 0.18;
    var safeY = (typeof yLin === 'number' && isFinite(yLin)) ? Math.max(0.0005, yLin) : 0.18;
    var deltaEv = log2(safeY / ref);
    var exactZone = Math.max(0, Math.min(10, 5 + deltaEv));
    var zoneIndex = Math.round(exactZone);
    var zoneInfo = COLOR_ZONE_TABLE[zoneIndex] || COLOR_ZONE_TABLE[5];
    var drStatus = 'safe';
    if (exactZone >= 8.5) drStatus = 'clip';
    else if (exactZone >= 7.2) drStatus = 'high';
    else if (exactZone <= 2.2) drStatus = 'crush';

    return {
      deltaEv: deltaEv,
      exactZone: exactZone,
      zoneIndex: zoneIndex,
      zoneRoman: zoneInfo.roman,
      zoneInfo: zoneInfo,
      offsetWithinZone: exactZone - zoneIndex,
      drStatus: drStatus
    };
  }

  function computeZoneExposureLadder(opts, gear) {
    var o = opts || {};
    var g = getGear(gear);
    var anchorEv = (typeof o.anchorEv === 'number' && isFinite(o.anchorEv)) ? o.anchorEv : 15.0;
    var spotDeltaEv = (typeof o.spotDeltaEv === 'number' && isFinite(o.spotDeltaEv)) ? o.spotDeltaEv : 0;
    var targetZone = (typeof o.targetZone === 'number' && isFinite(o.targetZone))
      ? Math.max(3, Math.min(7.5, o.targetZone))
      : 5;
    var iso = (typeof o.iso === 'number' && isFinite(o.iso) && o.iso > 0) ? o.iso : g.camera.iso_photo.native[0];
    var ndStops = (typeof o.ndStops === 'number' && isFinite(o.ndStops) && o.ndStops >= 0) ? o.ndStops : 0;
    var shutterMode = o.shutterMode === 'photo_elec' ? 'photo_elec' : 'photo_mech';
    var purpose = o.purpose === 'portrait' ? 'portrait' : (o.purpose === 'landscape' ? 'landscape' : 'general');
    var focalMm = (typeof o.focalMm === 'number' && isFinite(o.focalMm) && o.focalMm > 0)
      ? o.focalMm
      : g.lens.focal_mm[0];

    var evComp = (typeof o.evComp === 'number' && isFinite(o.evComp)) ? o.evComp : 0;
    var placementShiftStops = spotDeltaEv - (targetZone - 5) - evComp;
    var targetEv100 = anchorEv + placementShiftStops;

    var modeSteps = getShutterStepsForMode(shutterMode, g);
    var fastestSec = modeSteps[0].sec;
    var slowestSec = modeSteps[modeSteps.length - 1].sec;
    var elecFastestSec = parseShutter(g.camera.shutter.electronic[0]);
    var diffLimit = diffractionLimitFNumber(g);
    var handheldLimitSec = 1 / Math.max(g.lens.focal_mm[0], focalMm);

    var baseApList = [2.8, 4, 5.6, 8, 10, 11, 16, 22];
    var minLensF = g.lens.aperture.max; // widest (smallest f-number)
    var maxLensF = g.lens.aperture.min; // narrowest (largest f-number)
    var apList = baseApList.filter(function (f) {
      return f >= minLensF - 1e-6 && f <= maxLensF + 1e-6;
    });
    if (apList.length === 0) apList = [minLensF];

    var scaleDenomFactor = Math.pow(2, targetEv100 - ndStops) * (iso / 100);
    var combos = apList.map(function (fNumber) {
      var rawSec = (fNumber * fNumber) / scaleDenomFactor;
      var inRange = rawSec >= fastestSec - 1e-9 && rawSec <= slowestSec + 1e-9;
      var snapped = inRange ? snapShutter(rawSec, modeSteps) : null;
      var tooFast = rawSec < fastestSec - 1e-9;
      var tooSlow = rawSec > slowestSec + 1e-9;
      var needsElectronic = tooFast && shutterMode === 'photo_mech' && rawSec >= elecFastestSec - 1e-9;
      var needsNd = tooFast && rawSec < elecFastestSec - 1e-9;
      return {
        fNumber: fNumber,
        fLabel: fmtF(fNumber),
        rawShutterSec: rawSec,
        snappedShutter: snapped,
        shutterLabel: snapped ? snapped.label.replace('초', '') : (tooFast ? '초과(빠름)' : '초과(느림)'),
        inRange: inRange,
        tooFast: tooFast,
        tooSlow: tooSlow,
        needsElectronic: needsElectronic,
        needsNd: needsNd,
        diffractionWarn: fNumber > diffLimit,
        handheldCaution: rawSec > handheldLimitSec
      };
    });

    var selectedF = (typeof o.selectedFNumber === 'number' && isFinite(o.selectedFNumber))
      ? o.selectedFNumber
      : combos[0].fNumber;
    var selectedCombo = combos[0];
    var hasExplicitF = typeof o.selectedFNumber === 'number' && isFinite(o.selectedFNumber);
    if (hasExplicitF) {
      for (var i = 0; i < combos.length; i++) {
        if (Math.abs(combos[i].fNumber - o.selectedFNumber) < 0.05) {
          selectedCombo = combos[i];
          break;
        }
      }
    } else {
      // Auto-pick best color combo for purpose within hardware limits
      var bestScore = -1e9;
      for (var j = 0; j < combos.length; j++) {
        var c = combos[j];
        var score = 0;
        if (c.inRange) score += 100;
        if (!c.diffractionWarn) score += 20;
        if (!c.handheldCaution) score += 15;
        if (purpose === 'portrait') {
          score -= Math.abs(c.fNumber - minLensF) * 4;
          if (c.rawShutterSec <= 1 / 125) score += 12;
        } else if (purpose === 'landscape') {
          score -= Math.abs(c.fNumber - 8) * 3;
        } else {
          score -= Math.abs(c.fNumber - 4) * 2;
        }
        if (score > bestScore) {
          bestScore = score;
          selectedCombo = c;
        }
      }
    }

    var elecSteps = getShutterStepsForMode('photo_elec', g);
    var activeTargetZone = (typeof o.highlightTargetZone === 'number' && isFinite(o.highlightTargetZone))
      ? o.highlightTargetZone
      : targetZone;
    var roundedTarget = Math.round(activeTargetZone);
    var zoneScale = [3, 4, 5, 6, 7].map(function (z) {
      var zoneEv = targetEv100 + (activeTargetZone - z);
      var zSec = (selectedCombo.fNumber * selectedCombo.fNumber) / (Math.pow(2, zoneEv - ndStops) * (iso / 100));
      var zInRange = zSec >= fastestSec - 1e-9 && zSec <= slowestSec + 1e-9;
      var zSnapped = zInRange ? snapShutter(zSec, modeSteps) : null;
      var zElec = (!zSnapped && zSec >= elecSteps[0].sec - 1e-9 && zSec <= elecSteps[elecSteps.length - 1].sec + 1e-9)
        ? snapShutter(zSec, elecSteps)
        : null;
      return {
        zone: z,
        label: '존 ' + z,
        deltaFrom5: z - 5,
        isTarget: z === roundedTarget,
        shutterLabel: zSnapped ? zSnapped.label.replace('초', '') : (zElec ? zElec.label.replace('초', '') : '초과'),
        inRange: zInRange
      };
    });

    return {
      anchorEv: anchorEv,
      spotDeltaEv: spotDeltaEv,
      targetZone: targetZone,
      placementShiftStops: placementShiftStops,
      targetEv100: targetEv100,
      iso: iso,
      ndStops: ndStops,
      shutterMode: shutterMode,
      purpose: purpose,
      diffractionLimit: diffLimit,
      combos: combos,
      selectedCombo: selectedCombo,
      zoneScale: zoneScale
    };
  }

  // Slowest safe handheld shutter for the light meter. The Tamron A078 has no OIS, so only
  // body IBIS helps; we credit it (IBIS_PRACTICAL_STOPS, estimate) only for static landscapes.
  function meterShutterFloor(purpose, focalMm, gear) {
    var g = getGear(gear);
    var focal = Math.max(g.lens.focal_mm[0], Math.min(g.lens.focal_mm[1], Number(focalMm) || g.lens.focal_mm[0]));
    var handheld = 1 / focal;
    if (purpose === 'portrait') {
      return { sec: Math.min(1 / 125, handheld), reason: '인물 움직임 방지 셔터' };
    }
    if (purpose === 'landscape') {
      return { sec: handheld * Math.pow(2, IBIS_PRACTICAL_STOPS), reason: focal + 'mm 손떨림 한계(바디 IBIS 반영)' };
    }
    return { sec: handheld, reason: focal + 'mm 손떨림 한계(1/초점거리)' };
  }

  function optimizeColorZoneExposure(opts, gear) {
    var o = opts || {};
    var g = getGear(gear);
    var formatId = o.formatId && COLOR_METER_FORMATS[o.formatId] ? o.formatId : 'photo_raw';
    var fmt = COLOR_METER_FORMATS[formatId];
    var purpose = o.purpose === 'portrait' ? 'portrait' : (o.purpose === 'landscape' ? 'landscape' : 'general');
    var anchorEv = (typeof o.anchorEv === 'number' && isFinite(o.anchorEv)) ? o.anchorEv : 15.0;
    var targetZone = (typeof o.targetZone === 'number' && isFinite(o.targetZone))
      ? Math.max(3, Math.min(7.5, o.targetZone))
      : (purpose === 'portrait' ? 5.7 : 5.0);
    var spotA = o.spotA || { deltaEv: 0, clipWarn: false, clippedChannelLabel: '' };
    var spotB = o.spotB || null;
    var iso = (typeof o.iso === 'number' && isFinite(o.iso) && o.iso > 0)
      ? o.iso
      : (formatId === 'video_slog3' ? g.camera.slog3_min_iso.value : g.camera.iso_photo.native[0]);
    var ndStops = (typeof o.ndStops === 'number' && isFinite(o.ndStops) && o.ndStops >= 0) ? o.ndStops : 0;

    var idealDeltaEv = spotA.deltaEv;
    var stopDiff = spotB ? Math.abs(spotB.deltaEv - spotA.deltaEv) : 0;
    var highDelta = spotB ? Math.max(spotA.deltaEv, spotB.deltaEv) : spotA.deltaEv;
    var projectedHighZone = targetZone + (highDelta - spotA.deltaEv);

    var status = 'ok';
    var headline = '최적 컬러 노출';
    var ettrShift = 0;
    var effectiveTargetZone = targetZone;
    var advice = '';
    var meteringMode = purpose === 'portrait' ? '얼굴 우선 다중' : '다중 측광';

    if (projectedHighZone > fmt.highlightCeiling) {
      ettrShift = projectedHighZone - fmt.highlightCeiling;
      effectiveTargetZone = targetZone - ettrShift;
      if (effectiveTargetZone >= fmt.shadowFloor) {
        status = 'warn';
        headline = '하이라이트 보호 보정 (-' + ettrShift.toFixed(1) + ' EV)';
        meteringMode = '하이라이트 중점';
        advice = fmt.label + ' 기준 밝은 영역이 존 ' + projectedHighZone.toFixed(1) + '에 닿아 -' + ettrShift.toFixed(1) + ' EV 내려 색 날림을 막습니다.';
      } else {
        status = 'err';
        headline = '1장 DR 초과 (명암차 ' + stopDiff.toFixed(1) + '스톱)';
        meteringMode = '하이라이트 중점 + 브라케팅';
        advice = formatId === 'video_slog3'
          ? 'S-Log3 한계에 근접했습니다. CPL 90° 감광 또는 역광 탭에서 각도를 조정하세요.'
          : '하이라이트와 암부를 한 장에 담기 어렵습니다. 브라케팅(±2EV 3장) 또는 그늘 이동을 권장합니다.';
      }
    } else if (spotA.clipWarn) {
      status = 'warn';
      headline = (spotA.clippedChannelLabel || 'RGB') + ' 채널 포화 주의';
      meteringMode = '하이라이트 중점';
      advice = '선택 지점의 ' + (spotA.clippedChannelLabel || 'RGB') + ' 채널이 포화 상태입니다. -0.3 ~ -0.7 EV 내리면 색 틀어짐을 줄일 수 있습니다.';
    } else {
      advice = purpose === 'portrait'
        ? '인물 피부톤(존 ' + targetZone.toFixed(1) + ')을 중심으로 색감·하이라이트가 안정적으로 보존됩니다.'
        : '색감 포화와 하이라이트 여유가 균형 잡힌 컬러 최적 노출입니다.';
    }

    var ladder = computeZoneExposureLadder({
      anchorEv: anchorEv,
      spotDeltaEv: idealDeltaEv + ettrShift,
      targetZone: targetZone,
      highlightTargetZone: effectiveTargetZone,
      evComp: o.evComp,
      iso: iso,
      ndStops: ndStops,
      shutterMode: o.shutterMode,
      selectedFNumber: o.selectedFNumber,
      purpose: purpose,
      focalMm: o.focalMm
    }, g);

    // Handheld guard: when the chosen shutter is slower than a safe handheld speed,
    // raise ISO (like ISO AUTO) instead of headlining an unusable shutter. Off on a tripod.
    var autoIso = null;
    if (formatId !== 'video_slog3' && !o.tripod) {
      var floorInfo = meterShutterFloor(purpose, o.focalMm, g);
      var selRaw = ladder.selectedCombo.rawShutterSec;
      if (isFinite(selRaw) && selRaw > floorInfo.sec * 1.12) {
        var autoCap = (g.camera.iso_photo.auto_default || [100, 12800])[1];
        var isoSteps = getIsoStepsForMode('photo', g).filter(function (v) { return v >= iso; });
        var wantIso = iso * selRaw / floorInfo.sec;
        var newIso = snapToStep(wantIso, isoSteps, 'ceil');
        var stillSlow = false;
        if (newIso === null || newIso > autoCap) {
          newIso = Math.max(iso, autoCap);
          stillSlow = true;
        }
        if (newIso > iso) {
          ladder = computeZoneExposureLadder({
            anchorEv: anchorEv,
            spotDeltaEv: idealDeltaEv + ettrShift,
            targetZone: targetZone,
            highlightTargetZone: effectiveTargetZone,
            evComp: o.evComp,
            iso: newIso,
            ndStops: ndStops,
            shutterMode: o.shutterMode,
            selectedFNumber: ladder.selectedCombo.fNumber,
            purpose: purpose,
            focalMm: o.focalMm
          }, g);
        }
        stillSlow = stillSlow && ladder.selectedCombo.rawShutterSec > floorInfo.sec * 1.12;
        autoIso = {
          fromIso: iso,
          toIso: ladder.iso,
          floorSec: floorInfo.sec,
          floorLabel: formatShutter(floorInfo.sec),
          reason: floorInfo.reason,
          stillSlow: stillSlow
        };
        if (stillSlow) {
          status = 'err';
          headline = '손으로는 흔들림 (삼각대 필요)';
          advice = 'ISO ' + ladder.iso + '까지 올려도 ' + floorInfo.reason + ' ' + autoIso.floorLabel + '보다 느립니다. 삼각대·밝은 곳·f/2.8 개방을 쓰세요.';
        } else {
          if (status === 'ok') status = 'warn';
          headline = '손떨림 방지 ISO ' + iso + '→' + ladder.iso;
          advice = floorInfo.reason + ' ' + autoIso.floorLabel + ' 이상을 지키려고 ISO를 올렸습니다. 삼각대를 쓰면 ‘삼각대’를 켜면 ISO ' + iso + '에서 느린 셔터로 찍어요.' + (advice ? ' ' + advice : '');
        }
      }
    }

    // Creative Look / Picture Profile recipe
    var lookRecipe = '';
    var videoInfo = null;
    if (formatId === 'video_slog3') {
      var vnd = solveVideoNd({
        fps: 24,
        fNumber: ladder.selectedCombo.fNumber,
        profile: 'slog3',
        baseIso: iso,
        sceneEv: ladder.targetEv100
      }, g);
      var vndDisp = formatTabCDisplay(vnd, g);
      var vndTxt = 'VND 조절';
      if (vnd && vnd.myVnd) {
        if (vnd.myVnd.status === 'in_range') {
          vndTxt = 'VND ' + (vndDisp && vndDisp.vndVal ? vndDisp.vndVal : (vnd.myVnd.dialStops.toFixed(1) + '스톱'));
        } else if (vnd.myVnd.status === 'exceeds') {
          vndTxt = vnd.myVnd.stopDownApertureSnapped
            ? ('VND 초과 — f/' + vnd.myVnd.stopDownApertureSnapped + ' 조이기')
            : 'VND 초과 — ND 스택/S-Cinetone 권장';
        } else if (vnd.myVnd.status === 'none') {
          vndTxt = '필터 빼기';
        } else if (vnd.myVnd.status === 'below_min') {
          vndTxt = 'VND 최소 구간';
        }
      }
      videoInfo = {
        shutterLabel: '1/50',
        vndText: vndTxt
      };
      lookRecipe = 'S-Log3 · ' + vndTxt;
      if (iso < g.camera.slog3_min_iso.value) {
        status = 'warn';
        headline = 'S-Log3 최소 ISO ' + g.camera.slog3_min_iso.value + ' 미만';
        advice = 'S-Log3는 최소 ISO ' + g.camera.slog3_min_iso.value + '부터 정상 다이내믹 레인지가 나옵니다.';
      } else if (vnd && vnd.myVnd && vnd.myVnd.status === 'exceeds') {
        status = 'warn';
        headline = 'S-Log3 대낮 초과 (' + vndTxt + ')';
        advice = 'VND 최대 감광을 넘어 조리개를 조이거나 S-Cinetone 전환을 권장합니다.';
      }
    } else if (stopDiff >= 4.5 && formatId === 'photo_jpeg') {
      lookRecipe = 'FL (필름) · 하이라이트 -5 · 섀도우 +4 · 콘트라스트 -2';
    } else if (purpose === 'portrait') {
      lookRecipe = 'PT (인물) · 하이라이트 -2 · 섀도우 +2 · 채도 0';
    } else {
      lookRecipe = 'VV (선명) 또는 FL · 채도 +1 · 하이라이트 -2';
    }

    return {
      format: fmt,
      status: status,
      headline: headline,
      advice: advice,
      meteringMode: meteringMode,
      ettrShift: ettrShift,
      effectiveTargetZone: effectiveTargetZone,
      projectedHighZone: projectedHighZone,
      stopDiff: stopDiff,
      lookRecipe: lookRecipe,
      videoInfo: videoInfo,
      autoIso: autoIso,
      ladder: ladder
    };
  }

  function evaluateMeterContrast(spotA, spotB, drModeId, gear) {
    var dA = spotA && typeof spotA.deltaEv === 'number' ? spotA.deltaEv : 0;
    var dB = spotB && typeof spotB.deltaEv === 'number' ? spotB.deltaEv : 0;
    var stopDiff = Math.abs(dB - dA);
    var evaluation = evaluateSkySubject({
      stopDiff: stopDiff,
      mode: drModeId || 'photo_raw'
    }, gear);
    return {
      stopDiff: stopDiff,
      evaluation: evaluation
    };
  }

  function computeMeterPreviewCss(opts) {
    var o = opts || {};
    var spotZone = (typeof o.spotZone === 'number' && isFinite(o.spotZone)) ? o.spotZone : 5.0;
    var targetZone = (typeof o.targetZone === 'number' && isFinite(o.targetZone)) ? o.targetZone : 5.0;
    var manualEvComp = (typeof o.manualEvComp === 'number' && isFinite(o.manualEvComp)) ? o.manualEvComp : 0;
    var ettrShift = (typeof o.ettrShift === 'number' && isFinite(o.ettrShift)) ? o.ettrShift : 0;
    var weather = WEATHER_PRESETS[o.weatherId] || WEATHER_PRESETS.sunny;
    var lookId = o.lookId || 'FL';

    var rawStops = (targetZone - spotZone) + manualEvComp - ettrShift;
    var clampedStops = Math.max(-2.5, Math.min(2.5, rawStops));
    var brightness = Math.pow(2, clampedStops * 0.55);

    var lookContrast = 1.0;
    var lookSaturate = 1.0;
    var lookSepia = 0.0;
    if (lookId === 'VV' || lookId === 'VV2') {
      lookContrast = 1.08;
      lookSaturate = 1.22;
    } else if (lookId === 'PT') {
      lookContrast = 0.96;
      lookSaturate = 1.04;
    } else if (lookId === 'FL') {
      lookContrast = 1.12;
      lookSaturate = 0.94;
    } else if (lookId === 'IN') {
      lookContrast = 0.92;
      lookSaturate = 0.85;
      lookSepia = 0.08;
    } else if (lookId === 'BW' || lookId === 'SE') {
      lookSaturate = 0;
      lookSepia = lookId === 'SE' ? 0.5 : 0;
    }

    var contrast = lookContrast * weather.contrastAdj;
    var saturate = lookSaturate * weather.saturateAdj;
    var sepia = Math.min(1, lookSepia + weather.warmSepia);
    var cssFilter = 'brightness(' + brightness.toFixed(3) + ') contrast(' + contrast.toFixed(3) + ') saturate(' + saturate.toFixed(3) + ')' + (sepia > 0.005 ? ' sepia(' + sepia.toFixed(3) + ')' : '');

    return {
      previewStops: clampedStops,
      brightness: brightness,
      contrast: contrast,
      saturate: saturate,
      sepia: sepia,
      cssFilter: cssFilter
    };
  }

  function buildSceneWeatherGuidance(opts, gear) {
    var o = opts || {};
    var g = getGear(gear);
    var scene = COLOR_SCENE_MODES[o.sceneId] || COLOR_SCENE_MODES.standard;
    var weather = WEATHER_PRESETS[o.weatherId] || WEATHER_PRESETS.sunny;
    var focalMm = (typeof o.focalMm === 'number' && isFinite(o.focalMm) && o.focalMm > 0)
      ? o.focalMm
      : scene.preferredFocalMm;
    var subjectM = (typeof o.subjectM === 'number' && isFinite(o.subjectM) && o.subjectM > 0) ? o.subjectM : 2.0;
    var bgM = (typeof o.bgM === 'number' && isFinite(o.bgM) && o.bgM > subjectM) ? o.bgM : 20.0;
    var bothSharpNote = '';
    var bothSharpF = null;
    if (scene.id === 'portrait_both') {
      var sharp = solveBothSharp(focalMm, subjectM, bgM, g.defaults.coc_mm, g, 1.0);
      if (sharp && sharp.valid && sharp.achievable) {
        bothSharpF = sharp.recommendedFNumber;
        bothSharpNote = focalMm + 'mm 기준 ' + subjectM + 'm+' + bgM + 'm 동시 선명: 초점 ' + sharp.focusM.toFixed(1) + 'm · f/' + sharp.recommendedFNumber;
      } else if (sharp && sharp.valid && !sharp.achievable) {
        bothSharpNote = focalMm + 'mm 기준 f/22 초과 — 초점거리를 35mm로 넓히거나 거리를 벌리세요';
      }
    }
    return {
      scene: scene,
      weather: weather,
      focalMm: focalMm,
      bothSharpF: bothSharpF,
      bothSharpNote: bothSharpNote,
      summaryLine: scene.label + ' · ' + weather.label + ' (' + weather.wbHint + ' · ' + weather.filterHint + ')'
    };
  }

  function mapWeatherToPreset(cloudCoverPct, weatherCode, isDay) {
    var cc = (typeof cloudCoverPct === 'number' && isFinite(cloudCoverPct)) ? Math.max(0, Math.min(100, cloudCoverPct)) : 30;
    var wc = Number(weatherCode) || 0;
    var dayFlag = isDay !== 0;
    if (!dayFlag) {
      return { weatherId: 'sunset', ev: 8.5, label: '야간/저조도', advice: '삼각대 또는 f/2.8 개방 · 고감도 ISO 권장' };
    }
    if (wc >= 51) {
      return { weatherId: 'cloudy', ev: 11.5, label: '비·흐림 (구름 ' + Math.round(cc) + '%)', advice: '습기 주의 · 채도 +1 및 f/2.8~4 확보' };
    }
    if (cc >= 65 || wc === 3 || wc === 45 || wc === 48) {
      return { weatherId: 'cloudy', ev: 13.0, label: '구름 많음 (' + Math.round(cc) + '%)', advice: '부드러운 확산광 · 인물 피부톤 최적, CPL 효과 약함' };
    }
    if (cc >= 25 || wc === 2) {
      return { weatherId: 'sunny', ev: 14.2, label: '구름 조금 (' + Math.round(cc) + '%)', advice: '맑고 적당한 구름 · CPL 90°로 하늘·구름 대비 강조' };
    }
    return { weatherId: 'sunny', ev: 15.0, label: '맑음 (구름 ' + Math.round(cc) + '%)', advice: '강한 햇빛 · 하이라이트 중점(-0.3 EV) + CPL 90° 추천' };
  }

  function computeHistogram16(rgba, width, height) {
    var bins = new Array(16);
    for (var i = 0; i < 16; i++) bins[i] = 0;
    if (!rgba || !width || !height) return bins;
    var total = 0;
    var step = (width * height > 20000) ? 2 : 1;
    for (var py = 0; py < height; py += step) {
      var rowOff = py * width * 4;
      for (var px = 0; px < width; px += step) {
        var idx = rowOff + px * 4;
        var y = 0.2126 * rgba[idx] + 0.7152 * rgba[idx + 1] + 0.0722 * rgba[idx + 2];
        var b = Math.max(0, Math.min(15, Math.floor((y / 256) * 16)));
        bins[b]++;
        total++;
      }
    }
    if (total > 0) {
      var maxBin = 1;
      for (var k = 0; k < 16; k++) if (bins[k] > maxBin) maxBin = bins[k];
      for (var m = 0; m < 16; m++) bins[m] = bins[m] / maxBin;
    }
    return bins;
  }

  /* =========================================================
     v26 — Subject-motion shutter, VND long exposure,
     a7C II menu checklist (MR 1·2·3) and sun timeline
     ========================================================= */
  var SUBJECT_MOTION_PRESETS = [
    { id: 'still', label: '정지 풍경·건물', sec: null, note: '피사체는 안 움직이니 손떨림만 막으면 됩니다.' },
    { id: 'portrait', label: '서 있는 인물', sec: 1 / 125, note: '말하거나 숨 쉬는 미세한 움직임까지 멈추려면 1/125초 이상.' },
    { id: 'walking', label: '걷는 사람', sec: 1 / 250, note: '걷는 인물·여행 스냅은 1/250초 이상이 안전합니다.' },
    { id: 'kids', label: '아이·반려동물·뛰는 사람', sec: 1 / 500, note: '갑자기 움직이는 피사체는 1/500초 이상 + AF-C + 연속 촬영.' },
    { id: 'fast', label: '자전거·차량·스포츠', sec: 1 / 1000, note: '빠른 동체는 1/1000초 이상. 그래도 흐리면 1/2000초.' },
    { id: 'water_freeze', label: '파도·물방울 멈추기', sec: 1 / 1000, note: '튀는 물방울을 얼리려면 1/1000초 이상.' },
    { id: 'panning', label: '패닝 (배경 흐르게)', sec: 1 / 60, panning: true, note: '피사체를 따라가며 1/30~1/60초. S(셔터 우선) 모드로 찍으세요.' }
  ];

  // Practical IBIS credit for a 33MP body: Sony quotes more, but 2 stops keeps a safety margin (추정).
  var IBIS_PRACTICAL_STOPS = 2;

  function shutterSecSteps(gear) {
    return getShutterStepsForMode('photo_mech', gear).map(function (s) { return s.sec; });
  }

  function solveMotionShutter(opts, gear) {
    var g = getGear(gear);
    var o = opts || {};
    var preset = SUBJECT_MOTION_PRESETS.filter(function (p) { return p.id === o.subjectId; })[0] || SUBJECT_MOTION_PRESETS[1];
    var focal = Math.max(g.lens.focal_mm[0], Math.min(g.lens.focal_mm[1], Number(o.focalMm) || g.lens.focal_mm[0]));
    var ibisOn = o.ibis !== false;
    var handheldBase = 1 / focal;
    var handheldSec = ibisOn ? handheldBase * Math.pow(2, IBIS_PRACTICAL_STOPS) : handheldBase;
    var warnings = [];
    var requiredSec;
    if (preset.panning) {
      requiredSec = preset.sec;
    } else if (preset.sec === null) {
      requiredSec = handheldSec;
    } else {
      requiredSec = Math.min(preset.sec, handheldSec);
    }
    var steps = shutterSecSteps(g);
    var snapped = snapToStep(requiredSec, steps, 'floor') || steps[0];
    var limitedBy = preset.panning ? 'panning' : (preset.sec !== null && preset.sec <= handheldSec ? 'subject' : 'handheld');

    var aperture = Number(o.aperture) > 0 ? Number(o.aperture) : g.lens.aperture.max;
    aperture = Math.max(g.lens.aperture.max, Math.min(g.lens.aperture.min, aperture));
    var iso = null;
    var isoRaw = null;
    if (typeof o.ev === 'number' && isFinite(o.ev)) {
      isoRaw = 100 * (aperture * aperture) / (snapped * Math.pow(2, o.ev));
      var isoSteps = getIsoStepsForMode('photo', g).filter(function (v) { return v >= g.camera.iso_photo.native[0]; });
      iso = snapToStep(isoRaw, isoSteps, 'ceil');
      if (iso === null) {
        iso = isoSteps[isoSteps.length - 1];
        warnings.push({ level: 'error', code: 'ISO_OVER_MAX', message: '이 밝기에선 ISO 최대값으로도 모자랍니다. 셔터를 늦추거나 삼각대·밝은 곳을 찾으세요.' });
      } else if (iso > 12800) {
        warnings.push({ level: 'warn', code: 'ISO_NOISE', message: 'ISO ' + iso + ' — 노이즈가 눈에 띕니다. 움직임이 허락하면 셔터를 한 단계 늦추세요.' });
      }
      if (isoRaw < g.camera.iso_photo.native[0] * 0.79) {
        var spare = log2(g.camera.iso_photo.native[0] / isoRaw);
        warnings.push({ level: 'info', code: 'LIGHT_SPARE', message: '빛이 ' + fmtStops(spare) + '스톱 남습니다. 셔터를 더 빠르게 하거나 조리개를 조여도 됩니다.' });
      }
    }
    var label = formatShutter(snapped);
    var headline = preset.panning
      ? ('S 모드 · ' + label + ' 전후 (1/30~1/60초)')
      : ('셔터 ' + label + ' 이상');
    var why = preset.panning
      ? preset.note
      : (limitedBy === 'handheld'
        ? (focal + 'mm 손떨림 한계(IBIS 약 ' + IBIS_PRACTICAL_STOPS + '스톱 반영, 추정)가 더 엄격합니다. ' + preset.note)
        : preset.note);
    return {
      preset: preset,
      focalMm: focal,
      handheldSec: handheldSec,
      requiredSec: requiredSec,
      shutterSec: snapped,
      shutterLabel: label,
      isoAutoMinSsLabel: preset.panning ? null : label,
      limitedBy: limitedBy,
      aperture: aperture,
      iso: iso,
      isoRaw: isoRaw,
      headline: headline,
      why: why,
      menuPath: 'MENU → 노출/색상(Exposure/Color) → 노출(Exposure) → ISO AUTO Min. SS',
      warnings: warnings
    };
  }

  var LONG_EXPOSURE_TARGETS = [
    { id: 'silk', label: '폭포·계곡 실크', minSec: 0.5, maxSec: 2 },
    { id: 'waves', label: '파도 부드럽게', minSec: 1, maxSec: 4 },
    { id: 'trails', label: '차량 불빛 궤적', minSec: 4, maxSec: 15 },
    { id: 'clouds', label: '구름 흐름', minSec: 15, maxSec: 60 },
    { id: 'glass', label: '바다 유리처럼', minSec: 15, maxSec: 60 },
    { id: 'crowd', label: '인파 지우기', minSec: 30, maxSec: 120 }
  ];

  function solveLongExposure(opts, gear) {
    var g = getGear(gear);
    var o = opts || {};
    var f = g.filter;
    var vndMin = log2(f.vnd_factor[0]);
    var vndMax = log2(f.vnd_factor[1]);
    var cpl = (typeof o.cplStops === 'number' && o.cplStops >= 0) ? o.cplStops : f.cpl_stops.default;
    var baseSec = Number(o.baseSec) > 0 ? Number(o.baseSec) : 1 / 125;
    var target = LONG_EXPOSURE_TARGETS.filter(function (t) { return t.id === o.targetId; })[0] || LONG_EXPOSURE_TARGETS[0];
    var warnings = [];

    var neededStops = log2(target.minSec / baseSec);
    var maxTotal = vndMax + cpl;
    var minTotal = vndMin + cpl;
    var dialStops;
    var shortfall = 0;
    if (neededStops <= minTotal) {
      dialStops = vndMin;
    } else if (neededStops <= maxTotal) {
      dialStops = neededStops - cpl;
    } else {
      dialStops = vndMax;
      shortfall = neededStops - maxTotal;
    }
    var totalStops = dialStops + cpl;
    var resultSec = baseSec * Math.pow(2, totalStops);
    var dialFactor = Math.pow(2, dialStops);
    var dialLabel = 'ND' + (dialFactor < 10 ? dialFactor.toFixed(1).replace(/\.0$/, '') : Math.round(dialFactor));

    var alternatives = [];
    if (shortfall > 0.05) {
      warnings.push({ level: 'warn', code: 'VND_TOO_WEAK', message: 'VND 최대(ND32)+CPL로도 ' + fmtStops(shortfall) + '스톱 모자랍니다. 지금은 ' + formatShutter(resultSec) + '까지만 늘어납니다.' });
      alternatives.push('조리개를 ' + fmtStops(Math.min(shortfall, 4)) + '스톱 더 조이기 (f/11 이후는 회절로 약간 무름)');
      alternatives.push('ISO 100 → 50(확장, 다이내믹 레인지 약간 손해)으로 1스톱 확보');
      alternatives.push('더 어두운 시간(해질녘·흐린 날)에 찍거나, 여러 장 찍어 평균 합성');
      if (shortfall > 5) alternatives.push('고정 ND1000(10스톱) 같은 강한 ND가 있어야 하는 조건입니다');
    } else if (neededStops < minTotal - 0.3) {
      warnings.push({ level: 'info', code: 'TOO_BRIGHT_FILTER', message: '필터를 끼우면 최소 ' + fmtStops(minTotal) + '스톱이 깎여 목표보다 길어집니다. 필터 없이 셔터만 늦춰도 됩니다.' });
    }
    if (dialStops > vndMax - 0.6) {
      warnings.push({ level: 'info', code: 'VND_X', message: 'VND 최대 근처는 ' + g.lens.focal_mm[0] + 'mm에서 X자 얼룩이 생길 수 있어 화면을 확인하세요.' });
    }
    if (resultSec > 30) {
      warnings.push({ level: 'info', code: 'BULB', message: '30초를 넘으면 BULB 모드 + 리모컨(또는 앱)으로 시간을 재야 합니다.' });
    }
    if (resultSec >= 1) {
      warnings.push({ level: 'info', code: 'LENR', message: '장노출 NR이 켜져 있으면 촬영 후 같은 시간만큼 기다립니다.' });
    }
    return {
      target: target,
      baseSec: baseSec,
      neededStops: neededStops,
      dialStops: dialStops,
      dialLabel: dialLabel,
      cplStops: cpl,
      totalStops: totalStops,
      resultSec: resultSec,
      resultLabel: formatShutter(resultSec),
      inTarget: resultSec >= target.minSec * 0.9 && resultSec <= target.maxSec * 1.1,
      shortfallStops: shortfall,
      alternatives: alternatives,
      headline: 'VND ' + dialLabel + ' (' + fmtStops(dialStops) + '스톱) → ' + formatShutter(resultSec),
      why: '필터 없이 ' + formatShutter(baseSec) + ' → 목표 ' + formatShutter(target.minSec) + '~' + formatShutter(target.maxSec) + (cpl > 0.05 ? '. CPL 추가 ' + fmtStops(cpl) + '스톱 포함' : '. VND 다이얼 눈금 = 실제 감광(CPL 포함, 실측)') + '. 삼각대 필수, 손떨림 보정은 끄세요.',
      warnings: warnings
    };
  }

  var MENU_PATHS = {
    picture_profile: 'MENU → 노출/색상 → 컬러/톤 → Picture Profile',
    creative_look: 'MENU → 노출/색상 → 컬러/톤 → Creative Look',
    zebra: 'MENU → 노출/색상 → Zebra Display → Zebra Display / Zebra Level',
    iso_auto_min_ss: 'MENU → 노출/색상 → 노출 → ISO AUTO Min. SS',
    auto_slow: 'MENU → 노출/색상 → 노출 → Auto Slow Shutter',
    focus_area: 'MENU → 포커스 → Focus Area → Focus Area',
    subject_recog: 'MENU → 포커스 → Subject Recognition → Subject Recog in AF · Recognition Target',
    shutter_type: 'MENU → 촬영 → Shutter/Silent → Shutter Type',
    steadyshot: 'MENU → 촬영 → Image Stabilization → SteadyShot',
    file_format: 'MENU → 촬영 → Image Quality/Rec → File Format',
    movie_settings: 'MENU → 촬영 → Image Quality/Rec → Movie Settings (Rec Frame Rate)',
    memory: 'MENU → 촬영 → Shooting Mode → Camera Set. Memory'
  };

  var CHECKLIST_PROFILES = [
    { id: 'still1', slot: 'Still 1', dial: '사진', label: '인물 자연광' },
    { id: 'still2', slot: 'Still 2', dial: '사진', label: '풍경·여행' },
    { id: 'still3', slot: 'Still 3', dial: '사진', label: '움직이는 피사체' },
    { id: 'movie1', slot: 'Movie 1', dial: '영상', label: 'S-Log3 24p' },
    { id: 'movie2', slot: 'Movie 2', dial: '영상', label: 'S-Cinetone 24p' },
    { id: 'movie3', slot: 'Movie 3', dial: '영상', label: 'S-Log3 60p 슬로' }
  ];

  function buildCameraChecklist(profileId, ctx, gear) {
    var g = getGear(gear);
    var c = ctx || {};
    var prof = CHECKLIST_PROFILES.filter(function (p) { return p.id === profileId; })[0] || CHECKLIST_PROFILES[0];
    var slog3Iso = g.camera.slog3_min_iso.value;
    var minSs = c.isoAutoMinSsLabel || '1/250초';
    var isoAutoRange = (g.camera.iso_photo.auto_default || [100, 12800]).join('~');
    var items = [];
    function add(key, label, value, why) { items.push({ path: MENU_PATHS[key] || key, label: label, value: value, why: why || '' }); }

    if (prof.dial === '사진') {
      items.push({ path: '상단 Still/Movie/S&Q 다이얼', label: '촬영 종류', value: '사진(Still)', why: '사진·영상 메모리는 따로 저장됩니다.' });
      add('file_format', '파일 형식', 'RAW + JPEG', 'RAW로 하늘·암부를 살리고 JPEG는 바로 공유.');
      if (prof.id === 'still1') {
        items.push({ path: '모드 다이얼', label: '노출 모드', value: 'A (조리개 우선) · f/2.8', why: '배경 흐림 최대. 노출은 얼굴 기준.' });
        add('iso_auto_min_ss', 'ISO AUTO 최저 셔터', minSs, '인물 미세 움직임 방지 (움직임 셔터 계산값). ISO AUTO 범위는 ' + isoAutoRange + ' 그대로 두면 노이즈 한계 안.');
        add('subject_recog', '피사체 인식', '켬 · 사람(Human)', '눈 AF로 f/2.8 얕은 심도에서도 초점 유지.');
        add('focus_area', '초점 영역', 'Wide 또는 Zone', '인식 AF가 얼굴을 찾도록 넓게.');
        add('creative_look', 'Creative Look', c.creativeLook || 'ST 또는 FL', '사진 코치 추천값이 있으면 그걸로.');
        add('steadyshot', '손떨림 보정', '켬', 'Tamron 35-100은 렌즈 OIS가 없어 바디 IBIS(' + g.camera.ibis_stops.value + '스톱, CIPA)가 전부 담당.');
      } else if (prof.id === 'still2') {
        items.push({ path: '모드 다이얼', label: '노출 모드', value: 'A · f/8 · ISO 100', why: '풍경 화질 최적 (f/11 넘으면 회절).' });
        add('focus_area', '초점 영역', 'Spot 또는 MF', '둘다 선명 탭의 초점 거리에 맞추기.');
        items.push({ path: 'H&Y 필터 링', label: 'CPL', value: '해와 90° 방향으로 돌리기', why: '태양 탭 나침반에서 방향 확인.' });
        add('steadyshot', '손떨림 보정', '삼각대면 끔 · 손이면 켬', '삼각대에서 켜 두면 오히려 흔들릴 수 있음.');
      } else {
        items.push({ path: '모드 다이얼', label: '노출 모드', value: 'M + ISO AUTO 또는 S', why: '셔터를 고정하고 밝기는 ISO가 맞춤.' });
        add('iso_auto_min_ss', 'ISO AUTO 최저 셔터', minSs, '움직임 셔터 계산값.');
        items.push({ path: '초점 모드 / 드라이브', label: 'AF · 연사', value: 'AF-C · 연속 촬영 Hi+', why: '최대 ' + g.camera.burst_fps.value + '연사 · RAW 버퍼 약 ' + g.camera.burst_fps.raw_buffer + '장이라 짧게 끊어 찍기.' });
        add('subject_recog', '피사체 인식', '켬 · 사람 또는 동물', '아이·반려동물 눈 추적 (새·곤충·차·기차·비행기도 지원).');
        add('shutter_type', '셔터 방식', 'Auto (기계식 우선)', '전자 셔터는 빠른 동체에서 왜곡(롤링) 가능.');
      }
    } else {
      var isCine = prof.id === 'movie2';
      var fps = prof.id === 'movie3' ? 60 : 24;
      var shutter = fps === 60 ? '1/125초' : '1/50초';
      items.push({ path: '상단 Still/Movie/S&Q 다이얼', label: '촬영 종류', value: '영상(Movie)', why: '' });
      add('movie_settings', '프레임 레이트', fps + 'p', fps === 60 ? '4K 60p는 Super35(1.5배) 크롭 → 35mm가 약 52mm 화각.' : '7K 오버샘플 풀폭 4K.');
      items.push({ path: '모드 다이얼 M', label: '셔터 (180° 규칙)', value: shutter, why: fps === 24 ? 'a7C II는 1/48이 없어 1/50.' : '프레임의 2배.' });
      add('auto_slow', 'Auto Slow Shutter', '끔', '어두워져도 셔터가 멋대로 늦어지지 않게.');
      add('picture_profile', '픽처 프로파일', isCine ? 'PP11 · S-Cinetone' : 'PP9 · S-Log3 / S-Gamut3.Cine', isCine ? '색보정 없이 바로 쓰는 룩.' : 'LUT·색보정용. (PP8은 S-Gamut3)');
      items.push({ path: '모드 다이얼 M · ISO', label: 'ISO', value: isCine ? 'ISO 100부터' : ('ISO ' + slog3Iso + '부터'), why: isCine ? '' : 'S-Log3 최소 ISO (확인 필요).' });
      add('zebra', '지브라', isCine ? '켬 · 100+ (하늘) / 70 (피부)' : '켬 · 94+ (하늘 경고)', isCine ? '' : '피부는 +1~+1.7 EV 밝게 (ETTR).');
      if (c.videoHeadline) items.push({ path: 'H&Y VND 다이얼', label: 'ND (지금 세팅 탭 값)', value: c.videoHeadline, why: '세팅 탭에서 계산한 현재 장면 기준.' });
      add('steadyshot', '손떨림 보정', '걸으면 Active · 서 있으면 Standard', 'Active는 화각이 약간 좁아짐.');
      add('subject_recog', '피사체 인식', '켬 · 사람', '인터뷰·브이로그 얼굴 추적. 터치로 초점 옮길 땐 Focus Map·AF Assist도 유용.');
      if (fps === 24) items.push({ path: 'Clear Image Zoom (줌 버튼/메뉴)', label: '더 당기고 싶을 때', value: '4K에서 최대 ' + g.camera.clear_image_zoom.movie_4k + '×', why: '100mm → 약 150mm 화각, 화질 손실 적음.' });
    }
    items.push({ path: MENU_PATHS.memory, label: '메모리 저장', value: '번호 ' + prof.slot.slice(-1) + '에 등록', why: '다이얼을 ' + prof.dial + '에 두고 모드 다이얼 ' + prof.slot.slice(-1) + '로 불러옵니다. 카드 M1~M4는 메모리 카드가 있어야 함.' });
    return { profile: prof, items: items };
  }

  function sunPhaseForElevation(elev) {
    if (elev < -6) return { id: 'night', label: '밤' };
    if (elev < -0.833) return { id: 'blue', label: '블루' };
    if (elev < 6) return { id: 'golden', label: '골든' };
    return { id: 'day', label: '낮' };
  }

  function sunTimeline(opts) {
    var o = opts || {};
    var step = o.stepMin > 0 ? o.stepMin : 10;
    var ev = solarEventsForDate(o);
    function windowRows(startMin, endMin) {
      var rows = [];
      if (startMin === null || endMin === null || !isFinite(startMin) || !isFinite(endMin)) return rows;
      var t0 = Math.ceil(startMin / step) * step;
      for (var t = t0; t <= endMin && rows.length < 40; t += step) {
        var pos = solarPosition({ lat: o.lat, lon: o.lon, year: o.year, month: o.month, day: o.day, minutesLocal: t, tzOffsetMin: o.tzOffsetMin });
        var ph = sunPhaseForElevation(pos.elevationDeg);
        rows.push({
          minutesLocal: t,
          timeLabel: formatMinutesHHMM(t),
          azimuthDeg: pos.azimuthDeg,
          elevationDeg: pos.elevationDeg,
          compassKo: pos.compassKo,
          phase: ph.id,
          phaseLabel: ph.label,
          cplAz1: normDeg(pos.azimuthDeg + 90),
          cplAz2: normDeg(pos.azimuthDeg - 90)
        });
      }
      return rows;
    }
    var morningEnd = ev.goldenMorningEndMin !== null ? ev.goldenMorningEndMin + 20 : null;
    var eveningStart = ev.goldenEveningStartMin !== null ? ev.goldenEveningStartMin - 20 : null;
    return {
      events: ev,
      morning: windowRows(ev.blueMorningStartMin, morningEnd),
      evening: windowRows(eveningStart, ev.blueEveningEndMin)
    };
  }

  function pickHourlyForecast(hourly, dateStr, minutesLocal) {
    if (!hourly || !hourly.time || !hourly.time.length) return null;
    var hh = Math.floor(((minutesLocal % 1440) + 1440) % 1440 / 60);
    var key = dateStr + 'T' + (hh < 10 ? '0' : '') + hh + ':00';
    var idx = hourly.time.indexOf(key);
    if (idx < 0) return null;
    return {
      time: key,
      cloudCover: hourly.cloud_cover ? hourly.cloud_cover[idx] : null,
      weatherCode: hourly.weather_code ? hourly.weather_code[idx] : null,
      isDay: hourly.is_day ? hourly.is_day[idx] : 1
    };
  }

  var BACKUP_FORMAT = 'my-camtool-backup';

  function buildBackupPayload(presets, appState, nowIso) {
    return {
      format: BACKUP_FORMAT,
      version: 1,
      exportedAt: nowIso || '',
      presets: Array.isArray(presets) ? presets.slice(0, 6) : [],
      appState: (appState && typeof appState === 'object') ? appState : null
    };
  }

  function parseBackupPayload(text) {
    var data;
    try { data = typeof text === 'string' ? JSON.parse(text) : text; } catch (e) { return { ok: false, error: 'JSON 형식이 아닙니다.' }; }
    if (!data || data.format !== BACKUP_FORMAT) return { ok: false, error: '카메라 도우미 백업 파일이 아닙니다.' };
    if (!Array.isArray(data.presets)) return { ok: false, error: '프리셋 목록이 없습니다.' };
    var presets = data.presets.filter(function (p) {
      return p && typeof p === 'object' && typeof p.mode === 'string';
    }).slice(0, 6);
    return { ok: true, presets: presets, appState: (data.appState && typeof data.appState === 'object') ? data.appState : null };
  }

  // Preview what the camera would record with the user's own settings. The phone feed is
  // auto-exposed to "correct", so we shift it by (correct EV - settings EV) stops.
  function simulateCameraExposure(opts) {
    var o = opts || {};
    var settingsEv = ev100Apex(o.fNumber, o.shutterSec, o.iso, o.ndStops || 0);
    if (!isFinite(settingsEv) || !isFinite(o.targetEv100)) return null;
    var offset = o.targetEv100 - settingsEv;
    var clamped = Math.max(-8, Math.min(4, offset));
    // CSS brightness works on gamma-encoded pixels; ~2.2 gamma maps stops to a visible factor
    var factor = Math.pow(2, clamped / 2.2);
    var label;
    if (offset <= -4) label = '거의 검정 (' + fmtStops(offset) + '스톱)';
    else if (offset <= -1.5) label = '많이 어두움 (' + fmtStops(offset) + '스톱)';
    else if (offset < -0.4) label = '약간 어두움 (' + fmtStops(offset) + '스톱)';
    else if (offset <= 0.4) label = '적정 노출 (' + (offset >= 0 ? '+' : '') + fmtStops(offset) + '스톱)';
    else if (offset < 1.5) label = '약간 밝음 (+' + fmtStops(offset) + '스톱)';
    else label = '하얗게 날아감 (+' + fmtStops(offset) + '스톱)';
    return { settingsEv: settingsEv, offsetStops: offset, brightness: factor, cssFilter: 'brightness(' + factor.toFixed(3) + ')', label: label };
  }

  // Per-channel tone LUT that re-exposes an (auto-exposed) phone frame by offsetStops the way a
  // camera JPEG would: sRGB -> linear, gain 2^offset, soft highlight shoulder, clip at sensor white,
  // back to sRGB. Unlike a plain brightness() multiply, highlights clip and shadows block up.
  function srgbToLinear01(v) {
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  }
  function linearToSrgb01(v) {
    return v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
  }
  function cameraToneCurve(lin) {
    // Linear up to 0.6, then a short shoulder that reaches white at ~1.0 linear (sensor clip).
    if (lin <= 0.6) return lin;
    if (lin >= 1.0) return 1.0;
    var t = (lin - 0.6) / 0.4;
    return 0.6 + 0.4 * (1 - (1 - t) * (1 - t));
  }
  function buildExposureLut(offsetStops, size) {
    var n = size || 256;
    var gain = Math.pow(2, Math.max(-10, Math.min(6, offsetStops || 0)));
    var out = new Array(n);
    for (var i = 0; i < n; i++) {
      var lin = srgbToLinear01(i / (n - 1)) * gain;
      // The phone frame is already tone-mapped, so only re-shape highlights that get pushed brighter.
      out[i] = linearToSrgb01(gain > 1.0001 ? cameraToneCurve(lin) : Math.min(1, lin));
    }
    return out;
  }
  // Mean scene-linear luminance of an sRGB RGBA buffer, in stops relative to mid-grey (0.18),
  // and the share of pixels crushed to near-black. Used to reject underexposed reference photos.
  function photoExposureStats(rgba) {
    var n = 0;
    var sum = 0;
    var crushed = 0;
    var lumas = [];
    for (var i = 0; i + 3 < rgba.length; i += 4) {
      var y = 0.2126 * srgbToLinear01(rgba[i] / 255) + 0.7152 * srgbToLinear01(rgba[i + 1] / 255) + 0.0722 * srgbToLinear01(rgba[i + 2] / 255);
      sum += y;
      if (rgba[i] < 10 && rgba[i + 1] < 10 && rgba[i + 2] < 10) crushed++;
      lumas.push(0.2126 * rgba[i] + 0.7152 * rgba[i + 1] + 0.0722 * rgba[i + 2]);
      n++;
    }
    if (!n) return null;
    var mean = sum / n;
    lumas.sort(function (a, b) { return a - b; });
    var pct = function (q) { return lumas[Math.min(n - 1, Math.floor(q * n))]; };
    return { meanYLin: mean, underStops: log2(Math.max(mean, 1e-5) / 0.18), crushedFraction: crushed / n, p50: pct(0.5), p90: pct(0.9) };
  }

  // Sony a7C II Creative Look FL, DRO off: measured JPEG luma (0–255) vs scene exposure in stops relative to
  // the camera-metered average (s = 0). 6-frame bracket DSC01309–14 (2026-12-09), 0.25-stop bins, isotonic.
  // Leave-one-out preview error 1–6/255 vs 18–28/255 for the plain linear LUT.
  var FL_TONE_STOPS = [-6.13, -5.88, -5.63, -5.38, -5.13, -4.88, -4.63, -4.38, -4.13, -3.88, -3.63, -3.38, -3.13, -2.88, -2.63, -2.38, -2.13, -1.88, -1.63, -1.38, -1.13, -0.88, -0.63, -0.38, -0.13, 0.13, 0.38, 0.63, 0.88, 1.13, 1.38, 1.63, 1.88, 2.13, 2.38, 2.63, 2.88, 3.13, 3.38];
  var FL_TONE_Y = [1.7, 2.0, 2.05, 2.9, 3.4, 4.2, 4.7, 5.8, 7.2, 9.1, 11.0, 13.9, 16.4, 20.1, 23.9, 29.0, 35.6, 43.4, 51.9, 62.7, 74.4, 87.7, 103.1, 117.0, 135.8, 152.4, 169.9, 184.1, 197.4, 210.9, 220.1, 226.5, 231.6, 236.0, 239.1, 242.1, 245.1, 248.3, 251.3];
  function sonyFlToneY(s) {
    var xs = FL_TONE_STOPS;
    var ys = FL_TONE_Y;
    var n = xs.length;
    if (!isFinite(s)) return s > 0 ? 255 : 0;
    if (s <= xs[0]) return ys[0] * Math.pow(2, (s - xs[0]) * 1.5);
    if (s >= xs[n - 1]) return 255 - (255 - ys[n - 1]) * Math.pow(2, -(s - xs[n - 1]) * 2);
    for (var i = 1; i < n; i++) {
      if (s <= xs[i]) {
        var t = (s - xs[i - 1]) / (xs[i] - xs[i - 1]);
        return ys[i - 1] + t * (ys[i] - ys[i - 1]);
      }
    }
    return ys[n - 1];
  }
  function sonyFlToneInv(y) {
    var lo = -14;
    var hi = 10;
    for (var k = 0; k < 50; k++) {
      var mid = (lo + hi) / 2;
      if (sonyFlToneY(mid) < y) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  }
  // Preview LUT (0–1 in/out) that shows what the a7C II JPEG would look like at offsetStops.
  // source 'camera': input is a Sony FL JPEG itself → T(T⁻¹(v) + k).
  // source 'phone': input is an auto-exposed phone frame (average ≈ 18%) → T(log2(lin/0.18) + k).
  function buildCameraLookLut(offsetStops, size, source) {
    var n = size || 256;
    var k = Math.max(-10, Math.min(6, offsetStops || 0));
    var out = new Array(n);
    for (var i = 0; i < n; i++) {
      var v = i / (n - 1);
      var s = source === 'camera'
        ? sonyFlToneInv(Math.max(0.5, Math.min(254.5, v * 255)))
        : log2(Math.max(srgbToLinear01(v), 1e-6) / 0.18);
      out[i] = Math.max(0, Math.min(1, sonyFlToneY(s + k) / 255));
    }
    return out;
  }
  // EV100 on the camera's true 1/3-stop APEX scale (EXIF and pickers show rounded labels like 6s, f/5.6).
  function ev100Apex(fNumber, shutterSec, iso, ndStops) {
    var third = function (x) { return Math.round(x * 3) / 3; };
    return third(2 * log2(fNumber)) + third(-log2(shutterSec)) - third(log2(iso / 100)) + (ndStops || 0);
  }

  function lutClipFraction(offsetStops, histogram256) {
    // Share of pixels that would clip to white after re-exposure (for the simulated zebra/histogram)
    if (!histogram256 || !histogram256.length) return 0;
    var gain = Math.pow(2, offsetStops || 0);
    var total = 0;
    var clip = 0;
    for (var i = 0; i < histogram256.length; i++) {
      total += histogram256[i];
      if (srgbToLinear01(i / 255) * gain >= 0.98) clip += histogram256[i];
    }
    return total > 0 ? clip / total : 0;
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
    HOME_PRESETS: HOME_PRESETS,
    parseShutter: parseShutter,
    formatShutter: formatShutter,
    getIsoStepsForMode: getIsoStepsForMode,
    getShutterStepsForMode: getShutterStepsForMode,
    getVideoModeForFps: getVideoModeForFps,
    getSuper35Crop: getSuper35Crop,
    effectiveCoc: effectiveCoc,
    cameraMegapixels: cameraMegapixels,
    diffractionLimitFNumber: diffractionLimitFNumber,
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
    solveMyVnd: solveMyVnd,
    ev100: ev100,
    validateExposure: validateExposure,
    solveExposure: solveExposure,
    videoShutterForFps: videoShutterForFps,
    solveVideoNd: solveVideoNd,
    evaluateSkySubject: evaluateSkySubject,
    formatTabCDisplay: formatTabCDisplay,
    formatTabDExpDisplay: formatTabDExpDisplay,
    TRAVEL_CITIES: TRAVEL_CITIES,
    formatCompassKorean: formatCompassKorean,
    formatMinutesHHMM: formatMinutesHHMM,
    solarPosition: solarPosition,
    solarEventsForDate: solarEventsForDate,
    classifyFacingRelativeToSun: classifyFacingRelativeToSun,
    evaluateSunAndCpl: evaluateSunAndCpl,
    CREATIVE_LOOK_LIMITS: CREATIVE_LOOK_LIMITS,
    CREATIVE_LOOKS: CREATIVE_LOOKS,
    parseJpegExif: parseJpegExif,
    parseHeicExif: parseHeicExif,
    parsePhotoContainer: parsePhotoContainer,
    analyzePhotoPixels: analyzePhotoPixels,
    analyzePhotoAndRecommend: analyzePhotoAndRecommend,
    COLOR_ZONE_TARGETS: COLOR_ZONE_TARGETS,
    COLOR_METER_FORMATS: COLOR_METER_FORMATS,
    COLOR_SUBJECT_PRESETS: COLOR_SUBJECT_PRESETS,
    COLOR_SCENE_MODES: COLOR_SCENE_MODES,
    WEATHER_PRESETS: WEATHER_PRESETS,
    ENV_ONECLICK_PRESETS: ENV_ONECLICK_PRESETS,
    SONY_METERING_MODES: SONY_METERING_MODES,
    srgbRgbToLuminance: srgbRgbToLuminance,
    sampleSpotFromRgba: sampleSpotFromRgba,
    sampleMeteringModeFromRgba: sampleMeteringModeFromRgba,
    luminanceToZone: luminanceToZone,
    computeZoneExposureLadder: computeZoneExposureLadder,
    optimizeColorZoneExposure: optimizeColorZoneExposure,
    evaluateMeterContrast: evaluateMeterContrast,
    computeMeterPreviewCss: computeMeterPreviewCss,
    buildSceneWeatherGuidance: buildSceneWeatherGuidance,
    effectiveTzOffsetMin: effectiveTzOffsetMin,
    mapWeatherToPreset: mapWeatherToPreset,
    computeHistogram16: computeHistogram16,
    SUBJECT_MOTION_PRESETS: SUBJECT_MOTION_PRESETS,
    IBIS_PRACTICAL_STOPS: IBIS_PRACTICAL_STOPS,
    solveMotionShutter: solveMotionShutter,
    meterShutterFloor: meterShutterFloor,
    simulateCameraExposure: simulateCameraExposure,
    srgbToLinear01: srgbToLinear01,
    linearToSrgb01: linearToSrgb01,
    cameraToneCurve: cameraToneCurve,
    buildExposureLut: buildExposureLut,
    lutClipFraction: lutClipFraction,
    sonyFlToneY: sonyFlToneY,
    sonyFlToneInv: sonyFlToneInv,
    buildCameraLookLut: buildCameraLookLut,
    ev100Apex: ev100Apex,
    photoExposureStats: photoExposureStats,
    LONG_EXPOSURE_TARGETS: LONG_EXPOSURE_TARGETS,
    solveLongExposure: solveLongExposure,
    MENU_PATHS: MENU_PATHS,
    CHECKLIST_PROFILES: CHECKLIST_PROFILES,
    buildCameraChecklist: buildCameraChecklist,
    sunPhaseForElevation: sunPhaseForElevation,
    sunTimeline: sunTimeline,
    pickHourlyForecast: pickHourlyForecast,
    buildBackupPayload: buildBackupPayload,
    parseBackupPayload: parseBackupPayload
  };
});
