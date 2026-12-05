(() => {
  'use strict';

  const $ = s => document.querySelector(s);
  const $$ = s => document.querySelectorAll(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = n => Math.round(n).toLocaleString('en-IN');
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  let seed = 20261007;
  const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  const rr = (a, b) => a + Math.random() * (b - a);

  // ---------- geography: 1 unit = 100 m ----------
  const LAT0 = 13.06, LON0 = 80.24, KX = 1084, KZ = 1106;
  const G = (lat, lon) => ({ x: (lon - LON0) * KX, z: -(lat - LAT0) * KZ });

  // ---------- network data (CMRL Phase 1 + extension) ----------
  const LINES = [
    {
      id: 'blue',
      name: 'Blue Line',
      code: 'B',
      color: '#2F6BEB',
      deckY: 0.9,
      st: [
        ['Wimco Nagar Depot', 13.1840, 80.3090, 0.6],
        ['Wimco Nagar', 13.1785, 80.3065, 0.8],
        ['Tiruvottriyur', 13.1718, 80.3040, 0.9],
        ['Tiruvottriyur Theradi', 13.1640, 80.3005, 0.9],
        ['Kaladipet', 13.1555, 80.2975, 0.8],
        ['Tollgate', 13.1440, 80.2950, 0.9],
        ['New Washermenpet', 13.1340, 80.2925, 0.8],
        ['Tondiarpet', 13.1255, 80.2895, 0.9],
        ['Sir Theagaraya College', 13.1165, 80.2860, 0.9],
        ['Washermenpet', 13.1070, 80.2805, 1.3],
        ['Mannadi', 13.0955, 80.2865, 1.0],
        ['High Court', 13.0875, 80.2850, 1.5],
        ['Chennai Central', 13.0818, 80.2737, 3.0],
        ['Government Estate', 13.0700, 80.2725, 1.0],
        ['LIC', 13.0635, 80.2660, 1.0],
        ['Thousand Lights', 13.0580, 80.2580, 1.3],
        ['AG-DMS', 13.0450, 80.2485, 1.2],
        ['Teynampet', 13.0375, 80.2465, 1.3],
        ['Nandanam', 13.0300, 80.2400, 1.1],
        ['Saidapet', 13.0235, 80.2285, 1.3],
        ['Little Mount', 13.0145, 80.2235, 0.9],
        ['Guindy', 13.0090, 80.2130, 2.0],
        ['Alandur', 13.0040, 80.2010, 2.4],
        ['Nanganallur Road', 12.9995, 80.1935, 0.9],
        ['Meenambakkam', 12.9875, 80.1770, 0.9],
        ['Chennai Airport', 12.9808, 80.1640, 2.2]
      ]
    },
    {
      id: 'green',
      name: 'Green Line',
      code: 'G',
      color: '#14A06A',
      deckY: 1.75,
      st: [
        ['Chennai Central', 13.0818, 80.2737, 3.0],
        ['Egmore', 13.0795, 80.2610, 1.6],
        ['Nehru Park', 13.0790, 80.2510, 0.9],
        ['Kilpauk', 13.0780, 80.2430, 1.0],
        ["Pachaiyappa's College", 13.0755, 80.2325, 0.9],
        ['Shenoy Nagar', 13.0790, 80.2250, 1.0],
        ['Anna Nagar East', 13.0845, 80.2190, 1.1],
        ['Anna Nagar Tower', 13.0850, 80.2085, 1.4],
        ['Thirumangalam', 13.0855, 80.2015, 1.5],
        ['Koyambedu', 13.0735, 80.1985, 1.7],
        ['CMBT', 13.0685, 80.2045, 2.0],
        ['Arumbakkam', 13.0620, 80.2115, 1.0],
        ['Vadapalani', 13.0505, 80.2125, 1.8],
        ['Ashok Nagar', 13.0355, 80.2115, 1.2],
        ['Ekkattuthangal', 13.0170, 80.2050, 1.2],
        ['Alandur', 13.0040, 80.2010, 2.4],
        ['St. Thomas Mount', 12.9950, 80.1993, 1.6]
      ]
    },
    {
      id: 'yellow',
      name: 'Yellow Line',
      code: 'Y',
      color: '#E0A100', // deeper golden yellow for contrast against light ground #E9E8F0 and platform stripe #F2C94C
      deckY: 2.6,
      cap: 900, // estimate: Phase 2 driverless 3-car Alstom Metropolis capacity (visual model reuses shared CARS = 4)
      // Operational Poonamallee Bypass – Vadapalani stretch (11 stations, opened 11 Oct 2026)
      // Coordinates verified from Wikipedia / OpenStreetMap (Mapcarta); Vadapalani matches Green Line node.
      // Station weights are estimates calibrated to the existing Blue/Green demand scale.
      st: [
        ['Poonamallee Bypass', 13.04800, 80.08180, 1.2],             // Wikipedia
        ['Poonamallee Bus Stand', 13.05082, 80.09550, 1.4],          // Wikipedia
        ['Poonamallee Government Hospital', 13.04978, 80.10218, 0.9], // Wikipedia
        ['Karayanchavadi', 13.04673, 80.11071, 0.9],                 // OpenStreetMap / Mapcarta
        ['Kumananchavadi', 13.04476, 80.11854, 0.9],                 // OpenStreetMap / Mapcarta
        ['Kattupakkam', 13.04206, 80.12517, 0.9],                    // OpenStreetMap / Mapcarta
        ['Iyyapanthangal', 13.03830, 80.13470, 1.2],                 // OpenStreetMap / Mapcarta
        ['Thelliyaragaram', 13.03691, 80.14173, 0.8],                // Wikipedia
        ['Porur Bypass', 13.03628, 80.15017, 1.1],                   // Wikipedia
        ['Porur Junction', 13.03587, 80.15683, 1.6],                 // Wikipedia
        ['Vadapalani', 13.05050, 80.21250, 1.8]                      // Matches existing Green Line node
      ],
      // Alignment waypoints along Arcot Road through the 6 under-construction intermediate stations
      // (Alapakkam, Karambakkam, Valasaravakkam, Alwar Thirunagar, Virugambakkam South, Saligramam).
      // Used strictly for curved track geometry & real hop distance; not rendered or counted as stops.
      afterWaypoints: {
        9: [
          [13.03818, 80.16359], // Alapakkam (OSM/Mapcarta)
          [13.03957, 80.17024], // Karambakkam (OSM/Mapcarta)
          [13.04221, 80.18038], // Valasaravakkam (Wikipedia)
          [13.04628, 80.18869], // Alwar Thirunagar (Wikipedia)
          [13.04746, 80.19656], // Virugambakkam South / Avichi School (OSM/Mapcarta)
          [13.04827, 80.20502]  // Saligramam (Wikipedia)
        ]
      }
    }
  ];

  const FULL = {
    'Chennai Central': 'Puratchi Thalaivar Dr. M.G. Ramachandran Central',
    'Alandur': 'Arignar Anna Alandur',
    'CMBT': 'Puratchi Thalaivi Dr. J. Jayalalithaa CMBT',
    'Chennai Airport': 'Chennai International Airport'
  };

  const PHASE2 = [
    {
      name: 'Line 3',
      color: '#8B5CF6',
      span: 'Madhavaram – SIPCOT',
      pts: [
        [13.150, 80.238], [13.130, 80.240], [13.112, 80.245], [13.098, 80.252],
        [13.088, 80.255], [13.079, 80.248], [13.073, 80.243], [13.062, 80.243],
        [13.056, 80.255], [13.050, 80.262], [13.040, 80.262], [13.033, 80.268],
        [13.025, 80.263], [13.020, 80.258], [13.007, 80.257], [12.998, 80.252],
        [12.985, 80.243], [12.960, 80.240], [12.940, 80.236], [12.900, 80.228],
        [12.860, 80.226], [12.825, 80.220]
      ]
    },
    {
      name: 'Line 4',
      color: '#E0A100',
      span: 'Vadapalani – Lighthouse',
      pts: [
        [13.0395, 80.2790], [13.036, 80.270], [13.033, 80.262], [13.034, 80.252],
        [13.040, 80.240], [13.045, 80.232], [13.050, 80.224], [13.0505, 80.2125]
      ]
    },
    {
      name: 'Line 5',
      color: '#E5484D',
      span: 'Madhavaram – Sholinganallur',
      pts: [
        [13.150, 80.238], [13.135, 80.222], [13.122, 80.214], [13.108, 80.207],
        [13.092, 80.199], [13.078, 80.192], [13.062, 80.188], [13.045, 80.183],
        [13.028, 80.183], [13.012, 80.193], [12.997, 80.196], [12.975, 80.200],
        [12.955, 80.205], [12.930, 80.205], [12.915, 80.215], [12.900, 80.228]
      ]
    }
  ];

  const COAST = [
    [13.24, 80.335], [13.20, 80.325], [13.17, 80.312], [13.14, 80.304],
    [13.11, 80.300], [13.095, 80.302], [13.08, 80.295], [13.065, 80.287],
    [13.05, 80.284], [13.03, 80.281], [13.012, 80.278], [13.00, 80.274],
    [12.98, 80.268], [12.95, 80.262], [12.92, 80.257], [12.88, 80.252],
    [12.84, 80.248], [12.78, 80.244]
  ];

  const RIVERS = [
    {
      name: 'Cooum River',
      w: 1.0,
      pts: [
        [13.085, 80.150], [13.085, 80.170], [13.080, 80.190], [13.075, 80.210],
        [13.070, 80.225], [13.075, 80.240], [13.078, 80.255], [13.075, 80.265],
        [13.072, 80.275], [13.068, 80.284], [13.066, 80.292]
      ]
    },
    {
      name: 'Adyar River',
      w: 1.8,
      pts: [
        [12.990, 80.130], [12.995, 80.150], [12.998, 80.170], [13.005, 80.190],
        [13.012, 80.205], [13.018, 80.220], [13.020, 80.232], [13.016, 80.245],
        [13.012, 80.258], [13.013, 80.268], [13.012, 80.282]
      ]
    }
  ];

  // ---------- renderer / scene ----------
  const canvas = $('#scene');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#E7E6EF');

  const VIEW = 60;
  const camera = new THREE.OrthographicCamera(-30, 30, 30, -30, -2000, 4000);

  scene.add(new THREE.HemisphereLight('#FFFFFF', '#C7C4D8', 0.8));

  const sun = new THREE.DirectionalLight('#FFFFFF', 0.58);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.02;
  scene.add(sun);
  scene.add(sun.target);

  const SUN_OFF = new THREE.Vector3(-60, 110, 45);

  const mat = (c, o = {}) => new THREE.MeshLambertMaterial(Object.assign({ color: c }, o));
  const UP = new THREE.Vector3(0, 1, 0);
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();

  function setInst(mesh, i, x, y, z, th, sx = 1, sy = 1, sz = 1) {
    _q.setFromAxisAngle(UP, th);
    _p.set(x, y, z);
    _s.set(sx, sy, sz);
    _m.compose(_p, _q, _s);
    mesh.setMatrixAt(i, _m);
  }

  // ---------- paths & geometry helpers ----------
  function buildPath(latlon, sps = 10, ext = 0) {
    const v = latlon.map(([a, b]) => {
      const g = G(a, b);
      return new THREE.Vector3(g.x, 0, g.z);
    });
    let ctrl = v;
    if (ext > 0) {
      const a = v[0].clone().sub(v[1]).setLength(ext).add(v[0]);
      const b = v[v.length - 1].clone().sub(v[v.length - 2]).setLength(ext).add(v[v.length - 1]);
      ctrl = [a, ...v, b];
    }
    const curve = new THREE.CatmullRomCurve3(ctrl, false, 'centripetal');
    const N = ctrl.length, pts = [], ci = [];
    for (let i = 0; i < N - 1; i++) {
      ci[i] = pts.length;
      for (let k = 0; k < sps; k++) pts.push(curve.getPoint((i + k / sps) / (N - 1)));
    }
    ci[N - 1] = pts.length;
    pts.push(ctrl[N - 1].clone());

    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum[i] = cum[i - 1] + pts[i].distanceTo(pts[i - 1]);
    const off = ext > 0 ? 1 : 0;
    return { pts, cum, L: cum[cum.length - 1], D: v.map((_, i) => cum[ci[i + off]]) };
  }

  function pathAt(path, d) {
    const { pts, cum } = path;
    d = clamp(d, 0, path.L);
    let lo = 0, hi = cum.length - 1;
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1;
      if (cum[m] <= d) lo = m; else hi = m;
    }
    const a = pts[lo], b = pts[hi], seg = (cum[hi] - cum[lo]) || 1, f = (d - cum[lo]) / seg;
    const tx = (b.x - a.x) / seg, tz = (b.z - a.z) / seg;
    return { x: a.x + (b.x - a.x) * f, z: a.z + (b.z - a.z) * f, tx, tz };
  }

  function ribbonGeo(path, o0, o1, y, thick, ranges, step = 0.7) {
    const pos = [], idx = [];
    const strip = (A, B) => {
      const base = pos.length / 3;
      for (const v of A) pos.push(v[0], v[1], v[2]);
      for (const v of B) pos.push(v[0], v[1], v[2]);
      const n = A.length;
      for (let i = 0; i < n - 1; i++) {
        const a = base + i, b = base + i + 1, c = base + n + i, d = base + n + i + 1;
        idx.push(a, b, c, b, d, c);
      }
    };

    for (const [d0, d1] of (ranges || [[0, path.L]])) {
      const L = [], R = [], Lb = [], Rb = [];
      const n = Math.max(2, Math.ceil((d1 - d0) / step) + 1);
      for (let i = 0; i < n; i++) {
        const s = pathAt(path, d0 + (d1 - d0) * i / (n - 1));
        const nx = -s.tz, nz = s.tx;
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

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }

  // ---------- world extents ----------
  const X0 = G(0, 80.075).x, X1 = G(0, 80.36).x, Z0 = G(13.23, 0).z, Z1 = G(12.80, 0).z;
  const X0_CAM = G(0, 80.065).x; // extra westward camera pan margin beyond Poonamallee Bypass (80.0818) without altering city grid X0
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 + 400, Z1 - Z0 + 400), mat('#E9E8F0'));
  ground.rotation.x = -Math.PI / 2;
  ground.position.set((X0 + X1) / 2, 0, (Z0 + Z1) / 2);
  ground.receiveShadow = true;
  scene.add(ground);

  // Coast & Bay of Bengal Sea
  const coastXY = COAST.map(([a, b]) => G(a, b));
  function coastX(z) {
    for (let i = 0; i < coastXY.length - 1; i++) {
      const a = coastXY[i], b = coastXY[i + 1];
      if (z >= a.z && z <= b.z) {
        const f = (z - a.z) / (b.z - a.z);
        return a.x + (b.x - a.x) * f;
      }
    }
    return z < coastXY[0].z ? coastXY[0].x : coastXY[coastXY.length - 1].x;
  }

  {
    const sh = new THREE.Shape();
    sh.moveTo(coastXY[0].x, -(coastXY[0].z - 300));
    coastXY.forEach(p => sh.lineTo(p.x, -p.z));
    sh.lineTo(coastXY[coastXY.length - 1].x, -(coastXY[coastXY.length - 1].z + 300));
    sh.lineTo(X1 + 400, -(Z1 + 300));
    sh.lineTo(X1 + 400, -(Z0 - 300));
    const sea = new THREE.Mesh(new THREE.ShapeGeometry(sh), mat('#CFE0EC'));
    sea.rotation.x = -Math.PI / 2;
    sea.position.y = 0.02;
    sea.receiveShadow = true;
    scene.add(sea);

    const cp = buildPath(COAST, 6, 0);
    const sand = new THREE.Mesh(ribbonGeo(cp, 0, 1.4, 0.03, 0, null, 1.5), mat('#EFE5D2', { side: THREE.DoubleSide }));
    sand.receiveShadow = true;
    scene.add(sand);
  }

  const riverPaths = RIVERS.map(r => {
    const p = buildPath(r.pts, 8, 0);
    const m = new THREE.Mesh(ribbonGeo(p, -r.w, r.w, 0.035, 0, null, 1.0), mat('#CFE0EC', { side: THREE.DoubleSide }));
    m.receiveShadow = true;
    scene.add(m);
    return p;
  });

  // ---------- metro viaducts & tracks ----------
  const CAR_L = 0.92, CARS = 4, TRAIN_L = CAR_L * CARS, HALF = TRAIN_L / 2, TRACK_O = 0.42, CAP = 1276;
  const VMAX = 0.18, ACC = 0.011, DEC = 0.012;
  const lineGroups = [];

  LINES.forEach((ln, li) => {
    ln.idx = li;
    if (ln.afterWaypoints) {
      const coords = [], stIdx = [];
      ln.st.forEach((s, si) => {
        stIdx.push(coords.length);
        coords.push([s[1], s[2]]);
        if (ln.afterWaypoints[si]) ln.afterWaypoints[si].forEach(wp => coords.push(wp));
      });
      ln.path = buildPath(coords, 12, 5);
      ln.path.D = stIdx.map(idx => ln.path.D[idx]);
    } else {
      ln.path = buildPath(ln.st.map(s => [s[1], s[2]]), 12, 5);
    }
    ln.n = ln.st.length;
    ln.names = ln.st.map(s => s[0]);
    ln.w = ln.st.map(s => s[3]);

    const grp = new THREE.Group();
    scene.add(grp);
    lineGroups.push(grp);

    const y = ln.deckY, P = ln.path;
    const deck = new THREE.Mesh(ribbonGeo(P, -0.82, 0.82, y, 0.16, null, 0.6), mat('#F1F1F6', { side: THREE.DoubleSide }));
    deck.castShadow = deck.receiveShadow = true;
    grp.add(deck);

    const lc = new THREE.Color(ln.color);
    for (const s of [-1, 1]) {
      const st = new THREE.Mesh(ribbonGeo(P, s * TRACK_O - 0.08, s * TRACK_O + 0.08, y + 0.006, 0, null, 0.6), new THREE.MeshBasicMaterial({ color: lc, side: THREE.DoubleSide }));
      grp.add(st);
    }

    // Concrete pillars
    const pil = [];
    for (let d = 2; d < P.L - 2; d += 2.6) {
      if (P.D.some(D => Math.abs(D - d) < 2.4)) continue;
      pil.push(d);
    }
    const pm = new THREE.InstancedMesh(new THREE.BoxGeometry(0.34, 1, 0.34).translate(0, 0.5, 0), mat('#DCDBE6'), pil.length);
    pil.forEach((d, i) => {
      const s = pathAt(P, d);
      setInst(pm, i, s.x, 0, s.z, Math.atan2(-s.tz, s.tx), 1, y - 0.16, 1);
    });
    pm.castShadow = true;
    pm.receiveShadow = true;
    grp.add(pm);
  });

  // ---------- stations & picking ----------
  const STATIONS = new Map();
  const pickables = [];
  const stMats = {
    conc: mat('#FAFAFD'),
    plat: mat('#F2F1F7'),
    yellow: new THREE.MeshBasicMaterial({ color: '#F2C94C' }),
    canopy: mat('#FFFFFF')
  };

  LINES.forEach(ln => {
    const stripeM = new THREE.MeshBasicMaterial({ color: ln.color });
    ln.frames = [];
    ln.st.forEach((s, si) => {
      const f = pathAt(ln.path, ln.path.D[si]);
      const th = Math.atan2(-f.tz, f.tx);
      const y = ln.deckY;
      ln.frames[si] = f;

      const g = new THREE.Group();
      g.position.set(f.x, 0, f.z);
      g.rotation.y = th;

      const key = s[0];
      const add = (geo, m, px, py, pz, cast = true) => {
        const me = new THREE.Mesh(geo, m);
        me.position.set(px, py, pz);
        me.castShadow = cast;
        me.receiveShadow = true;
        me.userData.key = key;
        g.add(me);
        return me;
      };

      // Base concourse box
      pickables.push(add(new THREE.BoxGeometry(3.6, y - 0.18, 2.7), stMats.conc, 0, (y - 0.18) / 2, 0));
      add(new THREE.BoxGeometry(3.64, 0.1, 2.74), stripeM, 0, y - 0.32, 0, false);

      // Platforms on both sides
      for (const sd of [-1, 1]) {
        pickables.push(add(new THREE.BoxGeometry(4.6, 0.3, 0.56), stMats.plat, 0, y + 0.03, sd * 1.0));
        add(new THREE.BoxGeometry(4.6, 0.012, 0.06), stMats.yellow, 0, y + 0.185, sd * 0.76, false);
        add(new THREE.BoxGeometry(4.8, 0.05, 0.42), stMats.canopy, 0, y + 1.0, sd * 1.12);
        add(new THREE.BoxGeometry(4.8, 0.09, 0.03), stripeM, 0, y + 0.96, sd * 1.33, false);
        for (const px of [-2.1, 0, 2.1]) {
          add(new THREE.BoxGeometry(0.06, 0.82, 0.06), stMats.canopy, px, y + 0.59, sd * 1.25);
        }
      }

      lineGroups[ln.idx].add(g);

      let S = STATIONS.get(key);
      if (!S) {
        S = { key, name: key, lines: [], x: f.x, z: f.z, w: s[3], entries: 0, exits: 0, maxY: y };
        STATIONS.set(key, S);
      }
      S.lines.push({ li: ln.idx, si });
      S.maxY = Math.max(S.maxY, y);
    });
  });

  // ---------- procedural city generation ----------
  const CELL = 2.6;
  const blocked = new Set(), parkCells = new Set();
  const ck = (ix, iz) => ix + ',' + iz;
  const mark = (x, z, r, set = blocked) => {
    const ix = Math.round(x / CELL), iz = Math.round(z / CELL);
    for (let a = -r; a <= r; a++) {
      for (let b = -r; b <= r; b++) set.add(ck(ix + a, iz + b));
    }
  };

  // Keep PRNG sequence identical to the original Blue+Green city by marking city `blocked`
  // from Blue+Green+Rivers+original Phase 2 extents, then post-filtering buildings/trees
  // that collide with Yellow Line track or stations.
  LINES.slice(0, 2).forEach(ln => ln.path.pts.forEach(p => mark(p.x, p.z, 1)));
  STATIONS.forEach(S => {
    if (S.lines.some(l => l.li < 2)) mark(S.x, S.z, 2);
  });
  riverPaths.forEach((p, i) => {
    const r = RIVERS[i].w > 1.5 ? 1 : 0;
    for (let d = 0; d < p.L; d += 1) {
      const s = pathAt(p, d);
      mark(s.x, s.z, r);
    }
  });

  const p2paths = PHASE2.map(c => buildPath(c.pts, 8, 0));
  p2paths.forEach(p => {
    for (let d = 0; d < p.L; d += 1.2) {
      const s = pathAt(p, d);
      mark(s.x, s.z, 0);
    }
  });
  // Preserve original Line 4 Poonamallee–Vadapalani blocked marks for PRNG parity
  const origL4West = buildPath([
    [13.051, 80.212], [13.048, 80.198], [13.042, 80.185], [13.040, 80.172],
    [13.036, 80.157], [13.040, 80.135], [13.045, 80.112], [13.047, 80.095]
  ], 8, 0);
  for (let d = 0; d < origL4West.L; d += 1.2) {
    const s = pathAt(origL4West, d);
    mark(s.x, s.z, 0);
  }

  const yellowBlocked = new Set();
  LINES.slice(2).forEach(ln => {
    ln.path.pts.forEach(p => mark(p.x, p.z, 1, yellowBlocked));
    ln.frames.forEach(f => mark(f.x, f.z, 2, yellowBlocked));
  });

  const PARKS = [
    { name: 'Guindy National Park', lat: 13.003, lon: 80.232, rx: 10, rz: 9 },
    { name: 'IIT Madras', lat: 12.990, lon: 80.234, rx: 9, rz: 7 },
    { name: 'Theosophical Society', lat: 13.010, lon: 80.269, rx: 4, rz: 3.5 },
    { name: 'Tower Park', lat: 13.0875, lon: 80.2105, rx: 1.6, rz: 1.6 },
    { name: 'Semmozhi Poonga', lat: 13.0505, lon: 80.2510, rx: 1.4, rz: 1.2 }
  ];

  const parkM = mat('#D9E9DF');
  PARKS.forEach(pk => {
    const g = G(pk.lat, pk.lon);
    pk.x = g.x; pk.z = g.z;
    const m = new THREE.Mesh(new THREE.CircleGeometry(1, 40), parkM);
    m.rotation.x = -Math.PI / 2;
    m.scale.set(pk.rx, pk.rz, 1);
    m.position.set(g.x, 0.025, g.z);
    m.receiveShadow = true;
    scene.add(m);

    for (let ix = Math.floor((g.x - pk.rx) / CELL); ix <= Math.ceil((g.x + pk.rx) / CELL); ix++) {
      for (let iz = Math.floor((g.z - pk.rz) / CELL); iz <= Math.ceil((g.z + pk.rz) / CELL); iz++) {
        const dx = (ix * CELL - g.x) / pk.rx, dz = (iz * CELL - g.z) / pk.rz;
        if (dx * dx + dz * dz < 1) parkCells.add(ck(ix, iz));
      }
    }
  });

  // Airport field
  const AIR = (() => {
    const g = G(12.9905, 80.1640);
    return { x: g.x - 4, z: g.z + 2, w: 44, h: 22, rot: 0.33 };
  })();
  {
    const f = new THREE.Mesh(new THREE.PlaneGeometry(AIR.w, AIR.h), mat('#E3E5EA'));
    f.rotation.x = -Math.PI / 2;
    f.rotation.z = AIR.rot;
    f.position.set(AIR.x, 0.022, AIR.z);
    f.receiveShadow = true;
    scene.add(f);

    for (const [off, len] of [[-4, 40], [5, 30]]) {
      const r = new THREE.Mesh(new THREE.PlaneGeometry(len, 1.4), mat('#B9BCC8'));
      r.rotation.x = -Math.PI / 2;
      r.rotation.z = AIR.rot;
      r.position.set(AIR.x - Math.sin(AIR.rot) * off, 0.03, AIR.z - Math.cos(AIR.rot) * off);
      scene.add(r);
    }
  }

  const inAirport = (x, z) => {
    const dx = x - AIR.x, dz = z - AIR.z, c = Math.cos(AIR.rot), s = Math.sin(AIR.rot);
    const u = dx * c - dz * s, v = dx * s + dz * c;
    return Math.abs(u) < AIR.w / 2 + 1 && Math.abs(v) < AIR.h / 2 + 1;
  };

  const CENTER = G(13.045, 80.245);
  const BCOLORS = ['#F7F7FA', '#F7F7FA', '#EEECF5', '#EAE3D9', '#E3E8F2', '#F2EFF7', '#E8E2EE', '#F4F1EA'].map(c => new THREE.Color(c));
  const bList = [], tList = [];

  for (let ix = Math.floor(X0 / CELL); ix <= Math.ceil(X1 / CELL); ix++) {
    for (let iz = Math.floor(Z0 / CELL); iz <= Math.ceil(Z1 / CELL); iz++) {
      const x = ix * CELL, z = iz * CELL;
      const key = ck(ix, iz);
      if (x > coastX(z) - 1.6) continue;

      if (parkCells.has(key)) {
        if (rnd() < 0.85) tList.push([x + rr(-1, 1), z + rr(-1, 1), rr(0.8, 1.3)]);
        if (rnd() < 0.5) tList.push([x + rr(-1, 1), z + rr(-1, 1), rr(0.7, 1.1)]);
        continue;
      }
      if (blocked.has(key) || inAirport(x, z)) continue;

      // Arterial road avenues with trees
      if (((ix % 6) + 6) % 6 === 0 || ((iz % 6) + 6) % 6 === 0) {
        if (rnd() < 0.18) tList.push([x + rr(-0.6, 0.6), z + rr(-0.6, 0.6), rr(0.6, 0.9)]);
        continue;
      }

      const dist = Math.hypot(x - CENTER.x, z - CENTER.z);
      const dens = 0.92 - Math.min(0.55, dist / 320);
      if (rnd() > dens) {
        if (rnd() < 0.35) tList.push([x + rr(-0.8, 0.8), z + rr(-0.8, 0.8), rr(0.7, 1.1)]);
        continue;
      }

      const nb = rnd() < 0.35 ? 2 : 1;
      for (let k = 0; k < nb; k++) {
        const w = nb === 2 ? rr(0.7, 0.95) : rr(1.0, 1.75);
        const d = nb === 2 ? rr(0.8, 1.6) : rr(1.0, 1.75);
        const ox = nb === 2 ? (k ? 0.6 : -0.6) : rr(-0.2, 0.2);
        const tall = Math.exp(-dist / 90);
        let h = 0.25 + rnd() * (0.45 + 1.3 * tall);
        if (rnd() < 0.02 * tall + 0.002) h += rr(1.2, 2.6);
        bList.push([x + ox, z + rr(-0.2, 0.2), w, h, d, BCOLORS[(rnd() * BCOLORS.length) | 0]]);
      }
    }
  }

  const isYellowBlocked = (x, z) => yellowBlocked.has(ck(Math.round(x / CELL), Math.round(z / CELL)));
  const bKeep = bList.filter(b => !isYellowBlocked(b[0], b[1]));

  {
    const bm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), mat('#FFFFFF'), bKeep.length);
    bKeep.forEach((b, i) => {
      setInst(bm, i, b[0], 0, b[1], 0, b[2], b[3], b[4]);
      bm.setColorAt(i, b[5]);
    });
    bm.castShadow = bm.receiveShadow = true;
    scene.add(bm);

    const tg = new THREE.SphereGeometry(0.42, 10, 8).translate(0, 0.62, 0);
    const trk = new THREE.CylinderGeometry(0.05, 0.06, 0.3, 6).translate(0, 0.15, 0);
    const TC = ['#7CC6A0', '#6DBB95', '#8ACFAA', '#76BFA0'].map(c => new THREE.Color(c));
    const tColored = tList.map((t, i) => [t[0], t[1], t[2], TC[i % TC.length]]).filter(t => !isYellowBlocked(t[0], t[1]));
    const tm = new THREE.InstancedMesh(tg, mat('#FFFFFF'), tColored.length);
    const tt = new THREE.InstancedMesh(trk, mat('#BFAE9C'), tColored.length);

    tColored.forEach((t, i) => {
      setInst(tm, i, t[0], 0, t[1], 0, t[2], t[2], t[2]);
      setInst(tt, i, t[0], 0, t[1], 0, t[2], t[2], t[2]);
      tm.setColorAt(i, t[3]);
    });
    tm.castShadow = true;
    tt.castShadow = true;
    scene.add(tm);
    scene.add(tt);
  }

  // ---------- landmarks ----------
  // 1. Chennai Central Heritage Station Building (Red brick + clock tower + turrets)
  {
    const c = G(13.0838, 80.2772);
    const g = new THREE.Group();
    g.position.set(c.x, 0, c.z);
    g.rotation.y = 0.15;
    const brick = mat('#C9644D'), white = mat('#FAF6EF');
    const b = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.1, 1.6).translate(0, 0.55, 0), brick);
    b.castShadow = b.receiveShadow = true;
    b.userData.key = 'Chennai Central';
    pickables.push(b);
    g.add(b);

    const tw = new THREE.Mesh(new THREE.BoxGeometry(0.7, 3.2, 0.7).translate(0, 1.6, 0), brick);
    tw.castShadow = true;
    tw.userData.key = 'Chennai Central';
    pickables.push(tw);
    g.add(tw);

    const tc = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.8, 4).translate(0, 3.6, 0), white);
    tc.rotation.y = Math.PI / 4;
    tc.castShadow = true;
    g.add(tc);

    for (const sx of [-2, 2]) {
      const t = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.8, 0.45).translate(sx, 0.9, 0), brick);
      t.castShadow = true;
      g.add(t);
    }
    scene.add(g);

    // 2. Marina Lighthouse
    const lh = G(13.0398, 80.2815);
    const tower = new THREE.Group();
    tower.position.set(lh.x, 0, lh.z);
    for (let i = 0; i < 5; i++) {
      const s = new THREE.Mesh(
        new THREE.CylinderGeometry(0.34 - i * 0.02, 0.36 - i * 0.02, 0.7, 14).translate(0, 0.35 + i * 0.7, 0),
        mat(i % 2 ? '#FFFFFF' : '#E0524A')
      );
      s.castShadow = true;
      tower.add(s);
    }
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.4, 10).translate(0, 3.7, 0), new THREE.MeshBasicMaterial({ color: '#FFE08A' }));
    tower.add(lamp);
    scene.add(tower);

    // 3. Anna Nagar Tower
    const ant = G(13.0855, 80.2105);
    const antGroup = new THREE.Group();
    antGroup.position.set(ant.x, 0, ant.z);
    const antStem = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 3.2, 12).translate(0, 1.6, 0), mat('#E3E0DE'));
    antStem.castShadow = true;
    antStem.userData.key = 'Anna Nagar Tower';
    pickables.push(antStem);
    antGroup.add(antStem);

    const antDeck = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.65, 0.4, 16).translate(0, 3.0, 0), mat('#4F5366'));
    antDeck.castShadow = true;
    antGroup.add(antDeck);

    const antSpire = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.08, 1.2, 8).translate(0, 3.8, 0), mat('#FFFFFF'));
    antGroup.add(antSpire);
    scene.add(antGroup);

    // 4. Chennai International Airport Terminal
    const airTerm = G(12.9818, 80.1670);
    const airGroup = new THREE.Group();
    airGroup.position.set(airTerm.x, 0, airTerm.z);
    airGroup.rotation.y = AIR.rot;
    const airBox = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.6, 2.2).translate(0, 0.3, 0), mat('#FFFFFF'));
    airBox.castShadow = airBox.receiveShadow = true;
    airBox.userData.key = 'Chennai Airport';
    pickables.push(airBox);
    airGroup.add(airBox);

    const airCanopy = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.08, 1.6).translate(0, 0.7, 0.8), mat('#2F6BEB'));
    airCanopy.castShadow = true;
    airGroup.add(airCanopy);
    scene.add(airGroup);
  }

  // ---------- phase 2 corridors & construction cranes ----------
  const p2Group = new THREE.Group();
  scene.add(p2Group);
  const cranes = [];

  PHASE2.forEach((c, ci) => {
    const p = p2paths[ci];
    const ranges = [];
    for (let d = 0; d < p.L; d += 3.2) ranges.push([d, Math.min(p.L, d + 2)]);
    p2Group.add(new THREE.Mesh(
      ribbonGeo(p, -0.35, 0.35, 0.05, 0, ranges, 0.6),
      new THREE.MeshBasicMaterial({ color: c.color, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
    ));

    for (let d = 12; d < p.L - 6; d += 34) {
      const s = pathAt(p, d);
      cranes.push({ x: s.x - s.tz * 1.6, z: s.z + s.tx * 1.6, a: rnd() * 6.28, sp: rr(0.1, 0.25) * (rnd() < 0.5 ? -1 : 1) });
    }
    c.path = p;
    c.mid = pathAt(p, p.L * 0.42);
  });

  const craneMast = new THREE.InstancedMesh(new THREE.BoxGeometry(0.14, 1, 0.14).translate(0, 0.5, 0), mat('#F2B53A'), cranes.length);
  const craneJib = new THREE.InstancedMesh(new THREE.BoxGeometry(2.2, 0.1, 0.1).translate(0.6, 0, 0), mat('#F2B53A'), cranes.length);
  const craneBox = new THREE.InstancedMesh(new THREE.BoxGeometry(0.7, 0.35, 0.5).translate(0, 0.18, 0), mat('#C9CCD8'), cranes.length);
  cranes.forEach((k, i) => {
    setInst(craneMast, i, k.x, 0, k.z, 0, 1, 3.2, 1);
    setInst(craneBox, i, k.x + 0.7, 0, k.z + 0.3, 0.4);
  });
  [craneMast, craneJib, craneBox].forEach(m => {
    m.castShadow = true;
    p2Group.add(m);
  });

  // ---------- instanced trains ----------
  const MAXT = 64, MAXC = MAXT * CARS;
  const carBody = new THREE.InstancedMesh(new THREE.BoxGeometry(CAR_L - 0.05, 0.36, 0.5), mat('#FBFBFE'), MAXC);
  const carStripe = new THREE.InstancedMesh(new THREE.BoxGeometry(CAR_L - 0.04, 0.06, 0.51), new THREE.MeshBasicMaterial({ color: '#FFFFFF' }), MAXC);
  const carWin = new THREE.InstancedMesh(new THREE.BoxGeometry(CAR_L - 0.16, 0.1, 0.506), mat('#353B52'), MAXC);
  const carRoof = new THREE.InstancedMesh(new THREE.BoxGeometry(CAR_L - 0.2, 0.04, 0.34), mat('#DFE0EA'), MAXC);
  const doorLeaf = new THREE.InstancedMesh(new THREE.BoxGeometry(0.075, 0.24, 0.02), mat('#B8BED0'), MAXC * 4);
  const doorGlow = new THREE.InstancedMesh(new THREE.BoxGeometry(0.15, 0.23, 0.012), new THREE.MeshBasicMaterial({ color: '#FFE6A0' }), MAXC * 2);
  const cab = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.2, 0.4), new THREE.MeshBasicMaterial({ color: '#2A2F44' }), MAXT * 2);

  [carBody, carStripe, carWin, carRoof, doorLeaf, doorGlow, cab].forEach(m => {
    for (let i = 0; i < m.count; i++) setInst(m, i, 0, -50, 0, 0, 0, 0, 0);
    m.castShadow = m !== doorGlow;
    m.frustumCulled = false;
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(m);
  });
  for (let i = 0; i < MAXC; i++) carStripe.setColorAt(i, _c.set('#2F6BEB'));

  const carOwner = new Array(MAXC).fill(null);
  const freeSlots = [];
  for (let i = MAXT - 1; i >= 0; i--) freeSlots.push(i);

  // ---------- instanced passengers ----------
  const MAXP = 2600;
  const pBody = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.065, 0.085, 0.21, 7).translate(0, 0.105, 0), mat('#FFFFFF'), MAXP);
  const pHead = new THREE.InstancedMesh(new THREE.SphereGeometry(0.055, 8, 6).translate(0, 0.265, 0), mat('#4A372C'), MAXP);
  const SHIRTS = ['#E85D75', '#3D7BE8', '#F2B53A', '#25A38A', '#F4F4F8', '#8B5CF6', '#E0783F', '#6A7BA8', '#D94F8A', '#2E9E6B'].map(c => new THREE.Color(c));
  for (let i = 0; i < MAXP; i++) pBody.setColorAt(i, SHIRTS[i % SHIRTS.length]);

  [pBody, pHead].forEach(m => {
    for (let i = 0; i < MAXP; i++) setInst(m, i, 0, -50, 0, 0, 0, 0, 0);
    m.castShadow = true;
    m.frustumCulled = false;
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(m);
  });

  const px = new Float32Array(MAXP), py = new Float32Array(MAXP), pz = new Float32Array(MAXP);
  const pscale = new Float32Array(MAXP), pdelay = new Float32Array(MAXP), pspd = new Float32Array(MAXP);
  const pact = new Uint8Array(MAXP), pvan = new Uint8Array(MAXP), pphase = new Float32Array(MAXP);
  const ppath = new Array(MAXP), pwander = new Array(MAXP).fill(null);
  const freeP = [];
  for (let i = MAXP - 1; i >= 0; i--) freeP.push(i);

  function spawnP(x, y, z, path, vanish, delay = 0) {
    if (!freeP.length) return -1;
    const i = freeP.pop();
    px[i] = x; py[i] = y; pz[i] = z;
    ppath[i] = path || [];
    pvan[i] = vanish ? 1 : 0;
    pact[i] = 1;
    pscale[i] = 0.01;
    pdelay[i] = delay;
    pspd[i] = rr(0.42, 0.6);
    pphase[i] = rnd() * 6;
    pwander[i] = null;
    return i;
  }

  function freeAll() {
    for (let i = 0; i < MAXP; i++) {
      if (pact[i]) {
        pact[i] = 0;
        zeroP(i);
        freeP.push(i);
      }
    }
  }

  function zeroP(i) {
    const a = pBody.instanceMatrix.array, b = pHead.instanceMatrix.array;
    for (let k = 0; k < 16; k++) {
      a[i * 16 + k] = 0;
      b[i * 16 + k] = 0;
    }
  }

  // ---------- simulation state & timetable ----------
  const sim = {
    t: 0,
    trains: [],
    queues: null,
    next: null,
    waiting: null,
    dayEntries: 0,
    dayExits: 0,
    serial: LINES.map(() => 0)
  };

  LINES.forEach(ln => {
    ln.share = [];
    ln.afrac = [];
    const W = ln.w, n = ln.n;
    for (let s = 0; s < n; s++) {
      let up = 0, dn = 0;
      for (let k = s + 1; k < n; k++) up += W[k];
      for (let k = 0; k < s; k++) dn += W[k];
      ln.share[s] = [up / (up + dn), dn / (up + dn)];
      let ru = 0, rd = 0;
      for (let k = s; k < n; k++) ru += W[k];
      for (let k = 0; k <= s; k++) rd += W[k];
      ln.afrac[s] = [W[s] / ru, W[s] / rd];
    }
    ln.order = [[...Array(n).keys()], [...Array(n).keys()].reverse()];
  });

  const dirIdx = d => d > 0 ? 0 : 1;
  const stopP = (ln, dir, si) => dir > 0 ? ln.path.D[si] : ln.path.L - ln.path.D[si];

  function tod(h) {
    if (h < 5) return 0;
    if (h < 7) return 0.45;
    if (h < 8) return 0.95;
    if (h < 10.5) return 1.85;
    if (h < 16.5) return 1.0;
    if (h < 20) return 1.75;
    if (h < 22) return 0.8;
    if (h < 23) return 0.4;
    return 0;
  }

  function headway(h) {
    if (h < 8) return 10;
    if (h < 11) return 6;
    if (h < 17) return 8;
    if (h < 20) return 6;
    if (h < 22) return 9;
    return 14;
  }

  const SERVICE_START = 5 * 3600, LAST_DEP = 23 * 3600, BASE = 5.2;

  function resetSim(t) {
    sim.trains.forEach(tr => releaseTrain(tr));
    sim.trains = [];
    sim.t = t;
    sim.dayEntries = 0;
    sim.dayExits = 0;
    sim.serial = LINES.map(() => 0);
    sim.queues = LINES.map(() => [[], []]);
    sim.next = LINES.map(() => [SERVICE_START, SERVICE_START + 120]);
    sim.waiting = LINES.map(ln => ln.st.map(() => [0, 0]));
    STATIONS.forEach(S => { S.entries = 0; S.exits = 0; });
    events.length = 0;
  }

  function curStation(tr) {
    const ln = LINES[tr.li];
    return ln.order[dirIdx(tr.dir)][tr.stopIdx];
  }

  function spawnTrain(li, dir, visual) {
    if (!freeSlots.length) return;
    const ln = LINES[li];
    const di = dirIdx(dir);
    sim.serial[li] = (sim.serial[li] % 99) + 1;
    const tr = {
      id: ln.code + String(sim.serial[li]).padStart(2, '0'),
      li,
      dir,
      slot: freeSlots.pop(),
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
      doors: 0
    };
    tr.p = stopP(ln, dir, ln.order[di][0]);
    const q = sim.queues[li][di];
    tr.leader = q.length ? q[q.length - 1] : null;
    q.push(tr);

    for (let k = 0; k < CARS; k++) {
      carOwner[tr.slot * CARS + k] = tr;
      carStripe.setColorAt(tr.slot * CARS + k, _c.set(ln.color));
    }
    carStripe.instanceColor.needsUpdate = true;
    sim.trains.push(tr);
    exchange(tr, visual);
  }

  function releaseTrain(tr) {
    tr.state = 'gone';
    freeSlots.push(tr.slot);
    for (let k = 0; k < CARS; k++) {
      const c = tr.slot * CARS + k;
      carOwner[c] = null;
      [carBody, carStripe, carWin, carRoof].forEach(m => setInst(m, c, 0, -50, 0, 0, 0, 0, 0));
      for (let j = 0; j < 4; j++) setInst(doorLeaf, c * 4 + j, 0, -50, 0, 0, 0, 0, 0);
      for (let j = 0; j < 2; j++) setInst(doorGlow, c * 2 + j, 0, -50, 0, 0, 0, 0, 0);
    }
    setInst(cab, tr.slot * 2, 0, -50, 0, 0, 0, 0, 0);
    setInst(cab, tr.slot * 2 + 1, 0, -50, 0, 0, 0, 0, 0);
  }

  function exchange(tr, visual) {
    const ln = LINES[tr.li], di = dirIdx(tr.dir), s = curStation(tr);
    const last = tr.stopIdx === ln.n - 1;
    let off = 0;
    if (tr.stopIdx > 0) {
      off = last ? tr.onboard : Math.min(tr.onboard, Math.round(tr.onboard * ln.afrac[s][di] * rr(0.8, 1.2)));
    }
    tr.onboard -= off;
    const S = STATIONS.get(ln.names[s]);
    if (off > 0) {
      let xfer = 0;
      if (S.lines.length > 1) {
        xfer = Math.round(off * 0.35);
        const others = S.lines.filter(l => l.li !== tr.li);
        const each = xfer / others.length;
        for (const o of others) {
          const ol = LINES[o.li];
          sim.waiting[o.li][o.si][0] += each * ol.share[o.si][0];
          sim.waiting[o.li][o.si][1] += each * ol.share[o.si][1];
        }
      }
      S.exits += off - xfer;
      sim.dayExits += off - xfer;
    }
    let on = 0;
    if (!last) {
      const w = sim.waiting[tr.li][s][di];
      on = Math.min(Math.floor(w), (ln.cap || CAP) - tr.onboard);
      sim.waiting[tr.li][s][di] -= on;
      tr.onboard += on;
    }
    tr.lastAlight = off;
    tr.lastBoard = on;
    tr.visDone = false;
    tr.dwell = last ? 30 : clamp(22 + (off + on) / 22, 22, 50);
    tr.dwellT = 0;

    if (visual && (off > 0 || on > 0) && (tr === followTrain || Math.random() < 0.18)) {
      pushEvent(tr, s, off, on);
    }
  }

  function step(dt, visual) {
    sim.t += dt;
    const h = sim.t / 3600;

    // Gate passenger arrivals
    const f = tod(h) * BASE / 60 * dt;
    if (f > 0) {
      LINES.forEach((ln, li) => ln.st.forEach((s, si) => {
        const add = f * ln.w[si] * (0.75 + Math.random() * 0.5);
        sim.waiting[li][si][0] += add * ln.share[si][0];
        sim.waiting[li][si][1] += add * ln.share[si][1];
        const S = STATIONS.get(s[0]);
        S.entries += add;
        sim.dayEntries += add;
      }));
    }

    // Terminal dispatches
    for (let li = 0; li < LINES.length; li++) {
      for (let di = 0; di < 2; di++) {
        if (sim.t >= sim.next[li][di]) {
          if (sim.t <= LAST_DEP) {
            spawnTrain(li, di === 0 ? 1 : -1, visual);
            sim.next[li][di] += headway(h) * 60;
          } else {
            sim.next[li][di] = Infinity;
          }
        }
      }
    }

    // Train motion & physics
    for (const tr of sim.trains) {
      if (tr.state === 'gone') continue;
      const ln = LINES[tr.li], di = dirIdx(tr.dir);
      if (tr.state === 'dwell') {
        tr.dwellT += dt;
        if (visual && !tr.visDone && tr.dwellT >= 1.4) {
          tr.visDone = true;
          visualExchange(tr);
        }
        if (tr.dwellT >= tr.dwell) {
          if (tr.stopIdx >= ln.n - 1) {
            tr.state = 'done';
            continue;
          }
          tr.stopIdx++;
          tr.state = 'run';
        }
      } else if (tr.state === 'run') {
        const ps = stopP(ln, tr.dir, ln.order[di][tr.stopIdx]);
        const dist = ps - tr.p;
        let vt = Math.min(VMAX, Math.sqrt(2 * DEC * Math.max(0, dist)));
        if (tr.leader && tr.leader.state !== 'gone' && tr.leader.state !== 'done') {
          const gap = tr.leader.p - tr.p - TRAIN_L - 4;
          vt = Math.min(vt, Math.sqrt(2 * DEC * Math.max(0, gap)));
        }
        tr.v = tr.v < vt ? Math.min(vt, tr.v + ACC * dt) : vt;
        const mv = tr.v * dt;
        if (dist <= Math.max(mv, 0.015)) {
          tr.p = ps;
          tr.v = 0;
          tr.state = 'dwell';
          exchange(tr, visual);
        } else {
          tr.p += mv;
        }
      }
    }

    // Terminated trains cleanup
    for (const tr of sim.trains) {
      if (tr.state === 'done') {
        releaseTrain(tr);
        const q = sim.queues[tr.li][dirIdx(tr.dir)];
        const k = q.indexOf(tr);
        if (k >= 0) q.splice(k, 1);
        if (followTrain === tr && !rider) setFollow(null);
      }
    }
    if (sim.trains.some(t => t.state === 'gone')) {
      sim.trains = sim.trains.filter(t => t.state !== 'gone');
    }

    if (visual) riderStep();
    if (sim.t >= 86400) resetSim(sim.t - 86400);
  }

  // ---------- train visual representation ----------
  function carPose(tr, k) {
    const ln = LINES[tr.li];
    const pk = tr.p + HALF - CAR_L * (k + 0.5);
    const d = tr.dir > 0 ? pk : ln.path.L - pk;
    const s = pathAt(ln.path, d);
    const tx = s.tx * tr.dir, tz = s.tz * tr.dir;
    const side = tr.dir > 0 ? 1 : -1;
    const x = s.x + (-s.tz) * side * TRACK_O, z = s.z + (s.tx) * side * TRACK_O;
    return { x, z, th: Math.atan2(-tz, tx), y: ln.deckY + 0.22 };
  }

  function doorWorld(pose, lx, lz) {
    const c = Math.cos(pose.th), s = Math.sin(pose.th);
    return { x: pose.x + lx * c + lz * s, z: pose.z - lx * s + lz * c };
  }

  function doorOpen(tr) {
    if (tr.state !== 'dwell') return 0;
    const t = tr.dwellT, e = tr.dwell;
    if (t < 1.2) return 0;
    if (t < 2.2) return t - 1.2;
    if (t > e - 3) return clamp((e - 2 - t), 0, 1);
    return 1;
  }

  function updateTrainVisuals() {
    for (const tr of sim.trains) {
      if (tr.state === 'gone') continue;
      const open = doorOpen(tr);
      tr.doors = open;
      const hidden = !lineGroups[tr.li].visible;

      for (let k = 0; k < CARS; k++) {
        const c = tr.slot * CARS + k, P = carPose(tr, k);
        if (hidden) {
          [carBody, carStripe, carWin, carRoof].forEach(m => setInst(m, c, 0, -50, 0, 0, 0, 0, 0));
          for (let j = 0; j < 4; j++) setInst(doorLeaf, c * 4 + j, 0, -50, 0, 0, 0, 0, 0);
          for (let j = 0; j < 2; j++) setInst(doorGlow, c * 2 + j, 0, -50, 0, 0, 0, 0, 0);
          if (k === 0 || k === CARS - 1) setInst(cab, tr.slot * 2 + (k ? 1 : 0), 0, -50, 0, 0, 0, 0, 0);
          continue;
        }

        setInst(carBody, c, P.x, P.y, P.z, P.th);
        setInst(carStripe, c, P.x, P.y - 0.06, P.z, P.th);
        setInst(carWin, c, P.x, P.y + 0.07, P.z, P.th);
        setInst(carRoof, c, P.x, P.y + 0.19, P.z, P.th);

        for (let j = 0; j < 2; j++) {
          const lx = j ? 0.2 : -0.2;
          for (let s = 0; s < 2; s++) {
            const ox = lx + (s ? 1 : -1) * (0.038 + 0.075 * open);
            const w = doorWorld(P, ox, 0.258);
            setInst(doorLeaf, c * 4 + j * 2 + s, w.x, P.y - 0.01, w.z, P.th);
          }
          const g = doorWorld(P, lx, 0.252);
          if (open > 0.05) setInst(doorGlow, c * 2 + j, g.x, P.y - 0.01, g.z, P.th, open, 1, 1);
          else setInst(doorGlow, c * 2 + j, 0, -50, 0, 0, 0, 0, 0);
        }

        if (k === 0 || k === CARS - 1) {
          const w = doorWorld(P, (k === 0 ? 1 : -1) * (CAR_L / 2 - 0.04), 0);
          setInst(cab, tr.slot * 2 + (k ? 1 : 0), w.x, P.y + 0.06, w.z, P.th);
        }
      }
    }
    [carBody, carStripe, carWin, carRoof, doorLeaf, doorGlow, cab].forEach(m => m.instanceMatrix.needsUpdate = true);
  }

  // ---------- station figures & animated passengers ----------
  function platPoint(li, si, di, along, lat) {
    const ln = LINES[li], f = ln.frames[si], side = di === 0 ? 1 : -1;
    const nx = -f.tz, nz = f.tx;
    return [f.x + f.tx * along + nx * side * lat, ln.deckY + 0.18, f.z + f.tz * along + nz * side * lat];
  }

  function groundPoint(li, si, di, along, lat) {
    const p = platPoint(li, si, di, along, lat);
    p[1] = 0.04;
    return p;
  }

  const figs = LINES.map(ln => ln.st.map(() => [[], []]));

  function arrivePath(li, si, di) {
    const end = Math.random() < 0.5 ? -1 : 1;
    const tgt = platPoint(li, si, di, rr(-2, 2), rr(0.88, 1.18));
    return {
      start: groundPoint(li, si, di, end * rr(3.5, 6), rr(1.4, 4)),
      path: [groundPoint(li, si, di, end * 3.2, 1.5), platPoint(li, si, di, end * 2.2, 1.0), tgt]
    };
  }

  function leavePath(li, si, di) {
    const end = Math.random() < 0.5 ? -1 : 1;
    return [
      platPoint(li, si, di, end * 2.2, 1.0),
      groundPoint(li, si, di, end * 3.2, 1.6),
      groundPoint(li, si, di, end * rr(4, 8), rr(-5, 6))
    ];
  }

  function reconcileFigs() {
    LINES.forEach((ln, li) => {
      if (!lineGroups[li].visible) return;
      ln.st.forEach((s, si) => {
        for (let di = 0; di < 2; di++) {
          const list = figs[li][si][di];
          const want = Math.min(12, Math.ceil(sim.waiting[li][si][di] / 7));
          if (list.length < want) {
            const a = arrivePath(li, si, di);
            const id = spawnP(a.start[0], a.start[1], a.start[2], a.path, false);
            if (id >= 0) list.push(id);
          } else if (list.length > want + 3) {
            const id = list.shift();
            ppath[id] = leavePath(li, si, di);
            pvan[id] = 1;
          }
        }
      });
    });
  }

  function visualExchange(tr) {
    const ln = LINES[tr.li], si = curStation(tr), di = dirIdx(tr.dir);
    const doors = [];
    for (let k = 0; k < CARS; k++) {
      const P = carPose(tr, k);
      for (const lx of [-0.2, 0.2]) {
        const w = doorWorld(P, lx, 0.3);
        doors.push([w.x, ln.deckY + 0.18, w.z]);
      }
    }

    const list = figs[tr.li][si][di];
    const nb = Math.min(list.length, Math.ceil(tr.lastBoard / 6));
    for (let k = 0; k < nb; k++) {
      const id = list.pop();
      let best = doors[0], bd = 1e9;
      for (const d of doors) {
        const q = (d[0] - px[id]) ** 2 + (d[2] - pz[id]) ** 2;
        if (q < bd) { bd = q; best = d; }
      }
      ppath[id] = [[best[0] + rr(-0.04, 0.04), best[1], best[2] + rr(-0.04, 0.04)]];
      pvan[id] = 1;
      pdelay[id] = rr(0, 0.8);
    }

    const na = Math.min(16, Math.ceil(tr.lastAlight / 6));
    for (let k = 0; k < na; k++) {
      const d = doors[(Math.random() * doors.length) | 0];
      spawnP(d[0], d[1], d[2], leavePath(tr.li, si, di), true, k * 0.12);
    }
  }

  const walkers = [];
  function seedWalkers() {
    STATIONS.forEach(S => {
      for (let k = 0; k < 4; k++) {
        const id = spawnP(S.x + rr(-5, 5), 0.04, S.z + rr(-5, 5), [], false);
        if (id >= 0) {
          pwander[id] = S;
          walkers.push(id);
        }
      }
    });
  }

  function updatePeople(vdt, time) {
    const A = pBody.instanceMatrix.array, B = pHead.instanceMatrix.array;
    for (let i = 0; i < MAXP; i++) {
      if (!pact[i]) continue;
      let moving = false;
      if (pdelay[i] > 0) {
        pdelay[i] -= vdt;
      } else if (ppath[i].length) {
        const t = ppath[i][0];
        const dx = t[0] - px[i], dy = t[1] - py[i], dz = t[2] - pz[i];
        const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
        const m = pspd[i] * vdt;
        if (d <= m) {
          px[i] = t[0]; py[i] = t[1]; pz[i] = t[2];
          ppath[i].shift();
        } else {
          px[i] += dx / d * m; py[i] += dy / d * m; pz[i] += dz / d * m;
          moving = true;
        }
      } else if (pwander[i]) {
        const S = pwander[i];
        ppath[i] = [[S.x + rr(-6, 6), 0.04, S.z + rr(-6, 6)]];
        pdelay[i] = rr(0.5, 3);
      } else if (pvan[i]) {
        pscale[i] -= vdt * 3;
        if (pscale[i] <= 0) {
          pact[i] = 0;
          zeroP(i);
          freeP.push(i);
          continue;
        }
      }

      if (!pvan[i] || ppath[i].length) pscale[i] = Math.min(1, pscale[i] + vdt * 3);
      const s = pscale[i];
      const bob = moving ? Math.abs(Math.sin(time * 11 + pphase[i])) * 0.025 : 0;
      const o = i * 16;
      A[o] = s; A[o + 5] = s; A[o + 10] = s; A[o + 12] = px[i]; A[o + 13] = py[i] + bob; A[o + 14] = pz[i]; A[o + 15] = 1;
      B[o] = s; B[o + 5] = s; B[o + 10] = s; B[o + 12] = px[i]; B[o + 13] = py[i] + bob; B[o + 14] = pz[i]; B[o + 15] = 1;
    }
    pBody.instanceMatrix.needsUpdate = true;
    pHead.instanceMatrix.needsUpdate = true;
  }

  // ---------- camera controls & picking ----------
  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.12;
  controls.screenSpacePanning = false;
  controls.minZoom = 0.28;
  controls.maxZoom = 9;
  controls.minPolarAngle = 0.35;
  controls.maxPolarAngle = 1.12;
  controls.mouseButtons = { LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.ROTATE };
  controls.touches = { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_ROTATE };

  const start = G(13.068, 80.262);
  controls.target.set(start.x, 0, start.z);
  camera.position.set(start.x + 120, 125, start.z + 120);
  camera.zoom = 2.4;
  camera.updateProjectionMatrix();

  function resize() {
    const w = window.innerWidth, h = window.innerHeight, a = w / h;
    renderer.setSize(w, h, false);
    camera.left = -VIEW * a / 2;
    camera.right = VIEW * a / 2;
    camera.top = VIEW / 2;
    camera.bottom = -VIEW / 2;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  let followTrain = null;
  function setFollow(tr) {
    followTrain = tr;
    $('#follow').hidden = !tr;
    if (tr) updateFollowPill();
  }

  $('#unfollow').onclick = () => {
    if (rider) {
      rider = null;
      riderMesh.visible = false;
      youLabel.hidden = true;
    }
    setFollow(null);
  };

  // Recenter / Reset View button
  const recenterBtn = $('#recenterBtn');
  if (recenterBtn) {
    recenterBtn.onclick = () => {
      focusOn(start.x, start.z, 2.4);
      setFollow(null);
    };
  }

  // Picking via pointer events
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let down = null;

  canvas.addEventListener('pointerdown', e => {
    down = { x: e.clientX, y: e.clientY, moved: false };
  });

  canvas.addEventListener('pointermove', e => {
    if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) {
      down.moved = true;
      if (followTrain && !rider && (e.buttons & 1)) setFollow(null);
    }
  });

  canvas.addEventListener('pointerup', e => {
    if (!down || down.moved) { down = null; return; }
    down = null;

    const r = canvas.getBoundingClientRect();
    ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    ray.setFromCamera(ndc, camera);

    const hitT = ray.intersectObject(carBody)[0];
    const hitS = ray.intersectObjects(pickables, false).filter(h => h.object.parent.parent.visible || h.object.parent.visible)[0];

    if (hitT && (!hitS || hitT.distance < hitS.distance) && carOwner[hitT.instanceId]) {
      setFollow(carOwner[hitT.instanceId]);
      return;
    }
    if (hitS && hitS.object.userData && hitS.object.userData.key) {
      selectStation(hitS.object.userData.key);
    }
  });

  // ---------- DOM labels projection ----------
  const labelsEl = $('#labels');
  const _v = new THREE.Vector3();

  STATIONS.forEach(S => {
    const b = document.createElement('button');
    b.className = 'slabel';
    b.type = 'button';
    const lines = S.lines.map(l => LINES[l.li]);
    const dotBg = lines.length > 1
      ? `linear-gradient(135deg, ${lines[0].color} 50%, ${lines[1].color} 50%)`
      : lines[0].color;
    b.innerHTML = `<span class="dot" style="background:${dotBg}"></span><span class="nm">${esc(S.name)}</span><span class="ct">0</span>`;
    b.onclick = () => selectStation(S.key);
    labelsEl.appendChild(b);
    S.el = b;
    S.ct = b.querySelector('.ct');
  });

  const LMS = [
    { t: 'Bay of Bengal', lat: 13.06, lon: 80.315, cls: 'lm sea' },
    { t: 'Marina Beach', lat: 13.050, lon: 80.2855, cls: 'lm' },
    { t: 'Adyar River', lat: 13.0155, lon: 80.255, cls: 'lm' },
    { t: 'Cooum River', lat: 13.0745, lon: 80.262, cls: 'lm' },
    { t: 'Guindy National Park', lat: 13.003, lon: 80.232, cls: 'lm' },
    { t: 'IIT Madras', lat: 12.990, lon: 80.234, cls: 'lm' },
    { t: 'Chennai Airport · MAA', lat: 12.992, lon: 80.155, cls: 'lm' },
    { t: 'Central Railway Station', lat: 13.0850, lon: 80.2790, cls: 'lm' },
    { t: 'Marina Lighthouse', lat: 13.0405, lon: 80.2832, cls: 'lm' }
  ].map(l => {
    const e = document.createElement('div');
    e.className = l.cls;
    e.textContent = l.t;
    labelsEl.appendChild(e);
    const g = G(l.lat, l.lon);
    return { el: e, x: g.x, z: g.z, y: l.cls.includes('sea') ? 0 : 0.6 };
  });

  const P2L = PHASE2.map(c => {
    const e = document.createElement('div');
    e.className = 'p2';
    e.style.background = c.color;
    e.textContent = `${c.name} · ${c.span} · under construction`;
    labelsEl.appendChild(e);
    return { el: e, x: c.mid.x, z: c.mid.z, y: 0.4 };
  });

  const youLabel = document.createElement('div');
  youLabel.className = 'you';
  youLabel.textContent = 'YOU';
  youLabel.hidden = true;
  labelsEl.appendChild(youLabel);

  let selKey = null;

  function place(el, x, y, z, W, H) {
    _v.set(x, y, z).project(camera);
    if (_v.x < -1.1 || _v.x > 1.1 || _v.y < -1.1 || _v.y > 1.1) {
      el.style.visibility = 'hidden';
      return false;
    }
    el.style.visibility = 'visible';
    el.style.transform = `translate(${((_v.x + 1) / 2 * W).toFixed(1)}px,${((1 - _v.y) / 2 * H).toFixed(1)}px) translate(-50%,-100%)`;
    return true;
  }

  function updateLabels() {
    const W = window.innerWidth, H = window.innerHeight, z = camera.zoom;
    STATIONS.forEach(S => {
      const vis = S.lines.some(l => lineGroups[l.li].visible) && (z > 1.25 || S.w >= 1.8 || S.key === selKey);
      if (!vis) {
        S.el.style.visibility = 'hidden';
        return;
      }
      place(S.el, S.x, S.maxY + 1.35, S.z, W, H);
    });

    LMS.forEach(l => {
      if (z < 0.7 && !l.el.classList.contains('sea')) {
        l.el.style.visibility = 'hidden';
        return;
      }
      place(l.el, l.x, l.y, l.z, W, H);
    });

    P2L.forEach(l => {
      if (!p2Group.visible) {
        l.el.style.visibility = 'hidden';
        return;
      }
      place(l.el, l.x, l.y, l.z, W, H);
    });

    if (rider) {
      const p = riderPos();
      youLabel.hidden = false;
      place(youLabel, p[0], p[1] + 0.9, p[2], W, H);
    }
  }

  // ---------- rider mode (interactive "Ride this trip") ----------
  const riderMesh = new THREE.Group();
  {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.24, 10).translate(0, 0.12, 0), mat('#F2B53A'));
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8).translate(0, 0.31, 0), mat('#4A372C'));
    const r = new THREE.Mesh(new THREE.RingGeometry(0.22, 0.3, 24), new THREE.MeshBasicMaterial({ color: '#F2B53A', side: THREE.DoubleSide }));
    r.rotation.x = -Math.PI / 2;
    r.position.y = 0.01;
    b.castShadow = true;
    riderMesh.add(b, h, r);
    riderMesh.visible = false;
    scene.add(riderMesh);
  }

  let rider = null;

  function riderPos() {
    if (rider.state === 'ride' && rider.train) {
      const P = carPose(rider.train, 1);
      return [P.x, P.y + 0.2, P.z];
    }
    return rider.spot;
  }

  function startRide(plan) {
    const leg = plan.legs[0];
    rider = {
      plan,
      leg: 0,
      state: 'wait',
      train: null,
      t0: sim.t,
      spot: platPoint(leg.li, leg.from, dirIdx(leg.dir), rr(-1.2, 1.2), 1.0)
    };
    riderMesh.visible = true;
    riderMesh.position.set(...rider.spot);
    const S = LINES[leg.li].frames[leg.from];
    focusOn(S.x, S.z, 3.2);
    setFollow(null);
    toast(`Waiting at <b>${esc(LINES[leg.li].names[leg.from])}</b> for the next ${esc(LINES[leg.li].name)} train towards ${esc(dirName(leg.li, leg.dir))}.`);
  }

  function riderStep() {
    if (!rider) return;
    const leg = rider.plan.legs[rider.leg];
    if (rider.state === 'wait') {
      const tr = sim.trains.find(t => t.li === leg.li && t.dir === leg.dir && t.state === 'dwell' && curStation(t) === leg.from && t.dwellT > 1.5 && t.dwellT < t.dwell - 2.5 && t.stopIdx < LINES[t.li].n - 1);
      if (tr) {
        rider.state = 'ride';
        rider.train = tr;
        riderMesh.visible = false;
        setFollow(tr);
      }
    } else if (rider.state === 'ride') {
      const tr = rider.train;
      if (tr.state === 'gone') {
        rider.state = 'wait';
        riderMesh.visible = true;
        return;
      }
      if (tr.state === 'dwell' && curStation(tr) === leg.to && tr.dwellT > 1.5) {
        rider.leg++;
        if (rider.leg >= rider.plan.legs.length) {
          const mins = Math.round((sim.t - rider.t0) / 60);
          toast(`Arrived at <b>${esc(rider.plan.toName)}</b> in ${mins} min · fare ₹${rider.plan.fare}`);
          rider = null;
          riderMesh.visible = false;
          youLabel.hidden = true;
          setFollow(null);
          return;
        }
        const nl = rider.plan.legs[rider.leg];
        rider.state = 'wait';
        rider.train = null;
        rider.spot = platPoint(nl.li, nl.from, dirIdx(nl.dir), rr(-1.2, 1.2), 1.0);
        riderMesh.visible = true;
        riderMesh.position.set(...rider.spot);
        setFollow(null);
        toast(`Change at <b>${esc(LINES[nl.li].names[nl.from])}</b> to the ${esc(LINES[nl.li].name)} towards ${esc(dirName(nl.li, nl.dir))}.`);
      }
    }
  }

  let focusAnim = null;
  function focusOn(x, z, zoom) {
    focusAnim = { x, z, zoom };
  }

  // ---------- trip route planner ----------
  const KEYS = [...STATIONS.keys()];
  const dirName = (li, dir) => dir > 0 ? LINES[li].names[LINES[li].n - 1] : LINES[li].names[0];

  function fareFor(km) {
    if (km <= 2) return 10;
    if (km <= 5) return 20;
    if (km <= 12) return 30;
    if (km <= 21) return 40;
    return 50;
  }

  const INTERCHANGES = [...STATIONS.values()].filter(S => S.lines.length > 1);

  function plan(fromKey, toKey) {
    if (fromKey === toKey) return null;
    const A = STATIONS.get(fromKey), B = STATIONS.get(toKey);
    if (!A || !B) return null;

    const legOf = (li, a, b) => ({
      li,
      from: a,
      to: b,
      dir: b > a ? 1 : -1,
      stops: Math.abs(b - a),
      km: Math.abs(LINES[li].path.D[b] - LINES[li].path.D[a]) / 10
    });

    const queue = [];
    const seen = new Map();
    for (const a of A.lines) {
      queue.push({ key: fromKey, li: a.li, si: a.si, legs: [], c: 0, km: 0, usedLines: new Set([a.li]) });
      seen.set(`${fromKey}:${a.li}`, { c: 0, km: 0 });
    }

    let best = null;
    const better = (c1, km1, c2, km2) => c1 < c2 || (c1 === c2 && km1 < km2 - 1e-9);
    while (queue.length) {
      queue.sort((u, v) => u.c - v.c || u.km - v.km);
      const cur = queue.shift();
      if (best && cur.c > best.c) break;

      const bOnLine = B.lines.find(l => l.li === cur.li);
      if (bOnLine && bOnLine.si !== cur.si) {
        const L = legOf(cur.li, cur.si, bOnLine.si);
        const c = cur.c + L.stops;
        const km = cur.km + L.km;
        if (!best || better(c, km, best.c, best.km)) {
          best = { legs: [...cur.legs, L], c, km };
        }
      }

      for (const X of INTERCHANGES) {
        if (X.key === cur.key) continue;
        const xCur = X.lines.find(l => l.li === cur.li);
        if (!xCur || xCur.si === cur.si) continue;
        const L = legOf(cur.li, cur.si, xCur.si);
        for (const xNext of X.lines) {
          if (cur.usedLines.has(xNext.li)) continue;
          const nc = cur.c + L.stops + 3;
          const nkm = cur.km + L.km;
          if (best && nc > best.c) continue;
          const sk = `${X.key}:${xNext.li}`;
          const prev = seen.get(sk);
          if (prev && !better(nc, nkm, prev.c, prev.km)) continue;
          seen.set(sk, { c: nc, km: nkm });
          const usedLines = new Set(cur.usedLines);
          usedLines.add(xNext.li);
          queue.push({ key: X.key, li: xNext.li, si: xNext.si, legs: [...cur.legs, L], c: nc, km: nkm, usedLines });
        }
      }
    }

    if (!best) return null;
    const km = best.legs.reduce((s, l) => s + l.km, 0);
    const stops = best.legs.reduce((s, l) => s + l.stops, 0);
    const mins = Math.round(best.legs.reduce((s, l) => s + l.km * 1000 / (VMAX * 100) / 60 * 1.25 + l.stops * 0.55, 0) + (best.legs.length - 1) * 5);
    return { legs: best.legs, km, stops, mins, fare: fareFor(km), fromName: fromKey, toName: toKey };
  }

  // ---------- live ticker & notifications ----------
  const events = [];
  function hhmm(t) {
    t = ((t % 86400) + 86400) % 86400;
    const h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60);
    return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
  }

  function hhmmss(t) {
    t = ((t % 86400) + 86400) % 86400;
    return hhmm(t) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  }

  function pushEvent(tr, si, off, on) {
    const ln = LINES[tr.li];
    events.unshift({
      t: sim.t,
      html: `${tr.id} doors open at <em>${esc(ln.names[si])}</em> · ${off} off · ${on} on`
    });
    if (events.length > 30) events.pop();
  }

  let shownEvent = null;
  function updateTicker() {
    const e = events[0];
    if (!e || e === shownEvent) return;
    shownEvent = e;
    $('#tkTime').textContent = hhmm(e.t);
    $('#tkMsg').innerHTML = e.html;
    const tk = $('#ticker');
    tk.classList.remove('flash');
    void tk.offsetWidth;
    tk.classList.add('flash');
  }

  let toastTimer = null;
  function toast(html) {
    const t = $('#toast');
    t.innerHTML = html;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.hidden = true, 5200);
  }

  // ---------- side panel views ----------
  let tab = 'network';
  const pbody = $('#pbody');

  $$('.tabs button').forEach(b => b.onclick = () => setTab(b.dataset.tab));

  function setTab(t) {
    tab = t;
    $$('.tabs button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === t)));
    renderPanel(true);
  }

  function selectStation(key) {
    selKey = key;
    STATIONS.forEach(S => S.el.classList.toggle('sel', S.key === key));
    const S = STATIONS.get(key);
    if (!S) return;
    focusOn(S.x, S.z, Math.max(camera.zoom, 2.6));
    setFollow(rider ? followTrain : null);
    setTab('station');
    $('#panel').classList.add('open');
  }

  function eta(li, si, dir) {
    const ln = LINES[li], di = dirIdx(dir), pos = ln.order[di].indexOf(si);
    let best = null;
    for (const tr of sim.queues[li][di]) {
      if (tr.state === 'gone' || tr.state === 'done') continue;
      if (tr.stopIdx > pos) continue;
      if (tr.stopIdx === pos && tr.state === 'dwell') return { tr, s: 0 };
      const ps = stopP(ln, dir, si);
      const s = (ps - tr.p) / (VMAX * 0.8) + (pos - tr.stopIdx) * 28 + (tr.state === 'dwell' ? tr.dwell - tr.dwellT : 0);
      if (!best || s < best.s) best = { tr, s };
    }
    return best;
  }

  const mmss = s => s < 45 ? 'arriving' : `${Math.floor(s / 60)} min ${String(Math.floor(s % 60)).padStart(2, '0')} s`;

  function lineStats(li) {
    const tr = sim.trains.filter(t => t.li === li && t.state !== 'gone');
    const on = tr.reduce((s, t) => s + t.onboard, 0);
    const cap = LINES[li].cap || CAP;
    return { n: tr.length, on, load: tr.length ? on / (tr.length * cap) : 0 };
  }

  function renderPanel(force) {
    if (tab === 'trip' && !force) return;
    if (tab === 'data' && !force) return;

    let h = '';
    if (tab === 'network') {
      h += `<div><h2>Network right now</h2><p class="sub" style="margin:6px 0 0">${esc(hhmm(sim.t))} IST · trains every ${headway(sim.t / 3600)} min at this hour</p></div>`;
      LINES.forEach((ln, li) => {
        const s = lineStats(li);
        h += `<div class="card">
          <div class="lhead"><span class="lname"><span class="sw" style="background:${ln.color}"></span>${esc(ln.name)}</span><span class="lbl">${ln.n} stations</span></div>
          <div class="kv">
            <div><span class="lbl">Trains</span><b>${s.n}</b></div>
            <div><span class="lbl">On board</span><b>${fmt(s.on)}</b></div>
            <div><span class="lbl">Load</span><b>${Math.round(s.load * 100)}%</b></div>
          </div>
          <div class="minibar"><i style="width:${(s.load * 100).toFixed(1)}%;background:${ln.color}"></i></div>
          <span class="lbl" style="letter-spacing:.06em">${esc(ln.names[0])} ↔ ${esc(ln.names[ln.n - 1])}</span>
        </div>`;
      });

      const busy = sim.trains.filter(t => t.state !== 'gone').sort((a, b) => b.onboard - a.onboard).slice(0, 6);
      h += `<div><span class="lbl">Busiest trains · tap to follow</span><div class="list" style="margin-top:6px">${busy.map(t => {
        const ln = LINES[t.li];
        const s = ln.names[curStation(t)];
        return `<button data-follow="${t.id}"><span class="tid" style="background:${ln.color}">${t.id}</span><span class="mid">${t.state === 'dwell' ? 'At' : 'Next'} ${esc(s)} → ${esc(dirName(t.li, t.dir))}</span><span class="rt">${fmt(t.onboard)}</span></button>`;
      }).join('') || '<div class="empty">No trains in service. Service runs 05:00 to 23:00.</div>'}</div></div>`;

      const plats = KEYS.map(k => {
        const S = STATIONS.get(k);
        return { S, w: S.lines.reduce((s, l) => s + sim.waiting[l.li][l.si][0] + sim.waiting[l.li][l.si][1], 0) };
      }).sort((a, b) => b.w - a.w).slice(0, 5);

      h += `<div><span class="lbl">Busiest platforms</span><div class="list" style="margin-top:6px">${plats.map(p => {
        const swBg = p.S.lines.length > 1
          ? `linear-gradient(135deg,${LINES[p.S.lines[0].li].color} 50%,${LINES[p.S.lines[1].li].color} 50%)`
          : LINES[p.S.lines[0].li].color;
        return `<button data-st="${esc(p.S.key)}"><span class="sw" style="background:${swBg}"></span><span class="mid">${esc(p.S.name)}</span><span class="rt">${fmt(p.w)} waiting</span></button>`;
      }).join('')}</div></div>`;
    } else if (tab === 'station') {
      if (!selKey) {
        h = `<div class="empty">Tap any station on the map to see its platforms, waiting passengers and the next trains.</div>`;
      } else {
        const S = STATIONS.get(selKey);
        h += `<div><h2>${esc(S.name)}</h2>${FULL[S.name] ? `<p class="sub" style="margin:6px 0 0">${esc(FULL[S.name])}</p>` : ''}</div>`;
        h += `<div class="fare">
          <div><span class="lbl">Entries today</span><b>${fmt(S.entries)}</b></div>
          <div><span class="lbl">Exits today</span><b>${fmt(S.exits)}</b></div>
          <div><span class="lbl">Lines</span><b>${S.lines.length}</b></div>
        </div>`;
        S.lines.forEach(l => {
          const ln = LINES[l.li];
          h += `<div class="card"><div class="lhead"><span class="lname"><span class="sw" style="background:${ln.color}"></span>${esc(ln.name)}</span><span class="lbl">Platform level ${l.li + 1}</span></div>`;
          for (const dir of [1, -1]) {
            const di = dirIdx(dir);
            if ((dir > 0 && l.si === ln.n - 1) || (dir < 0 && l.si === 0)) continue;
            const e = eta(l.li, l.si, dir);
            h += `<div class="dirrow"><span class="to">To ${esc(dirName(l.li, dir))}</span><span class="w">${fmt(sim.waiting[l.li][l.si][di])}</span>
              <span class="nx">${e ? (e.s === 0 ? `${e.tr.id} at platform · doors ${e.tr.doors > 0.5 ? 'open' : 'closing'}` : `Next ${e.tr.id} in ${mmss(e.s)} · ${fmt(e.tr.onboard)} on board`) : 'No train approaching'}</span></div>`;
          }
          h += `</div>`;
        });
        h += `<div class="row2"><button class="btn ghost" data-tripfrom="${esc(S.key)}">Trip from here</button><button class="btn ghost" data-tripto="${esc(S.key)}">Trip to here</button></div>`;
      }
    } else if (tab === 'trip') {
      const opt = sel => KEYS.map(k => `<option value="${esc(k)}" ${k === sel ? 'selected' : ''}>${esc(k)}</option>`).join('');
      h += `<div><h2>Plan a trip</h2><p class="sub" style="margin:6px 0 0">Pick two stations. Ride it to follow a simulated passenger through the network.</p></div>
        <label class="f"><span class="lbl">From</span><select id="tFrom">${opt(trip.from)}</select></label>
        <label class="f"><span class="lbl">To</span><select id="tTo">${opt(trip.to)}</select></label>`;
      const p = plan(trip.from, trip.to);
      if (!p) {
        h += `<div class="empty">Choose two different stations.</div>`;
      } else {
        h += `<div class="fare">
          <div><span class="lbl">Fare</span><b>₹${p.fare}</b></div>
          <div><span class="lbl">Time</span><b>~${p.mins}m</b></div>
          <div><span class="lbl">Distance</span><b>${p.km.toFixed(1)}km</b></div>
        </div>
        <div class="card legs">${p.legs.map((l, i) => {
          const ln = LINES[l.li];
          return `<div class="leg">
            <span class="rail" style="background:${ln.color}"></span>
            <span class="tx"><b>${esc(ln.names[l.from])}</b> → <b>${esc(ln.names[l.to])}</b><small>${esc(ln.name.toUpperCase())} · TOWARDS ${esc(dirName(l.li, l.dir).toUpperCase())} · ${l.stops} STOP${l.stops > 1 ? 'S' : ''}</small></span>
          </div>${i < p.legs.length - 1 ? `<div class="leg"><span></span><span class="tx"><small>CHANGE PLATFORMS AT ${esc(ln.names[l.to].toUpperCase())}</small></span></div>` : ''}`;
        }).join('')}</div>
        <button class="btn amber" id="rideBtn">Ride this trip</button>
        <p class="sub" style="margin:0">Fare uses CMRL's distance slabs (₹10 to ₹50). Times come from the simulation and change with crowding and the hour.</p>`;
      }
    } else if (tab === 'data') {
      const totalPlats = LINES.reduce((s, l) => s + l.n, 0);
      h += `<div><h2>Where the numbers come from</h2></div>
      <ul class="src">
        <li><span class="tag real">Real</span> <b>Stations and lines.</b> All ${totalPlats} platforms (${STATIONS.size} stations) on CMRL's Blue Line (Wimco Nagar Depot – Airport, ${LINES[0].n} stations), Green Line (Central – St. Thomas Mount, ${LINES[1].n} stations), and Yellow Line (Poonamallee Bypass – Vadapalani, ${LINES[2].n} stations), with interchanges at Central, Alandur and Vadapalani. Six Porur–Vadapalani intermediate stations still under construction are skipped along the curved corridor. Positions are approximate.</li>
        <li><span class="tag real">Real</span> <b>Operating pattern.</b> Service modeled 05:00 to 23:00 IST with peak trains about every 6 minutes (Yellow Line uses 3-car capacity 900 as an estimate alongside 4-car Phase 1 sets). The clock follows real Indian Standard Time.</li>
        <li><span class="tag real">Real</span> <b>Fares.</b> CMRL distance slabs from ₹10 to ₹50.</li>
        <li><span class="tag model">Modeled</span> <b>Train positions, passengers, door events.</b> CMRL does not publish a public live feed of train positions or platform crowds, so these are simulated from the timetable pattern and a demand model tuned to roughly 3 lakh riders a day.</li>
        <li><span class="tag model">Modeled</span> <b>Phase 2.</b> Lines 3, 4 (Vadapalani – Lighthouse extension) and 5 are drawn as dashed construction corridors. The alignments are approximate.</li>
        <li><span class="tag model">Modeled</span> <b>City.</b> The buildings are generated. The coastline, Cooum and Adyar rivers, Guindy National Park, IIT Madras, the airport, Central station and the Marina lighthouse are placed at their real locations.</li>
      </ul>
      <p class="sub" style="margin:0">If you get an official or licensed live feed, it can replace the simulated train positions and counts. The map and animation stay the same.</p>`;
    }

    pbody.innerHTML = h;

    pbody.querySelectorAll('[data-follow]').forEach(b => {
      b.onclick = () => {
        const t = sim.trains.find(x => x.id === b.dataset.follow);
        if (t) {
          setFollow(t);
          camera.zoom = Math.max(camera.zoom, 3);
          camera.updateProjectionMatrix();
        }
      };
    });

    pbody.querySelectorAll('[data-st]').forEach(b => b.onclick = () => selectStation(b.dataset.st));

    pbody.querySelectorAll('[data-tripfrom]').forEach(b => {
      b.onclick = () => {
        trip.from = b.dataset.tripfrom;
        if (trip.to === trip.from) trip.to = trip.from === 'Chennai Airport' ? 'Chennai Central' : 'Chennai Airport';
        setTab('trip');
      };
    });

    pbody.querySelectorAll('[data-tripto]').forEach(b => {
      b.onclick = () => {
        trip.to = b.dataset.tripto;
        if (trip.to === trip.from) trip.from = trip.to === 'Chennai Central' ? 'Chennai Airport' : 'Chennai Central';
        setTab('trip');
      };
    });

    const tf = $('#tFrom'), tt = $('#tTo');
    if (tf) {
      tf.onchange = () => { trip.from = tf.value; renderPanel(true); };
      tt.onchange = () => { trip.to = tt.value; renderPanel(true); };
    }

    const rb = $('#rideBtn');
    if (rb) {
      rb.onclick = () => {
        const p = plan(trip.from, trip.to);
        if (p) {
          startRide(p);
          if (window.innerWidth <= 860) $('#panel').classList.remove('open');
        }
      };
    }
  }

  const trip = { from: 'Chennai Central', to: 'Chennai Airport' };
  $('#moreBtn').onclick = () => $('#panel').classList.toggle('open');

  // Layer toggles (Chips)
  const chipToggle = (id, obj) => {
    const b = $(id);
    if (!b) return;
    b.onclick = () => {
      const on = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', String(on));
      obj.visible = on;
    };
  };
  chipToggle('#chipBlue', lineGroups[0]);
  chipToggle('#chipGreen', lineGroups[1]);
  chipToggle('#chipYellow', lineGroups[2]);
  chipToggle('#chipP2', p2Group);

  // Speed controls
  let speed = 1, mode = 'live';
  $$('.seg button').forEach(b => {
    b.onclick = () => {
      speed = +b.dataset.speed;
      $$('.seg button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      if (speed !== 1 && mode === 'live') setMode('ahead');
    };
  });

  function setMode(m) {
    mode = m;
    const tag = $('#liveTag'), tx = $('#liveTxt');
    tag.className = 'live' + (m === 'live' ? '' : m === 'closed' ? ' closed' : ' replay');
    tx.textContent = m === 'live' ? 'LIVE' : m === 'replay' ? 'REPLAY · PEAK' : m === 'closed' ? 'SERVICE CLOSED' : 'SIMULATED';
  }

  const nowIST = () => {
    const d = new Date();
    return (d.getUTCHours() * 3600 + d.getUTCMinutes() * 60 + d.getUTCSeconds() + d.getUTCMilliseconds() / 1000 + 19800) % 86400;
  };

  function boot() {
    let t = nowIST();
    let m = 'live';
    if (t < SERVICE_START + 900 || t > LAST_DEP + 1800) {
      t = 8.5 * 3600;
      m = 'replay';
    }
    freeAll();
    walkers.length = 0;
    figs.forEach(l => l.forEach(d => { d[0].length = 0; d[1].length = 0; }));
    resetSim(SERVICE_START - 60);
    while (sim.t < t) step(Math.min(2, t - sim.t), false);
    setMode(m);
    if (m === 'replay') toast(`Chennai Metro is closed right now (service runs 05:00–23:00). Showing the 08:30 morning peak instead.`);
    seedWalkers();

    const cand = sim.trains.filter(tr => tr.li === 0 && tr.state === 'run').sort((a, b) => b.onboard - a.onboard)[0];
    if (cand) setFollow(cand);
    shownEvent = null;
  }

  $('#syncBtn').onclick = () => {
    speed = 1;
    $$('.seg button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.speed === '1')));
    rider = null;
    riderMesh.visible = false;
    youLabel.hidden = true;
    setFollow(null);
    boot();
  };

  function updateFollowPill() {
    const tr = followTrain;
    if (!tr) return;
    const ln = LINES[tr.li];
    const pill = $('#follow');
    pill.style.background = rider && rider.train === tr ? '#C98A10' : ln.color;
    const s = ln.names[curStation(tr)];
    const left = ln.n - 1 - tr.stopIdx;
    const who = rider && rider.train === tr ? `YOU ON ${tr.id}` : tr.id;
    $('#followTxt').textContent = `${who} → ${dirName(tr.li, tr.dir)} · ${fmt(tr.onboard)} on board · ${tr.state === 'dwell' ? 'at' : 'next'} ${s} · ${left} stops left`;
  }

  function updateHud() {
    const run = sim.trains.filter(t => t.state !== 'gone');
    const on = run.reduce((s, t) => s + t.onboard, 0);
    let wait = 0;
    sim.waiting.forEach(l => l.forEach(d => wait += d[0] + d[1]));
    const capSum = run.reduce((s, t) => s + (LINES[t.li].cap || CAP), 0);
    const load = capSum ? on / capSum : 0;

    $('#sTrains').textContent = run.length;
    $('#sOn').textContent = fmt(on);
    $('#sWait').textContent = fmt(wait);
    $('#sDay').textContent = fmt(sim.dayEntries);
    $('#loadPct').textContent = Math.round(load * 100) + '%';
    $('#loadBar').style.width = (load * 100).toFixed(1) + '%';
    $('#nBlue').textContent = run.filter(t => t.li === 0).length;
    $('#nGreen').textContent = run.filter(t => t.li === 1).length;
    if ($('#nYellow')) $('#nYellow').textContent = run.filter(t => t.li === 2).length;

    STATIONS.forEach(S => {
      if (S.ct) {
        S.ct.textContent = fmt(S.lines.reduce((s, l) => s + sim.waiting[l.li][l.si][0] + sim.waiting[l.li][l.si][1], 0));
      }
    });

    if (mode === 'live' && (sim.t < SERVICE_START || sim.t > LAST_DEP + 3600)) setMode('closed');
  }

  // ---------- main render loop ----------
  let last = performance.now(), acc1 = 0, acc2 = 0;
  const tgt = new THREE.Vector3();

  function frame(now) {
    const rdt = Math.min(0.1, (now - last) / 1000);
    last = now;

    let sdt = rdt * speed;
    while (sdt > 0) {
      const d = Math.min(0.5, sdt);
      step(d, true);
      sdt -= d;
    }

    if (mode === 'live' && speed === 1 && Math.abs(sim.t - nowIST()) > 5 && Math.abs(sim.t - nowIST()) < 600) {
      sim.t += (nowIST() - sim.t) * 0.05;
    }

    updateTrainVisuals();
    updatePeople(rdt * Math.min(3, Math.sqrt(speed)), now / 1000);

    cranes.forEach((k, i) => {
      k.a += k.sp * rdt;
      setInst(craneJib, i, k.x, 3.15, k.z, k.a);
    });
    craneJib.instanceMatrix.needsUpdate = true;

    if (rider && rider.state === 'wait') {
      riderMesh.position.set(...rider.spot);
      riderMesh.rotation.y += rdt;
    }

    // Camera follow / smooth focus animation
    if (followTrain && followTrain.state !== 'gone') {
      const P = carPose(followTrain, 1);
      tgt.set(P.x, 0, P.z);
    } else if (focusAnim) {
      tgt.set(focusAnim.x, 0, focusAnim.z);
    } else {
      tgt.copy(controls.target);
    }

    const k = Math.min(1, rdt * 4);
    const dx = (tgt.x - controls.target.x) * k, dz = (tgt.z - controls.target.z) * k;
    controls.target.x += dx;
    controls.target.z += dz;
    camera.position.x += dx;
    camera.position.z += dz;

    if (focusAnim) {
      camera.zoom += (focusAnim.zoom - camera.zoom) * k;
      camera.updateProjectionMatrix();
      if (Math.abs(tgt.x - controls.target.x) < 0.05 && Math.abs(camera.zoom - focusAnim.zoom) < 0.02) {
        focusAnim = null;
      }
    }

    controls.target.x = clamp(controls.target.x, X0_CAM, X1);
    controls.target.z = clamp(controls.target.z, Z0, Z1);
    controls.update();

    // Directional shadow camera follows viewport
    const ext = VIEW / camera.zoom * 0.95 + 8;
    sun.position.copy(controls.target).add(SUN_OFF);
    sun.target.position.copy(controls.target);
    const sc = sun.shadow.camera;
    if (Math.abs(sc.right - ext) > 0.5) {
      sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext;
      sc.near = 1; sc.far = 400;
      sc.updateProjectionMatrix();
    }

    renderer.render(scene, camera);
    updateLabels();

    acc1 += rdt;
    acc2 += rdt;
    if (acc1 > 0.35) {
      acc1 = 0;
      reconcileFigs();
      updateHud();
      updateTicker();
      if (followTrain) updateFollowPill();
    }
    if (acc2 > 1.0) {
      acc2 = 0;
      renderPanel(false);
    }

    $('#clock').textContent = hhmmss(sim.t);
    requestAnimationFrame(frame);
  }

  boot();
  renderPanel(true);
  updateHud();
  if (!events.length) $('#tkMsg').textContent = 'Watching platforms for the next door opening…';
  $('#loading').hidden = true;
  requestAnimationFrame(t => {
    last = t;
    frame(t);
  });
})();
