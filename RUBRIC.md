# Review rubric — my-camtool v1

Scorer: Gemini (agy, gemini-4-neon-high). Reviewer: Claude Opus (advisor).
Pass: **85/100 or higher AND every test in `tests.js` passes**. Max 3 rounds.

| Area | Points | What earns them |
|---|---|---|
| Correct math | 30 | DoF, hyperfocal, FOV, EV, ND and exposure-equivalence formulas are correct; `tests.js` all pass |
| Gear accuracy | 15 | Every limit comes from `gear.json`; impossible settings (e.g. 1/8000 on mechanical shutter, ISO 50 in movie, focus closer than lens minimum) are warned, not silently allowed; interpolated values labeled as estimates |
| Usefulness on set | 20 | One-hand phone use, big touch targets, answers in under 3 taps, Korean UI |
| Code quality | 15 | Vanilla JS, no build step, math in a separate pure module (`calc.js`) testable with `node tests.js`, no dead code |
| PWA / offline | 10 | `manifest.webmanifest` + service worker; works offline after first load; installable on iPhone home screen |
| Privacy / originality | 10 | No trackers, no external requests at runtime except optional ones the user taps; no code or assets copied from camtool.app |

Score report format (Gemini writes to `REVIEW.md`, appending each round):

```
## Round N — score XX/100
- Correct math: x/30 — reason
- ...
- Tests: P passed / F failed
- Top 3 fixes for next round
```
