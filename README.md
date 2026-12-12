# Pangya XLab SmartCalc — V5.1 Multi-Club Edition

Static website (HTML/CSS/JS) deployable to GitHub Pages. Original **Acrisio Smart Calculator** is preserved in `vendor/acrisio-smart-calculator.js`, under its MIT license in `LICENSE-Acrisio.txt`.

Live site: https://bewpham07.github.io/Pangya-XLab-SmartCalc/

## V5.1 Features

- **15 original model club definitions:** 1W, 2W, 3W, 2I–9I, PW, SW, PT1 and PT2. Putter appears in the club selector but **putting is not supported by the flight-shot solver**; no fake putt advice is generated.
- **Four original model shot types:** DUNK, TOMAHAWK, SPIKE, COBRA.
- Compare up to 13 flight clubs × 4 shot types × 4 power-shot types (normal, 1PS, 2PS, item +15), optionally restricting to one selected club.
- Shot input: distance, elevation, wind, angle, ground, spin, curve, slope, player's displayed 1W normal range, and equipment yardage bonus.
- 22 named course options plus unspecified, drawn from the [official XLab course gallery](https://pangyaxlab.com/en/). **Course selection labels the shot context only; no fabricated course, hole, or tee-specific distances or hazards are used in the physics.** The user types the actual pin distance and elevation.
- Reject simulation output that fails to converge, returns out-of-range power, or exceeds an *unvalidated conservative* flight distance/range ratio of 1.15 (DUNK) / 1.30 (special).
- Score remaining solutions based on closeness to 85% Power, deviation, shot simplicity and power-shot count. **Ranking is a convenience heuristic, not a demonstrated probability of hole-in-one.**
- Up to 30 matching solutions displayed; all valid candidates considered during ranking.
- Persist UI settings in browser Local Storage.

## Important limitations

- Does not read the game, memory, network, files or screenshots.
- It is a **model comparison**, not validated for current Pangya XLab; results can differ from live-game outcomes.
- PB is a **physics-model conversion**, not verified screen-caliper/pixel calibration. Do not treat it as exact aiming instructions.
- 1W power slot is approximated via `15 + (displayed 1W normal yards − 230 − equipment bonus)/2`. Iron/Wedge power range comes from original Acrisio definitions plus bonus and selected power shot. The model may not match your character's specific equipment.
- A solution that converges can still be inaccurate; distance-to-club conservative filter is only a heuristic.
- Wedge/Iron special shots are exposed as **experimental**; putting has no implemented trustworthy solver.
- This source does not provide **per-hole yardages for each course**. The official course list is a label, not a certified map database.

## Verification

Engine source inspected: `CLUB_INFO` includes 15 clubs; `SHOT_TYPE` has 4 types; `POWER_SHOT_FACTORY` has 4 types. A local Node test of the preserved Acrisio engine with distance=220.95, height=5.24, wind=9, normal 230y 1W and 0 spin/curve reproduced 1W SPIKE 93.74% and TOMAHAWK 96.99%; engine also returned some implausible short-club solutions, motivating the explicit filter. This is a **physics-core unit test**, not browser end-to-end or live game validation.

## Sources and credits

- [Acrisio SuperSS-Dev](https://github.com/Acrisio-Filho/SuperSS-Dev) — original physics model, MIT licensed.
- [PangYaC](https://github.com/Gm-EliteC/PangYaC) — design reference for optimizer methodology; **no PangYaC code imported**.
- [Pangya XLab official course gallery](https://pangyaxlab.com/en/) — named course list.

This independent tool is not affiliated with the Pangya XLab operator.
