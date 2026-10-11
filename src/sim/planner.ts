import { FARE_SLABS, SIM_CONFIG } from '../data/config';
import { MetroLine, StationModel, TripLeg, TripPlan } from './types';

export const calculateFare = (km: number): number => {
  for (const slab of FARE_SLABS) {
    if (km <= slab.maxKm) return slab.fare;
  }
  return 50;
};

export const planTrip = (
  fromKey: string,
  toKey: string,
  stationsMap: Map<string, StationModel>,
  lines: MetroLine[]
): TripPlan | null => {
  if (fromKey === toKey) return null;
  const A = stationsMap.get(fromKey);
  const B = stationsMap.get(toKey);
  if (!A || !B) return null;

  const legOf = (li: number, a: number, b: number): TripLeg => ({
    li,
    from: a,
    to: b,
    dir: b > a ? 1 : -1,
    stops: Math.abs(b - a),
    km: Math.abs(lines[li].path.D[b] - lines[li].path.D[a]) / 10,
  });

  let best: { legs: TripLeg[]; c: number } | null = null;

  for (const a of A.lines) {
    for (const b of B.lines) {
      if (a.lineIndex === b.lineIndex) {
        const L = [legOf(a.lineIndex, a.stationIndex, b.stationIndex)];
        const c = L[0].stops;
        if (!best || c < best.c) best = { legs: L, c };
        continue;
      }

      // Interchange at Chennai Central or Alandur
      for (const X of ['Chennai Central', 'Alandur']) {
        const xs = stationsMap.get(X);
        if (!xs) continue;
        const xa = xs.lines.find(l => l.lineIndex === a.lineIndex);
        const xb = xs.lines.find(l => l.lineIndex === b.lineIndex);
        if (!xa || !xb) continue;
        const L: TripLeg[] = [];
        if (xa.stationIndex !== a.stationIndex) {
          L.push(legOf(a.lineIndex, a.stationIndex, xa.stationIndex));
        }
        if (xb.stationIndex !== b.stationIndex) {
          L.push(legOf(b.lineIndex, xb.stationIndex, b.stationIndex));
        }
        const c = L.reduce((s, l) => s + l.stops, 0) + 3;
        if (!best || c < best.c) best = { legs: L, c };
      }
    }
  }

  if (!best) return null;
  const km = best.legs.reduce((s, l) => s + l.km, 0);
  const stops = best.legs.reduce((s, l) => s + l.stops, 0);
  const mins = Math.round(
    best.legs.reduce(
      (s, l) => s + ((l.km * 1000) / (SIM_CONFIG.VMAX * 100) / 60) * 1.25 + l.stops * 0.55,
      0
    ) +
      (best.legs.length - 1) * 5
  );

  return {
    legs: best.legs,
    km,
    stops,
    mins,
    fare: calculateFare(km),
    fromName: fromKey,
    toName: toKey,
  };
};
