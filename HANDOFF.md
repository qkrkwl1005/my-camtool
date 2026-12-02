# HANDOFF — my-camtool (2026-12-02)

## Goal
A personal, offline PWA camera helper for **Sony a7C II + Tamron 35-100mm F/2.8 + H&Y NOVA VND ND3-32 + CPL (67mm)**. It solves 3 real problems: (1) the sky blows out or the subject looks wrong, (2) getting the person and the background sharp at the same time, (3) locking 24p at 1/50 and solving the rest (VND, aperture, ISO).

## Source of truth (read first)
- `gear.json` — camera and lens specs with source URLs
- `FEATURES.md` — tabs A–E spec (Korean)
- `MY_GEAR.md` — the owner's actual gear and habits (S-Log3, no lights/reflector, portraits + travel, photo≈video)
- `RUBRIC.md` — scoring rubric. Pass = 85+ **and** all `node tests.js` pass, max 3 rounds
- `REVIEW.md` — Round 1 (Gemini self-score 94, inflated), **Opus 검토 1** (13 issues), Round 2 (in progress)

## State
- v1 is built: index.html, app.js, style.css, calc.js (pure UMD math), tests.js (68 passing at v1), manifest.webmanifest, sw.js, icon.svg, README.md.
- **Round 2 is running in T3 Code** (thread "Gear Calc Review: Math, Limits, Mobile", Gemini 4 Neon High). It fixes the Opus review items and appends "## Round 2" to REVIEW.md. Check REVIEW.md before starting new edits — do not edit the same files while it runs.
- Nothing is committed except gear.json, RUBRIC.md, FEATURES.md and .claude/launch.json. Commit the v1/Round 2 code only after the owner agrees.

## Top Opus findings (Round 2 must fix)
1. C tab ND pick uses Math.round → recommends an overexposed combo. Use ceil, then make up the remainder with ISO.
2. Both-sharp aperture omits the s/(s−f) correction → underestimates N up to ~5% at close range (35mm, 0.5m/1.0m: approx f/20.4 vs exact f/21.6).
3. Video modes use 3:2 sensor height → must use 16:9. Video ISO list, crop factor from gear.json.

## Next (Round 3, after Round 2 lands)
Apply `MY_GEAR.md`:
- ND solver works within VND ≈1.6–5 stops (+ CPL ≈1–1.5 stops, unverified). S-Log3 at ISO 800 in sunny 24p f/2.8 needs ~9 stops → tell the owner to stop down (~f/5.6–f/8) or switch to S-Cinetone (ISO 100).
- Sky vs person tab: no lights. Rank solutions as direction/time, then expose for the face, then S-Log3 DR, then bracketing (photo), then CPL at 90° to the sun.
- Home screen: photo and video weighted equally, portrait / travel presets first.

## How to run
- Tests: `node tests.js`
- Preview: `python3 -m http.server 5178` → http://127.0.0.1:5178
- agy headless: only `node tests.js` is allow-listed (`--settings '{"permissions":{"allow":["command(node tests.js)"]}}'`). Any other shell command aborts the run.

## Model routing
- Default: Orchestrator (Neon). It sends easy parts to flash/hydrogen and hard parts to Neon High.
- Reviews: Claude Opus 5.5 High via Antigravity (A2 provider in T3 Code).
- Avoid the Claude provider in T3 Code (it uses the owner's Claude subscription).
