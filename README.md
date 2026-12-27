# Pangya XLab SmartCalc — V5.3 Multi-Club Edition

Static website (HTML/CSS/JS) deployable to GitHub Pages. Original **Acrisio Smart Calculator** is preserved in `vendor/acrisio-smart-calculator.js`, under its MIT license in `LICENSE-Acrisio.txt`.

Live site: https://bewpham07.github.io/Pangya-XLab-SmartCalc/

## V5.3 Features

- **15 original model club definitions:** 1W, 2W, 3W, 2I–9I, PW, SW, PT1 and PT2. Putter appears in the club selector but **putting is not supported by the flight-shot solver**; no fake putt advice is generated.
- **Four original model shot types:** DUNK, TOMAHAWK, SPIKE, COBRA.
- Select exactly one shot and one club; no 'search mode' UI. The selected Power Shot can be explicit or auto-search its four variants. There is no shot-comparison table.
- Shot input: distance, elevation, wind, angle, ground, spin, curve, slope, player's displayed 1W normal range, and equipment yardage bonus.
- 22 named course options plus unspecified, drawn from the [official XLab course gallery](https://pangyaxlab.com/en/). **Course selection labels the shot context only; no fabricated course, hole, or tee-specific distances or hazards are used in the physics.** The user types the actual pin distance and elevation.
- Reject simulation output that fails to converge, returns out-of-range power, or exceeds an *unvalidated conservative* flight distance/range ratio of 1.15 (DUNK) / 1.30 (special).
- Score remaining solutions based on closeness to 85% Power, deviation, shot simplicity and power-shot count. **Ranking is a convenience heuristic, not a demonstrated probability of hole-in-one.**
- Display only the highest-ranked result for the selected shot; no comparison table. Other valid club/Power Shot candidates are only considered internally for selection.
- Persist UI settings in browser Local Storage.

## Course and hole selection (V5.3)

- Select course and hole 1–18. The selected hole displays its **Par** where verified.
- Historical **Blue Lagoon** and **Blue Moon** Par and Par 3 pin variants (including verified elevations), plus other sourced course records.
- Verified historical **Shining Sand** par list. Par 3 holes 2 and 6 have distance-only presets; source **does not include elevation**.
- V5.3 includes 10 named courses with at least partial sourced hole data: Blue Lagoon, Blue Moon, Shining Sand, West Wiz, Ice Cannon, Pink Wind, Sepia Wind, Blue Water, Abbot Mine, Silvia Cannon. Remaining courses are selectable but explicitly marked 'รอข้อมูล'. Missing holes, pin distances and elevations are shown as unknown, never guessed. The user must supply live distance/elevation where missing.
- **Only historical Par 3** positions offer a preset dropdown. For Par 4/5, changing the hole clears distance and elevation so the user can enter the *remaining* yardage and elevation manually.
- Original Pangya Wiki values can differ from Pangya XLab's current map, pin positions, season or game physics; always cross-check the live distance and elevation. **Do not treat source yardages as exact live XLab values**.
- Dark circular wind HUD styled after the screenshot of the Windows Pangya XLab game, with a blue arrow and wind speed on the dial. It can be dragged/rotated with mouse or touch; keyboard arrows and numeric input remain available. This is an independently drawn vector approximation, not copied game artwork.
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


## Known data coverage (Dec 2026)
Data comes from historical Pangya Wiki course pages, not Pangya XLab's runtime. Only 10 of the 22+ named courses have any entered hole-level data and some have partial coverage; it would be misleading to claim complete all-course/all-pin data. Unknown elevation is `null` (never assumed to be zero). Sources per course are listed in `js/hole-data.js`.


## V5.3.3: power-shot diagnostic
If the selected configuration produces no valid shot because the model requires over 100% power, the page now reports the estimated required power and checks other PS options (1PS +10y, item +15y, 2PS +20y). An explicit button switches to the first feasible alternative; selection never silently changes. Verified with input 1W normal 280y, DUNK, 259y distance, elevation −19.48m, 6m wind at 257°, ground 100%, spin 7, curve 0: model normal power 100.49%, 1PS power 98.01%. These values are *model outputs* and not XLab field-tested.


## V5.3.4: conservative power limit logic
- The prior V5.3.3 logic incorrectly hid any required power >100% then urged Power Shot. This recommendation was not grounded in XLab field calibration.
- V5.3.4 preserves model estimates between 100% and the source simulator's 130% diagnostic cap, marking them **NOT playable at that required percentage**. The code does not automatically recommend or switch to Power Shot. A nominal club rating such as 280y is a simulator parameter, not the guaranteed airborne carry to a 259y pin in all wind/height/spin conditions.
- Verified original Acrisio solver for 1W 280y, DUNK, pin 259y, elevation -19.48m, wind 6m at 257° and spin 7: normal PS requires approximately **100.49%**, while zero wind gives ~99.81% with the same elevation and spin. This indicates a boundary case and potential model-vs-game mismatch, not proof that a Power Shot is needed.
- Only live-game calibration can establish if the actual shot reaches at 100%. No accurate answer can be inferred from nominal club range alone.


## V5.3.5: only actionable output
- Removed uncalibrated AIM/PB and misleading model distance from visible shot recommendation. Shows only shot/club, selected PS and power when the solver returns a converged result between >0 and <=100%.
- DUNK is treated as the normal (non-special) ball-flight solver, **not** evidence of automatic hole entry. Independent player guides note that dunk needs a much larger effective carry adjustment and extreme accuracy; actual HIO must be field-calibrated.
- TOMAHAWK, SPIKE and COBRA require an activated Power Shot in Pangya XLab (https://pangyaxlab.com/guide/); no-PS inputs are flagged rather than producing an unusable result. The chosen PS is never silently changed.
- The hidden solver supports diagnostics beyond 100%, but no >100% number is shown as playable.
- No claim has been made that the displayed power is calibrated to live Pangya XLab.


## V5.3.6 — Dunk precision guard
- The earlier UI auto-loaded a historical rounded pin distance as if exact. Example Blue Lagoon hole 2 preset is **224y**, while the user supplied a current XLab screenshot displaying **224.42y**, −3.41m. With 1W 280y, 5m wind at 162°, spin 7, source Acrisio solver estimated about **93.20%** at 224y vs **93.34%** at 224.42y. This is not a verified in-game prediction.
- Selecting a historical preset now marks distance as *unconfirmed*. For DUNK, the user must enter/confirm the exact displayed in-game distance by editing the distance field before calculation. Par 4/5 and unverified courses continue to use manual distance.
- DUNK results explicitly explain that matching vertical ball flight alone does not compensate side wind, cup collision, shot accuracy or PANGYA impact. The interface shows the model's lateral drift in **yards** only as an uncalibrated diagnostic, not PB or usable on-screen aiming.
- No power estimate is silently changed to match a reported water shot; real XLab shot calibration is still required.


## V5.3.7: restored the aim in PB and approximate squares
- The aim readout was important to the user and was removed in V5.3.5; it is now restored alongside Power.
- Model signed deviation is computed with the existing Acrisio model: `pb = desvioByDegree(found.desvio, pinYards) / YARDS_TO_PB`; `YARDS_TO_PB=0.2167` is in the preserved vendor source. This is **PB from original simulator**, not an XLab screen calibration.
- Approximate **classic Pangya** squares are `pb × 0.22`, based on Thai Pangya's legacy instructions at https://thaipangya.blogspot.com/2011/08/thai-pangya.html (640×480 display and specific zoom/alignment). **Do not assume the 0.22 conversion matches XLab at 1920×1080 or different zoom**.
- Interface explicitly labels directional sign as *model convention*; confirm actual left/right compensation using in-game shot experiments. No aim overlay/pixel alignment is claimed.


## V5.3.8 — number on the shot power bar (yard equivalent)
- Show a **nominal power-gauge yard equivalent** alongside model percent: `gaugeYards = simulatedPowerPercent/100 × r.range`, where `r.range` is the selected club's range including the selected Power Shot, returned by the Acrisio model.
- Example at 1W 280y, DUNK 93.34%: nominal gauge position ≈ 261.35y. This is *not actual ball travel, carry distance, or proof of landing on the green*. The engine uses nonlinear velocity and trajectory; visual in-game gauge calibration may also differ.


## V5.3.9 — special shots auto-enable baseline Power Shot
- XLab's Tomahawk, Spike and Cobra consume Power Shot gauge and are not a separate zero-gauge shot. Choosing any special shot now defaults to **1 PS (+10 yd)** automatically; the user does not need to manually choose a second redundant Power Shot before calculating. The same +10 is applied **once** via Acrisio's `getPowerShotFactory(1)`.
- Players who actually use 2 PS (+20 yd) or Item +15 can still select that mode explicitly; these are alternative power-gauge levels, not extra power added on top of a baseline 1PS.
- Choosing DUNK returns to 0PS by default. Restored preferences are normalized when a special shot has a 0PS value. The model's calculated results still require XLab calibration.
- Official guide: https://pangyaxlab.com/guide/; classic historical +10/+20 rule: https://www.online-station.net/pc-console-game/89861/.

## V5.4.0 — weather, lie surface, ball slope

This version adds weather (clear/rain/snow), lie-ground presets (fairway/tee, light rough, deep rough, bunker, manual), signed ball slope and quick slope adjustment. The Ground % and Slope are **passed directly** into original Acrisio `find_power` where they affect output. The preexisting ground/slope fields are retained and synchronized.

- **Ground %** example presets: Fairway 100%, light Rough 95%, deep Rough 90%, Bunker 80%; **these are illustrative and NOT certified fixed XLab lie percentages**. If the game HUD displays another Ground %, enter it manually; selection changes to 'custom'. The actual ground value is what the engine receives.
- **Rain/snow**: historic Pangya guide suggests about **+2 yards** of estimated distance in rain/snow. Selecting rain/snow sets an editable `weatherAdjust=2` by default, selecting clear sets 0. The solver uses `distance + weatherAdjust`; this is a *documented user-adjustable empirical rule*, not an inferred XLab weather physics multiplier, and not an alteration of the original physics engine. Inaccuracies possible; changing weather should not silently change Ground %. Other weather impacts on impact accuracy/roll are unmodeled.
- **Ball slope**: signed scalar from the screenshot's ball-slope line, sent to Acrisio as `slope`. The unit is the *source engine's scalar* rather than physical angle or screen grid squares. Left/right sign is **not confirmed** for XLab; verify direction by test hits.
- **No simulation for rolling/bounce friction, rain accuracy degradation, or automated rough/bunker outcome**. Conditions describe the **surface where the ball currently lies**, not the destination surface after landing.
- Pangya source comparison: https://pangyaotaku.blogspot.com/2008/09/tomahawk-guide-and-notes.html (rain/snow extra distance); https://pangyaxo.blogspot.com/2014/06/ (rough and lie); https://pangyaxlab.com/guide/en/ (lie, power shots); https://pangya-cc.github.io/ (calculator ground, ball slope). These community sources are historical and are not official XLab numerical equivalences.


## V5.4.1 — compact live-play UI
- One-row fast shot selector (Dunk/Tomahawk/Spike/Cobra), main distance/height/club fields come first, wind immediately after, and historical course/pin data follow.
- Weather and lie settings remain available in a collapsible section, without altering physics calculations.
- Desktop result panel stays visible while scrolling; on narrow screens a bottom bar shows the latest Power/AIM with a tap-through to full results.
- All existing input names, physics code paths, auto-save and calculation formulas are preserved. Mobile controls remain keyboard-accessible with a shot select backed by button controls.


## V5.4.2 — Auto CAL
- Auto CAL is enabled by default. All user edits that already call `remember()` (wind dial, angle buttons, distance, height, wood selection, shot, Power Shot, weather, lie, slope, course/hole and pin presets) queue a fresh calculation **350ms after input activity stops**.
- Only one timer may be pending, cleared and rescheduled on subsequent changes; expensive solver loops are never invoked for each keypress.
- Manual CALCULATE continues to work and cancels any pending auto calculation; successful/manual submits call `remember(false)` to prevent a submission loop.
- An explicit Auto CAL checkbox disables/enables recalculation, with the preference persisted independently in localStorage. Reset restores defaults and queues a single auto calculation when enabled.
- Physics, calibration and output formulas unchanged.


## V5.4.3 — additional researched historic hole data
- Expanded researched historical data to 15 course records total; 12 have full 18-hole Par, while Ice Cannon (11), Sepia Wind (9), Silvia Cannon (9) remain partial (245 known Par values across the 15 records). Added Ice Spa, Lost Seaway, Eastern Valley, White Wiz and Ice Inferno with full Par lists; completed West Wiz, Blue Water and Abbot Mine. Existing approximate historical pin variants were retained.
- Course selector now reports Par N/18 (Pangya เดิม); every sourced course has a direct Pangya Wiki overview link. The remaining selectable course names have no verified table imported and are still labeled as missing.
- Verified sources: https://pangya.wiki/wiki/Ice_Spa ; https://pangya.wiki/wiki/Lost_Seaway ; https://pangya.wiki/wiki/Eastern_Valley ; https://pangya.wiki/wiki/White_Wiz ; https://pangya.wiki/wiki/Ice_Inferno ; https://pangya.wiki/wiki/West_Wiz ; https://pangya.wiki/wiki/Abbot_Mine ; https://pangya.wiki/wiki/Blue_Water .
- Live XLab decimal distances/elevation and random live pin positions are **not** in the historic source; calculator continues to require manual verification. No invented measurements.


## V5.4.4 — wind dial visual refresh
Rebuilt wind dial SVG to match the user-provided reference: silver metal circular rim, olive-gold surround, dark center, four bolts, bold asymmetric blue arrow and white wind-speed text with black outline. Existing pointer rotation/angle computation and Auto CAL remain unchanged.


## V5.4.5 — fix unavailable DUNK caused by mismatched 1W range
The screenshot shows actual 1W 280y but a browser-stored 1W 230y. For 236.38y, -19.21m, wind 6 at 18 degrees, ground 100%, spin 7, original Acrisio computes about 106.68% at 230y (unplayable) and 89.93% at 280y (playable model output). This is an **input mismatch**, not evidence of a broken Dunk engine. For this specific 230y / DUNK failure, an optional button applies the 280y value grounded in the submitted screenshot. The calculator never changes 1W without clicking. General failures show a diagnostic over-100% estimate when available. Formula and XLab calibration remain unchanged.


## V5.4.6 — inline validation and diagnostic warning
- Invalid number ranges, blank/NaN values, invalid power slot, impossible weather-adjusted distance and unconfirmed rounded historical Dunk pins now produce **red highlights on the exact field**, inline Thai text and a top-of-form summary.
- Manual CAL focuses/scrolls to the invalid field, including opening a collapsed advanced section; automatic CAL marks errors without stealing keyboard focus while the user types.
- For a valid input set whose 1W Dunk requires more than 100% in the source model, the 1W field gets an **amber warning**, not a red invalid-input marker, because insufficient modeled power is not proof the user entered the wrong value.
- Clearing/editing the field removes the stale hint; calculation continues to use the original Acrisio source unmodified.


## V5.4.7 — visual five-option lie selector
- Added five clickable vector illustrations: flat, left tilt, right tilt, rough and bunker. This is original SVG artwork resembling the familiar in-game ball icon but does not copy the game's assets.
- Flat resets Fairway 100% and Slope 0; left/right preset Slope -1/+1 only, retaining the selected surface and Ground %. Rough and Bunker preset example Ground 95%/80% respectively **only on first switching to that surface**.
- Players can freely override Ground % (1–100 according to model validator) and Slope (-100 to 100) with the existing numeric fields. Manual values retain the selected rough/bunker type and are passed unchanged into Acrisio physics. Multiple cards can be active (e.g. left tilt + bunker).
- Auto CAL, numeric error highlights and local-storage restore preserved. Values are estimated presets, not guaranteed XLab lie physics or slope signs.


## V5.4.8 — grouped lie controls
- Consolidated the five visual Lie/Slope preset cards, surface dropdown, editable Ground %, editable Slope, and ± slope adjustment buttons in one visible panel. Removed the formerly duplicated numeric Ground/Slope inputs from the basic input grid and moved their original DOM elements into the visual Lie panel (no duplicate names or IDs).
- Advanced accordion now concerns weather (clear/rain/snow) and optional yard adjustment only. Existing field names and hooks remain intact, preserving Auto CAL, local storage, error focus and original Acrisio physics.
- Ground % manual override continues to work for Rough and Bunker regardless of illustrative preset percentages; ball tilt can coexist with either surface.


## V5.4.9 — organize every input by category
- Grouped all existing inputs into six coherent panels: (1) shot / Power Shot / Spin / Curve, (2) exact distance / elevation / club / 1W yard, (3) wind speed and angle with game dial, (4) visual ball lie plus editable Ground % / Slope, (5) rain/snow and weather adjustment, (6) course, hole, Par and historical pins. No duplicate form fields.
- Moved Spin / Curve out of the distance grid into the shot-control panel. Form names and control IDs remain unchanged; the Acrisio engine, Auto CAL, persistence, weather and field validation handlers remain intact.
- Weather stays expandable; panels share consistent headers and spacing for fast use alongside the game.


## V5.4.11 — neutral user-facing wording
Removed mentions of XLab from on-screen branding, page title, warnings and result messages. Application logic, original course-data property names, saved-input keys, physics and shot behaviors are unchanged. GitHub repository URL remains the same.


## V5.5.0 — Dunk distance physics diagnostics
- Historical Dunk guides and the preserved Acrisio solver distinguish the nominal 1W range from airborne crossing at the pin height. No unverified formula is substituted.
- Adds an inverted numerical solver to estimate 100% Dunk crossing distance with the current elevation, wind, spin and ground; shows shortfall instead of only failing. When available, offers an explicit one-click 1PS alternative without automatically changing PS.
- Keeps correctly entered 1W yardage from receiving amber warning merely because the modeled Dunk is over 100%. The original physics implementation remains unchanged.
- Sources: https://pangyaxo.blogspot.com/ and https://github.com/yongxb/pangya-calculator .


## V5.5.1 — disambiguate gauge-yard equivalent
- 99.31% of a 290yd 1PS nominal club gauge is 288.00yd, but that is **not** the required 259.14yd pin distance, nor predicted ball carry/landing distance.
- Relabel the existing display as gauge equivalent, show the actual pin distance below and explain the selected Power Shot is included in the nominal range. The original solver and aim remain unchanged.


## V5.6.0 — backspin 0PS alternative (experimental, not a validated chip-in solver)
- Added explicit Backspin selector and automatic **offer** after 0PS Dunk exceeds 100%; user must click to select Backspin. Spin starts at 9 if previously below 9; no Power Shot is consumed.
- Uses historical player guide modifier for 1W +18y (2W +17, 3W +16, irons +14-15) plus indicated elevation, wind correction approximated by Acrisio, ground power percentage and a nominal club gauge percentage. The resulting value is *an empirical starting-point power estimate*, not an Acrisio-simulated landing/backward-roll trajectory.
- Does not present unverified AIM/PB or claim the ball returns to the hole. Players should refine with shot observations and safe landing ground beyond the pin. Original Dunk, special shots and vendor physics unchanged.
- Research: https://gameguidegameguide.blogspot.com/2013/09/pangya-backspin-guide.html ; https://pangyaxo.blogspot.com/ ; https://strategywiki.org/wiki/PangYa/Special_Shots ; https://pangyaxlab.com/guide/en/ .

Note: the reported backspin adjusted yard value is a power-equivalent calculation input and **must not** be described as a measured or predicted landing point.


## V5.6.1 — green contour considerations for Backspin
- Added separate green direction, green speed, and intended landing-surface inputs within the course/hole group. They are distinct from stance Slope / Ground%.
- Backspin output reads these inputs and warns of missing information, lateral or outward slope, complex contours, or non-green landing areas.
- These qualitative descriptions do not numerically modify estimated power because the current model lacks validated contour-to-roll-back measurements. Backspin remains an experimental starting power estimate, not a chip-in prediction.


## V5.6.2 — researched green adjustment reference
- From https://gameguidegameguide.blogspot.com/2013/09/pangya-backspin-guide.html: historical Ice Spa hole 2: 0 tile, hole 6: -0.7 tile (left), hole 10: +0.7 tile (right). Conditions 1W 250 yd, Spin 9, wind 1m; not global hole constants. The sample can only be copied after matching these key inputs, and still needs matching pin and approach.
- Qualitative Abbot Mine holes 1, 2, 9 observations from https://ayeven.wordpress.com/2013/10/16/guide-and-tips-on-abbot-mines/ ; no made-up default adjustment.
- Editable green-only tile AIM correction. Backspin displays that as a separate component while keeping total AIM unspecified; does not adjust Power or back-roll because validated landing physics is unavailable.


## V5.6.3 — disable experimental Backspin UI
- User requested simplifying the calculator. Hid the green contour/research section and disabled all Backspin offers, selection buttons and shot option. The UI again contains only Dunk, Tomahawk, Spike and Cobra.
- Backspin/green code and historical research remain stored in source but are not exposed, and an old browser-saved BACKSPIN selection resets to DUNK on startup. Existing shot inputs, Auto CAL, ground slope, course/hole selection and original physics are unaffected.
- Standard Dunk/Power Shot selection remains; also corrected an old condition that unexpectedly selected 1PS when switching to Dunk.


## V5.6.4 — reset distance and club, keep previous 1W
- Fresh-page defaults for distance, elevation and club use blank/dash placeholders, and Reset clears these fields to the same dash state.
- The most recent valid 1W yard input is saved separately, preserved on Reset and restored on reload. All other form fields reset as before.
- Auto CAL skips calculation when any essential hole or club input is blank and clears stale result displays. Manual submit still validates missing inputs.


## V5.7.0 — audit of course-dependent physics
- The current course is not an argument to the Acrisio find_power physics function. For equal manual input values, Ice Cannon, Blue Lagoon and all other courses produce the same Power/AIM. Course selection changes only legacy Par and historical pin samples.
- Ice Cannon historic hole records are partial (11/18 known Par) and Par 3 sample pin yardages are rounded, not exact live pin measurements. No fake per-course coefficient should be applied.
- Warn about unsupported Ice Cannon ice-skidding/rolling and other special course conditions. Display source limitations alongside selected course and physics results; do not claim verified course-specific calibration.
- Sources: https://pangya.wiki/wiki/Ice_Cannon_Front_9 ; https://pangya.wiki/wiki/Ice_Cannon_Back_9 ; https://pangyaxlab.com/guide/ ; https://strategywiki.org/wiki/PangYa/Courses ; https://github.com/Gm-EliteC/PangYaC .
- Accurate game calibration still needs actual shot logs and matching pin distances/elevations, wind, shot mechanics, ground and ball lie per hole.


## V5.7.1 — evidence-driven comparison with X-Lab Maid 4.6
- Inspected the published HTML and JS at https://github.com/Attapoom1992/Xlab-Maid-4.6 (as of December 20, 2026). Their Excel-style engine uses distinct 264 / 274 / 280 / 290 1W profiles, different shot-based formulas, relative wind direction (tail/head) and adjustable 0.217 PB / 6.665 view-angle constants; these are not identical to our Acrisio physics. Their source repo has **no declared license**, therefore we do not copy/redistribute their code.
- Reference benchmark from a locally isolated execution of their public calculation logic: 1W 280y, hole 259.14y, elevation -19.48m, 6m/s, 98-degree relative wind, ground 100%, Dunk 1W: Excel calculation ~99.04% (tail) or ~99.81% (head), while the original Acrisio example had ~101.59% for its particular compass-angle setup. These are **not matched gameplay observations**, and therefore NOT a valid calibration adjustment.
- Added a collapsed manual side-by-side comparison section on SmartCalc results. Enter Power from the reference app under matching shot parameters; our page displays the point-percentage difference and accepts an optional actual-game outcome. The section automatically invalidates old comparison data when inputs change. It never changes Power or AIM automatically.
- More exact calibration requires paired shots with identical input conventions and real in-game results, not simply substituting one unlicensed Excel approximation for another simulator.


## V5.8.0 — XlabSnap companion import
- New import flow with optional companion Chrome extension (user-supplied XlabSnap-1.3.zip, modified v1.4 ZIP delivered in conversation). A user clicks capture in game, then clicks send to Pangya SmartCalc. Numeric values are transferred via client-only URL #snap fragment, not uploaded screenshots. Fragment is removed from history after parsing.
- Validates input types and ranges, supports shot/club/PS and shot geometry, highlights low-confidence readings. Unknown distance/height/wind/angle/ground are not auto-filled from defaults and block automatic calculation. Original manual inputs and Acrisio physics remain unchanged.
- The original extension uses local template matching and MIT-licensed Acrisio engine from https://github.com/Acrisio-Filho/SuperSS-Dev . The reference X-Lab Maid 4.6 proprietary formula is not copied.
