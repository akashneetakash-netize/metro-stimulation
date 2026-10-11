import React, { useMemo } from 'react';
import * as THREE from 'three';
import linesData from '../data/lines.json';
import landmarksData from '../data/landmarks.json';
import { geoToWorld, buildPath, createRibbonGeometry } from '../sim/math';
import { THEME } from '../theme';

export const Terrain: React.FC = () => {
  // World Extents
  const { X0, X1, Z0, Z1, groundX, groundZ, groundW, groundH } = useMemo(() => {
    const p0 = geoToWorld(0, 80.075);
    const p1 = geoToWorld(0, 80.36);
    const pz0 = geoToWorld(13.23, 0);
    const pz1 = geoToWorld(12.8, 0);

    const x0 = p0.x;
    const x1 = p1.x;
    const z0 = pz0.z;
    const z1 = pz1.z;

    return {
      X0: x0,
      X1: x1,
      Z0: z0,
      Z1: z1,
      groundX: (x0 + x1) / 2,
      groundZ: (z0 + z1) / 2,
      groundW: x1 - x0 + 400,
      groundH: z1 - z0 + 400,
    };
  }, []);

  // Bay of Bengal Coast & Sea Shape
  const { coastShape, sandGeo, coastXY } = useMemo(() => {
    const coastPoints = linesData.coast as [number, number][];
    const coastWorld = coastPoints.map(([lat, lon]) => geoToWorld(lat, lon));

    const shape = new THREE.Shape();
    shape.moveTo(coastWorld[0].x, -(coastWorld[0].z - 300));
    coastWorld.forEach(p => shape.lineTo(p.x, -p.z));
    shape.lineTo(coastWorld[coastWorld.length - 1].x, -(coastWorld[coastWorld.length - 1].z + 300));
    shape.lineTo(X1 + 400, -(Z1 + 300));
    shape.lineTo(X1 + 400, -(Z0 - 300));

    const cp = buildPath(coastPoints, 6, 0);
    const sand = createRibbonGeometry(cp, 0, 1.4, 0.03, 0, undefined, 1.5);

    return { coastShape: shape, sandGeo: sand, coastXY: coastWorld };
  }, [X1, Z0, Z1]);

  // Rivers (Cooum & Adyar)
  const riverGeos = useMemo(() => {
    return linesData.rivers.map(r => {
      const p = buildPath(r.pts as [number, number][], 8, 0);
      return createRibbonGeometry(p, -r.width, r.width, 0.035, 0, undefined, 1.0);
    });
  }, []);

  // Airport Runway Group Setup
  const airport = useMemo(() => {
    const g = geoToWorld(12.9905, 80.164);
    return { x: g.x - 4, z: g.z + 2, w: 44, h: 22, rot: 0.33 };
  }, []);

  // Instanced Buildings & Trees (Procedural City)
  const { buildingMesh, treeMesh, trunkMesh } = useMemo(() => {
    const CELL = 2.6;
    const CENTER = geoToWorld(13.045, 80.245);

    const coastX = (z: number) => {
      for (let i = 0; i < coastXY.length - 1; i++) {
        const a = coastXY[i],
          b = coastXY[i + 1];
        if (z >= a.z && z <= b.z) {
          const f = (z - a.z) / (b.z - a.z);
          return a.x + (b.x - a.x) * f;
        }
      }
      return z < coastXY[0].z ? coastXY[0].x : coastXY[coastXY.length - 1].x;
    };

    let seed = 20261007;
    const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

    const bList: { x: number; z: number; w: number; h: number; d: number; c: THREE.Color }[] = [];
    const tList: { x: number; z: number; s: number }[] = [];
    const BCOLORS = THEME.scene.buildings.palette.map(c => new THREE.Color(c));

    for (let ix = Math.floor(X0 / CELL); ix <= Math.ceil(X1 / CELL); ix++) {
      for (let iz = Math.floor(Z0 / CELL); iz <= Math.ceil(Z1 / CELL); iz++) {
        const x = ix * CELL,
          z = iz * CELL;
        if (x > coastX(z) - 1.6) continue;

        // Skip airport field
        const dxAir = x - airport.x,
          dzAir = z - airport.z;
        const cAir = Math.cos(airport.rot),
          sAir = Math.sin(airport.rot);
        const u = dxAir * cAir - dzAir * sAir,
          v = dxAir * sAir + dzAir * cAir;
        if (Math.abs(u) < airport.w / 2 + 1 && Math.abs(v) < airport.h / 2 + 1) continue;

        // Arterial roads with trees
        if (((ix % 6) + 6) % 6 === 0 || ((iz % 6) + 6) % 6 === 0) {
          if (rnd() < 0.18) tList.push({ x: x + (rnd() - 0.5) * 1.2, z: z + (rnd() - 0.5) * 1.2, s: 0.7 });
          continue;
        }

        const dist = Math.hypot(x - CENTER.x, z - CENTER.z);
        const dens = 0.92 - Math.min(0.55, dist / 320);
        if (rnd() > dens) {
          if (rnd() < 0.35) tList.push({ x: x + (rnd() - 0.5) * 1.6, z: z + (rnd() - 0.5) * 1.6, s: 0.8 });
          continue;
        }

        const tall = Math.exp(-dist / 90);
        let h = 0.25 + rnd() * (0.45 + 1.3 * tall);
        if (rnd() < 0.02 * tall + 0.002) h += 1.2 + rnd() * 1.4;
        bList.push({
          x: x + (rnd() - 0.5) * 0.4,
          z: z + (rnd() - 0.5) * 0.4,
          w: 1.1 + rnd() * 0.6,
          h,
          d: 1.1 + rnd() * 0.6,
          c: BCOLORS[(rnd() * BCOLORS.length) | 0],
        });
      }
    }

    // Instanced clean white/pastel buildings matching reference 100%
    const bGeo = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
    const bMat = new THREE.MeshLambertMaterial({ color: '#FFFFFF' });
    const bMesh = new THREE.InstancedMesh(bGeo, bMat, bList.length);
    bMesh.castShadow = true;
    bMesh.receiveShadow = true;

    const dummy = new THREE.Object3D();
    bList.forEach((b, i) => {
      dummy.position.set(b.x, 0, b.z);
      dummy.scale.set(b.w, b.h, b.d);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      bMesh.setMatrixAt(i, dummy.matrix);
      bMesh.setColorAt(i, b.c);
    });

    // Trees matching reference
    const tGeo = new THREE.SphereGeometry(0.42, 8, 6).translate(0, 0.62, 0);
    const tMat = new THREE.MeshLambertMaterial({ color: '#FFFFFF' });
    const tMesh = new THREE.InstancedMesh(tGeo, tMat, tList.length);
    tMesh.castShadow = true;

    const trkGeo = new THREE.CylinderGeometry(0.05, 0.06, 0.3, 5).translate(0, 0.15, 0);
    const trkMat = new THREE.MeshLambertMaterial({ color: THEME.scene.trees.trunk });
    const trkMesh = new THREE.InstancedMesh(trkGeo, trkMat, tList.length);
    trkMesh.castShadow = true;

    const TC = THEME.scene.trees.foliagePalette.map(c => new THREE.Color(c));
    tList.forEach((t, i) => {
      dummy.position.set(t.x, 0, t.z);
      dummy.scale.set(t.s, t.s, t.s);
      dummy.updateMatrix();
      tMesh.setMatrixAt(i, dummy.matrix);
      trkMesh.setMatrixAt(i, dummy.matrix);
      tMesh.setColorAt(i, TC[i % TC.length]);
    });

    return { buildingMesh: bMesh, treeMesh: tMesh, trunkMesh: trkMesh };
  }, [airport, X0, X1, Z0, Z1, coastXY]);

  return (
    <group>
      {/* Ground Plane: crisp light ground #E9E8F0 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[groundX, 0, groundZ]} receiveShadow>
        <planeGeometry args={[groundW, groundH]} />
        <meshLambertMaterial color={THEME.scene.ground} />
      </mesh>

      {/* Bay of Bengal Sea: #CFE0EC */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
        <shapeGeometry args={[coastShape]} />
        <meshLambertMaterial color={THEME.scene.sea} />
      </mesh>

      {/* Marina Sandy Beach: #EFE5D2 */}
      <mesh geometry={sandGeo} receiveShadow>
        <meshLambertMaterial color={THEME.scene.beach} side={THREE.DoubleSide} />
      </mesh>

      {/* Rivers (Cooum & Adyar): #CFE0EC */}
      {riverGeos.map((geo, idx) => (
        <mesh key={idx} geometry={geo} receiveShadow>
          <meshLambertMaterial color={THEME.scene.river} side={THREE.DoubleSide} />
        </mesh>
      ))}

      {/* Parks: #D9E9DF */}
      {landmarksData.parks.map((pk, idx) => {
        const g = geoToWorld(pk.lat, pk.lon);
        return (
          <mesh
            key={idx}
            rotation={[-Math.PI / 2, 0, 0]}
            position={[g.x, 0.025, g.z]}
            scale={[pk.rx, pk.rz, 1]}
            receiveShadow
          >
            <circleGeometry args={[1, 32]} />
            <meshLambertMaterial color={THEME.scene.park} />
          </mesh>
        );
      })}

      {/* Airport Runway & Tarmac */}
      <group position={[airport.x, 0.022, airport.z]} rotation={[0, airport.rot, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[airport.w, airport.h]} />
          <meshLambertMaterial color={THEME.scene.airport} />
        </mesh>
        {/* Runways */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-4, 0.01, 0]}>
          <planeGeometry args={[40, 1.4]} />
          <meshLambertMaterial color={THEME.scene.runway} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[5, 0.01, 0]}>
          <planeGeometry args={[30, 1.4]} />
          <meshLambertMaterial color={THEME.scene.runway} />
        </mesh>
      </group>

      {/* Instanced White Buildings & Trees */}
      <primitive object={buildingMesh} />
      <primitive object={treeMesh} />
      <primitive object={trunkMesh} />
    </group>
  );
};
