# Design Snapshot (`docs/design-snapshot.md`)

All values below are read directly from [`style.css`](../style.css), [`index.html`](../index.html), and [`app.js`](../app.js).

## 1. Palette & Colours

### CSS Variables (`style.css:2-17`)
- `--bg`: `#E7E6EF` (page background)
- `--card`: `rgba(255, 255, 255, 0.86)` (HUD & panel frosted glass)
- `--card-solid`: `#FFFFFF` (cards, chips, selects)
- `--ink`: `#14151C` (primary text, active tab, selected station pill, primary buttons)
- `--muted`: `#6C6E82` (secondary/muted text, labels)
- `--hair`: `#E3E2EC` (dividers, input borders)
- `--blue`: `#2F6BEB` (CSS Blue Line, meter percentage, meter bar start, focus outline)
- `--green`: `#14A06A` (CSS Green Line)
- `--amber`: `#F2B53A` (amber CTA button, ticker highlight, YOU badge, selected count)
- `--dark`: `#2C2F3D` (recenter button)
- `--chip`: `#F4F3F9` (ghost buttons, fare cards, hover states)
- **New Yellow CSS var (to add):** `--yellow: #E0A100`

### Other CSS Colours (`style.css`)
- Station label pill `.slabel`: `rgba(255, 255, 255, 0.94)`, shadow `0 1px 2px rgba(20, 21, 28, 0.12), 0 4px 12px rgba(20, 21, 28, 0.08)`
- Landmarks `.lm`: `#8C8EA3`; sea label `.lm.sea`: `#7FA3BE`
- Live badge `.live`: bg `#E8F6EF`, color `#0E7A50`; `.live.replay`: bg `#FFF4DC`, color `#9A6500`; `.live.closed`: bg `#EEEDF3`, color `var(--muted)`
- Load bar track `.bar`: `#E6E5EE`; fill `.bar i`: `linear-gradient(90deg, var(--blue), #6C8DFF)`
- Minibar track `.minibar`: `#ECEBF2`
- Ticker `.ticker`: bg `rgba(44, 47, 61, 0.88)`, text `#E9E9F2`, time `#9EA1B8`, `em`: `var(--amber)`
- Hint `.hint`: `#8C8EA3`
- Data tags: `.tag.real` (`#E8F6EF` / `#0E7A50`), `.tag.model` (`#FFF4DC` / `#9A6500`)
- Phase 2 chip icon (`index.html:69`): `#F08A24`

### Three.js World & Scene Colours (`app.js`)
- Scene background: `#E7E6EF`; ground plane: `#E9E8F0`
- Water (`sea` & `rivers`): `#CFE0EC`; beach (`sand`): `#EFE5D2`
- Parks: `#D9E9DF`
- Buildings (`BCOLORS`): `['#F7F7FA', '#F7F7FA', '#EEECF5', '#EAE3D9', '#E3E8F2', '#F2EFF7', '#E8E2EE', '#F4F1EA']`
- Trees: foliage `TC` `['#7CC6A0', '#6DBB95', '#8ACFAA', '#76BFA0']`, trunk `#BFAE9C`
- Airport field: `#E3E5EA`, runways `#B9BCC8`, terminal `#FFFFFF`, canopy `#2F6BEB`
- Landmarks: Central `#C9644D` / `#FAF6EF`; Lighthouse `#FFFFFF` / `#E0524A` / `#FFE08A`; Anna Nagar Tower `#E3E0DE` / `#4F5366` / `#FFFFFF`
- Viaduct & Stations: deck `#F1F1F6`, pillars `#DCDBE6`, concourse `#FAFAFD`, platform `#F2F1F7`, platform edge stripe `#F2C94C`, canopy `#FFFFFF`
- Operational Lines (`LINES` in `app.js`):
  - Blue Line: `#2F6BEB` (`deckY: 0.9`)
  - Green Line: `#14A06A` (`deckY: 1.75`)
  - **Yellow Line (new):** `#E0A100` (`deckY: 2.6`)
- Phase 2 corridors (`PHASE2` in `app.js`): Line 3 `#8B5CF6`, Line 4 `#F08A24` -> `#E0A100` (Vadapalani–Lighthouse), Line 5 `#E5484D`; cranes `#F2B53A` & `#C9CCD8`
- Trains: body `#FBFBFE`, stripe `ln.color`, windows `#353B52`, roof `#DFE0EA`, door leaves `#B8BED0`, door glow `#FFE6A0`, cab `#2A2F44`
- Passengers: `SHIRTS` `['#E85D75', '#3D7BE8', '#F2B53A', '#25A38A', '#F4F4F8', '#8B5CF6', '#E0783F', '#6A7BA8', '#D94F8A', '#2E9E6B']`, head `#4A372C`, rider `#F2B53A` / `#4A372C`, rider follow pill `#C98A10`

## 2. Typography (`style.css`, `index.html`)
- Display font (`--display`): `"Archivo"`, weights `500, 600, 700, 800, 900`
- Monospace font (`--mono`): `"JetBrains Mono"`, weights `400, 500, 600, 700`
- Headings: `.hud h1` (`34px`, weight `900`, line-height `0.95`, letter-spacing `-0.045em`; mobile `26px`); `.pbody h2` (`22px`, weight `800`, letter-spacing `-0.03em`, line-height `1.1`)
- Labels `.lbl`: `--mono`, `10.5px`, letter-spacing `0.12em`, uppercase (`.stats .lbl` `9px`; `.kv .lbl` `8.5px`)
- Station labels `.slabel`: `--mono`, `9.5px`, weight `600`, letter-spacing `0.08em`, uppercase
- Numbers: `font-variant-numeric: tabular-nums` (`.clock b` `15px` `600`; `.meter .row b` `17px`; `.stats b` `17px` `800`; `.kv b` `15px` `800`; `.fare b` `18px` `800`)
- Chips `.chip`: `--mono`, `10.5px`, weight `600`, letter-spacing `0.1em`, uppercase

## 3. Three.js Setup (`app.js:157-182, 1237-1264, 1972-1980`)
- Renderer: `WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })`, `pixelRatio = min(dpr, 2)`, `shadowMap.enabled = true`, `PCFSoftShadowMap`
- Camera: `OrthographicCamera(-VIEW*a/2, VIEW*a/2, VIEW/2, -VIEW/2, -2000, 4000)`, `VIEW = 60`
- Initial framing: `start = G(13.068, 80.262)`, `controls.target = (start.x, 0, start.z)`, `camera.position = (start.x + 120, 125, start.z + 120)`, `camera.zoom = 2.4`
- OrbitControls: `enableDamping: true`, `dampingFactor: 0.12`, `screenSpacePanning: false`, `minZoom: 0.28`, `maxZoom: 9`, `minPolarAngle: 0.35`, `maxPolarAngle: 1.12`
- Lights: `HemisphereLight('#FFFFFF', '#C7C4D8', 0.8)`; `DirectionalLight('#FFFFFF', 0.58)` at `target + (-60, 110, 45)`, shadow map `2048x2048`, `bias: -0.0006`, `normalBias: 0.02`, dynamic frustum `ext = VIEW / zoom * 0.95 + 8`, `near: 1`, `far: 400`
- Fog: None
- Materials: `MeshLambertMaterial` (`mat(c, o)`) for terrain, buildings, stations, train body/windows/roof/doors, passengers; `MeshBasicMaterial` for rails, platform edge stripe, station line stripes, `carStripe`, `doorGlow`, `cab`, Phase 2 ribbons

## 4. Train & Passenger Behaviour Constants (`app.js:323-324, 697-754, 806-827, 929, 986-1005, 1132`)
- Train geometry: `CARS = 4`, `CAR_L = 0.92`, `TRAIN_L = 3.68`, `HALF = 1.84`, `TRACK_O = 0.42`
- Train capacity: `CAP = 1276` (global default; Yellow Line 3-car real-world capacity is 900, configurable per line if desired)
- Physics: `VMAX = 0.18` (18 m/s), `ACC = 0.011`, `DEC = 0.012`, min headway gap `TRAIN_L + 4`
- Schedule: `SERVICE_START = 05:00`, `LAST_DEP = 23:00`, `BASE = 5.2`, `headway(h)` (`10/6/8/6/9/14` min), dwell `last ? 30 : clamp(22 + (off + on) / 22, 22, 50)` s
- Door animation: opens `1.2s–2.2s`, stays open, closes `(dwell - 3)s–(dwell - 2)s`
- Passengers: `MAXP = 2600`, `MAXT = 64`, `pspd = rr(0.42, 0.6)`, up to `12` waiting figures per platform direction (`ceil(waiting / 7)`), `visualExchange` triggers at `dwellT >= 1.4`

## 5. How Line Colour Is Applied
Each line's colour (`ln.color`) is applied identically in 7 places:
1. Two elevated track rails (`app.js:343-347`)
2. Station concourse band (`y - 0.32`) and canopy front accent (`y + 0.96`) (`app.js:376, 401, 408`)
3. Train car body stripe (`carStripe.setColorAt`, `app.js:877`)
4. Station map label `.dot` (`app.js:1335`, multi-line gradient when shared)
5. HUD line filter chip icon & SVG window (`index.html:46-66`, `style.css:9-10`)
6. Follow pill background (`app.js:1877`)
7. Network tab card swatch & minibar, busiest trains `.tid` pill, busiest platforms `.sw` swatch, Station tab card `.sw`, and Trip tab leg `.rail` (`app.js:1665-1734`)

