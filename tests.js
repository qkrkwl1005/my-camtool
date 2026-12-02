'use strict';

var fs = require('fs');
var path = require('path');
var Calc = require('./calc.js');
var gearJson = require('./gear.json');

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
var ndStd = Calc.solveVideoNd({ fps: 24, fNumber: 2.8, sceneEv: 15, profile: 'std' }, gearJson);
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
var ndSlog = Calc.solveVideoNd({ fps: 24, fNumber: 2.8, sceneEv: 15, profile: 'slog3' }, gearJson);
assertClose(ndSlog.neededNdStops - ndStd.neededNdStops, 3.0, 0.001, 'S-Log3 ISO800 adds exactly 3.0 stops');
assert(ndSlog.nd.filter.name === 'ND1000', 'S-Log3 sunny EV15 (9.39 stops) ceils to ND1000 (not ND512)', 'got ' + ndSlog.nd.filter.name);
assert(ndSlog.snappedIsoWithNd === 1250, 'S-Log3 sunny ND1000 compensates with ISO 1250', 'got ' + ndSlog.snappedIsoWithNd);
assert(ndSlog.nd.stackSuggestion && ndSlog.nd.stackSuggestion.indexOf('10스톱') !== -1, 'Stack suggestion for 9.39 stops ceils to 10 stops (ND64+ND16)');
assert(ndSlog.baseIsoVerified === false, 'S-Log3 min ISO flagged as unverified');

// Single-filter ND overflow (> 10.15 stops) emits ND_OVEREXPOSED warning (#1)
var ndExtreme = Calc.solveVideoNd({ fps: 24, fNumber: 2.8, sceneEv: 16.5, profile: 'slog3' }, gearJson);
assert(ndExtreme.nd.exceedsSingleFilter === true, 'Extreme EV16.5 S-Log3 flags exceedsSingleFilter');
assert(
  ndExtreme.warnings.some(function (w) { return w.code === 'ND_OVEREXPOSED'; }),
  'Extreme EV16.5 S-Log3 triggers ND_OVEREXPOSED warning'
);

// Dark scene ND solver & video ISO ceiling 102400 (#4)
var ndDark = Calc.solveVideoNd({ fps: 24, fNumber: 2.8, sceneEv: 1, profile: 'std' }, gearJson);
assert(ndDark.isBright === false, 'Dark scene EV1 needs no ND');
assert(
  ndDark.warnings.some(function (w) { return w.code === 'ISO_HIGH_NOISE'; }),
  'Dark scene triggers ISO > 12800 noise warning'
);
var ndTooDark = Calc.solveVideoNd({ fps: 24, fNumber: 5.6, sceneEv: 0, profile: 'std' }, gearJson);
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
  warnIso50Movie.some(function (w) { return w.code === 'ISO_VIDEO_BELOW_NATIVE'; }),
  'ISO 50 in movie triggers warning'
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
assert(appJs.indexOf("view: 'home'") !== -1 && appJs.indexOf('VALID_VIEWS') !== -1, 'app.js always starts on home and validates view IDs');

console.log('\nSummary: ' + passed + ' passed, ' + failed + ' failed');
if (failed > 0) {
  process.exit(1);
}
