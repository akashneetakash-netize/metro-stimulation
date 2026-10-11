export interface StationData {
  name: string;
  lat: number;
  lon: number;
  weight: number;
}

export interface LineStationRef {
  lineIndex: number;
  stationIndex: number;
}

export interface StationModel {
  key: string;
  name: string;
  lines: LineStationRef[];
  x: number;
  z: number;
  weight: number;
  entries: number;
  exits: number;
  maxY: number;
}

export interface MetroLine {
  id: string;
  name: string;
  code: string;
  color: string;
  deckY: number;
  stations: StationData[];
  idx: number;
  n: number;
  names: string[];
  weights: number[];
  path: ComputedPath;
  frames: PathSample[];
  share: [number, number][];
  afrac: [number, number][];
  order: [number[], number[]];
}

export interface PathSample {
  x: number;
  z: number;
  tx: number;
  tz: number;
}

export interface ComputedPath {
  pts: { x: number; y: number; z: number }[];
  cum: number[];
  L: number;
  D: number[];
}

export interface Train {
  id: string;
  li: number;
  dir: number; // 1 = forward, -1 = reverse
  slot: number;
  stopIdx: number;
  v: number;
  state: 'dwell' | 'run' | 'done' | 'gone';
  dwellT: number;
  dwell: number;
  onboard: number;
  lastBoard: number;
  lastAlight: number;
  visDone: boolean;
  leader: Train | null;
  doors: number;
  p: number; // position distance along line
}

export interface TripLeg {
  li: number;
  from: number;
  to: number;
  dir: number;
  stops: number;
  km: number;
}

export interface TripPlan {
  legs: TripLeg[];
  km: number;
  stops: number;
  mins: number;
  fare: number;
  fromName: string;
  toName: string;
}

export interface RiderState {
  plan: TripPlan;
  leg: number;
  state: 'wait' | 'ride';
  train: Train | null;
  t0: number;
  spot: [number, number, number];
}

export interface SimEvent {
  t: number;
  html: string;
}
