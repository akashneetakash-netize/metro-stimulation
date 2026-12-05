# Yellow Line Audit (`docs/yellow-line-audit.md`)

## 1. Live Application Architecture
- **Live entry point:** [`index.html`](../index.html) loads `/style.css`, Three.js r147 + `OrbitControls.js` from jsDelivr CDN, and `/app.js` (vanilla JavaScript IIFE, 2012 lines). It does **not** load `src/main.tsx`.
- **Vite build behavior:** [`vite.config.ts`](../vite.config.ts) builds `index.html` and copies `public/app.js` and `public/style.css` verbatim into `dist/`. Currently `public/app.js` === `app.js` and `public/style.css` === `style.css`. Any edits to root `app.js` / `style.css` must be copied to `public/`.
- **Unused React/TS refactor:** `src/` (`App.tsx`, `sim/`, `scene/`, `ui/`) is not loaded by `index.html` and will not be modified.

## 2. Lines, Stations, Tracks & Trains Definition
- **Lines registry:** `LINES` array (`app.js:18-80`) holds objects `{ id, name, code, color, deckY, st }`, where each station entry in `st` is `[name, lat, lon, weight]`.
  - Blue Line (`li = 0`): `id: 'blue'`, `code: 'B'`, `color: '#2F6BEB'`, `deckY: 0.9`, 26 stations (`Wimco Nagar Depot` to `Chennai Airport`).
  - Green Line (`li = 1`): `id: 'green'`, `code: 'G'`, `color: '#14A06A'`, `deckY: 1.75`, 17 stations (`Chennai Central` to `St. Thomas Mount`).
- **Station registry:** `STATIONS` (`Map`, `app.js:366-424`) is keyed by station name `s[0]`. Stations sharing an exact name across lines merge into a single `STATIONS` entry with `S.lines = [{ li, si }, ...]` and `S.maxY = Math.max(S.maxY, y)`.
- **Full names:** `FULL` object (`app.js:82-87`) maps short names to official full names for the Station tab.
- **Phase 2 corridors:** `PHASE2` array (`app.js:89-125`) holds 3 under-construction corridors (`Line 3`, `Line 4`, `Line 5`) rendered as dashed ground ribbons with animated cranes (`p2Group`).

## 3. Geography & Coordinate System
- **Projection (`app.js:14-15`):** `1 unit = 100 m`.
  - Origin: `LAT0 = 13.06`, `LON0 = 80.24`, scale `KX = 1084`, `KZ = 1106`.
  - `G(lat, lon) => ({ x: (lon - LON0) * KX, z: -(lat - LAT0) * KZ })`.
- **World extents (`app.js:275`):** `X0 = G(0, 80.075).x` (`-178.86`), `X1 = G(0, 80.36).x` (`+130.08`), `Z0 = G(13.23, 0).z` (`-188.02`), `Z1 = G(12.80, 0).z` (`+287.56`).
- **Ground & Shadow:** Ground plane is `(X1 - X0 + 400)` by `(Z1 - Z0 + 400)` centered at `((X0+X1)/2, (Z0+Z1)/2)`. Sun shadow camera dynamically tracks `controls.target` with extent `VIEW / camera.zoom * 0.95 + 8`.

## 4. Track, Station & Train Renderers
- **Track renderer (`app.js:327-363`):**
  - `buildPath(latlon, sps=12, ext=5)` builds a centripetal `CatmullRomCurve3`, samples points, computes cumulative arc lengths `cum`, total length `L`, and station distances `D`.
  - Renders elevated viaduct deck (`#F1F1F6`), two parallel colored rails (`ln.color`, offset `±TRACK_O = 0.42`), and instanced concrete pillars (`#DCDBE6`) spaced every `2.6` units skipping `|D - d| < 2.4`.
- **Station renderer (`app.js:366-424`):**
  - Renders per-line concourse box (`3.6 x (y-0.18) x 2.7`), line-colored band (`y - 0.32`), two side platforms (`4.6 x 0.3 x 0.56` at `y + 0.03`, `±1.0`), yellow tactile edge (`#F2C94C`), canopies (`y + 1.0`) with line-colored accent (`y + 0.96`), and 6 posts.
  - Because `deckY` differs per line (Blue `0.9`, Green `1.75`), stacked interchanges work automatically without platform collisions when `deckY` values are separated by `0.85` (so Yellow at `deckY: 2.6` sits cleanly above Green `1.75` at Vadapalani, just as Green sits above Blue at Alandur).
- **Train renderer (`app.js:697-717, 1026-1091`):**
  - Instanced meshes (`MAXT = 64`, `CARS = 4`, `MAXC = 256`): `carBody`, `carStripe` (colored per-instance via `carStripe.setColorAt` with `ln.color`), `carWin`, `carRoof`, `doorLeaf`, `doorGlow`, `cab`.
  - Global `CARS = 4`, `CAR_L = 0.92`, `CAP = 1276` (note: Phase 2 uses 3-car Alstom trains with ~900 capacity in reality; keeping 4 cars visually for shared instanced geometry is required unless per-train car count is needed, while capacity can be per-line or configured clearly).

## 5. Simulation Engine
- **Clock & service window (`app.js:806-841, 1836-1860`):** Virtual IST clock (`nowIST()`), `SERVICE_START = 5*3600` (05:00), `LAST_DEP = 23*3600` (23:00). Outside service window, boots to 08:30 AM peak replay.
- **Spawning & Headway:** `sim.next` starts at `[SERVICE_START, SERVICE_START + 120]` per line, dispatches via `headway(h)` (`<8: 10m`, `<11: 6m`, `<17: 8m`, `<20: 6m`, `<22: 9m`, `>=22: 14m`).
- **Dwell, Reversal & Physics (`app.js:898-1023`):**
  - Dwell: `last ? 30 : clamp(22 + (off + on) / 22, 22, 50)`.
  - Terminal reversal: trains finish at `stopIdx === ln.n - 1`, release slot, and reverse trips spawn from terminals on schedule.
  - Physics: `VMAX = 0.18`, `ACC = 0.011`, `DEC = 0.012`, minimum leader gap `TRAIN_L + 4`.
- **Passenger Demand & Exchange (`app.js:786-800, 898-952`):**
  - `tod(h) * BASE / 60 * dt * ln.w[si]` distributed along line by `ln.share[si]`.
  - Alighting at `exchange()` uses `ln.afrac[s][di]`; at interchanges (`S.lines.length > 1`), 35% (`0.35 * off`) transfer to the other line(s).

## 6. Ticker, Follow Banner & UI Tabs
- **Ticker (`app.js:1579-1599`):** Uses `LINES[tr.li]` and `tr.id` dynamically.
- **Follow banner (`app.js:1872-1882`):** Uses `LINES[tr.li]` and `tr.id` dynamically.
- **Network tab (`app.js:1660-1690`):** Loops `LINES.forEach` for cards and `sim.trains` for busiest trains. **Bug/limitation for 3 lines:** busiest platforms swatch (`app.js:1689`) hardcodes `linear-gradient(135deg,var(--blue) 50%,var(--green) 50%)` for any multi-line station.
- **Station tab (`app.js:1691-1715`):** **Hardcodes** `Platform level ${l.li === 0 ? '1' : '2'}` at line `1704`.
- **Trip tab (`app.js:1716-1739`):** Populates `#tFrom` and `#tTo` from `KEYS` (`[...STATIONS.keys()]`).
- **Data tab (`app.js:1740-1751`):** Hardcodes "All 43 platforms", "Blue Line (26 stations)", "Green Line (17 stations)", and "Phase 2: Lines 3, 4 and 5 are drawn as dashed construction corridors".
- **Stats card (`app.js:1884-1907`):** Totals (`#sTrains`, `#sOn`, `#sWait`, `#sDay`, `#loadPct`) are dynamically summed across `sim.trains` / `sim.waiting` / `LINES`. Line chip counters hardcode `#nBlue` (`li === 0`) and `#nGreen` (`li === 1`).

## 7. Trip Planner (`app.js:1512-1564`)
- `fareFor(km)` uses CMRL slabs (`<=2: ₹10`, `<=5: ₹20`, `<=12: ₹30`, `<=21: ₹40`, `>21: ₹50`).
- `plan(fromKey, toKey)` currently only checks direct single-line paths or 1-change paths through hardcoded `['Chennai Central', 'Alandur']`.
- Adding Yellow Line requires multi-hop routing (e.g., Yellow → Vadapalani → Green → Central/Alandur → Blue, up to 2 changes) over all interchange stations (`S.lines.length > 1`), preserving cost `sum(stops) + 3 * changes`, time `sum(km*1000/(VMAX*100)/60*1.25 + stops*0.55) + changes*5`, and exact Blue/Green output parity.

## 8. Places Assuming Two Lines or Fixed Counts
1. `LINES` array (`app.js:18-80`) — only 2 lines.
2. `sim.serial` (`app.js:783`, `835`) — `[0, 0]`, needs `LINES.map(() => 0)`.
3. `lineGroups` chip wiring (`app.js:1815-1817`) — only `#chipBlue`, `#chipGreen`, `#chipP2`.
4. `updateHud()` (`app.js:1897-1898`) — only `#nBlue`, `#nGreen`.
5. `index.html:45-76` — only Blue, Green, Phase 2 chips.
6. `style.css:2-17` — only `--blue`, `--green`, `--amber` (needs `--yellow`).
7. `slabel .dot.two` (`app.js:1335`, `style.css:124-126`) — hardcoded `.dot.two` gradient `var(--blue)` / `var(--green)`; Vadapalani is Green+Yellow!
8. Busiest platforms swatch (`app.js:1689`) — hardcoded Blue/Green gradient.
9. Station tab platform level (`app.js:1704`) — `l.li === 0 ? '1' : '2'`.
10. `exchange()` (`app.js:909-915`) — uses `.find(l => l.li !== tr.li)` (works for 2-line interchanges like Central, Alandur, Vadapalani, and can distribute across `otherLines` cleanly if >2 ever occur).
11. `plan()` (`app.js:1523-1564`) — hardcoded `['Chennai Central', 'Alandur']` and max 1 transfer.
12. Data tab text (`app.js:1743-1747`) — hardcoded 43 platforms / 2 lines / Phase 2 wording.
13. `PHASE2` index 1 (`app.js:103-113`) — "Line 4 · Lighthouse – Poonamallee" overlaps the newly opened Poonamallee Bypass – Vadapalani Yellow Line.
14. Procedural city generation (`app.js:437-551`) — `LINES`, `STATIONS`, and `PHASE2` mark `blocked` cells before the single seeded `rnd()` loop, which would reshuffle all existing buildings and trees if Yellow Line modifies `blocked` before the loop.

## 9. Decision on Existing "Phase 2" Chip & Line 4 Corridor
- The existing `PHASE2` entry `Line 4` (`Lighthouse – Poonamallee`, `#F08A24`) overlaps the newly operational Yellow Line between Poonamallee Bypass and Vadapalani.
- **Decision:** Keep the `Phase 2` chip and count (`3`) intact. Update `PHASE2[1]` (`Line 4`) to cover **only the still-under-construction eastern extension (`Vadapalani – Lighthouse`)** in Yellow (`#E0A100`), starting at Vadapalani `(13.0505, 80.2125)` and ending at Lighthouse `(13.0395, 80.2790)`. The operational `Poonamallee Bypass – Vadapalani` section becomes a first-class operational line (`Yellow Line`, `id: 'yellow'`, `code: 'Y'`) in `LINES`.

## 10. Chatbot / Knowledge Files
- Searched the entire repository: no `chatbot.js`, `metro_data.json`, `system_prompt.txt`, or `route_qa.jsonl` files exist in this workspace.

