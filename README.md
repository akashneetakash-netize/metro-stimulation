# Chennai Metro 3D Live Network Simulation (React + TypeScript + Three.js) 🚇

A modular, component-driven 3D simulation of Chennai Metro (CMRL), built with **Vite**, **React 18**, **TypeScript**, **Three.js**, **React Three Fiber (R3F)**, **Drei**, **Zustand**, and **Tailwind CSS**.

---

## 🏗️ Architecture & Project Structure

The project has been refactored into a clean, editable component architecture:

```
src/
├── data/                    # Static GeoJSON, line paths, stations, landmarks, configs
│   ├── config.ts            # Simulation constants, geo projection scaling, fare slabs
│   ├── lines.json           # Blue, Green, Phase 2 paths, rivers, coastline
│   └── landmarks.json       # Voxel models, park extents, full station names, labels
├── sim/                     # Headless transit simulation engine & state machine
│   ├── types.ts             # TypeScript interfaces for trains, stations, trips, events
│   ├── math.ts              # Geo-to-world projection, CatmullRom curves, ribbon extrusions
│   ├── timetable.ts         # IST virtual clock, time-of-day demand curve, headways
│   ├── planner.ts           # Route planning, interchange detection, fare calculation
│   └── engine.ts            # SimulationEngine class (train motion, boarding/alighting queues)
├── store/                   # Zustand global state store
│   └── useSimStore.ts       # Sim clock, active trains, selected station, tabs, rider state
├── scene/                   # 3D Scene Components (React Three Fiber & Drei)
│   ├── SceneContainer.tsx   # Canvas root, orthographic camera, shadows, OrbitControls
│   ├── Terrain.tsx          # Ground, sea, beaches, rivers, instanced city buildings & trees
│   ├── MetroTracks.tsx      # Elevated viaduct decks, tracks, pillars, station platform models
│   ├── MetroTrains.tsx      # Instanced 4-car trains, animated sliding doors, interior glow
│   ├── Passengers.tsx       # Instanced 3D crowds on platforms, walking paths, YOU avatar
│   ├── Landmarks.tsx        # Voxel 3D models for Chennai Central, Anna Nagar Tower, Lighthouse
│   ├── Cranes.tsx           # Phase 2 construction corridors with animated rotating cranes
│   ├── StationLabels.tsx    # 2D/3D projected station pills & landmark badges
│   └── CameraController.tsx # Orbit target tracking, smooth focus transitions, sun shadows
├── ui/                      # React UI Components & Panels (Tailwind CSS)
│   ├── Hud.tsx              # Top-left frosted metrics card, line filters, recenter button
│   ├── FollowBanner.tsx     # Active train tracking pill banner
│   ├── DetailsPanel.tsx     # Slide-out details drawer with tab switcher
│   ├── NetworkTab.tsx       # Live line cards, busiest trains with tap-to-follow, busiest platforms
│   ├── StationTab.tsx       # Station departures, ETAs, platform countdowns, gate entries
│   ├── TripTab.tsx          # A-to-B transit trip planner & "Ride this trip" passenger mode
│   ├── DataTab.tsx          # Real vs modeled data breakdown
│   ├── Dock.tsx             # Bottom dock with live ticker, speed buttons, sync now
│   └── Toast.tsx            # Floating toast notification alerts
├── App.tsx                  # App layout assembling 3D canvas and UI overlays
├── main.tsx                 # React entry point
└── index.css                # Tailwind directives, CSS variables, and glassmorphism styling
```

---

## 🛠️ Technology Stack

| Role | Technology | Description |
|---|---|---|
| **Build Tool** | **Vite** | Blazing-fast dev server and optimized production build |
| **UI Framework** | **React 18 + TypeScript** | Strongly typed, modular component architecture |
| **3D Engine** | **Three.js + R3F + Drei** | Declarative 3D scene graph, orthographic camera, soft shadows |
| **State Management** | **Zustand** | Centralized, reactive transit state shared between 3D scene and UI |
| **Styling** | **Tailwind CSS + CSS Vars** | Glassmorphism, mobile drawer layouts, modern typography (*Archivo* & *JetBrains Mono*) |

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server
```bash
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

### 3. Production Build
```bash
npm run build
```
Generates an optimized static production bundle in `dist/`.

---

## 💡 How to Customize & Extend

- **Add or edit stations**: Edit [`src/data/lines.json`](file:///c:/Users/Akash.M/Downloads/metro/src/data/lines.json) with updated coordinates or new lines.
- **Add 3D landmarks**: Add voxel boxes or models in [`src/scene/Landmarks.tsx`](file:///c:/Users/Akash.M/Downloads/metro/src/scene/Landmarks.tsx).
- **Tweak timetable & headways**: Adjust peak demand parameters in [`src/sim/timetable.ts`](file:///c:/Users/Akash.M/Downloads/metro/src/sim/timetable.ts) and [`src/data/config.ts`](file:///c:/Users/Akash.M/Downloads/metro/src/data/config.ts).
- **Edit UI panels**: Modify [`src/ui/`](file:///c:/Users/Akash.M/Downloads/metro/src/ui/) components with full Tailwind CSS flexibility.
