import linesData from '../data/lines.json';
import { SIM_CONFIG } from '../data/config';
import { buildPath, samplePath, clamp } from './math';
import { getTimeOfDayFactor, getHeadwayMinutes } from './timetable';
import { MetroLine, StationModel, Train, SimEvent } from './types';

export class SimulationEngine {
  lines: MetroLine[] = [];
  stationsMap: Map<string, StationModel> = new Map();
  trains: Train[] = [];
  queues: Train[][][] = [];
  nextDispatch: number[][] = [];
  waiting: number[][][] = [];
  dayEntries = 0;
  dayExits = 0;
  serial = [0, 0];
  t = 0;
  events: SimEvent[] = [];
  freeSlots: number[] = [];

  constructor() {
    this.initNetwork();
  }

  private initNetwork() {
    for (let i = 63; i >= 0; i--) this.freeSlots.push(i);

    linesData.lines.forEach((lnData, li) => {
      const latlons: [number, number][] = lnData.stations.map(s => [s.lat, s.lon]);
      const path = buildPath(latlons, 12, 5);
      const n = lnData.stations.length;
      const weights = lnData.stations.map(s => s.weight);
      const names = lnData.stations.map(s => s.name);

      const share: [number, number][] = [];
      const afrac: [number, number][] = [];
      for (let s = 0; s < n; s++) {
        let up = 0,
          dn = 0;
        for (let k = s + 1; k < n; k++) up += weights[k];
        for (let k = 0; k < s; k++) dn += weights[k];
        share[s] = [up / (up + dn || 1), dn / (up + dn || 1)];

        let ru = 0,
          rd = 0;
        for (let k = s; k < n; k++) ru += weights[k];
        for (let k = 0; k <= s; k++) rd += weights[k];
        afrac[s] = [weights[s] / (ru || 1), weights[s] / (rd || 1)];
      }

      const order: [number[], number[]] = [
        [...Array(n).keys()],
        [...Array(n).keys()].reverse(),
      ];

      const frames = lnData.stations.map((_, si) => samplePath(path, path.D[si]));

      const lineObj: MetroLine = {
        id: lnData.id,
        name: lnData.name,
        code: lnData.code,
        color: lnData.color,
        deckY: lnData.deckY,
        stations: lnData.stations,
        idx: li,
        n,
        names,
        weights,
        path,
        frames,
        share,
        afrac,
        order,
      };
      this.lines.push(lineObj);

      lnData.stations.forEach((st, si) => {
        let S = this.stationsMap.get(st.name);
        const f = frames[si];
        if (!S) {
          S = {
            key: st.name,
            name: st.name,
            lines: [],
            x: f.x,
            z: f.z,
            weight: st.weight,
            entries: 0,
            exits: 0,
            maxY: lnData.deckY,
          };
          this.stationsMap.set(st.name, S);
        }
        S.lines.push({ lineIndex: li, stationIndex: si });
        S.maxY = Math.max(S.maxY, lnData.deckY);
      });
    });

    this.queues = this.lines.map(() => [[], []]);
    this.nextDispatch = this.lines.map(() => [
      SIM_CONFIG.SERVICE_START,
      SIM_CONFIG.SERVICE_START + 120,
    ]);
    this.waiting = this.lines.map(ln => ln.stations.map(() => [0, 0]));
  }

  reset(t: number) {
    this.trains = [];
    this.freeSlots = [];
    for (let i = 63; i >= 0; i--) this.freeSlots.push(i);
    this.t = t;
    this.dayEntries = 0;
    this.dayExits = 0;
    this.serial = [0, 0];
    this.queues = this.lines.map(() => [[], []]);
    this.nextDispatch = this.lines.map(() => [
      SIM_CONFIG.SERVICE_START,
      SIM_CONFIG.SERVICE_START + 120,
    ]);
    this.waiting = this.lines.map(ln => ln.stations.map(() => [0, 0]));
    this.stationsMap.forEach(S => {
      S.entries = 0;
      S.exits = 0;
    });
    this.events = [];
  }

  dirIdx(d: number) {
    return d > 0 ? 0 : 1;
  }

  stopP(ln: MetroLine, dir: number, si: number) {
    return dir > 0 ? ln.path.D[si] : ln.path.L - ln.path.D[si];
  }

  curStation(tr: Train) {
    const ln = this.lines[tr.li];
    return ln.order[this.dirIdx(tr.dir)][tr.stopIdx];
  }

  spawnTrain(li: number, dir: number, onEvent?: (tr: Train, s: number, off: number, on: number) => void) {
    if (!this.freeSlots.length) return;
    const ln = this.lines[li];
    const di = this.dirIdx(dir);
    this.serial[li] = (this.serial[li] % 99) + 1;
    const tr: Train = {
      id: ln.code + String(this.serial[li]).padStart(2, '0'),
      li,
      dir,
      slot: this.freeSlots.pop()!,
      stopIdx: 0,
      v: 0,
      state: 'dwell',
      dwellT: 0,
      dwell: 40,
      onboard: 0,
      lastBoard: 0,
      lastAlight: 0,
      visDone: false,
      leader: null,
      doors: 0,
      p: this.stopP(ln, dir, ln.order[di][0]),
    };

    const q = this.queues[li][di];
    tr.leader = q.length ? q[q.length - 1] : null;
    q.push(tr);
    this.trains.push(tr);
    this.exchange(tr, onEvent);
  }

  exchange(tr: Train, onEvent?: (tr: Train, s: number, off: number, on: number) => void) {
    const ln = this.lines[tr.li];
    const di = this.dirIdx(tr.dir);
    const s = this.curStation(tr);
    const last = tr.stopIdx === ln.n - 1;
    let off = 0;
    if (tr.stopIdx > 0) {
      off = last
        ? tr.onboard
        : Math.min(
            tr.onboard,
            Math.round(tr.onboard * ln.afrac[s][di] * (0.8 + Math.random() * 0.4))
          );
    }
    tr.onboard -= off;

    const S = this.stationsMap.get(ln.names[s]);
    if (off > 0 && S) {
      let xfer = 0;
      if (S.lines.length > 1) {
        xfer = Math.round(off * 0.35);
        const o = S.lines.find(l => l.lineIndex !== tr.li);
        if (o) {
          const ol = this.lines[o.lineIndex];
          this.waiting[o.lineIndex][o.stationIndex][0] += xfer * ol.share[o.stationIndex][0];
          this.waiting[o.lineIndex][o.stationIndex][1] += xfer * ol.share[o.stationIndex][1];
        }
      }
      S.exits += off - xfer;
      this.dayExits += off - xfer;
    }

    let on = 0;
    if (!last) {
      const w = this.waiting[tr.li][s][di];
      on = Math.min(Math.floor(w), SIM_CONFIG.CAPACITY - tr.onboard);
      this.waiting[tr.li][s][di] -= on;
      tr.onboard += on;
    }
    tr.lastAlight = off;
    tr.lastBoard = on;
    tr.visDone = false;
    tr.dwell = last ? 30 : clamp(22 + (off + on) / 22, 22, 50);
    tr.dwellT = 0;

    if (onEvent && (off > 0 || on > 0)) {
      onEvent(tr, s, off, on);
    }
  }

  step(dt: number, onEvent?: (tr: Train, s: number, off: number, on: number) => void) {
    this.t += dt;
    const h = this.t / 3600;

    // Gate passenger arrivals
    const f = (getTimeOfDayFactor(h) * SIM_CONFIG.BASE_PASSENGER_RATE) / 60 * dt;
    if (f > 0) {
      this.lines.forEach((ln, li) => {
        ln.stations.forEach((st, si) => {
          const add = f * ln.weights[si] * (0.75 + Math.random() * 0.5);
          this.waiting[li][si][0] += add * ln.share[si][0];
          this.waiting[li][si][1] += add * ln.share[si][1];
          const S = this.stationsMap.get(st.name);
          if (S) {
            S.entries += add;
            this.dayEntries += add;
          }
        });
      });
    }

    // Terminal departures
    for (let li = 0; li < this.lines.length; li++) {
      for (let di = 0; di < 2; di++) {
        if (this.t >= this.nextDispatch[li][di]) {
          if (this.t <= SIM_CONFIG.LAST_DEP) {
            this.spawnTrain(li, di === 0 ? 1 : -1, onEvent);
            this.nextDispatch[li][di] += getHeadwayMinutes(h) * 60;
          } else {
            this.nextDispatch[li][di] = Infinity;
          }
        }
      }
    }

    // Move trains
    for (const tr of this.trains) {
      if (tr.state === 'gone') continue;
      const ln = this.lines[tr.li];
      const di = this.dirIdx(tr.dir);

      if (tr.state === 'dwell') {
        tr.dwellT += dt;
        if (tr.dwellT >= tr.dwell) {
          if (tr.stopIdx >= ln.n - 1) {
            tr.state = 'done';
            continue;
          }
          tr.stopIdx++;
          tr.state = 'run';
        }
      } else if (tr.state === 'run') {
        const ps = this.stopP(ln, tr.dir, ln.order[di][tr.stopIdx]);
        const dist = ps - tr.p;
        let vt = Math.min(SIM_CONFIG.VMAX, Math.sqrt(2 * SIM_CONFIG.DEC * Math.max(0, dist)));
        if (tr.leader && tr.leader.state !== 'gone' && tr.leader.state !== 'done') {
          const gap = tr.leader.p - tr.p - SIM_CONFIG.TRAIN_L - 4;
          vt = Math.min(vt, Math.sqrt(2 * SIM_CONFIG.DEC * Math.max(0, gap)));
        }
        tr.v = tr.v < vt ? Math.min(vt, tr.v + SIM_CONFIG.ACC * dt) : vt;
        const mv = tr.v * dt;
        if (dist <= Math.max(mv, 0.015)) {
          tr.p = ps;
          tr.v = 0;
          tr.state = 'dwell';
          this.exchange(tr, onEvent);
        } else {
          tr.p += mv;
        }
      }
    }

    // Retire finished trains
    for (const tr of this.trains) {
      if (tr.state === 'done') {
        tr.state = 'gone';
        this.freeSlots.push(tr.slot);
        const q = this.queues[tr.li][this.dirIdx(tr.dir)];
        const k = q.indexOf(tr);
        if (k >= 0) q.splice(k, 1);
      }
    }
    if (this.trains.some(t => t.state === 'gone')) {
      this.trains = this.trains.filter(t => t.state !== 'gone');
    }

    if (this.t >= 86400) {
      this.reset(this.t - 86400);
    }
  }

  getETA(li: number, si: number, dir: number): { tr: Train; s: number } | null {
    const ln = this.lines[li];
    const di = this.dirIdx(dir);
    const pos = ln.order[di].indexOf(si);
    let best: { tr: Train; s: number } | null = null;
    for (const tr of this.queues[li][di]) {
      if (tr.state === 'gone' || tr.state === 'done') continue;
      if (tr.stopIdx > pos) continue;
      if (tr.stopIdx === pos && tr.state === 'dwell') return { tr, s: 0 };
      const ps = this.stopP(ln, dir, si);
      const s =
        (ps - tr.p) / (SIM_CONFIG.VMAX * 0.8) +
        (pos - tr.stopIdx) * 28 +
        (tr.state === 'dwell' ? tr.dwell - tr.dwellT : 0);
      if (!best || s < best.s) best = { tr, s };
    }
    return best;
  }
}
