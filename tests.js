'use strict';

var fs = require('fs');
var path = require('path');
var Calc = require('./calc.js');
var gearJson = require('./gear.json');
// Legacy CPL model (+1.25 on top of the dial) keeps the VND solver math covered; real gear default is now 0 (measured).
var gearCpl125 = JSON.parse(JSON.stringify(gearJson));
gearCpl125.filter.cpl_stops.default = 1.25;
gearCpl125.filter.cpl_stops.min = 1.0;
gearCpl125.filter.cpl_stops.max = 1.5;
gearCpl125.filter.cpl_stops.verified = false;

var passed = 0;
var failed = 0;

function assert(condition, name, detail) {
  if (condition) {
    passed++;
    console.log('PASS: ' + name);
  } else {
    failed++;
    console.error('FAIL: ' + name + (detail ? ' — ' + detail : ''));
  }
}

function assertClose(actual, expected, tol, name) {
  var ok = typeof actual === 'number' && isFinite(actual) && Math.abs(actual - expected) <= tol;
  assert(
    ok,
    name,
    'expected ' + expected + ' ± ' + tol + ', got ' + actual
  );
}

// 1. Gear JSON sync
assert(
  JSON.stringify(Calc.DEFAULT_GEAR) === JSON.stringify(gearJson),
  'DEFAULT_GEAR matches gear.json verbatim'
);

// 2. Hyperfocal & DoF: 35mm f/2.8 2m CoC 0.03
var dof35 = Calc.depthOfField(35, 2.8, 2, 0.03, gearJson);
assertClose(dof35.hyperfocalM, 14.6183, 0.01, 'Hyperfocal 35mm f/2.8 CoC 0.03 = 14.62m');
assertClose(dof35.nearM, 1.7625, 0.01, 'DoF near 35mm f/2.8 2m = 1.76m');
assertClose(dof35.farM, 2.3115, 0.01, 'DoF far 35mm f/2.8 2m = 2.31m');
assertClose(dof35.totalM, 0.5489, 0.01, 'DoF total 35mm f/2.8 2m = 0.55m');

// 3. Hyperfocal & DoF: 100mm f/2.8 3m CoC 0.03
var dof100 = Calc.depthOfField(100, 2.8, 3, 0.03, gearJson);
assertClose(dof100.hyperfocalM, 119.1476, 0.05, 'Hyperfocal 100mm f/2.8 CoC 0.03 = 119.15m');
assertClose(dof100.nearM, 2.9287, 0.01, 'DoF near 100mm f/2.8 3m = 2.93m');
assertClose(dof100.farM, 3.0749, 0.01, 'DoF far 100mm f/2.8 3m = 3.07m');
assertClose(dof100.totalM, 0.1462, 0.01, 'DoF total 100mm f/2.8 3m = 0.15m');

// 4. Both-sharp solver: exact thin-lens formula with s/(s-f) correction (#2)
// 35mm, subject 2m, background 10m -> s = 3.3333m
// Exact N = [35^2 * 8000 / (2 * 0.03 * 2000 * 10000)] * [3333.3333 / (3333.3333 - 35)] = 8.2533
var bsFinite = Calc.solveBothSharp(35, 2, 10, 0.03, gearJson);
assertClose(bsFinite.focusM, 3.3333, 0.01, 'Both-sharp focus distance (35mm, 2m, 10m) = 3.33m');
var s35Mm = (2 * 2000 * 10000) / (2000 + 10000);
var expectedExactN = ((35 * 35 * (10000 - 2000)) / (2 * 0.03 * 2000 * 10000)) * (s35Mm / (s35Mm - 35));
assertClose(bsFinite.requiredFNumber, expectedExactN, 0.001, 'Both-sharp exact required f-number = 8.253');
assert(bsFinite.recommendedFNumber === 9, 'Both-sharp recommended 1/3-stop aperture = f/9', 'got ' + bsFinite.recommendedFNumber);
assert(bsFinite.achievable === true, 'Both-sharp (35mm, 2m, 10m) is achievable');

// Opus close-range test (#2): 85mm, 0.8m, 0.9m -> exact N = 18.59 -> f/20 (not f/18) and dofCheck covers [0.8, 0.9]
var bsClose85 = Calc.solveBothSharp(85, 0.8, 0.9, 0.03, gearJson);
assertClose(bsClose85.requiredFNumber, 18.59, 0.02, 'Both-sharp close 85mm (0.8m-0.9m) exact f-number ≈ 18.59');
assert(bsClose85.recommendedFNumber === 20, 'Both-sharp close 85mm recommends f/20 (not f/18)', 'got ' + bsClose85.recommendedFNumber);
assert(
  bsClose85.dofCheck.nearM <= 0.8 + 1e-5 && bsClose85.dofCheck.farM >= 0.9 - 1e-5,
  'Both-sharp close 85mm dofCheck covers [0.8m, 0.9m]',
  'got ' + bsClose85.dofCheck.nearM + ' ~ ' + bsClose85.dofCheck.farM
);

// 5. Both-sharp solver: infinity background exact formula N = f^2 / (c * (2*d1 - f))
var bsInf = Calc.solveBothSharp(35, 2, Infinity, 0.03, gearJson);
var expectedInfN = (35 * 35) / (0.03 * (4000 - 35));
assert(bsInf.isInfinity === true, 'Both-sharp infinity flag is true');
assertClose(bsInf.focusM, 4.0, 0.01, 'Both-sharp infinity focus distance (35mm, 2m) = 4.0m');
assertClose(bsInf.requiredFNumber, expectedInfN, 0.001, 'Both-sharp infinity exact required f-number = 10.298');
assert(bsInf.recommendedFNumber === 11, 'Both-sharp infinity recommended f-number = f/11', 'got ' + bsInf.recommendedFNumber);
assert(
  bsInf.dofCheck.nearM <= 2.0 + 1e-5 && bsInf.dofCheck.isFarInfinity,
  'Both-sharp infinity dofCheck covers [2.0m, ∞)'
);

// Invariant check: across range of achievable cases, dofCheck always covers [d1, d2]
var bsCases = [
  [35, 1.0, 3.0, 1.0],
  [50, 2.0, 10.0, 1.0],
  [70, 3.0, 8.0, 1.0],
  [100, 1.0, 1.1, 1.0],
  [35, 2.0, 10.0, 1.5],
  [35, 3.0, Infinity, 1.5]
];
bsCases.forEach(function (c) {
  var r = Calc.solveBothSharp(c[0], c[1], c[2], 0.03, gearJson, c[3]);
  var ok = r.achievable && r.dofCheck &&
    r.dofCheck.nearM <= c[1] + 1e-5 &&
    (c[2] === Infinity ? r.dofCheck.isFarInfinity : r.dofCheck.farM >= c[2] - 1e-5);
  assert(ok, 'Both-sharp DoF coverage invariant (' + c.join(', ') + ')');
});

// Both-sharp diffraction warning (> f/11) and impossible (> f/22)
var bsDiff = Calc.solveBothSharp(50, 2, 10, 0.03, gearJson);
assert(bsDiff.diffractionWarning === true, 'Both-sharp warns diffraction when f > 11');
var bsImp = Calc.solveBothSharp(100, 1.5, Infinity, 0.03, gearJson);
assert(bsImp.achievable === false, 'Both-sharp flags impossible when required f > 22');
assert(bsImp.alternatives.length >= 3, 'Both-sharp provides alternatives when impossible');

// Both-sharp min-focus check uses focusM as error and subjectM as warn (#9)
var bsSubCloseOkFocus = Calc.solveBothSharp(35, 0.20, 0.30, 0.03, gearJson);
assertClose(bsSubCloseOkFocus.focusM, 0.24, 0.001, 'Both-sharp focusM for 0.20m-0.30m = 0.24m');
assert(
  !bsSubCloseOkFocus.warnings.some(function (w) { return w.code === 'BELOW_MIN_FOCUS'; }),
  '35mm 0.20m-0.30m (focus 0.24m >= 0.22m) does not raise BELOW_MIN_FOCUS error'
);
assert(
  bsSubCloseOkFocus.warnings.some(function (w) { return w.code === 'SUBJECT_CLOSER_THAN_MIN_FOCUS' && w.level === 'warn'; }),
  '35mm 0.20m-0.30m raises SUBJECT_CLOSER_THAN_MIN_FOCUS warning'
);
var bsFocusTooClose = Calc.solveBothSharp(35, 0.15, 0.25, 0.03, gearJson);
assert(
  bsFocusTooClose.warnings.some(function (w) { return w.code === 'BELOW_MIN_FOCUS' && w.level === 'error'; }),
  '35mm 0.15m-0.25m (focus 0.1875m < 0.22m) raises BELOW_MIN_FOCUS error'
);

// Super35 crop effect on DoF and Both-sharp (#6)
assertClose(Calc.effectiveCoc(0.03, 1.5, gearJson), 0.02, 1e-6, 'Super35 effective CoC = 0.02mm');
var bsS35 = Calc.solveBothSharp(35, 2, 10, 0.03, gearJson, 1.5);
assertClose(bsS35.requiredFNumber / bsFinite.requiredFNumber, 1.5, 0.001, 'Super35 requires 1.5x higher f-number for same DoF');
assert(bsS35.diffractionWarning === true, 'Super35 35mm 2m-10m triggers diffraction warning (f/12.4 > f/11)');
var dofS35 = Calc.depthOfField(35, 2.8, 2, 0.03, gearJson, 1.5);
assert(dofS35.totalM < dof35.totalM, 'Super35 DoF is narrower than full-frame at same focal/aperture/distance');

// 6. FOV H/V/D at 35mm and 100mm, 3:2 photo & 16:9 video (#3, #7)
var fov35FF = Calc.fieldOfView(35, 1.0, 3, gearJson);
assertClose(fov35FF.hDeg, 54.304, 0.05, 'FOV 35mm FF 3:2 H = 54.30 deg');
assertClose(fov35FF.vDeg, 37.703, 0.05, 'FOV 35mm FF 3:2 V = 37.70 deg');
assertClose(fov35FF.dDeg, 63.275, 0.05, 'FOV 35mm FF 3:2 D = 63.28 deg');
assertClose(fov35FF.widthM, 3 * 35.9 / 35, 0.01, 'FOV 35mm FF width at 3m = 3.08m');

// 16:9 video FOV (#3)
var fov35Vid169 = Calc.fieldOfView(35, 1.0, 3, gearJson, { aspect: '16:9' });
assertClose(fov35Vid169.hDeg, 54.304, 0.05, 'FOV 35mm FF 16:9 H unchanged = 54.30 deg');
assertClose(fov35Vid169.vDeg, 32.186, 0.05, 'FOV 35mm FF 16:9 V = 32.19 deg (not 37.70)');
assertClose(fov35Vid169.sensorEffH, 35.9 * 9 / 16, 0.01, 'FOV FF 16:9 effective sensor height = 20.19mm');
var fov35S35Vid = Calc.fieldOfView(35, 1.5, 3, gearJson, { aspect: '16:9' });
assertClose(fov35S35Vid.hDeg, 37.752, 0.05, 'FOV 35mm Super35 16:9 H = 37.75 deg');
assertClose(fov35S35Vid.vDeg, 21.766, 0.05, 'FOV 35mm Super35 16:9 V = 21.77 deg');

var fov100FF = Calc.fieldOfView(100, 1.0, 3, gearJson);
assertClose(fov100FF.hDeg, 20.353, 0.05, 'FOV 100mm FF H = 20.35 deg');
assertClose(fov100FF.vDeg, 13.629, 0.05, 'FOV 100mm FF V = 13.63 deg');
assertClose(fov100FF.dDeg, 24.337, 0.05, 'FOV 100mm FF D = 24.34 deg');

var fov35S35 = Calc.fieldOfView(35, 1.5, 3, gearJson);
assertClose(fov35S35.hDeg, 37.752, 0.05, 'FOV 35mm Super35 3:2 H = 37.75 deg');
assertClose(fov35S35.vDeg, 25.647, 0.05, 'FOV 35mm Super35 3:2 V = 25.65 deg');
assertClose(fov35S35.dDeg, 44.660, 0.05, 'FOV 35mm Super35 3:2 D = 44.66 deg');
assertClose(fov35S35.equivFocalMm, 52.5, 0.01, 'FOV 35mm Super35 equiv focal = 52.5mm');

var fov100S35 = Calc.fieldOfView(100, 1.5, 3, gearJson);
assertClose(fov100S35.hDeg, 13.648, 0.05, 'FOV 100mm Super35 3:2 H = 13.65 deg');
assertClose(fov100S35.vDeg, 9.110, 0.05, 'FOV 100mm Super35 3:2 V = 9.11 deg');
assertClose(fov100S35.dDeg, 16.362, 0.05, 'FOV 100mm Super35 3:2 D = 16.36 deg');
assertClose(fov100S35.equivFocalMm, 150, 0.01, 'FOV 100mm Super35 equiv focal = 150mm');

// FOV min-focus warning & close-range max_magnification check (#7)
var fovTooClose = Calc.fieldOfView(100, 1.0, 0.2, gearJson);
assert(
  fovTooClose.warnings.some(function (w) { return w.code === 'BELOW_MIN_FOCUS' && w.level === 'error'; }),
  'FOV 100mm at 0.2m (< 0.65m MFD) triggers BELOW_MIN_FOCUS error'
);
var fovAtMfd35 = Calc.fieldOfView(35, 1.0, 0.22, gearJson);
assert(
  !fovAtMfd35.warnings.some(function (w) { return w.code === 'BELOW_MIN_FOCUS'; }),
  'FOV 35mm at 0.22m does not trigger BELOW_MIN_FOCUS error'
);
assert(
  fovAtMfd35.warnings.some(function (w) { return w.code === 'CLOSE_FOCUS_APPROX' && w.level === 'warn'; }),
  'FOV 35mm at 0.22m warns about close-range approximation'
);
assertClose(fovAtMfd35.minFocusWidthM, 35.9 * 3.3 / 1000, 0.002, 'FOV 35mm MFD real width from 1:3.3 max_magnification ≈ 0.118m');

// 7. EV100 from N, t, ISO
assertClose(Calc.ev100(16, 1 / 125, 100), 14.9658, 0.01, 'EV100 (f/16, 1/125, ISO100) ≈ 14.97');
assertClose(Calc.ev100(2.8, 1 / 50, 100), 8.6147, 0.01, 'EV100 (f/2.8, 1/50, ISO100) = 8.61');
assertClose(Calc.ev100(2.8, 1 / 50, 800), 5.6147, 0.01, 'EV100 (f/2.8, 1/50, ISO800) = 5.61');
assertClose(Calc.ev100(2.8, 1 / 50, 100, 6), 14.6147, 0.01, 'EV100 with ND64 adds 6 stops');

// 8. ND stops
assertClose(Calc.ndFactorToStops(8), 3, 1e-6, 'ND8 = 3 stops');
assertClose(Calc.ndFactorToStops(64), 6, 1e-6, 'ND64 = 6 stops');
assertClose(Calc.stopsToNdFactor(6), 64, 1e-6, '6 stops = ND64');

// 9. Video shutter rule: 24p->1/50, 25p->1/50, 30p->1/60, 60p->1/125, 120p->1/250
assert(Calc.videoShutterForFps(24).label === '1/50', '24p -> 1/50');
assert(Calc.videoShutterForFps(25).label === '1/50', '25p -> 1/50');
assert(Calc.videoShutterForFps(30).label === '1/60', '30p -> 1/60');
assert(Calc.videoShutterForFps(60).label === '1/125', '60p -> 1/125');
assert(Calc.videoShutterForFps(120).label === '1/250', '120p -> 1/250');

// 10. ND solver (#1): ceil recommendation prevents overexposure + compensates residual via ISO
var ndStd = Calc.solveVideoNd({ fps: 24, fNumber: 2.8, sceneEv: 15, profile: 'std' }, gearCpl125);
assertClose(ndStd.neededNdStops, 6.3853, 0.05, 'ND solver sunny EV15 1/50 f/2.8 ISO100 ≈ 6.39 stops');
assert(ndStd.nd.filter.name === 'ND128', 'ND solver sunny EV15 ceils to ND128 (prevents +0.39 overexposure)', 'got ' + ndStd.nd.filter.name);
assert(ndStd.nd.residualStops <= 0.15, 'ND solver sunny residual is <= 0.15 stops (not overexposed)');
assert(ndStd.snappedIsoWithNd === 160, 'ND solver sunny compensates -0.61 stop residual with ISO 160', 'got ' + ndStd.snappedIsoWithNd);
assertClose(
  Calc.ev100(2.8, 1 / 50, ndStd.snappedIsoWithNd, ndStd.nd.nearestStops),
  15.0,
  0.15,
  'Recommended ND128 + ISO 160 lands within 0.15 stops of EV15'
);

// 11. S-Log3 ISO800 adds exactly 3 stops to ND requirement & uses ceil (#1)
var ndSlog = Calc.solveVideoNd({ fps: 24, fNumber: 2.8, sceneEv: 15, profile: 'slog3' }, gearCpl125);
assertClose(ndSlog.neededNdStops - ndStd.neededNdStops, 3.0, 0.001, 'S-Log3 ISO800 adds exactly 3.0 stops');
assert(ndSlog.nd.filter.name === 'ND1000', 'S-Log3 sunny EV15 (9.39 stops) ceils to ND1000 (not ND512)', 'got ' + ndSlog.nd.filter.name);
assert(ndSlog.snappedIsoWithNd === 1250, 'S-Log3 sunny ND1000 compensates with ISO 1250', 'got ' + ndSlog.snappedIsoWithNd);
assert(ndSlog.nd.stackSuggestion && ndSlog.nd.stackSuggestion.indexOf('10스톱') !== -1, 'Stack suggestion for 9.39 stops ceils to 10 stops (ND64+ND16)');
assert(ndSlog.baseIsoVerified === false, 'S-Log3 min ISO flagged as unverified');

// Single-filter ND overflow (> 10.15 stops) emits ND_OVEREXPOSED warning (#1)
var ndExtreme = Calc.solveVideoNd({ fps: 24, fNumber: 2.8, sceneEv: 16.5, profile: 'slog3' }, gearCpl125);
assert(ndExtreme.nd.exceedsSingleFilter === true, 'Extreme EV16.5 S-Log3 flags exceedsSingleFilter');
assert(
  ndExtreme.warnings.some(function (w) { return w.code === 'ND_OVEREXPOSED'; }),
  'Extreme EV16.5 S-Log3 triggers ND_OVEREXPOSED warning'
);

// Dark scene ND solver & video ISO ceiling 102400 (#4)
var ndDark = Calc.solveVideoNd({ fps: 24, fNumber: 2.8, sceneEv: 1, profile: 'std' }, gearCpl125);
assert(ndDark.isBright === false, 'Dark scene EV1 needs no ND');
assert(
  ndDark.warnings.some(function (w) { return w.code === 'ISO_HIGH_NOISE'; }),
  'Dark scene triggers ISO > 12800 noise warning'
);
var ndTooDark = Calc.solveVideoNd({ fps: 24, fNumber: 5.6, sceneEv: 0, profile: 'std' }, gearCpl125);
assert(ndTooDark.isoExceedsLimit === true, 'EV0 f/5.6 24p flags isoExceedsLimit (> 102400)');
assert(ndTooDark.isoFinalSnapped === null, 'Video ISO beyond 102400 does not snap to impossible photo ISO (e.g. 160000)');
assert(
  ndTooDark.warnings.some(function (w) { return w.code === 'ISO_ABOVE_EXTENDED' && w.level === 'error'; }),
  'EV0 f/5.6 24p triggers ISO_ABOVE_EXTENDED error'
);

// ISO step lists match gear.json limits (#4)
var movieIsoSteps = Calc.getIsoStepsForMode('movie', gearJson);
var photoIsoSteps = Calc.getIsoStepsForMode('photo_mech', gearJson);
assert(movieIsoSteps[movieIsoSteps.length - 1] === 102400, 'Movie ISO steps cap at 102400');
assert(photoIsoSteps[photoIsoSteps.length - 1] === 204800, 'Photo ISO steps cap at 204800');

// Gear-driven video crop lookup (not hardcoded) (#6)
assert(Calc.getVideoModeForFps(60, gearJson).crop === 1.5, '60p reads 1.5x crop from gear.json');
assert(Calc.getVideoModeForFps(24, gearJson).crop === 1.0, '24p reads 1.0x crop from gear.json');
var customGear = JSON.parse(JSON.stringify(gearJson));
customGear.camera.video_modes[1].crop = 1.6;
var ndCustomCrop = Calc.solveVideoNd({ fps: 60, fNumber: 2.8, sceneEv: 12, profile: 'std' }, customGear);
assert(
  ndCustomCrop.warnings.some(function (w) { return w.code === 'SUPER35_CROP' && w.message.indexOf('1.6×') !== -1 && w.message.indexOf('56~160mm') !== -1; }),
  'Video crop warning dynamically uses gear.camera.video_modes (not hardcoded 1.5x)'
);

// 12. Min-focus interpolation at 67.5mm = 0.435m labeled estimate
var mf675 = Calc.minFocusDistance(67.5, gearJson);
assertClose(mf675.meters, 0.435, 0.0005, 'Min focus at 67.5mm = 0.435m');
assert(mf675.isEstimate === true && mf675.label === '추정', 'Min focus at 67.5mm labeled estimate');
var mf35 = Calc.minFocusDistance(35, gearJson);
assertClose(mf35.meters, 0.22, 0.0001, 'Min focus at 35mm = 0.22m');
assert(mf35.isEstimate === false, 'Min focus at 35mm is official spec');
var mf100 = Calc.minFocusDistance(100, gearJson);
assertClose(mf100.meters, 0.65, 0.0001, 'Min focus at 100mm = 0.65m');
assert(mf100.isEstimate === false, 'Min focus at 100mm is official spec');

// 13. Gear-limit warnings (RUBRIC requirements + #5, #13)
var warnMech = Calc.validateExposure({ fNumber: 2.8, shutterSec: 1 / 8000, iso: 100, mode: 'photo_mech' }, gearJson);
assert(
  warnMech.some(function (w) { return w.code === 'SHUTTER_EXCEEDS_MECHANICAL'; }),
  '1/8000 on mechanical shutter triggers warning'
);
var warnElec = Calc.validateExposure({ fNumber: 2.8, shutterSec: 1 / 8000, iso: 100, mode: 'photo_elec' }, gearJson);
assert(warnElec.length === 0, '1/8000 on electronic shutter has no error');

var warnIso50Movie = Calc.validateExposure({ fNumber: 2.8, shutterSec: 1 / 50, iso: 50, mode: 'movie' }, gearJson);
assert(
  warnIso50Movie.some(function (w) { return w.code === 'ISO_BELOW_EXTENDED' && w.level === 'error'; }),
  'ISO 50 in movie is an error (official movie ISO floor is 100)'
);

var dofTooClose = Calc.depthOfField(100, 2.8, 0.5, 0.03, gearJson);
assert(
  dofTooClose.warnings.some(function (w) { return w.code === 'BELOW_MIN_FOCUS'; }),
  'Focus closer than 100mm min focus (0.5m < 0.65m) triggers warning'
);

// 14. Exposure solver round-trip & out-of-range snapping returns null (#5, #13)
var solvedAp = Calc.solveExposure({ solveFor: 'aperture', ev: 15, shutterSec: 1 / 50, iso: 100, ndStops: 6, mode: 'movie' }, gearJson);
assertClose(solvedAp.fNumber, 3.2, 0.01, 'Solve aperture (EV15, 1/50, ISO100, ND64) = f/3.2');
assert(solvedAp.snappedAperture === 3.2, 'In-range aperture snaps to f/3.2');

var solvedApTooWide = Calc.solveExposure({ solveFor: 'aperture', ev: 6, shutterSec: 1 / 50, iso: 100, ndStops: 0, mode: 'photo_mech' }, gearJson);
assert(solvedApTooWide.snappedAperture === null, 'Out-of-range aperture (< f/2.8) returns snappedAperture = null');
assert(
  solvedApTooWide.warnings.some(function (w) { return w.code === 'APERTURE_TOO_WIDE'; }),
  'Out-of-range wide aperture triggers APERTURE_TOO_WIDE'
);

var solvedSh = Calc.solveExposure({ solveFor: 'shutter', ev: 15, fNumber: 16, iso: 100, ndStops: 0, mode: 'photo_mech' }, gearJson);
assertClose(solvedSh.shutterSec, 1 / 128, 0.0005, 'Solve shutter (EV15, f/16, ISO100) = 1/128s');

var solvedShMechOver = Calc.solveExposure({ solveFor: 'shutter', ev: 15.5, fNumber: 2.8, iso: 100, ndStops: 0, mode: 'photo_mech' }, gearJson);
assert(solvedShMechOver.snappedShutter === null, 'Mechanical shutter faster than 1/4000 returns snappedShutter = null');
assert(
  solvedShMechOver.warnings.some(function (w) { return w.code === 'SHUTTER_EXCEEDS_MECHANICAL'; }),
  'Mechanical shutter faster than 1/4000 triggers SHUTTER_EXCEEDS_MECHANICAL'
);

var solvedIsoMovieOver = Calc.solveExposure({ solveFor: 'iso', ev: -1, fNumber: 5.6, shutterSec: 1 / 50, ndStops: 0, mode: 'movie' }, gearJson);
assert(solvedIsoMovieOver.snappedIso === null, 'Movie ISO exceeding 102400 returns snappedIso = null');
assert(
  solvedIsoMovieOver.warnings.some(function (w) { return w.code === 'ISO_ABOVE_EXTENDED'; }),
  'Movie ISO exceeding 102400 triggers ISO_ABOVE_EXTENDED'
);

// Tab D movie profile + fps warnings (#13)
var solvedMovieWarn = Calc.solveExposure({
  solveFor: 'ev',
  mode: 'movie',
  profile: 'slog3',
  fps: 24,
  fNumber: 2.8,
  shutterSec: 1 / 20,
  iso: 400,
  ndStops: 0
}, gearJson);
assert(
  solvedMovieWarn.warnings.some(function (w) { return w.code === 'SLOG3_BELOW_MIN_ISO'; }),
  'Movie exposure with S-Log3 ISO 400 triggers SLOG3_BELOW_MIN_ISO'
);
assert(
  solvedMovieWarn.warnings.some(function (w) { return w.code === 'SHUTTER_SLOWER_THAN_FPS'; }),
  'Movie exposure with 1/20s at 24p triggers SHUTTER_SLOWER_THAN_FPS'
);

// 15. Sky vs Subject evaluator
var skyVideo = Calc.evaluateSkySubject({ stopDiff: 6.0, mode: 'video_std' }, gearJson);
assert(skyVideo.verdict === 'overflow', 'Shade+bright sky (+6 stops) overflows Rec.709 video');
assert(skyVideo.solutions.length >= 4, 'Sky overflow provides ordered solutions');
var skyRaw = Calc.evaluateSkySubject({ stopDiff: 5.5, mode: 'photo_raw' }, gearJson);
assert(skyRaw.verdict === 'fits', 'Sunny backlight (+5.5 stops) fits in Photo RAW');

// 16. UI / Mobile & Gear-integrity static checks (#6, #8, #10, #11)
var indexHtml = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
var styleCss = fs.readFileSync(path.join(__dirname, 'style.css'), 'utf8');
var appJs = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');

assert(indexHtml.indexOf('data-crop="1.5"') === -1, 'index.html has no hardcoded data-crop="1.5"');
assert(indexHtml.indexOf('class="sticky-answer"') !== -1, 'index.html includes sticky-answer bars for one-hand phone use');
assert(indexHtml.indexOf('id="d-dof-focal-chips"') !== -1 && indexHtml.indexOf('id="d-fov-focal-chips"') !== -1, 'Tab D DoF & FOV include 1-tap focal length chips');
assert(indexHtml.indexOf('id="d-exp-profile"') !== -1 && indexHtml.indexOf('id="d-exp-fps"') !== -1, 'Tab D Exposure includes movie S-Log3 profile & fps controls');
assert(styleCss.indexOf('@media (max-width: 440px)') !== -1, 'style.css includes narrow-phone responsive media query');
assert(appJs.indexOf("view: 'setup'") !== -1 && appJs.indexOf('VALID_VIEWS') !== -1, 'app.js starts on clean 3-tab setup view and validates view IDs');

// 17. Round 3 — Owner gear filter spec (MY_GEAR.md)
assert(
  gearJson.filter &&
  gearJson.filter.vnd_factor[0] === 3 &&
  gearJson.filter.vnd_factor[1] === 32 &&
  gearJson.filter.cpl_stops.default === 0 &&
  gearJson.filter.cpl_stops.min === 0 &&
  gearJson.filter.cpl_stops.max === 0.25 &&
  gearJson.filter.cpl_stops.verified === true,
  'gear.json includes H&Y ND3-32 + CPL; measured: CPL loss already inside dial marks (extra 0)'
);

// 18. Round 3 — H&Y VND ND3-32 + CPL solver across all 4 regimes
// 18a. Dark scene ('none')
var vndNone = Calc.solveVideoNd({ fps: 24, fNumber: 2.8, sceneEv: 1, profile: 'std' }, gearCpl125).myVnd;
assert(vndNone.status === 'none' && vndNone.dialStops === 0, 'VND solver dark scene EV1 status is none with dialStops 0');

// 18b. Below min ('below_min'): EV8 S-Log3 24p f/2.8 -> needs ~2.39 stops < VND min + CPL (~2.83 stops)
var vndBelow = Calc.solveVideoNd({ fps: 24, fNumber: 2.8, sceneEv: 8, profile: 'slog3' }, gearCpl125).myVnd;
assert(vndBelow.status === 'below_min', 'VND solver EV8 S-Log3 24p f/2.8 is below_min');
assertClose(vndBelow.dialStops, Math.log(3) / Math.LN2, 0.001, 'VND below_min dialStops equals log2(3) ≈ 1.585');
assert(vndBelow.compensatedIsoSnapped === 1000, 'VND below_min compensates over-filtering to ISO 1000', 'got ' + vndBelow.compensatedIsoSnapped);
assertClose(
  Calc.ev100(2.8, 1 / 50, vndBelow.compensatedIsoSnapped, vndBelow.effectiveFilterStops),
  8.0,
  0.2,
  'VND below_min EV100 round-trip at ISO 1000 stays within 0.2 stops of EV8'
);
assertClose(vndBelow.noFilterAperture, 6.4, 0.02, 'VND below_min noFilterAperture ≈ 6.4');
assert(vndBelow.noFilterApertureSnapped === 7.1, 'VND below_min noFilterApertureSnapped ceils to f/7.1', 'got ' + vndBelow.noFilterApertureSnapped);

// 18c. In range ('in_range'): EV10 S-Log3 24p f/2.8 -> needs ~4.385 stops
var vndIn = Calc.solveVideoNd({ fps: 24, fNumber: 2.8, sceneEv: 10, profile: 'slog3' }, gearCpl125).myVnd;
assert(vndIn.status === 'in_range', 'VND solver EV10 S-Log3 24p f/2.8 is in_range');
assertClose(vndIn.dialStops, 3.135, 0.01, 'VND in_range dialStops ≈ 3.135');
assertClose(vndIn.dialRange.min, 2.885, 0.01, 'VND in_range dialRange.min ≈ 2.885');
assertClose(vndIn.dialRange.max, 3.385, 0.01, 'VND in_range dialRange.max ≈ 3.385');
assert(vndIn.compensatedIsoSnapped === 800, 'VND in_range keeps S-Log3 base ISO 800');

// 18d. Exceeds ('exceeds'): Flagship MY_GEAR.md #2 — EV15 S-Log3 24p f/2.8
var resExceeds = Calc.solveVideoNd({ fps: 24, fNumber: 2.8, sceneEv: 15, profile: 'slog3' }, gearCpl125);
var vndEx = resExceeds.myVnd;
assert(vndEx.status === 'exceeds', 'VND solver EV15 S-Log3 24p f/2.8 exceeds H&Y VND+CPL max');
assertClose(vndEx.shortfallStops, 3.135, 0.01, 'VND exceeds shortfall ≈ 3.135 stops');
assert(vndEx.stopDownApertureSnapped === 9, 'VND exceeds recommends stopping down to f/9', 'got ' + vndEx.stopDownApertureSnapped);
assert(
  vndEx.stopDownApertureRange.minSnapped === 8 && vndEx.stopDownApertureRange.maxSnapped === 10,
  'VND exceeds CPL uncertainty aperture range is f/8 ~ f/10',
  'got ' + JSON.stringify(vndEx.stopDownApertureRange)
);
assertClose(
  Calc.ev100(vndEx.stopDownApertureSnapped, 1 / 50, 800, vndEx.stopDownDialStops + 1.25),
  15.0,
  0.05,
  'VND exceeds stop-down f/9 + dial + CPL 1.25 round-trip matches EV15 within 0.05 stops'
);
assert(vndEx.switchToStd && vndEx.switchToStd.savedStops === 3.0, 'S-Cinetone switch saves 3.0 stops');
assertClose(vndEx.switchToStd.neededStops, 6.385, 0.01, 'S-Cinetone switch reduces needed stops to ≈ 6.385');
assert(vndEx.switchToStd.fitsVnd === true, 'S-Cinetone switch fits inside H&Y VND+CPL tolerance');
assert(
  resExceeds.warnings.some(function (w) { return w.code === 'VND_EXCEEDS_RANGE'; }),
  'VND exceeds emits VND_EXCEEDS_RANGE warning'
);

// 18e. CPL sensitivity & stacked ND compensated ISO
var vndCpl10 = Calc.solveVideoNd({ fps: 24, fNumber: 2.8, sceneEv: 15, profile: 'slog3', cplStops: 1.0 }, gearJson).myVnd;
var vndCpl15 = Calc.solveVideoNd({ fps: 24, fNumber: 2.8, sceneEv: 15, profile: 'slog3', cplStops: 1.5 }, gearJson).myVnd;
assert(vndCpl10.stopDownApertureSnapped === 10, 'EV15 S-Log3 with CPL 1.0 stop recommends f/10', 'got ' + vndCpl10.stopDownApertureSnapped);
assert(vndCpl15.stopDownApertureSnapped === 8, 'EV15 S-Log3 with CPL 1.5 stops recommends f/8', 'got ' + vndCpl15.stopDownApertureSnapped);
assert(ndExtreme.snappedIsoWithStack === 800, 'Stacked ND at EV16.5 S-Log3 computes compensated ISO 800', 'got ' + ndExtreme.snappedIsoWithStack);
assertClose(
  Calc.ev100(2.8, 1 / 50, ndExtreme.snappedIsoWithStack, ndExtreme.nd.stackStops),
  16.5,
  0.2,
  'Stacked ND + compensated ISO lands within 0.2 stops of EV16.5'
);

// 19. Round 3 — Sky vs Subject natural-light priority & CPL 90° (MY_GEAR.md #3 & #5)
['video_std', 'video_slog3', 'photo_raw'].forEach(function (modeId) {
  var skyRes = Calc.evaluateSkySubject({ stopDiff: 7.0, mode: modeId }, gearJson);
  var sols = skyRes.solutions;
  assert(sols[0].id === 'direction_time', modeId + ' sky solution #1 is direction_time');
  assert(sols[1].id === 'expose_face', modeId + ' sky solution #2 is expose_face');
  var expectedThird = modeId === 'photo_raw' ? 'bracketing' : 'slog3_dr';
  assert(sols[2].id === expectedThird, modeId + ' sky solution #3 is ' + expectedThird);
  var cplSol = sols.filter(function (s) { return s.id === 'cpl_sky'; })[0];
  assert(cplSol && cplSol.detail.indexOf('90°') !== -1, modeId + ' sky includes CPL 90° solution');
  var lastSol = sols[sols.length - 1];
  assert(
    lastSol.id === 'optional_reflector' && lastSol.optional === true && lastSol.title.indexOf('있으면 좋음') !== -1,
    modeId + ' sky places optional_reflector last labeled 있으면 좋음'
  );
});

// 20. Round 3 — Home presets balanced photo/video & portrait/travel (MY_GEAR.md #4)
var hp = Calc.HOME_PRESETS;
var hpPhoto = hp.filter(function (p) { return p.media === 'photo'; });
var hpVideo = hp.filter(function (p) { return p.media === 'video'; });
var hpValidTabs = ['tab-a', 'tab-b', 'tab-c'];
assert(hpPhoto.length >= 2 && hpPhoto.length === hpVideo.length, 'HOME_PRESETS balances photo and video equally');
assert(
  hp.some(function (p) { return p.category === '인물'; }) &&
  hp.some(function (p) { return p.category === '여행·풍경'; }),
  'HOME_PRESETS includes both 인물 and 여행·풍경 categories'
);
assert(
  hp.every(function (p) { return hpValidTabs.indexOf(p.targetTab) !== -1; }),
  'HOME_PRESETS all target valid tabs'
);

// 21. Round 3 — Static UI & SW checks
var swJs = fs.readFileSync(path.join(__dirname, 'sw.js'), 'utf8');
assert(
  indexHtml.indexOf('id="setup-mode-bar"') !== -1 &&
  indexHtml.indexOf('id="quick-preset-grid"') !== -1 &&
  indexHtml.indexOf('id="c-result"') < indexHtml.indexOf('id="quick-preset-grid"'),
  'index.html leads with instant setup answer card before quick-preset-grid'
);
assert(
  indexHtml.indexOf('<div class="chip-wrap" id="c-aperture-chips"></div>') !== -1,
  'index.html leaves c-aperture-chips empty for dynamic gear generation'
);
assert(
  appJs.indexOf("profile: 'slog3'") !== -1 && appJs.indexOf('GEAR.filter') !== -1,
  'app.js defaults to slog3 and reads GEAR.filter'
);
assert(swJs.indexOf("'my-camtool-v32'") !== -1, 'sw.js bumps cache version to my-camtool-v32');

// 22. Opus 최종 검토 #1 & #3 — S-Cinetone dialStops, stopDownDialStops, and displayed-value round-trip
var resCloudyEx = Calc.solveVideoNd({ fps: 24, fNumber: 2.8, sceneEv: 13.5, profile: 'slog3' }, gearCpl125);
var dispCloudyEx = Calc.formatTabCDisplay(resCloudyEx, gearJson);
assert(resCloudyEx.myVnd.status === 'exceeds', 'EV13.5 S-Log3 24p f/2.8 exceeds H&Y VND+CPL max');
assert(resCloudyEx.myVnd.switchToStd.fitsVnd === true, 'EV13.5 S-Log3 -> S-Cinetone fits inside H&Y VND+CPL');
assertClose(resCloudyEx.myVnd.switchToStd.dialStops, 3.6353, 0.01, 'EV13.5 S-Cinetone switch dialStops ≈ 3.64 (not max)');
assertClose(
  Calc.ev100(2.8, 1 / 50, 100, resCloudyEx.myVnd.switchToStd.dialStops + 1.25),
  13.5,
  0.02,
  'EV13.5 S-Cinetone dialStops + CPL 1.25 round-trip matches EV13.5'
);
assert(
  dispCloudyEx.m2Desc.indexOf('3.6스톱') !== -1 &&
  dispCloudyEx.m2Desc.indexOf('ND12') !== -1 &&
  dispCloudyEx.m2Desc.indexOf('ISO 100') !== -1 &&
  dispCloudyEx.m2Desc.indexOf('최대로') === -1,
  'EV13.5 S-Cinetone UI displays 3.6스톱 (≈ND12) · ISO 100 instead of 최대로',
  dispCloudyEx.m2Desc
);

var resEv14Ex = Calc.solveVideoNd({ fps: 24, fNumber: 2.8, sceneEv: 14, profile: 'slog3' }, gearCpl125);
var dispEv14Ex = Calc.formatTabCDisplay(resEv14Ex, gearJson);
assertClose(resEv14Ex.myVnd.switchToStd.dialStops, 4.1353, 0.01, 'EV14 S-Log3 -> S-Cinetone switch dialStops ≈ 4.14');
assert(
  dispEv14Ex.m2Desc.indexOf('4.1스톱') !== -1 && dispEv14Ex.m2Desc.indexOf('최대로') === -1,
  'EV14 S-Cinetone UI displays 4.1스톱 instead of 최대로',
  dispEv14Ex.m2Desc
);

var dispExceeds = Calc.formatTabCDisplay(resExceeds, gearJson);
assert(
  dispExceeds.m2Desc.indexOf('5.0스톱') !== -1,
  'EV15 S-Cinetone UI displays 5.0스톱',
  dispExceeds.m2Desc
);
assert(
  dispExceeds.headline.indexOf('4.8스톱') !== -1 && dispExceeds.headline.indexOf('f/9') !== -1,
  'EV15 exceeds headline displays stopDownDialStops 4.8스톱 + f/9',
  dispExceeds.headline
);
assert(
  dispExceeds.vndVal.indexOf('4.8스톱') !== -1 && dispExceeds.vndVal.indexOf('최대 직전') !== -1,
  'EV15 exceeds vndVal displays 4.8스톱 (최대 직전)',
  dispExceeds.vndVal
);
assert(
  dispExceeds.m1Desc.indexOf('4.8스톱') !== -1 && dispExceeds.m1Desc.indexOf('f/9') !== -1,
  'EV15 exceeds method 1 displays 4.8스톱 + f/9',
  dispExceeds.m1Desc
);
var dialMatch = dispExceeds.headline.match(/약 ([0-9.]+)스톱/);
assert(dialMatch !== null, 'Headline contains parseable stopDownDialStops value');
if (dialMatch) {
  assertClose(
    Calc.ev100(9, 1 / 50, 800, parseFloat(dialMatch[1]) + 1.25),
    15.0,
    0.05,
    'Displayed EV15 headline dial value (4.8) + f/9 + CPL 1.25 round-trips to EV15'
  );
}
assert(
  appJs.indexOf('Calc.formatTabCDisplay(') !== -1 && appJs.indexOf('Calc.formatTabDExpDisplay(') !== -1,
  'app.js delegates Tab C and Tab D exposure rendering to Calc display formatters'
);

// 23. Opus 최종 검토 #2 & #4 — Header single-row CSS + compact sticky summary strings
assert(
  styleCss.indexOf('--header-h:') !== -1 &&
  styleCss.indexOf('height: calc(var(--header-h) + env(safe-area-inset-top));') !== -1 &&
  styleCss.indexOf('top: calc(var(--header-h) + env(safe-area-inset-top));') !== -1 &&
  styleCss.indexOf('.app-header.is-tab-view .brand-sub') !== -1 &&
  styleCss.indexOf('text-overflow: ellipsis;') !== -1 &&
  styleCss.indexOf('flex-shrink: 0;') !== -1,
  'style.css fixes header height to match sticky top and hides subtitle in tab view'
);
assert(
  appJs.indexOf("'is-tab-view'") !== -1,
  'app.js toggles is-tab-view class on header during setView'
);

var resInRange = Calc.solveVideoNd({ fps: 24, fNumber: 2.8, sceneEv: 10, profile: 'slog3' }, gearCpl125);
var dispInRange = Calc.formatTabCDisplay(resInRange, gearJson);
var resBelowMin = Calc.solveVideoNd({ fps: 24, fNumber: 2.8, sceneEv: 8, profile: 'slog3' }, gearCpl125);
var dispBelowMin = Calc.formatTabCDisplay(resBelowMin, gearJson);
var resTooDark = Calc.solveVideoNd({ fps: 24, fNumber: 5.6, sceneEv: 0, profile: 'std' }, gearCpl125);
var dispTooDark = Calc.formatTabCDisplay(resTooDark, gearJson);
var dispDExpOver = Calc.formatTabDExpDisplay(solvedIsoMovieOver, { mode: 'movie', fps: 24 });

assert(
  dispInRange.stickyText.indexOf('VND 3.1') !== -1 && dispInRange.stickyText.indexOf('ISO 800') !== -1 && dispInRange.stickyText.length <= 22,
  'Tab C in_range stickyText stays compact with VND + ISO (' + dispInRange.stickyText + ')'
);
assert(
  dispBelowMin.stickyText.indexOf('ISO 1000') !== -1 && dispBelowMin.stickyText.length <= 22,
  'Tab C below_min stickyText keeps ISO visible (' + dispBelowMin.stickyText + ')'
);
assert(
  dispExceeds.stickyText.indexOf('4.8') !== -1 && dispExceeds.stickyText.indexOf('f/9') !== -1 && dispExceeds.stickyText.length <= 22,
  'Tab C exceeds stickyText stays compact with dial + aperture (' + dispExceeds.stickyText + ')'
);
assert(
  dispTooDark.stickyText.indexOf('불가') === 0 && dispTooDark.stickyText.length <= 22,
  'Tab C isoExceedsLimit stickyText leads with 불가 (' + dispTooDark.stickyText + ')'
);
assert(
  dispDExpOver.stickyText.indexOf('불가') === 0 && dispDExpOver.stickyText.length <= 22,
  'Tab D out-of-range ISO stickyText leads with 불가 (' + dispDExpOver.stickyText + ')'
);

// 24. Opus 최종 검토 #5 — Tab C status color from myVnd.status & collapsed fixed ND details
assert(
  !resInRange.warnings.some(function (w) { return w.level === 'error' || w.level === 'warn'; }) &&
  resInRange.warnings.some(function (w) { return w.code === 'SLOG3_UNVERIFIED' && w.level === 'info'; }),
  'Tab C S-Log3 in_range has no warn/error warnings (SLOG3_UNVERIFIED is info)'
);
assert(
  dispInRange.statusCls === 'status-ok' && dispInRange.tagCls === 'tag-ok',
  'Tab C S-Log3 in_range resolves to green status-ok',
  dispInRange.statusCls
);
assert(dispExceeds.statusCls === 'status-warn', 'Tab C exceeds resolves to status-warn');
var resImpVnd = Calc.solveVideoNd({ fps: 24, fNumber: 2.8, sceneEv: 18, profile: 'slog3' }, gearCpl125);
var dispImpVnd = Calc.formatTabCDisplay(resImpVnd, gearJson);
assert(
  resImpVnd.myVnd.stopDownExceedsLens === true && dispImpVnd.statusCls === 'status-err',
  'Tab C stopDownExceedsLens resolves to status-err'
);
assert(dispTooDark.statusCls === 'status-err', 'Tab C isoExceedsLimit resolves to status-err');

var dispExt = Calc.formatTabCDisplay(ndExtreme, gearJson);
assert(
  ndExtreme.warnings.some(function (w) { return w.code === 'ND_OVEREXPOSED' && w.level === 'info'; }) &&
  dispExt.fixedNdWarnings.some(function (w) { return w.code === 'ND_OVEREXPOSED'; }) &&
  !dispExt.visibleWarnings.some(function (w) { return w.code === 'ND_OVEREXPOSED'; }),
  'ND_OVEREXPOSED is info-level and separated into fixedNdWarnings'
);
assert(
  appJs.indexOf('<details class="compact-details nd-guide-details">') !== -1 &&
  appJs.indexOf('<details class="compact-details nd-guide-details" open') === -1,
  'app.js collapses fixed ND reference inside closed <details>'
);

// 25. Opus 최종 검토 #6 — Dynamic camera MP, diffraction limit, VND max stops, zebra basis
var custom60Mp = JSON.parse(JSON.stringify(gearJson));
custom60Mp.camera.resolution_px = { w: 9504, h: 6336 };
assert(Calc.cameraMegapixels(custom60Mp) === 60, 'cameraMegapixels dynamically computes 60MP');
assert(Calc.diffractionLimitFNumber(custom60Mp) === 8, 'diffractionLimitFNumber dynamically computes f/8 for 60MP', 'got ' + Calc.diffractionLimitFNumber(custom60Mp));
var dof60Mp = Calc.depthOfField(50, 9, 2, 0.03, custom60Mp);
assert(
  dof60Mp.warnings.some(function (w) { return w.code === 'DIFFRACTION' && w.message.indexOf('f/8') !== -1 && w.message.indexOf('60MP') !== -1; }),
  'depthOfField dynamically uses gear diffraction limit f/8 and 60MP'
);

var customVnd64 = JSON.parse(JSON.stringify(gearCpl125));
customVnd64.filter.vnd_factor = [3, 64];
var resVnd64Ex = Calc.solveVideoNd({ fps: 24, fNumber: 2.8, sceneEv: 18, profile: 'slog3' }, customVnd64);
var dispVnd64Ex = Calc.formatTabCDisplay(resVnd64Ex, customVnd64);
var resVnd64Imp = Calc.solveVideoNd({ fps: 24, fNumber: 2.8, sceneEv: 20, profile: 'slog3' }, customVnd64);
var dispVnd64Imp = Calc.formatTabCDisplay(resVnd64Imp, customVnd64);
assert(
  dispVnd64Ex.vndSub.indexOf('ND64(6스톱)') !== -1 &&
  dispVnd64Imp.vndVal.indexOf('ND64') !== -1 &&
  dispVnd64Imp.vndVal.indexOf('6스톱') !== -1 &&
  dispVnd64Imp.vndVal.indexOf('5스톱') === -1,
  'VND max stops label computes dynamically from filter.vnd_factor',
  dispVnd64Ex.vndSub + ' / ' + dispVnd64Imp.vndVal
);
assert(
  Calc.DR_MODES.video_slog3.zebra.indexOf('일반 기준') !== -1 && Calc.DR_MODES.video_slog3.zebra.indexOf('확인 필요') !== -1,
  'S-Log3 zebra string documents basis and unverified caveat'
);
assert(
  appJs.indexOf('(5스톱)') === -1 && appJs.indexOf('(약 33MP)') === -1,
  'app.js has no hardcoded (5스톱) or (약 33MP) strings'
);

// 26. Opus 최종 검토 #7 — Mode-filtered D-tab shutter steps
var mechShutters = Calc.getShutterStepsForMode('photo_mech', gearJson);
var elecShutters = Calc.getShutterStepsForMode('photo_elec', gearJson);
var movieShutters = Calc.getShutterStepsForMode('movie', gearJson);
assert(
  mechShutters[0].label === '1/4000' && mechShutters[mechShutters.length - 1].label === '30"' &&
  !mechShutters.some(function (s) { return s.label === '1/8000'; }),
  'Mechanical shutter steps span 1/4000 to 30" without 1/8000'
);
assert(
  elecShutters[0].label === '1/8000' && elecShutters[elecShutters.length - 1].label === '30"',
  'Electronic shutter steps span 1/8000 to 30"'
);
assert(
  movieShutters[0].label === '1/8000' && movieShutters[movieShutters.length - 1].label === '1"' &&
  !movieShutters.some(function (s) { return s.label === '30"'; }),
  'Movie shutter steps span 1/8000 to 1" without 30"'
);
assert(
  appJs.indexOf('Calc.SHUTTER_STEPS.map') === -1 && appJs.indexOf('syncDExpModeOptions') !== -1,
  'app.js filters D-tab shutter options dynamically via syncDExpModeOptions'
);

// 27. Opus 최종 검토 #8 — Tab B diffraction check based on recommendedFNumber
assert(
  bsInf.diffractionWarning === false,
  '35mm 2m-∞ (required ~10.3, recommended f/11) does not trigger diffraction at f/11 limit'
);
var customDiffGear = JSON.parse(JSON.stringify(gearJson));
customDiffGear.defaults.diffraction_f_limit = 10.5;
var bsRecCross = Calc.solveBothSharp(35, 2, Infinity, 0.03, customDiffGear);
assert(
  bsRecCross.requiredFNumber < 10.5 &&
  bsRecCross.recommendedFNumber === 11 &&
  bsRecCross.diffractionWarning === true &&
  bsRecCross.warnings.some(function (w) { return w.code === 'DIFFRACTION' && w.message.indexOf('f/11') !== -1; }),
  'Tab B checks diffraction against recommendedFNumber (f/11) even when requiredFNumber <= limit'
);

// 28. Opus 최종 검토 #9 — 35mm wide-angle CPL & VND caution
var skyCplCheck = Calc.evaluateSkySubject({ stopDiff: 6.0, mode: 'video_slog3' }, gearJson);
var cplTip = skyCplCheck.solutions.filter(function (s) { return s.id === 'cpl_sky'; })[0];
assert(
  cplTip && cplTip.detail.indexOf('35mm') !== -1 && cplTip.detail.indexOf('얼룩') !== -1,
  'Tab A CPL solution warns about 35mm wide-angle sky unevenness'
);
assert(
  resExceeds.myVnd.wideAngleCaution &&
  resExceeds.myVnd.wideAngleCaution.indexOf('35mm') !== -1 &&
  resExceeds.myVnd.wideAngleCaution.indexOf('X자') !== -1 &&
  dispExceeds.wideAngleCaution === resExceeds.myVnd.wideAngleCaution,
  'Tab C VND exceeds surfaces 35mm wide-angle CPL/VND X-pattern caution'
);
var customLens24 = JSON.parse(JSON.stringify(gearCpl125));
customLens24.lens.focal_mm = [24, 70];
var resLens24 = Calc.solveVideoNd({ fps: 24, fNumber: 2.8, sceneEv: 15, profile: 'slog3' }, customLens24);
assert(
  resLens24.myVnd.wideAngleCaution.indexOf('24mm') !== -1,
  'Wide-angle caution dynamically reads lens.focal_mm[0]'
);

// 29. Opus 최종 검토 #10 — Number input focus preservation
assert(
  appJs.indexOf('function syncInputValue(') !== -1 &&
  appJs.indexOf('typingInputEl') !== -1 &&
  appJs.indexOf('document.activeElement === el') !== -1 &&
  appJs.indexOf("addEventListener('blur'") !== -1,
  'app.js preserves active number input typing with syncInputValue and blur cleanup'
);
[
  "syncInputValue($('b-subject-input')",
  "syncInputValue($('b-bg-input')",
  "syncInputValue($('b-coc-input')",
  "syncInputValue($('d-exp-ev')",
  "syncInputValue($('d-dof-dist')",
  "syncInputValue($('d-dof-coc')",
  "syncInputValue($('d-fov-dist')"
].forEach(function (callStr) {
  assert(appJs.indexOf(callStr) !== -1, 'app.js uses syncInputValue for ' + callStr);
});

// 30. Opus 최종 검토 #11 — PNG icons & manifest/SW verification
var pngSig = '89504e470d0a1a0a';
[
  { file: 'apple-touch-icon.png', minSize: 180 },
  { file: 'icon-192.png', minSize: 192 },
  { file: 'icon-512.png', minSize: 512 }
].forEach(function (spec) {
  var buf = fs.readFileSync(path.join(__dirname, spec.file));
  var sig = buf.slice(0, 8).toString('hex');
  var ihdr = buf.slice(12, 16).toString('ascii');
  var w = buf.readUInt32BE(16);
  var h = buf.readUInt32BE(20);
  assert(
    sig === pngSig && ihdr === 'IHDR' && w === spec.minSize && h === spec.minSize,
    spec.file + ' is a valid ' + spec.minSize + 'x' + spec.minSize + ' PNG',
    'sig=' + sig + ' size=' + w + 'x' + h
  );
});
var manifestJson = JSON.parse(fs.readFileSync(path.join(__dirname, 'manifest.webmanifest'), 'utf8'));
assert(
  indexHtml.indexOf('<link rel="apple-touch-icon" sizes="180x180" href="apple-touch-icon.png">') !== -1 &&
  indexHtml.indexOf('<link rel="apple-touch-icon" href="icon.svg">') === -1,
  'index.html links apple-touch-icon to 180x180 apple-touch-icon.png'
);
assert(
  manifestJson.icons.some(function (ic) { return ic.src === 'icon-192.png' && ic.type === 'image/png' && ic.sizes === '192x192'; }) &&
  manifestJson.icons.some(function (ic) { return ic.src === 'icon-512.png' && ic.type === 'image/png' && ic.sizes === '512x512'; }),
  'manifest.webmanifest declares 192x192 and 512x512 PNG icons'
);
assert(
  swJs.indexOf("'./apple-touch-icon.png'") !== -1 &&
  swJs.indexOf("'./icon-192.png'") !== -1 &&
  swJs.indexOf("'./icon-512.png'") !== -1,
  'sw.js precaches apple-touch-icon.png, icon-192.png, and icon-512.png'
);

// 31. Feature #2 — Offline NOAA Solar Position, Golden Hour & H&Y CPL 90° Guide
assert(Calc.TRAVEL_CITIES.length === 23, 'TRAVEL_CITIES provides 23 offline cities including Korean regions');
assert(Calc.formatCompassKorean(0) === '북' && Calc.formatCompassKorean(90) === '동' && Calc.formatCompassKorean(225) === '남서', 'formatCompassKorean maps azimuths to Korean directions');
assert(Calc.formatMinutesHHMM(310) === '05:10' && Calc.formatMinutesHHMM(null) === '-', 'formatMinutesHHMM formats HH:MM and handles null');

// Seoul Summer Solstice 2026-06-21
var seoulSummer = Calc.solarEventsForDate({ lat: 37.5665, lon: 126.9780, year: 2026, month: 6, day: 21, tzOffsetMin: 540 });
assertClose(seoulSummer.sunriseMin, 309, 4, 'Seoul summer solstice sunrise ≈ 05:09');
assertClose(seoulSummer.sunsetMin, 1195, 4, 'Seoul summer solstice sunset ≈ 19:55');
assertClose(seoulSummer.noonElevationDeg, 75.8, 0.6, 'Seoul summer solstice noon elevation ≈ 75.8°');
var seoulSummerNoon = Calc.solarPosition({ lat: 37.5665, lon: 126.9780, year: 2026, month: 6, day: 21, minutesLocal: seoulSummer.solarNoonMin, tzOffsetMin: 540 });
assertClose(seoulSummerNoon.azimuthDeg, 180, 2, 'Seoul solar noon azimuth ≈ 180° (Due South)');

// Seoul Winter Solstice 2026-12-21
var seoulWinter = Calc.solarEventsForDate({ lat: 37.5665, lon: 126.9780, year: 2026, month: 12, day: 21, tzOffsetMin: 540 });
assertClose(seoulWinter.sunriseMin, 463, 4, 'Seoul winter solstice sunrise ≈ 07:43');
assertClose(seoulWinter.sunsetMin, 1037, 4, 'Seoul winter solstice sunset ≈ 17:17');
assert(seoulWinter.dayLengthMin > 540 && seoulWinter.dayLengthMin < 600, 'Seoul winter solstice day length < 10h');

// Equinox 2026-03-20 East/West sunrise/sunset
var seoulEquinox = Calc.solarEventsForDate({ lat: 37.5665, lon: 126.9780, year: 2026, month: 3, day: 20, tzOffsetMin: 540 });
assertClose(seoulEquinox.sunriseAzDeg, 90, 3, 'Equinox sunrise azimuth ≈ 90° (East)');
assertClose(seoulEquinox.sunsetAzDeg, 270, 3, 'Equinox sunset azimuth ≈ 270° (West)');

// Southern Hemisphere Sydney equinox noon points Due North (~0° / ~360°)
var sydneyEvents = Calc.solarEventsForDate({ lat: -33.8688, lon: 151.2093, year: 2026, month: 3, day: 20, tzOffsetMin: 600 });
var sydneyNoon = Calc.solarPosition({ lat: -33.8688, lon: 151.2093, year: 2026, month: 3, day: 20, minutesLocal: sydneyEvents.solarNoonMin, tzOffsetMin: 600 });
assert(Math.min(sydneyNoon.azimuthDeg, 360 - sydneyNoon.azimuthDeg) <= 3, 'Sydney solar noon azimuth points Due North (~0°)', 'got ' + sydneyNoon.azimuthDeg);

// CPL ±90° & natural light direction evaluator
var seoulAfternoon = Calc.evaluateSunAndCpl({ lat: 37.5665, lon: 126.9780, year: 2026, month: 6, day: 21, minutesLocal: 16 * 60 + 30, tzOffsetMin: 540 }, gearJson);
assert(seoulAfternoon.cplActive === true, 'Afternoon sun activates CPL sky guide');
assertClose(seoulAfternoon.cplAz1, (seoulAfternoon.sunAzDeg + 90) % 360, 1e-6, 'CPL direction #1 is sunAz + 90°');
assertClose(seoulAfternoon.cplAz2, (seoulAfternoon.sunAzDeg + 270) % 360, 1e-6, 'CPL direction #2 is sunAz + 270°');
assertClose(seoulAfternoon.frontlightAz, (seoulAfternoon.sunAzDeg + 180) % 360, 1e-6, 'Frontlight direction is sunAz + 180°');
assert(seoulAfternoon.wideAngleNote.indexOf('35mm') !== -1, 'Sun wide-angle caution mentions 35mm');
assert(seoulAfternoon.stickyText.length <= 22, 'Sun stickyText fits compact 22-char limit (' + seoulAfternoon.stickyText + ')');

// Golden hour, blue hour, night phases
var seoulGolden = Calc.evaluateSunAndCpl({ lat: 37.5665, lon: 126.9780, year: 2026, month: 6, day: 21, minutesLocal: 19 * 60 + 35, tzOffsetMin: 540 }, gearJson);
assert(seoulGolden.phase === 'golden_hour' && seoulGolden.statusCls === 'status-ok', '19:35 on 2026-06-21 is golden_hour (status-ok)', seoulGolden.phase);
var seoulBlue = Calc.evaluateSunAndCpl({ lat: 37.5665, lon: 126.9780, year: 2026, month: 6, day: 21, minutesLocal: 20 * 60 + 10, tzOffsetMin: 540 }, gearJson);
assert(seoulBlue.phase === 'blue_hour' && seoulBlue.cplActive === false, '20:10 on 2026-06-21 is blue_hour (cplActive false)', seoulBlue.phase);
var seoulNight = Calc.evaluateSunAndCpl({ lat: 37.5665, lon: 126.9780, year: 2026, month: 6, day: 21, minutesLocal: 23 * 60, tzOffsetMin: 540 }, gearJson);
assert(seoulNight.phase === 'night' && seoulNight.cplActive === false && seoulNight.stickyText.length <= 22, '23:00 is night with compact stickyText');

// Heading classifier
var testSunAz = seoulAfternoon.sunAzDeg;
assert(Calc.classifyFacingRelativeToSun((testSunAz + 90) % 360, testSunAz, 30).kind === 'cpl_optimal', 'Heading at sunAz+90° classifies as cpl_optimal');
assert(Calc.classifyFacingRelativeToSun(testSunAz, testSunAz, 30).kind === 'backlight', 'Heading at sunAz classifies as backlight');
assert(Calc.classifyFacingRelativeToSun((testSunAz + 180) % 360, testSunAz, 30).kind === 'frontlight', 'Heading at sunAz+180° classifies as frontlight');
assert(Calc.classifyFacingRelativeToSun(90, testSunAz, -5).kind === 'night', 'Heading below horizon classifies as night');

// Dynamic gear focal & UI wiring checks
var sunLens24 = Calc.evaluateSunAndCpl({ lat: 37.5665, lon: 126.9780, year: 2026, month: 6, day: 21, minutesLocal: 16 * 60, tzOffsetMin: 540 }, customLens24);
assert(sunLens24.wideAngleNote.indexOf('24mm') !== -1, 'Sun wideAngleNote dynamically reads lens.focal_mm[0]');
assert(
  indexHtml.indexOf('id="view-tools"') !== -1 &&
  indexHtml.indexOf('id="a-sun-result"') !== -1 &&
  indexHtml.indexOf('id="a-sun-compass-btn"') !== -1 &&
  indexHtml.indexOf('data-tab="tools"') !== -1,
  'index.html wires dedicated Sun & Tools tab with compass button'
);
assert(
  appJs.indexOf('Calc.evaluateSunAndCpl(') !== -1 &&
  appJs.indexOf('stopCompass()') !== -1 &&
  appJs.indexOf("syncInputValue($('a-sun-lat')") !== -1 &&
  appJs.indexOf("syncInputValue($('a-sun-lon')") !== -1 &&
  appJs.indexOf("syncInputValue($('a-sun-tz')") !== -1,
  'app.js wires evaluateSunAndCpl, compass cleanup, and syncInputValue on sun coordinate inputs'
);

// 32. Feature #3 — Offline JPEG EXIF Parser, Pixel Analyzer & Photo+Video Coach
assert(Calc.CREATIVE_LOOKS.length === 10, 'CREATIVE_LOOKS provides all 10 official Sony a7C II presets');
assert(
  Calc.CREATIVE_LOOK_LIMITS.contrast[0] === -9 && Calc.CREATIVE_LOOK_LIMITS.contrast[1] === 9 &&
  Calc.CREATIVE_LOOK_LIMITS.fade[0] === 0 && Calc.CREATIVE_LOOK_LIMITS.fade[1] === 9 &&
  Calc.CREATIVE_LOOK_LIMITS.clarity[0] === 0 && Calc.CREATIVE_LOOK_LIMITS.clarity[1] === 9 &&
  Calc.CREATIVE_LOOK_LIMITS.sharpnessRange[0] === 1 && Calc.CREATIVE_LOOK_LIMITS.sharpnessRange[1] === 5,
  'CREATIVE_LOOK_LIMITS matches official Sony a7C II bounds (Fade/Clarity >= 0)'
);

function buildSyntheticJpegExif(cfg) {
  var le = cfg.le !== false;
  var buf = new Uint8Array(1024);
  var dv = new DataView(buf.buffer);
  buf[0] = 0xFF; buf[1] = 0xD8; // SOI
  buf[2] = 0xFF; buf[3] = 0xE1; // APP1
  // 'Exif\0\0'
  buf[6] = 0x45; buf[7] = 0x78; buf[8] = 0x69; buf[9] = 0x66; buf[10] = 0x00; buf[11] = 0x00;

  var tiffStart = 12;
  dv.setUint16(tiffStart, le ? 0x4949 : 0x4D4D, false);
  dv.setUint16(tiffStart + 2, 42, le);
  dv.setUint32(tiffStart + 4, 8, le);

  var ifd0Entries = [
    { tag: 0x010F, type: 2, str: cfg.make || 'SONY' },
    { tag: 0x0110, type: 2, str: cfg.model || 'ILCE-7CM2' },
    { tag: 0x8769, type: 4, val: 0 }
  ];
  var exifEntries = [];
  if (cfg.shutter) exifEntries.push({ tag: 0x829A, type: 5, num: cfg.shutter[0], den: cfg.shutter[1] });
  if (cfg.fNumber) exifEntries.push({ tag: 0x829D, type: 5, num: cfg.fNumber[0], den: cfg.fNumber[1] });
  if (cfg.iso) exifEntries.push({ tag: 0x8827, type: 3, val: cfg.iso > 65535 ? 65535 : cfg.iso });
  if (cfg.rei) exifEntries.push({ tag: 0x8832, type: 4, val: cfg.rei });
  if (cfg.bias) exifEntries.push({ tag: 0x9204, type: 10, num: cfg.bias[0], den: cfg.bias[1] });
  if (typeof cfg.metering === 'number') exifEntries.push({ tag: 0x9207, type: 3, val: cfg.metering });
  if (cfg.focal) exifEntries.push({ tag: 0x920A, type: 5, num: cfg.focal[0], den: cfg.focal[1] });
  if (typeof cfg.wb === 'number') exifEntries.push({ tag: 3, type: 3, tagOverride: 0xA403, val: cfg.wb });

  var ifd0Rel = 8;
  var ifd0Size = 2 + ifd0Entries.length * 12 + 4;
  var heap = ifd0Rel + ifd0Size;

  function writeEntries(ifdRel, list) {
    var base = tiffStart + ifdRel;
    dv.setUint16(base, list.length, le);
    for (var i = 0; i < list.length; i++) {
      var e = list[i];
      var ep = base + 2 + i * 12;
      dv.setUint16(ep, e.tagOverride || e.tag, le);
      dv.setUint16(ep + 2, e.type, le);
      if (e.type === 2) {
        var bytes = [];
        for (var k = 0; k < e.str.length; k++) bytes.push(e.str.charCodeAt(k));
        bytes.push(0);
        dv.setUint32(ep + 4, bytes.length, le);
        if (bytes.length <= 4) {
          for (var b1 = 0; b1 < bytes.length; b1++) buf[ep + 8 + b1] = bytes[b1];
        } else {
          dv.setUint32(ep + 8, heap, le);
          for (var b2 = 0; b2 < bytes.length; b2++) buf[tiffStart + heap + b2] = bytes[b2];
          heap += bytes.length;
        }
      } else if (e.type === 3) {
        dv.setUint32(ep + 4, 1, le);
        dv.setUint16(ep + 8, e.val, le);
      } else if (e.type === 4) {
        dv.setUint32(ep + 4, 1, le);
        dv.setUint32(ep + 8, e.val, le);
      } else if (e.type === 5) {
        dv.setUint32(ep + 4, 1, le);
        dv.setUint32(ep + 8, heap, le);
        dv.setUint32(tiffStart + heap, e.num, le);
        dv.setUint32(tiffStart + heap + 4, e.den, le);
        heap += 8;
      } else if (e.type === 10) {
        dv.setUint32(ep + 4, 1, le);
        dv.setUint32(ep + 8, heap, le);
        dv.setInt32(tiffStart + heap, e.num, le);
        dv.setInt32(tiffStart + heap + 4, e.den, le);
        heap += 8;
      }
    }
    dv.setUint32(base + 2 + list.length * 12, 0, le);
  }

  // Pre-calculate ifd0 heap end so we know exifIfdRel
  var ifd0Heap = heap;
  for (var ii = 0; ii < ifd0Entries.length; ii++) {
    if (ifd0Entries[ii].type === 2 && ifd0Entries[ii].str.length + 1 > 4) {
      ifd0Heap += ifd0Entries[ii].str.length + 1;
    }
  }
  ifd0Entries[2].val = ifd0Heap;
  writeEntries(ifd0Rel, ifd0Entries);

  var exifIfdRel = heap;
  heap = exifIfdRel + 2 + exifEntries.length * 12 + 4;
  writeEntries(exifIfdRel, exifEntries);

  var segLen = 2 + 6 + heap;
  dv.setUint16(4, segLen, false);
  var end = tiffStart + heap;
  buf[end] = 0xFF; buf[end + 1] = 0xD9; // EOI
  return buf.slice(0, end + 2);
}

var sonyExifBuf = buildSyntheticJpegExif({
  le: true,
  make: 'SONY',
  model: 'ILCE-7CM2',
  shutter: [1, 1000],
  fNumber: [28, 10],
  iso: 800,
  bias: [-7, 10],
  metering: 5,
  focal: [85, 1],
  wb: 0
});
var parsedSonyExif = Calc.parseJpegExif(sonyExifBuf);
assert(parsedSonyExif.found === true && parsedSonyExif.model === 'ILCE-7CM2', 'parseJpegExif parses Sony ILCE-7CM2 little-endian EXIF');
assertClose(parsedSonyExif.fNumber, 2.8, 0.01, 'parseJpegExif reads f/2.8');
assertClose(parsedSonyExif.shutterSec, 1 / 1000, 1e-6, 'parseJpegExif reads 1/1000s');
assert(parsedSonyExif.iso === 800 && parsedSonyExif.focalMm === 85, 'parseJpegExif reads ISO 800 and 85mm');
assertClose(parsedSonyExif.exposureBias, -0.7, 0.01, 'parseJpegExif reads signed -0.7 EV bias');
assert(parsedSonyExif.meteringLabel === '멀티' && parsedSonyExif.whiteBalanceLabel === '자동 WB', 'parseJpegExif maps metering & WB labels');

var bigEndianHighIsoBuf = buildSyntheticJpegExif({
  le: false,
  fNumber: [56, 10],
  shutter: [1, 50],
  iso: 65535,
  rei: 102400,
  focal: [35, 1],
  metering: 3,
  wb: 1
});
var parsedMmExif = Calc.parseJpegExif(bigEndianHighIsoBuf);
assert(parsedMmExif.found === true && parsedMmExif.iso === 102400 && parsedMmExif.meteringLabel === '스팟', 'parseJpegExif handles MM big-endian and REI ISO 102400');
assert(Calc.parseJpegExif(new Uint8Array([1, 2, 3, 4])).reason === 'NOT_JPEG', 'parseJpegExif rejects non-JPEG bytes');
assert(Calc.parseJpegExif(new Uint8Array([0xFF, 0xD8, 0xFF, 0xD9])).reason === 'NO_EXIF', 'parseJpegExif handles EXIF-less JPEG safely');

// Pixel analyzer tests
function makeSyntheticRgba(w, h, fn) {
  var arr = new Uint8ClampedArray(w * h * 4);
  for (var r = 0; r < h; r++) {
    for (var c = 0; c < w; c++) {
      var rgb = fn(r, c, w, h);
      var i = (r * w + c) * 4;
      arr[i] = rgb[0];
      arr[i + 1] = rgb[1];
      arr[i + 2] = rgb[2];
      arr[i + 3] = 255;
    }
  }
  return arr;
}

var pxBacklit = Calc.analyzePhotoPixels(makeSyntheticRgba(40, 40, function (r) {
  return r < 16 ? [255, 255, 255] : [24, 24, 24];
}), 40, 40);
assert(pxBacklit.valid === true && pxBacklit.isBacklit === true, 'analyzePhotoPixels detects top-sky backlight');
assert(pxBacklit.highlightClipPct >= 38 && pxBacklit.estimatedStopDiff >= 5.5, 'analyzePhotoPixels measures blown highlight% and >= 5.5 stop diff');

var pxOvercastCool = Calc.analyzePhotoPixels(makeSyntheticRgba(40, 40, function () {
  return [118, 132, 156];
}), 40, 40);
assert(pxOvercastCool.contrastSpread < 115 && pxOvercastCool.warmth < -0.04, 'analyzePhotoPixels detects flat contrast and cool cast');

var pxGreenShade = Calc.analyzePhotoPixels(makeSyntheticRgba(40, 40, function () {
  return [105, 138, 108];
}), 40, 40);
assert(pxGreenShade.tint > 0.04, 'analyzePhotoPixels detects greenish shade tint');

var pxBalanced = Calc.analyzePhotoPixels(makeSyntheticRgba(40, 40, function (r, c, w, h) {
  var v = Math.round(45 + (r / (h - 1)) * 165);
  return [v, v, v];
}), 40, 40);
assert(pxBalanced.highlightClipPct === 0 && pxBalanced.shadowCrushPct === 0, 'analyzePhotoPixels marks balanced gradient clean');

// Combined Photo + Video coach tests
var coachBacklit = Calc.analyzePhotoAndRecommend({
  pixels: pxBacklit,
  exif: { fNumber: 2.8, shutterSec: 1 / 500, iso: 100, focalMm: 35 },
  mountedFilterStops: 0,
  goal: 'portrait',
  baseLook: 'FL',
  videoProfile: 'slog3',
  videoFps: 24
}, gearJson);
assert(coachBacklit.valid && coachBacklit.measuredSceneEv > 12, 'Coach computes sunny EV from EXIF + blown pixel error');
assert(coachBacklit.issues.some(function (i) { return i.code === 'HIGHLIGHT_CLIP'; }), 'Coach flags HIGHLIGHT_CLIP');
assert(coachBacklit.creativeLook.adjustments.highlights <= -5 && coachBacklit.creativeLook.adjustments.shadows >= 4, 'Coach lowers Highlights and lifts Shadows for blown backlight');
assert(coachBacklit.creativeLook.adjustments.clarity === 0, 'Coach keeps Clarity 0 for portrait goal');
assert(coachBacklit.photoRec.shutter.sec < 1 / 500, 'Coach speeds up photo shutter to protect blown highlights');
assert(coachBacklit.videoRec.available === true && coachBacklit.videoRec.display.headline.indexOf('f/') !== -1, 'Coach generates matching 24p S-Log3 H&Y VND video recommendation');
assert(coachBacklit.stickyText.length <= 22, 'Coach stickyText stays compact (' + coachBacklit.stickyText + ')');

var coachDiffHighIso = Calc.analyzePhotoAndRecommend({
  pixels: pxBalanced,
  exif: { fNumber: 16, shutterSec: 1 / 2000, iso: 25600, focalMm: 50 },
  mountedFilterStops: 0,
  goal: 'auto',
  baseLook: 'ST'
}, gearJson);
assert(
  coachDiffHighIso.issues.some(function (i) { return i.code === 'DIFFRACTION'; }) &&
  coachDiffHighIso.issues.some(function (i) { return i.code === 'HIGH_ISO'; }),
  'Coach flags DIFFRACTION and HIGH_ISO on f/16 ISO 25600 photo'
);
assert(coachDiffHighIso.photoRec.fNumber <= 8 && coachDiffHighIso.photoRec.iso < 25600, 'Coach opens aperture to <= f/8 and drops ISO');

var coachWithVnd = Calc.analyzePhotoAndRecommend({
  pixels: pxBalanced,
  exif: { fNumber: 2.8, shutterSec: 1 / 125, iso: 100, focalMm: 35 },
  mountedFilterStops: 2.8,
  goal: 'auto',
  baseLook: 'FL'
}, gearJson);
var coachNoVnd = Calc.analyzePhotoAndRecommend({
  pixels: pxBalanced,
  exif: { fNumber: 2.8, shutterSec: 1 / 125, iso: 100, focalMm: 35 },
  mountedFilterStops: 0,
  goal: 'auto',
  baseLook: 'FL'
}, gearJson);
assertClose(coachWithVnd.measuredSceneEv - coachNoVnd.measuredSceneEv, 2.8, 0.15, 'Coach adds mountedFilterStops to measuredSceneEv');

var coachBwOvercast = Calc.analyzePhotoAndRecommend({
  pixels: pxOvercastCool,
  exif: null,
  goal: 'landscape',
  baseLook: 'BW'
}, gearJson);
assert(
  coachBwOvercast.hasExifExposure === false &&
  coachBwOvercast.videoRec.available === false &&
  coachBwOvercast.creativeLook.adjustments.saturation === null &&
  coachBwOvercast.creativeLook.adjustments.clarity > 0 &&
  coachBwOvercast.creativeLook.adjustments.fade >= 0 &&
  coachBwOvercast.stickyText.length <= 22,
  'Coach handles EXIF-less BW landscape safely within Creative Look limits (' + coachBwOvercast.stickyText + ')'
);

assert(
  indexHtml.indexOf('id="view-coach"') !== -1 &&
  indexHtml.indexOf('id="a-coach-file"') !== -1 &&
  indexHtml.indexOf('.arw,.ARW') !== -1 &&
  indexHtml.indexOf('data-tab="coach"') !== -1,
  'index.html wires dedicated Photo Coach tab accepting Sony ARW and JPEG'
);
assert(
  appJs.indexOf('Calc.parseJpegExif(') !== -1 &&
  appJs.indexOf('Calc.parsePhotoContainer(') !== -1 &&
  appJs.indexOf('Calc.analyzePhotoPixels(') !== -1 &&
  appJs.indexOf('Calc.analyzePhotoAndRecommend(') !== -1,
  'app.js wires ARW/JPEG container parsing, pixel analysis, and dual Photo+Video coach'
);

// 33. v12 — Sony ARW (TIFF) EXIF + Embedded JPEG Preview + Highlight Metering (255)
(function () {
  var arw = new Uint8Array(4096);
  var dv = new DataView(arw.buffer);
  // TIFF little-endian header: II*\0 + IFD0 at 8
  arw[0] = 0x49; arw[1] = 0x49; dv.setUint16(2, 42, true); dv.setUint32(4, 8, true);
  var previewOff = 1024;
  var previewLen = 2048;
  arw[previewOff] = 0xFF; arw[previewOff + 1] = 0xD8; // JPEG SOI
  arw[previewOff + previewLen - 2] = 0xFF; arw[previewOff + previewLen - 1] = 0xD9; // EOI

  // IFD0: 5 entries (Make, Model, JPEGInterchangeFormat, JPEGInterchangeFormatLength, ExifIFD)
  var ifd0 = 8;
  dv.setUint16(ifd0, 5, true);
  var heap = 300;
  function putStr(s) {
    var pos = heap;
    for (var i = 0; i < s.length; i++) arw[heap++] = s.charCodeAt(i);
    arw[heap++] = 0;
    return pos;
  }
  function putEntry(base, idx, tag, type, cnt, val) {
    var p = base + 2 + idx * 12;
    dv.setUint16(p, tag, true);
    dv.setUint16(p + 2, type, true);
    dv.setUint32(p + 4, cnt, true);
    dv.setUint32(p + 8, val, true);
  }
  var makeOff = putStr('SONY');
  var modelOff = putStr('ILCE-7CM2');
  var exifIfdOff = 500;
  putEntry(ifd0, 0, 0x010F, 2, 5, makeOff);
  putEntry(ifd0, 1, 0x0110, 2, 10, modelOff);
  putEntry(ifd0, 2, 0x0201, 4, 1, previewOff);
  putEntry(ifd0, 3, 0x0202, 4, 1, previewLen);
  putEntry(ifd0, 4, 0x8769, 4, 1, exifIfdOff);

  // ExifIFD: f/8, 1/320, ISO 640, 43mm, metering 255 (Highlight-weighted)
  dv.setUint16(exifIfdOff, 5, true);
  var shOff = heap; dv.setUint32(heap, 1, true); dv.setUint32(heap + 4, 320, true); heap += 8;
  var apOff = heap; dv.setUint32(heap, 80, true); dv.setUint32(heap + 4, 10, true); heap += 8;
  var flOff = heap; dv.setUint32(heap, 430, true); dv.setUint32(heap + 4, 10, true); heap += 8;
  putEntry(exifIfdOff, 0, 0x829A, 5, 1, shOff);
  putEntry(exifIfdOff, 1, 0x829D, 5, 1, apOff);
  putEntry(exifIfdOff, 2, 0x8827, 3, 1, 640);
  putEntry(exifIfdOff, 3, 0x920A, 5, 1, flOff);
  putEntry(exifIfdOff, 4, 0x9207, 3, 1, 255);

  var parsedArw = Calc.parsePhotoContainer(arw);
  assert(parsedArw.format === 'arw' && parsedArw.exif.found === true, 'parsePhotoContainer parses Sony ARW TIFF container');
  assert(parsedArw.exif.model === 'ILCE-7CM2' && parsedArw.exif.iso === 640 && parsedArw.exif.fNumber === 8, 'parsePhotoContainer reads ARW model, ISO 640, f/8');
  assert(parsedArw.exif.meteringLabel === '하이라이트 중점', 'parsePhotoContainer maps Sony metering mode 255 to 하이라이트 중점');
  assert(
    parsedArw.embeddedJpeg && parsedArw.embeddedJpeg.offset === previewOff && parsedArw.embeddedJpeg.length === previewLen,
    'parsePhotoContainer extracts embedded JPEG preview range from ARW'
  );
  assert(Calc.parsePhotoContainer(sonyExifBuf).format === 'jpeg', 'parsePhotoContainer detects standard JPEG');
  assert(Calc.parsePhotoContainer(new Uint8Array([0, 1, 2, 3, 4, 5, 6, 7])).format === 'other', 'parsePhotoContainer safely handles non-photo bytes');
})();

// 34. v14 — HEIC ISO-BMFF EXIF parser, custom glass pickers, outdoor high-contrast, & onboarding
(function () {
  function writeStr(arr, off, s) {
    for (var i = 0; i < s.length; i++) arr[off + i] = s.charCodeAt(i);
  }
  function buildBeTiffExif(cfg) {
    var t = new Uint8Array(640);
    var dv = new DataView(t.buffer);
    dv.setUint16(0, 0x4D4D, false); // MM big-endian
    dv.setUint16(2, 42, false);
    dv.setUint32(4, 8, false);
    var heap = 240;
    function putS(s) {
      var p = heap;
      for (var i = 0; i < s.length; i++) t[heap++] = s.charCodeAt(i);
      t[heap++] = 0;
      return p;
    }
    function setE(base, idx, tag, type, cnt, val) {
      var p = base + 2 + idx * 12;
      dv.setUint16(p, tag, false);
      dv.setUint16(p + 2, type, false);
      dv.setUint32(p + 4, cnt, false);
      if (type === 3 && cnt === 1) dv.setUint16(p + 8, val, false);
      else dv.setUint32(p + 8, val, false);
    }
    var ifd0 = 8;
    var exifOff = 420;
    dv.setUint16(ifd0, 3, false);
    setE(ifd0, 0, 0x010F, 2, 5, putS('SONY'));
    setE(ifd0, 1, 0x0110, 2, 10, putS('ILCE-7CM2'));
    setE(ifd0, 2, 0x8769, 4, 1, exifOff);

    dv.setUint16(exifOff, 5, false);
    var shOff = heap; dv.setUint32(heap, 1, false); dv.setUint32(heap + 4, 125, false); heap += 8;
    var apOff = heap; dv.setUint32(heap, 80, false); dv.setUint32(heap + 4, 10, false); heap += 8;
    var flOff = heap; dv.setUint32(heap, 1000, false); dv.setUint32(heap + 4, 10, false); heap += 8;
    setE(exifOff, 0, 0x829A, 5, 1, shOff);
    setE(exifOff, 1, 0x829D, 5, 1, apOff);
    setE(exifOff, 2, 0x8827, 3, 1, cfg.iso || 100);
    setE(exifOff, 3, 0x920A, 5, 1, flOff);
    setE(exifOff, 4, 0x9207, 3, 1, 255);
    return t;
  }

  var tiffPayload = buildBeTiffExif({ iso: 100 });
  var heic = new Uint8Array(1024);
  var hdv = new DataView(heic.buffer);

  // ftyp (24 bytes): 'heic'
  hdv.setUint32(0, 24, false);
  writeStr(heic, 4, 'ftyp');
  writeStr(heic, 8, 'heic');
  writeStr(heic, 16, 'mif1');

  // Decoy 'Exif\0\0' inside infe v2 (24 bytes) inside iinf (38 bytes)
  var infeSize = 24;
  var iinfSize = 14 + infeSize; // 38
  var ilocSize = 30;
  var metaOff = 24;
  var metaSize = 12 + iinfSize + ilocSize; // 80
  var mdatOff = metaOff + metaSize; // 104
  var mdatPayloadOff = mdatOff + 8; // 112: 4-byte exif_tiff_header_offset (6) + 'Exif\0\0' + TIFF
  var exifItemAbs = mdatPayloadOff;
  var exifRel = 6;

  // meta header
  hdv.setUint32(metaOff, metaSize, false);
  writeStr(heic, metaOff + 4, 'meta');
  // iinf box
  var pIinf = metaOff + 12;
  hdv.setUint32(pIinf, iinfSize, false);
  writeStr(heic, pIinf + 4, 'iinf');
  hdv.setUint16(pIinf + 12, 1, false); // entryCount = 1
  // infe v2
  var pInfe = pIinf + 14;
  hdv.setUint32(pInfe, infeSize, false);
  writeStr(heic, pInfe + 4, 'infe');
  heic[pInfe + 8] = 2; // version 2
  hdv.setUint16(pInfe + 12, 7, false); // itemId = 7
  writeStr(heic, pInfe + 16, 'Exif');
  heic[pInfe + 20] = 0; heic[pInfe + 21] = 0; // creates decoy 'Exif\0\0' not followed by TIFF

  // iloc v0: offsetSize=4, lengthSize=4, baseOffsetSize=0, itemCount=1
  var pIloc = pIinf + iinfSize;
  hdv.setUint32(pIloc, ilocSize, false);
  writeStr(heic, pIloc + 4, 'iloc');
  heic[pIloc + 12] = 0x44; // offsetSize=4, lengthSize=4
  heic[pIloc + 13] = 0x00; // baseOffsetSize=0
  hdv.setUint16(pIloc + 14, 1, false); // itemCount=1
  hdv.setUint16(pIloc + 16, 7, false); // itemId=7
  hdv.setUint16(pIloc + 20, 1, false); // extentCount=1
  hdv.setUint32(pIloc + 22, exifItemAbs, false); // extentOffset
  hdv.setUint32(pIloc + 26, 4 + exifRel + tiffPayload.length, false); // extentLength

  // mdat box
  hdv.setUint32(mdatOff, 8 + 4 + exifRel + tiffPayload.length, false);
  writeStr(heic, mdatOff + 4, 'mdat');
  hdv.setUint32(exifItemAbs, exifRel, false);
  writeStr(heic, exifItemAbs + 4, 'Exif');
  heic.set(tiffPayload, exifItemAbs + 4 + exifRel);

  var parsedHeic = Calc.parsePhotoContainer(heic);
  assert(parsedHeic.format === 'heic' && parsedHeic.exif.found === true, 'parsePhotoContainer parses ISO-BMFF HEIC container via meta/iinf/iloc');
  assert(
    parsedHeic.exif.model === 'ILCE-7CM2' && parsedHeic.exif.fNumber === 8 && parsedHeic.exif.iso === 100 && parsedHeic.exif.meteringLabel === '하이라이트 중점',
    'parsePhotoContainer reads HEIC Sony ILCE-7CM2 EXIF (f/8, ISO 100, 하이라이트 중점)'
  );

  // Fallback scan test when iloc is absent inside ftyp(mif1)
  var mif = new Uint8Array(800);
  var mdv = new DataView(mif.buffer);
  mdv.setUint32(0, 20, false);
  writeStr(mif, 4, 'ftyp');
  writeStr(mif, 8, 'mif1');
  writeStr(mif, 24, 'Exif'); // decoy without TIFF header
  writeStr(mif, 60, 'Exif');
  mif.set(tiffPayload, 66);
  var parsedMif = Calc.parsePhotoContainer(mif);
  assert(parsedMif.format === 'heic' && parsedMif.exif.found === true && parsedMif.exif.model === 'ILCE-7CM2', 'parsePhotoContainer falls back cleanly to verified Exif+TIFF inside HEIF/mif1');

  assert(
    indexHtml.indexOf('id="btn-outdoor-mode"') !== -1 &&
    indexHtml.indexOf('id="onboard-card"') !== -1 &&
    indexHtml.indexOf('id="app-sheet"') !== -1 &&
    indexHtml.indexOf('class="picker-trigger"') !== -1 &&
    indexHtml.indexOf('.heic,.HEIC') !== -1,
    'index.html wires outdoor high-contrast button, onboarding card, bottom sheet, custom pickers, and HEIC accept'
  );
  assert(
    appJs.indexOf('openSelectPicker(') !== -1 &&
    appJs.indexOf('openPresetEditorSheet(') !== -1 &&
    appJs.indexOf('applyOutdoorMode(') !== -1 &&
    appJs.indexOf('deviceorientationabsolute') !== -1,
    'app.js wires custom glass pickers, preset naming/rename, outdoor mode, and hardened iOS compass'
  );
})();

// 35. Color Zone / Spot Meter (Live Viewfinder & Color Optimization)
(function () {
  var lumBlack = Calc.srgbRgbToLuminance(0, 0, 0);
  assert(lumBlack.yLin === 0 && lumBlack.crushed === true && lumBlack.clippedChannels.length === 0, 'srgbRgbToLuminance handles pure black');

  var lumRedClip = Calc.srgbRgbToLuminance(252, 80, 70);
  assert(lumRedClip.clippedChannels.length === 1 && lumRedClip.clippedChannels[0] === 'R', 'srgbRgbToLuminance detects single-channel R clipping');

  var lumGray = Calc.srgbRgbToLuminance(118, 118, 118);
  assertClose(lumGray.yLin, 0.18, 0.015, 'srgbRgbToLuminance maps ~118 sRGB gray near 0.18 linear');

  // Split 4x2 RGBA buffer: left dark (20,20,20), right bright red-clipped (250,240,240)
  var w = 4, h = 2;
  var buf = new Uint8Array(w * h * 4);
  for (var py = 0; py < h; py++) {
    for (var px = 0; px < w; px++) {
      var idx = (py * w + px) * 4;
      var bright = px >= 2;
      buf[idx] = bright ? 250 : 20;
      buf[idx + 1] = bright ? 240 : 20;
      buf[idx + 2] = bright ? 240 : 20;
      buf[idx + 3] = 255;
    }
  }
  var leftPatch = Calc.sampleSpotFromRgba(buf, w, h, 0.0, 0.0, 0);
  var rightPatch = Calc.sampleSpotFromRgba(buf, w, h, 1.0, 1.0, 0);
  assert(leftPatch.pixelCount === 1 && leftPatch.yLin < 0.01, 'sampleSpotFromRgba clamps edges cleanly on left dark patch');
  assert(rightPatch.clipWarn === true && rightPatch.clippedChannelLabel.indexOf('R') !== -1, 'sampleSpotFromRgba flags R clipping on bright patch');

  var zMid = Calc.luminanceToZone(0.18, 0.18);
  assertClose(zMid.exactZone, 5.0, 0.01, 'luminanceToZone maps 0.18/0.18 to Zone 5.0');
  var zZeroFloor = Calc.luminanceToZone(0, 0.18);
  assert(isFinite(zZeroFloor.deltaEv) && zZeroFloor.exactZone >= 0, 'luminanceToZone floors 0 luminance safely');

  var ladderMech = Calc.computeZoneExposureLadder({
    anchorEv: 15.5,
    spotDeltaEv: 0,
    targetZone: 5,
    iso: 100,
    shutterMode: 'photo_mech',
    selectedFNumber: 2.8
  }, gearJson);
  assert(ladderMech.selectedCombo.inRange === false && ladderMech.selectedCombo.needsElectronic === true, 'computeZoneExposureLadder flags f/2.8 at EV15.5 as needing electronic shutter');

  var ladderVnd = Calc.computeZoneExposureLadder({
    anchorEv: 16.5,
    spotDeltaEv: 0,
    targetZone: 5,
    iso: 100,
    shutterMode: 'photo_mech',
    selectedFNumber: 2.8
  }, gearJson);
  assert(ladderVnd.selectedCombo.inRange === false && ladderVnd.selectedCombo.needsNd === true, 'computeZoneExposureLadder flags f/2.8 at EV16.5 as needing VND');

  var ladderDiff = Calc.computeZoneExposureLadder({
    anchorEv: 15,
    spotDeltaEv: 0,
    targetZone: 5,
    iso: 100,
    selectedFNumber: 16
  }, gearJson);
  assert(ladderDiff.selectedCombo.diffractionWarn === true, 'computeZoneExposureLadder flags f/16 > diffraction limit');

  var customGear = JSON.parse(JSON.stringify(gearJson));
  customGear.lens.aperture.max = 4;
  customGear.lens.aperture.min = 11;
  var ladderCustom = Calc.computeZoneExposureLadder({ anchorEv: 14, iso: 100 }, customGear);
  assert(ladderCustom.combos[0].fNumber === 4 && ladderCustom.combos[ladderCustom.combos.length - 1].fNumber === 11, 'computeZoneExposureLadder clamps combos to custom gear aperture bounds');

  // Color optimization: skin Zone 5.7 + bright sky +3.2 EV -> triggers JPEG highlight protection
  var optJpeg = Calc.optimizeColorZoneExposure({
    formatId: 'photo_jpeg',
    purpose: 'portrait',
    anchorEv: 15,
    targetZone: 5.7,
    spotA: { deltaEv: 0, clipWarn: false, clippedChannelLabel: '' },
    spotB: { deltaEv: 3.2, clipWarn: false, clippedChannelLabel: '' },
    iso: 100
  }, gearJson);
  assert(optJpeg.status === 'warn' && optJpeg.ettrShift > 1.0 && optJpeg.meteringMode === '하이라이트 중점', 'optimizeColorZoneExposure protects highlights on high-contrast JPEG portrait');

  var drCheck = Calc.evaluateMeterContrast({ deltaEv: -2.0 }, { deltaEv: 4.5 }, 'photo_raw', gearJson);
  assertClose(drCheck.stopDiff, 6.5, 0.01, 'evaluateMeterContrast computes A<->B stop difference');

  assert(
    indexHtml.indexOf('id="view-meter"') !== -1 &&
    indexHtml.indexOf('data-tab="meter"') !== -1 &&
    indexHtml.indexOf('id="meter-video"') !== -1 &&
    indexHtml.indexOf('id="btn-meter-save"') !== -1,
    'index.html wires 4th bottom-nav tab and Color Zone Meter DOM'
  );
  assert(
    appJs.indexOf('stopMeterCamera(') !== -1 &&
    appJs.indexOf('buildMeterCardCanvas(') !== -1 &&
    appJs.indexOf('optimizeColorZoneExposure(') !== -1 &&
    appJs.indexOf('computeMeterPreviewCss(') !== -1 &&
    appJs.indexOf('buildSceneWeatherGuidance(') !== -1,
    'app.js wires Color Zone Meter camera lifecycle, optimizer, live preview, and card export'
  );

  var prevBright = Calc.computeMeterPreviewCss({
    spotZone: 4.0,
    targetZone: 5.7,
    manualEvComp: 0,
    ettrShift: 0,
    weatherId: 'cloudy',
    lookId: 'PT'
  });
  assert(prevBright.previewStops > 1.5 && prevBright.brightness > 1.5 && prevBright.cssFilter.indexOf('brightness(') !== -1, 'computeMeterPreviewCss brightens preview when lifting dark skin to Zone 5.7');

  var prevDark = Calc.computeMeterPreviewCss({
    spotZone: 8.0,
    targetZone: 7.0,
    manualEvComp: -0.3,
    ettrShift: 0,
    weatherId: 'sunny',
    lookId: 'VV'
  });
  assert(prevDark.previewStops < -1.0 && prevDark.brightness < 0.8 && prevDark.saturate > 1.2, 'computeMeterPreviewCss darkens and boosts saturation for sunny VV sky protection');

  var guideBoth = Calc.buildSceneWeatherGuidance({ sceneId: 'portrait_both', weatherId: 'sunset' }, gearJson);
  assert(guideBoth.scene.preferredF === 10 && guideBoth.bothSharpNote.indexOf('f/10') !== -1 && guideBoth.weather.ev === 10.5, 'buildSceneWeatherGuidance integrates solveBothSharp for portrait_both (f/10) and sunset EV');

  // Regression: zoneScale target alignment & direction (Zone 3 faster/darker, Zone 7 slower/brighter)
  var ladderAlign = Calc.computeZoneExposureLadder({
    anchorEv: 15,
    spotDeltaEv: 0,
    targetZone: 7,
    iso: 100,
    selectedFNumber: 8
  }, gearJson);
  var z7 = ladderAlign.zoneScale.filter(function (z) { return z.zone === 7; })[0];
  var z3 = ladderAlign.zoneScale.filter(function (z) { return z.zone === 3; })[0];
  assert(z7.isTarget === true && z7.shutterLabel === ladderAlign.selectedCombo.shutterLabel, 'zoneScale target Zone 7 matches selectedCombo shutter');
  assert(Calc.parseShutter(z3.shutterLabel) < Calc.parseShutter(z7.shutterLabel), 'zoneScale Zone 3 is faster than Zone 7');

  // Regression: video_slog3 lookRecipe & evComp effect
  var optVideo = Calc.optimizeColorZoneExposure({
    formatId: 'video_slog3',
    anchorEv: 15,
    targetZone: 5,
    iso: 800,
    selectedFNumber: 2.8
  }, gearJson);
  assert(optVideo.videoInfo && optVideo.videoInfo.shutterLabel === '1/50' && optVideo.lookRecipe.indexOf('VND') !== -1, 'optimizeColorZoneExposure computes S-Log3 1/50 and VND readout');

  var ladderEvComp = Calc.computeZoneExposureLadder({ anchorEv: 15, targetZone: 5, evComp: 1.0, iso: 100, selectedFNumber: 8 }, gearJson);
  assertClose(ladderEvComp.targetEv100, 14.0, 0.01, 'computeZoneExposureLadder lowers targetEv100 by +1.0 evComp');

  var styleCss = fs.readFileSync(path.join(__dirname, 'style.css'), 'utf8');
  assert(
    styleCss.indexOf('.glass-card {') !== -1 &&
    styleCss.indexOf('.chip-row {') !== -1 &&
    indexHtml.indexOf('class="primary-cta" id="btn-meter-snap"') !== -1 &&
    appJs.indexOf("else if (state.view === 'meter')") !== -1,
    'style.css, index.html, and app.js wire glass-card, chip-row, primary-cta, and meter reset'
  );

  assert(
    indexHtml.indexOf('id="meter-scene-chips"') !== -1 &&
    indexHtml.indexOf('id="meter-weather-chips"') !== -1 &&
    indexHtml.indexOf('id="meter-ev-comp"') !== -1 &&
    indexHtml.indexOf('id="btn-meter-preview-toggle"') !== -1 &&
    indexHtml.indexOf('id="meter-metering-chips"') !== -1 &&
    indexHtml.indexOf('id="meter-focal-chips"') !== -1 &&
    indexHtml.indexOf('id="btn-meter-zebra"') !== -1 &&
    indexHtml.indexOf('id="btn-meter-cal-apply"') !== -1,
    'index.html wires scene, weather, metering modes, focal, zebra, EV calibration, and live preview'
  );

  // 5 Sony metering modes on 16x16 split dark/bright frame
  var mw = 16, mh = 16;
  var mbuf = new Uint8Array(mw * mh * 4);
  for (var my = 0; my < mh; my++) {
    for (var mx = 0; mx < mw; mx++) {
      var midx = (my * mw + mx) * 4;
      var mb = mx >= 8;
      mbuf[midx] = mb ? 250 : 20;
      mbuf[midx + 1] = mb ? 240 : 20;
      mbuf[midx + 2] = mb ? 240 : 20;
      mbuf[midx + 3] = 255;
    }
  }
  var mHighlight = Calc.sampleMeteringModeFromRgba(mbuf, mw, mh, 'highlight', 0.0, 0.5);
  var mAverage = Calc.sampleMeteringModeFromRgba(mbuf, mw, mh, 'average', 0.0, 0.5);
  var mSpotDark = Calc.sampleMeteringModeFromRgba(mbuf, mw, mh, 'spot', 0.0, 0.5);
  assert(mHighlight.yLin > mAverage.yLin && mAverage.yLin > mSpotDark.yLin, 'sampleMeteringModeFromRgba orders highlight > average > dark spot');

  // portrait_both f/10 matches combo list
  var optBoth = Calc.optimizeColorZoneExposure({
    formatId: 'photo_raw',
    purpose: 'landscape',
    anchorEv: 15,
    targetZone: 5.7,
    selectedFNumber: 10
  }, gearJson);
  assert(optBoth.ladder.selectedCombo.fNumber === 10, 'computeZoneExposureLadder supports f/10 for portrait_both');

  // no stray singular syncPickerTrigger calls in app.js
  assert(appJs.indexOf('syncPickerTrigger(') === -1, 'app.js has zero undefined syncPickerTrigger() calls');
  assert(appJs.indexOf('requestWakeLock(') !== -1 && appJs.indexOf('saveAppState(') !== -1, 'app.js wires Wake Lock and localStorage state persistence');

  // Round 3 fixes: EXIF ev100, video_slog3 indoor 'none', direct ISO quick chips, Infinity persistence, reticle motion
  var optDarkVideo = Calc.optimizeColorZoneExposure({
    formatId: 'video_slog3',
    anchorEv: 5.0,
    targetZone: 5,
    iso: 800,
    selectedFNumber: 2.8
  }, gearJson);
  assert(optDarkVideo.lookRecipe.indexOf('필터 빼기') !== -1, 'optimizeColorZoneExposure reports 필터 빼기 for dark video_slog3');

  var optIndoorVideo = Calc.optimizeColorZoneExposure({
    formatId: 'video_slog3',
    anchorEv: 8.0,
    targetZone: 5,
    iso: 800,
    selectedFNumber: 2.8
  }, gearJson);
  assert(optIndoorVideo.lookRecipe.indexOf('VND 2.4스톱') !== -1, 'optimizeColorZoneExposure: indoor EV8 S-Log3 needs VND 2.4 stops (dial = total, measured)');
  assert(
    indexHtml.indexOf('id="meter-iso-quick"') !== -1 &&
    indexHtml.indexOf('id="btn-meter-iso-more"') === -1 &&
    indexHtml.indexOf('data-mfocal="85"') !== -1 &&
    indexHtml.indexOf('id="a-diff-range" min="0" max="10"') !== -1 &&
    indexHtml.indexOf('class="clean-drawer" id="meter-anchor-drawer"') !== -1 &&
    styleCss.indexOf('reticleTapPulse') !== -1 &&
    styleCss.indexOf('meter-iso-row') !== -1 &&
    appJs.indexOf('meterCameraGranted') !== -1 &&
    appJs.indexOf('getMeterFocalZoom(') !== -1 &&
    indexHtml.indexOf('id="meter-env-presets"') !== -1 &&
    Calc.ENV_ONECLICK_PRESETS.length >= 6 &&
    appJs.indexOf("sharpCopy.bg = 'inf'") !== -1 &&
    appJs.indexOf('res.snappedIsoWithNd') !== -1 &&
    appJs.indexOf('mini-answer-warn') !== -1 &&
    appJs.indexOf('window.scrollTo(0, 0)') !== -1 &&
    appJs.indexOf('SHUTTER_EXCEEDS_MECHANICAL') !== -1,
    'all strict-audit fixes wired (85mm, max=10, safe-area-top, snappedIsoWithNd, calc warnings, scrollTo, elec fallback)'
  );

  // DST, Korean cities, weather mapping, histogram, filter chips, timer
  var parisSummer = Calc.effectiveTzOffsetMin(Calc.TRAVEL_CITIES.filter(function (c) { return c.id === 'paris'; })[0], 2026, 7, 15);
  var parisWinter = Calc.effectiveTzOffsetMin(Calc.TRAVEL_CITIES.filter(function (c) { return c.id === 'paris'; })[0], 2026, 1, 15);
  assert(parisSummer === 120 && parisWinter === 60, 'effectiveTzOffsetMin applies EU summer DST (+60m) for Paris');

  var wCloudy = Calc.mapWeatherToPreset(85, 3, 1);
  assert(wCloudy.weatherId === 'cloudy' && wCloudy.ev === 13.0, 'mapWeatherToPreset maps overcast 85% to cloudy EV 13.0');

  var hist = Calc.computeHistogram16(mbuf, mw, mh);
  assert(hist.length === 16 && hist[1] > 0 && hist[15] > 0, 'computeHistogram16 computes 16-bin normalized histogram');

  assert(
    Calc.TRAVEL_CITIES.some(function (c) { return c.id === 'gyeongju'; }) &&
    indexHtml.indexOf('id="meter-filter-chips"') !== -1 &&
    indexHtml.indexOf('id="meter-hist-canvas"') !== -1 &&
    indexHtml.indexOf('id="meter-timer-bar"') !== -1 &&
    indexHtml.indexOf('id="btn-sun-weather"') !== -1,
    'Korean cities, H&Y filter chips, mini histogram, long-exposure timer, and weather UI wired'
  );

  assert(
    indexHtml.indexOf('id="b-field-guide-drawer"') !== -1 &&
    indexHtml.indexOf('id="tool-color-guide-drawer"') !== -1 &&
    indexHtml.indexOf('+2 EV') !== -1 &&
    indexHtml.indexOf('Kodak 2383') !== -1 &&
    indexHtml.indexOf('Classic Chrome') !== -1 &&
    indexHtml.indexOf('CPL') !== -1,
    'beginner focus/CPL and color/LUT/+2 EV guides wired in index.html'
  );
})();

// 30. v26 — subject-motion shutter, VND long exposure, menu checklist, sun timeline, backup
(function () {
  // Motion: walking person at 100mm → subject limit 1/250 beats handheld (1/100 × 2^2 IBIS ≈ 1/25)
  var walk = Calc.solveMotionShutter({ subjectId: 'walking', focalMm: 100, ev: 12, aperture: 2.8 }, gearJson);
  assertClose(walk.shutterSec, 1 / 250, 1e-9, 'motion: walking → 1/250s');
  assert(walk.limitedBy === 'subject' && walk.isoAutoMinSsLabel === '1/250초', 'motion: walking limited by subject, ISO AUTO Min SS 1/250');
  // ISO at EV12, f/2.8, 1/250: 100 × 7.84 / (0.004 × 4096) = 47.9 → clamps to native min 100 with light-spare info
  assert(walk.iso === 100 && walk.warnings.some(function (w) { return w.code === 'LIGHT_SPARE'; }), 'motion: bright scene keeps ISO 100 and reports spare light');

  // Still landscape at 35mm handheld: 1/35 × 4 ≈ 1/8.75 → floor to a listed step no slower than that
  var still = Calc.solveMotionShutter({ subjectId: 'still', focalMm: 35 }, gearJson);
  assert(still.limitedBy === 'handheld' && still.shutterSec <= (4 / 35) + 1e-9 && still.shutterSec >= 1 / 15, 'motion: still subject uses IBIS-credited handheld limit (~1/10)');

  // Kids indoors (EV5) at f/2.8, 1/500 → ISO = 100 × 7.84 / (0.002 × 32) = 12250 → ceil 12800, no noise warn at 12800
  var kids = Calc.solveMotionShutter({ subjectId: 'kids', focalMm: 50, ev: 5, aperture: 2.8 }, gearJson);
  assert(kids.shutterSec === 1 / 500 && kids.iso === 12800, 'motion: kids indoor EV5 → 1/500 at ISO 12800');
  var fastDark = Calc.solveMotionShutter({ subjectId: 'fast', focalMm: 100, ev: 5, aperture: 2.8 }, gearJson);
  assert(fastDark.iso > 12800 && fastDark.warnings.some(function (w) { return w.code === 'ISO_NOISE'; }), 'motion: fast subject in the dark warns about noise');
  var pan = Calc.solveMotionShutter({ subjectId: 'panning', focalMm: 70 }, gearJson);
  assert(pan.isoAutoMinSsLabel === null && pan.headline.indexOf('S 모드') !== -1, 'motion: panning recommends S mode, no ISO AUTO Min SS');
  // Exposure equivalence check: resulting EV of (aperture, shutter, iso) equals scene EV within 1/3 stop when ISO not clamped
  var evBack = Calc.ev100(kids.aperture, kids.shutterSec, kids.iso, 0);
  assert(evBack <= 5 + 1e-9 && evBack > 5 - 0.34, 'motion: ISO is rounded up so exposure is not under (≤1/3 stop)');

  // Long exposure: 1/125 base, silk target 0.5s needs log2(62.5)=5.97 stops → within VND+CPL (1.58..5 + 1.25)
  var silk = Calc.solveLongExposure({ baseSec: 1 / 125, targetId: 'silk', cplStops: 1.25 }, gearJson);
  assertClose(silk.totalStops, Math.log(0.5 * 125) / Math.LN2, 1e-6, 'long: silk total stops match requirement');
  assertClose(silk.resultSec, 0.5, 1e-6, 'long: silk lands exactly on 0.5s');
  assert(silk.shortfallStops === 0 && silk.inTarget, 'long: silk achievable with H&Y VND');
  // Clouds 15s from 1/125 needs 10.87 stops → VND max 5 + CPL 1.25 = 6.25 → shortfall 4.62
  var clouds = Calc.solveLongExposure({ baseSec: 1 / 125, targetId: 'clouds', cplStops: 1.25 }, gearJson);
  assertClose(clouds.shortfallStops, Math.log(15 * 125) / Math.LN2 - 6.25, 1e-6, 'long: clouds shortfall = needed − (5 + CPL)');
  assert(!clouds.inTarget && clouds.alternatives.length >= 3 && clouds.warnings.some(function (w) { return w.code === 'VND_TOO_WEAK'; }), 'long: clouds warns VND too weak with alternatives');
  // Very dark base where even minimum filter overshoots
  var dim = Calc.solveLongExposure({ baseSec: 1 / 8, targetId: 'silk', cplStops: 1.25 }, gearJson);
  assert(dim.warnings.some(function (w) { return w.code === 'TOO_BRIGHT_FILTER'; }), 'long: dim scene says filter not needed');
  var trails = Calc.solveLongExposure({ baseSec: 1 / 8, targetId: 'crowd', cplStops: 1.25 }, gearJson);
  assert(trails.resultSec > 30 ? trails.warnings.some(function (w) { return w.code === 'BULB'; }) : true, 'long: >30s flags BULB');

  // Checklist: every profile ends with Camera Set. Memory slot matching its number
  Calc.CHECKLIST_PROFILES.forEach(function (p) {
    var cl = Calc.buildCameraChecklist(p.id, { isoAutoMinSsLabel: '1/250초', videoHeadline: 'VND ND8' }, gearJson);
    var last = cl.items[cl.items.length - 1];
    assert(last.path.indexOf('Camera Set. Memory') !== -1 && last.value.indexOf(p.slot.slice(-1)) !== -1, 'checklist: ' + p.id + ' ends with memory slot ' + p.slot);
  });
  var m1 = Calc.buildCameraChecklist('movie1', {}, gearJson);
  assert(m1.items.some(function (i) { return i.value.indexOf('S-Log3') !== -1; }) && m1.items.some(function (i) { return i.value === '1/50초'; }) && m1.items.some(function (i) { return i.value.indexOf('ISO ' + gearJson.camera.slog3_min_iso.value) !== -1; }), 'checklist: Movie 1 has S-Log3, 1/50, ISO 800 from gear.json');
  var m3 = Calc.buildCameraChecklist('movie3', {}, gearJson);
  assert(m3.items.some(function (i) { return i.value === '1/125초'; }) && m3.items.some(function (i) { return i.why.indexOf('Super35') !== -1; }), 'checklist: Movie 3 60p uses 1/125 and warns Super35 crop');
  var s1 = Calc.buildCameraChecklist('still1', { isoAutoMinSsLabel: '1/500초' }, gearJson);
  assert(s1.items.some(function (i) { return i.path.indexOf('ISO AUTO Min. SS') !== -1 && i.value === '1/500초'; }), 'checklist: Still 1 carries motion-solver ISO AUTO Min SS');

  // Sun timeline: Seoul 2026-12-09 evening rows are monotonic in time and pass through golden then blue
  var tl = Calc.sunTimeline({ lat: 37.5665, lon: 126.978, year: 2026, month: 12, day: 9, tzOffsetMin: 540, stepMin: 10 });
  var ev = tl.evening;
  assert(ev.length >= 6 && ev.every(function (r, i) { return i === 0 || r.minutesLocal > ev[i - 1].minutesLocal; }), 'sun timeline: evening rows ordered');
  assert(ev.some(function (r) { return r.phase === 'golden'; }) && ev[ev.length - 1].phase === 'blue', 'sun timeline: evening passes golden and ends in blue');
  assert(ev.every(function (r, i) { return i === 0 || r.elevationDeg < ev[i - 1].elevationDeg; }), 'sun timeline: evening elevation falls');
  assertClose(Math.abs(((ev[0].cplAz1 - ev[0].azimuthDeg) + 360) % 360), 90, 1e-6, 'sun timeline: CPL azimuth is sun ± 90°');
  assert(Calc.sunPhaseForElevation(10).id === 'day' && Calc.sunPhaseForElevation(3).id === 'golden' && Calc.sunPhaseForElevation(-3).id === 'blue' && Calc.sunPhaseForElevation(-8).id === 'night', 'sun phase thresholds');

  // Hourly forecast picker
  var hourly = { time: ['2026-12-20T16:00', '2026-12-20T17:00'], cloud_cover: [20, 80], weather_code: [1, 3], is_day: [1, 0] };
  var pick = Calc.pickHourlyForecast(hourly, '2026-12-20', 17 * 60 + 12);
  assert(pick && pick.cloudCover === 80 && pick.weatherCode === 3, 'forecast: picks the matching local hour');
  assert(Calc.pickHourlyForecast(hourly, '2026-12-21', 600) === null, 'forecast: missing hour returns null');

  // Backup round trip and rejection
  var payload = Calc.buildBackupPayload([{ id: 'a', mode: 'video', name: '테스트' }], { setupMode: 'video' }, '2026-12-09T00:00:00Z');
  var back = Calc.parseBackupPayload(JSON.stringify(payload));
  assert(back.ok && back.presets.length === 1 && back.appState.setupMode === 'video', 'backup: round trip keeps presets and state');
  assert(!Calc.parseBackupPayload('{"format":"other","presets":[]}').ok && !Calc.parseBackupPayload('not json').ok, 'backup: rejects foreign or broken files');

  assert(
    indexHtml.indexOf('id="tool-motion-drawer"') !== -1 &&
    indexHtml.indexOf('id="tool-long-drawer"') !== -1 &&
    indexHtml.indexOf('id="tool-checklist-drawer"') !== -1 &&
    indexHtml.indexOf('id="tool-backup-drawer"') !== -1 &&
    indexHtml.indexOf('id="sun-timeline-drawer"') !== -1 &&
    indexHtml.indexOf('id="meter-snap-input" accept="image/*,.heic,.HEIC"') !== -1 && indexHtml.indexOf('capture="environment"') === -1,
    'v26 tool drawers and meter snapshot input wired in index.html'
  );
})();

// 31. v27 — handheld guard (auto ISO), tripod mode, official gear facts
(function () {
  var dim = Calc.optimizeColorZoneExposure({ formatId: 'photo_raw', purpose: 'general', anchorEv: 8, iso: 100, focalMm: 35, spotA: { deltaEv: 0 } }, gearJson);
  assert(dim.autoIso && dim.autoIso.toIso > 100 && dim.ladder.iso === dim.autoIso.toIso, 'meter: dim handheld scene raises ISO automatically');
  assert(dim.ladder.selectedCombo.rawShutterSec <= (1 / 35) * 1.12, 'meter: raised ISO keeps shutter within 1/focal handheld limit');
  var tri = Calc.optimizeColorZoneExposure({ formatId: 'photo_raw', purpose: 'general', anchorEv: 8, iso: 100, focalMm: 35, spotA: { deltaEv: 0 }, tripod: true }, gearJson);
  assert(tri.autoIso === null && tri.ladder.iso === 100, 'meter: tripod mode keeps base ISO and allows slow shutter');
  var dark = Calc.optimizeColorZoneExposure({ formatId: 'photo_raw', purpose: 'general', anchorEv: 1, iso: 100, focalMm: 100, spotA: { deltaEv: 0 } }, gearJson);
  assert(dark.status === 'err' && dark.autoIso.stillSlow && dark.ladder.iso === gearJson.camera.iso_photo.auto_default[1], 'meter: too dark even at ISO AUTO max → tripod error');
  var bright = Calc.optimizeColorZoneExposure({ formatId: 'photo_raw', purpose: 'general', anchorEv: 15, iso: 100, focalMm: 100, spotA: { deltaEv: 0 } }, gearJson);
  assert(bright.autoIso === null, 'meter: bright scene needs no ISO raise');
  var por = Calc.meterShutterFloor('portrait', 35, gearJson);
  assertClose(por.sec, 1 / 125, 1e-9, 'meter floor: portrait uses 1/125');
  var slog = Calc.optimizeColorZoneExposure({ formatId: 'video_slog3', purpose: 'general', anchorEv: 6, iso: 800, focalMm: 35, spotA: { deltaEv: 0 } }, gearJson);
  assert(slog.autoIso === null, 'meter: video formats are not auto-ISO adjusted (shutter fixed by fps)');

  assert(gearJson.camera.iso_video.extended[0] === 100 && gearJson.camera.iso_video.extended[1] === 102400, 'gear: official movie ISO range 100–102400');
  assert(gearJson.camera.shutter.mechanical[0] === '1/4000' && gearJson.camera.shutter.electronic[0] === '1/8000', 'gear: official shutter limits');
  assert(gearJson.camera.ibis_stops.value === 7 && gearJson.lens.ois === false, 'gear: 7-stop IBIS, lens has no OIS');
  assert(gearJson.camera.memory_slots.body === 3 && gearJson.camera.memory_slots.card === 4, 'gear: memory 1/2/3 + M1–M4');
  assert(Calc.getIsoStepsForMode('movie', gearJson)[0] === 100, 'movie ISO picker starts at 100');
})();

// 32. v28 — uncalibrated anchor warning, dark indoor EV chips, wider anchor range
(function () {
  assert(indexHtml.indexOf('id="meter-anchor-warn"') !== -1 && indexHtml.indexOf('data-mev="2"') !== -1 && indexHtml.indexOf('data-mev="4"') !== -1, 'meter: uncalibrated warning and dark indoor EV chips present');
  assert(appJs.indexOf("anchorSource = 'camera'") !== -1 && appJs.indexOf("anchorSource = 'exif'") !== -1 && appJs.indexOf('function clampAnchorEv') !== -1, 'meter: anchor source tracked and range widened');
  // User's real case: f/8, 2s, ISO 800 → EV100 = 2; meter must accept it (old clamp was 3)
  assertClose(Calc.ev100(8, 2, 800, 0), 2, 1e-9, 'calibration: f/8 2s ISO800 = EV 2');
  var ladder = Calc.computeZoneExposureLadder({ anchorEv: 2, targetZone: 5, iso: 800, selectedFNumber: 8 }, gearJson);
  assert(ladder.selectedCombo.snappedShutter && Math.abs(ladder.selectedCombo.snappedShutter.sec - 2) < 0.01, 'calibrated EV 2 at f/8 ISO 800 gives 2" like the camera');
})();

// 33. v28 — camera exposure simulation
(function () {
  // User's real case: calibrated scene EV 2, camera set to the old app values f/8 1/40 ISO 8000 → ~3.3 stops dark
  var simDark = Calc.simulateCameraExposure({ targetEv100: 2, fNumber: 8, shutterSec: 1 / 40, iso: 8000, ndStops: 0 });
  assertClose(simDark.offsetStops, 2 - Calc.ev100Apex(8, 1 / 40, 8000, 0), 1e-9, 'sim: offset = scene EV − settings EV');
  assert(simDark.offsetStops <= -2.95 && simDark.brightness < 0.4 && (simDark.label.indexOf('어두') !== -1 || simDark.label.indexOf('검정') !== -1), 'sim: old app values preview as very dark');
  var simOk = Calc.simulateCameraExposure({ targetEv100: 2, fNumber: 8, shutterSec: 2, iso: 800, ndStops: 0 });
  assert(Math.abs(simOk.offsetStops) < 0.01 && simOk.label.indexOf('적정') !== -1 && Math.abs(simOk.brightness - 1) < 1e-9, 'sim: matching camera settings preview unchanged');
  var simBright = Calc.simulateCameraExposure({ targetEv100: 12, fNumber: 2.8, shutterSec: 1 / 30, iso: 800, ndStops: 0 });
  assert(simBright.offsetStops > 1.5 && simBright.brightness > 1 && simBright.label.indexOf('날아감') !== -1, 'sim: overexposure previews brighter');
  assert(indexHtml.indexOf('id="meter-sim"') !== -1 && indexHtml.indexOf('id="btn-meter-sim-from-rec"') !== -1, 'sim: UI present');
})();

// 34. v28 — camera tone LUT (linear light, clipping) + per-phone trim + exposure lock probe
(function () {
  var id = Calc.buildExposureLut(0, 256);
  var maxd = 0; for (var i = 0; i < 256; i++) maxd = Math.max(maxd, Math.abs(id[i] - i / 255));
  assert(maxd < 1e-6, 'LUT: offset 0 is identity');
  var dark = Calc.buildExposureLut(-3.3, 256);
  var mid = dark[118] * 255;
  assert(mid > 25 && mid < 45, 'LUT: mid-grey at −3.3 stops drops to ~37 (got ' + mid.toFixed(1) + ')');
  var bright = Calc.buildExposureLut(2, 256);
  assert(bright[255] > 0.9999 && bright[200] > 0.9999 && bright[60] > 60 / 255, 'LUT: +2 stops clips highlights and lifts shadows');
  for (var j = 1; j < 256; j++) if (bright[j] < bright[j - 1] - 1e-12 || dark[j] < dark[j - 1] - 1e-12) { assert(false, 'LUT: monotonic'); break; }
  var hist = new Array(256).fill(0); hist[200] = 50; hist[50] = 50;
  assertClose(Calc.lutClipFraction(2, hist), 0.5, 1e-9, 'LUT: clip fraction counts blown pixels');
  assert(indexHtml.indexOf('id="cam-sim-filter"') !== -1 && indexHtml.indexOf('color-interpolation-filters="sRGB"') !== -1, 'LUT: SVG filter present');
  assert(appJs.indexOf('url(#cam-sim-filter)') !== -1 && appJs.indexOf('simRes.offsetStops + phoneTrim') !== -1, 'sim: preview uses LUT plus per-phone trim');
  assert(indexHtml.indexOf('id="btn-meter-trim-plus"') !== -1 && appJs.indexOf('phoneTrim: Number(state.meter.phoneTrim)') !== -1, 'sim: per-phone trim UI and persistence');
  assert(appJs.indexOf("exposureMode.indexOf('manual')") !== -1 && indexHtml.indexOf('id="btn-meter-expo-lock"') !== -1, 'sim: exposure lock probe');
})();

// 35. v29 — EXIF photo anchor: filter stops added; crushed (badly underexposed) photos rejected
(function () {
  var black = new Uint8ClampedArray(64 * 4); for (var i = 0; i < black.length; i += 4) { black[i] = black[i + 1] = black[i + 2] = 3; black[i + 3] = 255; }
  var grey = new Uint8ClampedArray(64 * 4); for (var j = 0; j < grey.length; j += 4) { grey[j] = grey[j + 1] = grey[j + 2] = 118; grey[j + 3] = 255; }
  var sb = Calc.photoExposureStats(black);
  var sg = Calc.photoExposureStats(grey);
  assert(sb.underStops < -6 && sb.crushedFraction === 1 && sb.p90 < 45, 'photo stats: near-black photo is ~7 stops under, p90 in the toe');
  assert(Math.abs(sg.underStops) < 0.1 && sg.crushedFraction === 0, 'photo stats: mid-grey photo is ~0 stops');
  // Real a7C II ARW (DSC01305): A mode f/8 1/6 ISO 8000, −1 comp, app filter left at 2.8.
  // Camera's own 0-comp meter = EV 1.26 → f/8 ISO 800 ≈ 3.3". Pixels read 1.1 stops below mid-grey.
  var realAnchor = Calc.ev100(8, 1 / 6, 8000, 0) + 2.75;
  var realL = Calc.computeZoneExposureLadder({ anchorEv: realAnchor, spotDeltaEv: -1.1, targetZone: 5, iso: 800, ndStops: 2.75, selectedFNumber: 8 }, gearJson);
  assert(Math.abs(Math.log2(realL.selectedCombo.snappedShutter.sec / 3.3)) < 0.4, 'real ARW: recommendation ≈ camera meter (3.2" vs 3.3"), not 25"');
  // Cross-filter: reference shot bare (ref 0), target with VND dial 5 (+CPL 1.25) → anchor must not include the target filter
  var bareAnchor = Calc.ev100(8, 1 / 6, 8000, 0) + 0;
  var cross = Calc.computeZoneExposureLadder({ anchorEv: bareAnchor, spotDeltaEv: -1.1, targetZone: 5, iso: 800, ndStops: 6.25, selectedFNumber: 8 }, gearJson);
  assertClose(cross.targetEv100 - 6.25, bareAnchor - 1.1 - 6.25, 1e-9, 'cross-filter: target filter only subtracted once');
  assert(appJs.indexOf('clampAnchorEv(ev + ndAtShot)') !== -1, 'EXIF anchor = raw ref EV + ref filter, full precision');
  assert(appJs.indexOf('stats.p50 >= PHOTO_P50_MIN || stats.p90 >= PHOTO_P90_MIN') !== -1 && appJs.indexOf('state.meter.refEv100 + state.meter.refFilterStops') !== -1 && appJs.indexOf("'측정 불가 · 사진이 약 '") !== -1, 'photo: filter stops in EXIF anchor, too-dark photo rejected');
})();

// 36. v29 — VND dial marks 1.5–5 (H&Y NOVA), total = dial + CPL
(function () {
  [1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5].forEach(function (d) {
    assert(indexHtml.indexOf('data-vnd="' + d + '"') !== -1, 'VND dial chip ' + d + ' present');
  });
  assert(appJs.indexOf('return Math.round((dial + state.cplStops) * 100) / 100;') !== -1, 'VND total = dial + CPL');
  assert(gearJson.filter.vnd_stops_approx[0] === 1.5 && gearJson.filter.vnd_stops_approx[1] === 5, 'gear: VND 1.5–5 stops');
})();

// 37. v30 — wall test (DSC01307 dial 1.5 vs DSC01308 bare): loss 1.45 ± 0.25 → CPL already inside the dial
(function () {
  var lossSettings = Calc.ev100(8, 5, 100, 0) - Calc.ev100(8, 13, 100, 0);
  assert(Math.abs(lossSettings + 0.111 - 1.5) < 0.25, 'wall test: measured dial-1.5 loss ≈ 1.5 stops (not 2.75)');
  assert(gearJson.filter.cpl_stops.default === 0, 'gear: CPL extra loss default 0');
  assert(appJs.indexOf("saved.cplModel !== 'dial-total-measured'") !== -1 && appJs.indexOf("cplModel: 'dial-total-measured'") !== -1, 'app: old dial+CPL saves migrated once');
  assert(indexHtml.indexOf('data-mnd="1.25"') === -1, 'meter: no separate CPL-only chip (CPL is part of the VND)');
})();

// 38. v31 — measured a7C II FL tone curve drives the camera preview
(function () {
  assertClose(Calc.sonyFlToneY(0), 144, 1.5, 'FL curve: camera-metered average renders at ~144/255');
  assertClose(Calc.sonyFlToneY(-3.33), 14.4, 1.5, 'FL curve: −3⅓ stops → ~14/255 (measured)');
  var prev = -1, mono = true;
  for (var s = -9; s <= 5; s += 0.05) { var y = Calc.sonyFlToneY(s); if (y < prev - 1e-9) mono = false; prev = y; }
  assert(mono && Calc.sonyFlToneY(8) <= 255 && Calc.sonyFlToneY(-12) >= 0, 'FL curve: monotonic and bounded');
  var camId = Calc.buildCameraLookLut(0, 256, 'camera'), maxd = 0;
  for (var i = 3; i < 252; i++) maxd = Math.max(maxd, Math.abs(camId[i] * 255 - i));
  assert(maxd < 0.5, 'camera-JPEG LUT at 0 stops is identity');
  // Measured bracket: base JPEG pixel at 144 shot −3⅓ stops darker comes out ~14 (old linear LUT gave ~37)
  var dark = Calc.buildCameraLookLut(-10 / 3, 256, 'camera');
  assert(Math.abs(dark[144] * 255 - 14.4) < 2, 'camera-JPEG LUT −3⅓: 144 → ~14 like the real FL JPEG');
  var phone = Calc.buildCameraLookLut(0, 256, 'phone');
  assert(Math.abs(phone[118] * 255 - 144) < 2, 'phone LUT: 18% grey → FL metered average');
  assertClose(Calc.ev100Apex(4, 6, 100, 0), 4 - 8 / 3, 1e-9, 'APEX: EXIF 6s is 2⅔ stops (6.35s)');
  assert(appJs.indexOf("Calc.buildCameraLookLut(rounded, 129, source)") !== -1 && appJs.indexOf('state.meter.photoSony = /sony/i.test') !== -1, 'app: sim uses FL curve, Sony JPEG vs phone source');
})();

// 39. v32 — sharpest settings + exposure tips card
(function () {
  var i = indexHtml.indexOf('id="tool-sharp-tips-drawer"');
  var card = i === -1 ? '' : indexHtml.slice(i, indexHtml.indexOf('</details>', i));
  assert(card.indexOf('ISO 100') !== -1 && card.indexOf('f/4~f/5.6') !== -1 && card.indexOf('f/11부터') !== -1, 'tips: sharpest ISO and apertures for a7C II + 35-100');
  assert(Calc.diffractionLimitFNumber(gearJson) === 11, 'tips: f/11 diffraction note matches the app limit');
  assert(card.indexOf('제브라 100+') !== -1 && card.indexOf('목표 존 7') !== -1 && card.indexOf('DRO') !== -1 && card.indexOf('S-Log3') !== -1 && card.indexOf('1/(2×초점거리)') !== -1 && card.indexOf('조리개를 f/2.8~f/4로 열기') !== -1, 'tips: exposure, sky, DRO, S-Log3, handheld 2× rule, low-light video order');
})();

// Tips card: video aperture-vs-ISO, depth-of-field table, light-distance (inverse square)
(function () {
  var i = indexHtml.indexOf('id="tool-sharp-tips-drawer"');
  var card = i === -1 ? '' : indexHtml.slice(i, indexHtml.indexOf('</details>', i));
  assert(card.indexOf('f/8~11') !== -1 && card.indexOf('3스톱(8배)') !== -1, 'tips: f/8~11 meaning and 3-stop cost vs f/2.8 in video');
  assert(card.indexOf('심도(초점 맞는 앞뒤 범위)') !== -1 && card.indexOf('50mm · 1.5m') !== -1, 'tips: depth-of-field table');
  assert(card.indexOf('역제곱') !== -1 && card.indexOf('노출은 그대로') !== -1, 'tips: camera distance vs light distance');
  // DOF numbers in the card match a thin-lens calc (CoC 0.03 mm): 50 mm, 1.5 m, f/2.8 ≈ 0.15 m
  var f = 50, N = 2.8, c = 0.03, S = 1500, H = f * f / (N * c) + f;
  var dof = (S * (H - f) / (H - S) - S * (H - f) / (H + S - 2 * f)) / 1000;
  assert(Math.abs(dof - 0.15) < 0.01, 'tips: 50mm f/2.8 at 1.5 m DOF ≈ 15 cm');
  assert(card.indexOf('다이나믹 레인지') !== -1 && card.indexOf('14~15스톱') !== -1, 'tips: dynamic range explained');
  var d = function (fl, n, m) { return Calc.depthOfField(fl, n, m).totalM; };
  assert(Math.abs(d(35, 8, 3) - 5.3) < 0.1 && Math.abs(d(100, 8, 3) - 0.42) < 0.01 && Math.abs(d(35, 2.8, 1.5) - 0.30) < 0.02, 'tips: DOF table matches Calc.depthOfField');
})();

console.log('\nSummary: ' + passed + ' passed, ' + failed + ' failed');
if (failed > 0) {
  process.exit(1);
}
