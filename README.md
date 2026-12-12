# Pangya XLab SmartCalc — V5.2 Multi-Club Edition

Static website (HTML/CSS/JS) deployable to GitHub Pages. Original **Acrisio Smart Calculator** is preserved in `vendor/acrisio-smart-calculator.js`, under its MIT license in `LICENSE-Acrisio.txt`.

Live site: https://bewpham07.github.io/Pangya-XLab-SmartCalc/

## V5.2 Features

- **15 original model club definitions:** 1W, 2W, 3W, 2I–9I, PW, SW, PT1 and PT2. Putter appears in the club selector but **putting is not supported by the flight-shot solver**; no fake putt advice is generated.
- **Four original model shot types:** DUNK, TOMAHAWK, SPIKE, COBRA.
- Select exactly one shot type (DUNK, TOMAHAWK, SPIKE, or COBRA) and calculate it. Optionally search across 13 flight clubs and four Power Shot settings to find a supported result. There is no shot-comparison table.
- Shot input: distance, elevation, wind, angle, ground, spin, curve, slope, player's displayed 1W normal range, and equipment yardage bonus.
- 22 named course options plus unspecified, drawn from the [official XLab course gallery](https://pangyaxlab.com/en/). **Course selection labels the shot context only; no fabricated course, hole, or tee-specific distances or hazards are used in the physics.** The user types the actual pin distance and elevation.
- Reject simulation output that fails to converge, returns out-of-range power, or exceeds an *unvalidated conservative* flight distance/range ratio of 1.15 (DUNK) / 1.30 (special).
- Score remaining solutions based on closeness to 85% Power, deviation, shot simplicity and power-shot count. **Ranking is a convenience heuristic, not a demonstrated probability of hole-in-one.**
- Display only the highest-ranked result for the selected shot; no comparison table. Other valid club/Power Shot candidates are only considered internally for selection.
- Persist UI settings in browser Local Storage.

## Course and hole selection (V5.2)

- Select course and hole 1–18. The selected hole displays its **Par** where verified.
- Verified historical **Blue Lagoon** par list and three possible pin presets for Par 3 holes 2, 6, 10 and 16 from Pangya Wiki front/back 9 pages.
- Verified historical **Shining Sand** par list. Par 3 holes 2 and 6 have distance-only presets; source **does not include elevation**.
- Other courses' holes show **Par unknown** until verified; the user can explicitly select Par 3, 4 or 5, and must supply the actual distance/elevation manually.
- **Only historical Par 3** positions offer a preset dropdown. For Par 4/5, changing the hole clears distance and elevation so the user can enter the *remaining* yardage and elevation manually.
- Original Pangya Wiki values can differ from Pangya XLab's current map, pin positions, season or game physics; always cross-check the live distance and elevation. **Do not treat source yardages as exact live XLab values**.
- Wind compass is draggable with mouse or touch, keyboard arrows supported; angle numeric field and step buttons remain available.
- Hole data module `js/hole-data.js` includes per-course source URLs.

References:
- https://pangya.wiki/wiki/Blue_Lagoon_Front_9
- https://pangya.wiki/wiki/Blue_Lagoon_Back_9
- https://pangya.wiki/wiki/Shining_Sand
- https://pangya.wiki/wiki/Shining_Sand_Front_9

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
