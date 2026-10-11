import * as THREE from 'three';
import { GEO_CONFIG } from '../data/config';
import { ComputedPath, PathSample } from './types';

export const clamp = (v: number, min: number, max: number): number =>
  v < min ? min : v > max ? max : v;

export const geoToWorld = (lat: number, lon: number): { x: number; z: number } => {
  return {
    x: (lon - GEO_CONFIG.LON0) * GEO_CONFIG.KX,
    z: -(lat - GEO_CONFIG.LAT0) * GEO_CONFIG.KZ,
  };
};

export function buildPath(latlon: [number, number][], sps = 10, ext = 0): ComputedPath {
  const v = latlon.map(([a, b]) => {
    const g = geoToWorld(a, b);
    return new THREE.Vector3(g.x, 0, g.z);
  });
  let ctrl = v;
  if (ext > 0) {
    const a = v[0].clone().sub(v[1]).setLength(ext).add(v[0]);
    const b = v[v.length - 1].clone().sub(v[v.length - 2]).setLength(ext).add(v[v.length - 1]);
    ctrl = [a, ...v, b];
  }
  const curve = new THREE.CatmullRomCurve3(ctrl, false, 'centripetal');
  const N = ctrl.length,
    pts: THREE.Vector3[] = [],
    ci: number[] = [];
  for (let i = 0; i < N - 1; i++) {
    ci[i] = pts.length;
    for (let k = 0; k < sps; k++) pts.push(curve.getPoint((i + k / sps) / (N - 1)));
  }
  ci[N - 1] = pts.length;
  pts.push(ctrl[N - 1].clone());

  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum[i] = cum[i - 1] + pts[i].distanceTo(pts[i - 1]);
  const off = ext > 0 ? 1 : 0;
  return {
    pts,
    cum,
    L: cum[cum.length - 1],
    D: v.map((_, i) => cum[ci[i + off]]),
  };
}

export function samplePath(path: ComputedPath, d: number): PathSample {
  const { pts, cum } = path;
  d = clamp(d, 0, path.L);
  let lo = 0,
    hi = cum.length - 1;
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1;
    if (cum[m] <= d) lo = m;
    else hi = m;
  }
  const a = pts[lo],
    b = pts[hi],
    seg = cum[hi] - cum[lo] || 1,
    f = (d - cum[lo]) / seg;
  const tx = (b.x - a.x) / seg,
    tz = (b.z - a.z) / seg;
  return { x: a.x + (b.x - a.x) * f, z: a.z + (b.z - a.z) * f, tx, tz };
}

export function createRibbonGeometry(
  path: ComputedPath,
  o0: number,
  o1: number,
  y: number | ((f: number) => number),
  thick = 0,
  ranges?: [number, number][],
  step = 0.7
): THREE.BufferGeometry {
  const pos: number[] = [],
    idx: number[] = [];
  const strip = (A: [number, number, number][], B: [number, number, number][]) => {
    const base = pos.length / 3;
    for (const v of A) pos.push(v[0], v[1], v[2]);
    for (const v of B) pos.push(v[0], v[1], v[2]);
    const n = A.length;
    for (let i = 0; i < n - 1; i++) {
      const a = base + i,
        b = base + i + 1,
        c = base + n + i,
        d = base + n + i + 1;
      idx.push(a, b, c, b, d, c);
    }
  };

  for (const [d0, d1] of ranges || [[0, path.L]]) {
    const L: [number, number, number][] = [],
      R: [number, number, number][] = [],
      Lb: [number, number, number][] = [],
      Rb: [number, number, number][] = [];
    const n = Math.max(2, Math.ceil((d1 - d0) / step) + 1);
    for (let i = 0; i < n; i++) {
      const s = samplePath(path, d0 + ((d1 - d0) * i) / (n - 1));
      const nx = -s.tz,
        nz = s.tx;
      const oy = typeof y === 'function' ? y(i / (n - 1)) : y;
      L.push([s.x + nx * o0, oy, s.z + nz * o0]);
      R.push([s.x + nx * o1, oy, s.z + nz * o1]);
      if (thick) {
        Lb.push([s.x + nx * o0, oy - thick, s.z + nz * o0]);
        Rb.push([s.x + nx * o1, oy - thick, s.z + nz * o1]);
      }
    }
    strip(L, R);
    if (thick) {
      strip(Lb, L);
      strip(R, Rb);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}
