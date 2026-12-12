# Pangya XLab SmartCalc — V5.0 Web Edition

Standalone HTML/CSS/JavaScript calculator suitable for GitHub Pages. Uses the original **Acrisio Smart Calculator** physics code in `vendor/acrisio-smart-calculator.js` (MIT license, see `LICENSE-Acrisio.txt`).

## What works
- Manual entry for wind, wind angle, distance, elevation, 1W/2W/3W, club yardage, ground, slope, spin and curve.
- 360° compass UI, numeric angle controls and four simulator shot types (DUNK, TOMAHAWK, SPIKE, COBRA).
- Browser-side shot simulation and ranking by power closest to 85%.
- Model-only power, simulated distance and deviation converted to *model* PB.
- Local-browser save and reset. No backend, Node, Python or game file access.

## Not supported yet
- No automatic reading of the Windows Pangya XLab client.
- No official XLab API integration, OCR, screen capture or game process/memory access.
- **Model PB is not calibrated game aim or screen pixels**; no live-game accuracy claim.
- Engine assumes power slot `15 + (selected club yardage − baseline club yardage) / 2` with baselines 1W=230, 2W=210, 3W=190, and zero equipment bonus/extra power. These assumptions **may differ from XLab**.
- Source models are community research and have not been validated against this game's physics.

## Run locally
Open `index.html` in a browser, or serve the directory with any static web server.

## Publish with GitHub Pages
1. Set the repository **Public** if your account's plan requires it for Pages.
2. GitHub repository → **Settings → Pages**.
3. Under **Build and deployment**, set Source to **Deploy from a branch**, select **main** and **/(root)**, then **Save**.
4. URL: https://bewpham07.github.io/Pangya-XLab-SmartCalc/

GitHub Pages status/availability must be confirmed in the GitHub UI after enabling.

## Credits
Acrisio Fragoso Vieira Filho, original Smart Calculator: https://github.com/Acrisio-Filho/SuperSS-Dev (MIT license). Original source retained as unmodified vendor file. This project is independent of Pangya XLab and is not endorsed by the game operator.
