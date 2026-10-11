import { create } from 'zustand';
import { SimulationEngine } from '../sim/engine';
import { SIM_CONFIG } from '../data/config';
import { nowIST } from '../sim/timetable';
import { RiderState, SimEvent, Train, TripPlan } from '../sim/types';

interface SimStoreState {
  engine: SimulationEngine;
  simTime: number;
  speed: number;
  mode: 'live' | 'replay' | 'closed' | 'ahead';
  selectedStationKey: string | null;
  selectedTrainId: string | null;
  activeTab: 'network' | 'station' | 'trip' | 'data';
  isPanelOpen: boolean;
  filterBlue: boolean;
  filterGreen: boolean;
  filterPhase2: boolean;
  rider: RiderState | null;
  trip: { from: string; to: string };
  events: SimEvent[];
  toastMessage: string | null;
  cameraFocus: { x: number; z: number; zoom: number } | null;

  // Actions
  setSpeed: (speed: number) => void;
  syncNow: () => void;
  setSelectedStationKey: (key: string | null) => void;
  setSelectedTrainId: (id: string | null) => void;
  setActiveTab: (tab: 'network' | 'station' | 'trip' | 'data') => void;
  setIsPanelOpen: (isOpen: boolean) => void;
  toggleFilter: (key: 'blue' | 'green' | 'phase2') => void;
  setTrip: (from: string, to: string) => void;
  startRide: (plan: TripPlan) => void;
  stopRide: () => void;
  step: (dt: number) => void;
  showToast: (msg: string) => void;
  clearToast: () => void;
  setCameraFocus: (focus: { x: number; z: number; zoom: number } | null) => void;
}

const engine = new SimulationEngine();

// Boot initial time
let initialT = nowIST();
let initialMode: 'live' | 'replay' = 'live';
if (initialT < SIM_CONFIG.SERVICE_START + 900 || initialT > SIM_CONFIG.LAST_DEP + 1800) {
  initialT = 8.5 * 3600;
  initialMode = 'replay';
}
engine.reset(SIM_CONFIG.SERVICE_START - 60);
while (engine.t < initialT) {
  engine.step(Math.min(2, initialT - engine.t));
}

export const useSimStore = create<SimStoreState>((set, get) => ({
  engine,
  simTime: engine.t,
  speed: 1,
  mode: initialMode,
  selectedStationKey: null,
  selectedTrainId: null,
  activeTab: 'network',
  isPanelOpen: true,
  filterBlue: true,
  filterGreen: true,
  filterPhase2: true,
  rider: null,
  trip: { from: 'Chennai Central', to: 'Chennai Airport' },
  events: [],
  toastMessage: initialMode === 'replay' ? 'Chennai Metro is closed right now (service runs 05:00–23:00). Showing the 08:30 morning peak instead.' : null,
  cameraFocus: null,

  setSpeed: (speed: number) => {
    set(state => ({
      speed,
      mode: speed !== 1 && state.mode === 'live' ? 'ahead' : state.mode,
    }));
  },

  syncNow: () => {
    const curIST = nowIST();
    let m: 'live' | 'replay' = 'live';
    let targetT = curIST;
    if (curIST < SIM_CONFIG.SERVICE_START + 900 || curIST > SIM_CONFIG.LAST_DEP + 1800) {
      targetT = 8.5 * 3600;
      m = 'replay';
    }
    const eng = get().engine;
    eng.reset(SIM_CONFIG.SERVICE_START - 60);
    while (eng.t < targetT) {
      eng.step(Math.min(2, targetT - eng.t));
    }
    set({
      speed: 1,
      simTime: eng.t,
      mode: m,
      rider: null,
      selectedTrainId: null,
      toastMessage: m === 'replay' ? 'Synced to 08:30 morning peak replay (service closed overnight).' : 'Synced to current Indian Standard Time.',
    });
  },

  setSelectedStationKey: (key: string | null) => {
    set({ selectedStationKey: key });
    if (key) {
      const st = get().engine.stationsMap.get(key);
      if (st) {
        set({
          activeTab: 'station',
          isPanelOpen: true,
          cameraFocus: { x: st.x, z: st.z, zoom: 3.2 },
        });
      }
    }
  },

  setSelectedTrainId: (id: string | null) => {
    set({ selectedTrainId: id });
  },

  setActiveTab: (tab: 'network' | 'station' | 'trip' | 'data') => {
    set({ activeTab: tab });
  },

  setIsPanelOpen: (isOpen: boolean) => {
    set({ isPanelOpen: isOpen });
  },

  toggleFilter: (key: 'blue' | 'green' | 'phase2') => {
    if (key === 'blue') set(s => ({ filterBlue: !s.filterBlue }));
    if (key === 'green') set(s => ({ filterGreen: !s.filterGreen }));
    if (key === 'phase2') set(s => ({ filterPhase2: !s.filterPhase2 }));
  },

  setTrip: (from: string, to: string) => {
    set({ trip: { from, to } });
  },

  startRide: (plan: TripPlan) => {
    const leg = plan.legs[0];
    const eng = get().engine;
    const ln = eng.lines[leg.li];
    const f = ln.frames[leg.from];
    const rider: RiderState = {
      plan,
      leg: 0,
      state: 'wait',
      train: null,
      t0: eng.t,
      spot: [f.x + (leg.dir > 0 ? 1 : -1) * 1.0, ln.deckY + 0.18, f.z],
    };

    set({
      rider,
      cameraFocus: { x: f.x, z: f.z, zoom: 3.5 },
      toastMessage: `Waiting at ${ln.names[leg.from]} for the next ${ln.name} train.`,
    });
  },

  stopRide: () => {
    set({ rider: null, selectedTrainId: null });
  },

  step: (dt: number) => {
    const { engine, rider, speed, mode } = get();

    // Event handler callback
    const handleEvent = (tr: Train, s: number, off: number, on: number) => {
      const ln = engine.lines[tr.li];
      const newEvent: SimEvent = {
        t: engine.t,
        html: `${tr.id} doors open at <em>${ln.names[s]}</em> · ${off} off · ${on} on`,
      };
      set(state => ({ events: [newEvent, ...state.events.slice(0, 29)] }));
    };

    let sdt = dt * speed;
    while (sdt > 0) {
      const d = Math.min(0.5, sdt);
      engine.step(d, handleEvent);
      sdt -= d;
    }

    if (mode === 'live' && speed === 1) {
      const realIST = nowIST();
      if (Math.abs(engine.t - realIST) > 5 && Math.abs(engine.t - realIST) < 600) {
        engine.t += (realIST - engine.t) * 0.05;
      }
    }

    // Advance rider state machine if riding
    if (rider) {
      const leg = rider.plan.legs[rider.leg];
      if (rider.state === 'wait') {
        const tr = engine.trains.find(
          t =>
            t.li === leg.li &&
            t.dir === leg.dir &&
            t.state === 'dwell' &&
            engine.curStation(t) === leg.from &&
            t.dwellT > 1.5 &&
            t.dwellT < t.dwell - 2.5
        );
        if (tr) {
          set({
            rider: { ...rider, state: 'ride', train: tr },
            selectedTrainId: tr.id,
          });
        }
      } else if (rider.state === 'ride' && rider.train) {
        const tr = rider.train;
        if (tr.state === 'gone') {
          set({ rider: { ...rider, state: 'wait', train: null } });
        } else if (tr.state === 'dwell' && engine.curStation(tr) === leg.to && tr.dwellT > 1.5) {
          const nextLeg = rider.leg + 1;
          if (nextLeg >= rider.plan.legs.length) {
            const mins = Math.round((engine.t - rider.t0) / 60);
            set({
              rider: null,
              selectedTrainId: null,
              toastMessage: `Arrived at ${rider.plan.toName} in ${mins} min · fare ₹${rider.plan.fare}!`,
            });
          } else {
            const nl = rider.plan.legs[nextLeg];
            const nlLine = engine.lines[nl.li];
            const f = nlLine.frames[nl.from];
            set({
              rider: {
                ...rider,
                leg: nextLeg,
                state: 'wait',
                train: null,
                spot: [f.x + (nl.dir > 0 ? 1 : -1) * 1.0, nlLine.deckY + 0.18, f.z],
              },
              selectedTrainId: null,
              toastMessage: `Change at ${nlLine.names[nl.from]} to ${nlLine.name}.`,
            });
          }
        }
      }
    }

    set({ simTime: engine.t });
  },

  showToast: (msg: string) => set({ toastMessage: msg }),
  clearToast: () => set({ toastMessage: null }),
  setCameraFocus: (focus) => set({ cameraFocus: focus }),
}));
