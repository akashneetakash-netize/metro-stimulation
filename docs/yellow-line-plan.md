# Yellow Line Implementation Plan (`docs/yellow-line-plan.md`)

## Exact Files to Modify
1. **[`app.js`](../app.js)** (live simulation & 3D scene):
   - Add Yellow Line (`id: 'yellow'`, `code: 'Y'`, `color: '#E0A100'`, `deckY: 2.6`) to `LINES` with the 11 verified operational stations (`Poonamallee Bypass` to `Vadapalani`) and intermediate Arcot Road alignment waypoints (`Alapakkam`, `Karambakkam`, `Valasaravakkam`, `Alwar Thirunagar`, `Virugambakkam South`, `Saligramam`) so the track follows the real curve between `Porur Junction` and `Vadapalani` without rendering those 6 non-operational stations.
   - Generalise `buildPath` / `LINES` setup so optional `waypoints` / operational station indices map `ln.path.D` accurately to the 11 operational stops.
   - Update `PHASE2[1]` (`Line 4`) to `Vadapalani – Lighthouse` in `#E0A100` so the operational western section is not drawn twice as under-construction.
   - Preserve the exact existing city buildings and trees by keeping the existing seeded `rnd()` loop's `blocked` inputs unchanged, then filtering out buildings/trees that collide with Yellow Line track/stations (`yellowBlocked`). Extend camera target clamp slightly west (`X0_CAM`) if needed so Poonamallee Bypass (`80.0818`) is comfortably framed while leaving `X0/X1/Z0/Z1` city generation untouched.
   - Generalise `sim.serial` (`LINES.map(() => 0)`), `updateHud()` (`#nYellow`), chip wiring (`#chipYellow -> lineGroups[2]`), station dot gradients (`.slabel .dot`), busiest platform swatches, station tab platform level (`l.li + 1`), and Data tab text.
   - Support per-line train capacity (`ln.cap || CAP`) if configured (noting 3-car Phase 2 capacity estimate vs 4-car Phase 1 visual model).
   - Upgrade `plan(fromKey, toKey)` to a small shortest-path search over lines and all multi-line interchanges (`S.lines.length > 1`), preserving exact cost, km, minutes, fare, and return structure.
   - Verify `MAXT` and `MAXP` against 3-line peak counts and increase only if needed.
2. **[`index.html`](../index.html)**:
   - Add `#chipYellow` ("Yellow line", `<span class="n" id="nYellow">0</span>`) after `#chipGreen` using the exact chip SVG and markup.
3. **[`style.css`](../style.css)**:
   - Add `--yellow: #E0A100;` to `:root`.
   - Check any Blue/Green-specific rules (none beyond `--blue` / `--green` variables and `.slabel .dot.two`, which will use inline multi-line gradient from `app.js`).
4. **[`public/app.js`](../public/app.js)** and **[`public/style.css`](../public/style.css)**:
   - Sync exact copies from root `app.js` and `style.css` and verify zero diff.
5. **Test & verification artifacts (scratch / docs)**:
   - Run a Node verification script comparing old vs new `plan()` across all `41 x 41` Blue/Green pairs (must have 0 differences) plus all required Yellow trips and peak slot usage.
   - Capture baseline screenshots (`docs/baseline/`) before edits and post-change screenshots (`docs/after/`) for visual regression comparison.

