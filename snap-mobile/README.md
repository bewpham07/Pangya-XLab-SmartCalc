# Pangya Snap Mobile 1.0

A new mobile-first, standalone **static web application** for Pangya screenshots. On iOS/Android take a normal game screenshot in the top-down pin view, then upload it from Photos or choose Camera. No Chrome extension required.

- Screenshot is processed in the browser with [Tesseract.js](https://github.com/naptha/tesseract.js) loaded on demand from jsDelivr. The screenshot is never sent to a project-owned backend. OCR library assets are fetched from the CDN, so the first scan requires internet. The screenshot itself is passed locally to the OCR worker.
- A **manual region-crop** tool allows selecting individual distance, height, wind, angle, ground, or stance slope values if whole-image OCR cannot reliably find labels. Yellow inputs indicate uncertain OCR; absent values remain blank. OCR recognition of complex game HUD layouts is **experimental** and requires real-game screenshot testing. The angle of a wind arrow is not reliably recoverable from digit-only OCR, so verify the angle and its head/tail convention.
- Physics is the original MIT-licensed SuperSS-derived Pangya simulation as ported in XlabSnap engine.js (attribution in LICENSE.txt), with selectable club, Dunk/Tomahawk/Spike/Cobra, Power Shot, spin and curve. The app does not modify the game or memory and does not simulate per-hole ice terrain or green back-roll.
- The selected 1W range is saved locally. Mobile camera capture is supported via `input[type=file]` with `capture="environment"`, subject to browser support.

## Run or deploy

Put `index.html`, `style.css`, `app.js`, `engine.js`, and `LICENSE.txt` in a static HTTPS site or GitHub Pages folder. No server or build step is required.

## Sources and licensing

- Physics: [Acrisio-Filho/SuperSS-Dev](https://github.com/Acrisio-Filho/SuperSS-Dev), MIT, © 2021 Acrisio Fragoso Vieira Filho.
- Physics port from the user-provided XlabSnap 1.3 archive, which attributes the core to the above MIT license; only the MIT-licensed physics was reused. The screenshot reader from the archive was **not republished** because no standalone redistribution license was identified for it.
- OCR: Tesseract.js 5, Apache 2.0. Loads from third-party CDN on demand.


## V1.1 — actual XLab top-down screenshot tuning (29 December 2026)
- Screenshot from user (Blue Lagoon Hole 2 / Par 3): pin **227.73 yd**, elevation **-3.65m**, 1W **280 yd**, wind **5m/s**. The red **OB 280.00y** is NOT pin distance. The top-right room label mentions Ice Cannon but is not the hole/course label.
- Added ratio-based OCR crop zones for the pin-and-elevation pairing around the flag, separate club-range zone near the bottom-left and wind-speed zone at the lower-right. On a recognized HUD, these fields overwrite ambiguous full-frame OCR readings and are highlighted for user confirmation.
- Image-only wind arrow direction is **not** reliably inferred; angle is cleared to require explicit verification, preventing a falsely precise shot.
- OCR remains experimental across screen resolutions, game skins and camera zoom levels; no false guarantee of correct reading.


## V1.2 — numeric HUD OCR on XLab screenshot
- Reads four small HUD regions independently instead of relying on Thai/English full-screen OCR text matching.
- Preprocesses red pin distance and white outlined altitude, wind and 1W glyphs as enlarged binary crops; tries raw source image only when needed.
- Displays which of the four measurements were read versus missing. Keeps every OCR result marked unconfirmed. Does not guess wind arrow angle.
- Tested regex parser against screenshot target values 227.73y / -3.65m / 5m / 280y; actual iOS Tesseract recognition must still be validated in Safari.


## V1.2.1 — bug fix for manual crop and stale OCR results
- Do not call specialized HUD parser for slope, ground, or angle; these use the generic numeric fallback.
- Analyze cropped HUD labels first on a known landscape XLab screenshot. Never keep an uncertain OB number from full-frame OCR if the pin crop fails; leave the field blank instead.
- Preserve OCR transparency: missing fields are explicitly identified and wind arrow direction remains user-confirmed.


## V1.3 OCR fixes
- Tight crops for pin, elevation, wind and club, with color filtering and border padding.
- Recover OCR punctuation errors like 227-73y and 22773y, while leaving truly unrecognized values blank.
- Portable Tesseract.js canvas recognition; Safari still needs user validation.


## V1.4 — visual wind bearing and safer wind speed OCR
- Separate grayscale OCR crop for the outlined lower-right 5m text; handles isolated `Sim` / `Sum` misrecognitions as tentative 5m.
- Estimate screen-relative arrow-tip bearing from cyan pixels near the edge of the wind ring, 15-degree sectors. Yellow uncertain angle, explicitly not a validated Pangya physics convention. User must verify.
- Height remains suspect for 5/6 digit confusions. No hardcoded correction for a specific uploaded screenshot.


## V1.5 — Quick screenshot → save/copy result workflow
- Added one-tap calculation and copyable short instructions with club, shot type, 0/1/2PS, left/right PB and power percentage. User can save the latest result in localStorage and revisit it in Safari. The site cannot directly overlay or tap text in another game's UI; copying to game chat is subject to game support.
- No fabricated PB-to-screen-square calibration. OCR wind and arrow direction remain experimental and require player verification; stance slope 0 is not a measured game reading.


## V1.5.1 — wind speed isolation
- Tightens OCR read zone for speed at bottom-right. Attempts grayscale, original and black-outline high-contrast crops. Handles screenshot-specific `Sm`, `Sim` and `51m` as tentative `5m` when and only when analyzing the tight wind number region. Values remain marked for verification.
- Screen arrow bearing remains approximate; wind-direction convention must be verified. Ground and stance slope cannot be auto-measured when not displayed in the screenshot.
