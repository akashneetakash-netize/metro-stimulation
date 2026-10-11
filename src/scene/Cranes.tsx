import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import linesData from '../data/lines.json';
import { useSimStore } from '../store/useSimStore';
import { buildPath, createRibbonGeometry, samplePath } from '../sim/math';

import { THEME } from '../theme';

export const Cranes: React.FC = () => {
  const filterPhase2 = useSimStore(s => s.filterPhase2);

  const { p2Meshes, craneData, craneMast, craneJib, craneBox } = useMemo(() => {
    const cranes: { x: number; z: number; a: number; sp: number }[] = [];
    const meshes = linesData.phase2.map(c => {
      const p = buildPath(c.pts as [number, number][], 8, 0);
      const ranges: [number, number][] = [];
      for (let d = 0; d < p.L; d += 3.2) {
        ranges.push([d, Math.min(p.L, d + 2)]);
      }
      const geo = createRibbonGeometry(p, -0.35, 0.35, 0.05, 0, ranges, 0.6);

      for (let d = 12; d < p.L - 6; d += 34) {
        const s = samplePath(p, d);
        cranes.push({
          x: s.x - s.tz * 1.6,
          z: s.z + s.tx * 1.6,
          a: Math.random() * 6.28,
          sp: (0.1 + Math.random() * 0.15) * (Math.random() < 0.5 ? -1 : 1),
        });
      }

      return { color: c.color, geo };
    });

    const mastGeo = new THREE.BoxGeometry(0.14, 1, 0.14).translate(0, 0.5, 0);
    const jibGeo = new THREE.BoxGeometry(2.2, 0.1, 0.1).translate(0.6, 0, 0);
    const boxGeo = new THREE.BoxGeometry(0.7, 0.35, 0.5).translate(0, 0.18, 0);

    const yellowMat = new THREE.MeshLambertMaterial({ color: THEME.metro.platformEdgeStripe });
    const greyMat = new THREE.MeshLambertMaterial({ color: '#C9CCD8' });

    const mastMesh = new THREE.InstancedMesh(mastGeo, yellowMat, cranes.length);
    const jibMesh = new THREE.InstancedMesh(jibGeo, yellowMat, cranes.length);
    const boxMesh = new THREE.InstancedMesh(boxGeo, greyMat, cranes.length);

    const dummy = new THREE.Object3D();
    cranes.forEach((k, i) => {
      dummy.position.set(k.x, 0, k.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 3.2, 1);
      dummy.updateMatrix();
      mastMesh.setMatrixAt(i, dummy.matrix);

      dummy.position.set(k.x + 0.7, 0, k.z + 0.3);
      dummy.scale.set(1, 1, 1);
      dummy.rotation.set(0, 0.4, 0);
      dummy.updateMatrix();
      boxMesh.setMatrixAt(i, dummy.matrix);
    });

    mastMesh.castShadow = true;
    jibMesh.castShadow = true;
    boxMesh.castShadow = true;

    return {
      p2Meshes: meshes,
      craneData: cranes,
      craneMast: mastMesh,
      craneJib: jibMesh,
      craneBox: boxMesh,
    };
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((_, delta) => {
    if (!filterPhase2) return;
    craneData.forEach((k, i) => {
      k.a += k.sp * delta;
      dummy.position.set(k.x, 3.15, k.z);
      dummy.rotation.set(0, k.a, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      craneJib.setMatrixAt(i, dummy.matrix);
    });
    craneJib.instanceMatrix.needsUpdate = true;
  });

  if (!filterPhase2) return null;

  return (
    <group>
      {p2Meshes.map((p, idx) => (
        <mesh key={idx} geometry={p.geo}>
          <meshBasicMaterial color={p.color} transparent opacity={0.55} side={THREE.DoubleSide} />
        </mesh>
      ))}
      <primitive object={craneMast} />
      <primitive object={craneJib} />
      <primitive object={craneBox} />
    </group>
  );
};
