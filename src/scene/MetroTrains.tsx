import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useSimStore } from '../store/useSimStore';
import { SIM_CONFIG } from '../data/config';
import { samplePath, clamp } from '../sim/math';
import { Train } from '../sim/types';
import { THEME } from '../theme';

export const MetroTrains: React.FC = () => {
  const engine = useSimStore(s => s.engine);
  const filterBlue = useSimStore(s => s.filterBlue);
  const filterGreen = useSimStore(s => s.filterGreen);
  const setSelectedTrainId = useSimStore(s => s.setSelectedTrainId);
  const stepSim = useSimStore(s => s.step);

  const MAXT = 64;
  const MAXC = MAXT * SIM_CONFIG.CARS;

  const {
    carBody,
    carStripe,
    carWin,
    carRoof,
    doorLeaf,
    doorGlow,
    cab,
    carOwner,
    dummy,
  } = useMemo(() => {
    // Train body #FFFFFF, windows #1F2230
    const bodyMat = new THREE.MeshLambertMaterial({ color: THEME.train.body });
    const stripeMat = new THREE.MeshBasicMaterial({ color: '#FFFFFF' });
    const winMat = new THREE.MeshLambertMaterial({ color: THEME.train.windows });
    const roofMat = new THREE.MeshLambertMaterial({ color: THEME.train.roof });
    const doorMat = new THREE.MeshLambertMaterial({ color: THEME.train.doors });
    const glowMat = new THREE.MeshBasicMaterial({ color: THEME.train.glow });
    const cabMat = new THREE.MeshBasicMaterial({ color: THEME.train.cab });

    const body = new THREE.InstancedMesh(
      new THREE.BoxGeometry(SIM_CONFIG.CAR_L - 0.05, 0.36, 0.5),
      bodyMat,
      MAXC
    );
    const stripe = new THREE.InstancedMesh(
      new THREE.BoxGeometry(SIM_CONFIG.CAR_L - 0.04, 0.06, 0.51),
      stripeMat,
      MAXC
    );
    const win = new THREE.InstancedMesh(
      new THREE.BoxGeometry(SIM_CONFIG.CAR_L - 0.16, 0.1, 0.506),
      winMat,
      MAXC
    );
    const roof = new THREE.InstancedMesh(
      new THREE.BoxGeometry(SIM_CONFIG.CAR_L - 0.2, 0.04, 0.34),
      roofMat,
      MAXC
    );
    const leaf = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.075, 0.24, 0.02),
      doorMat,
      MAXC * 4
    );
    const glow = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.15, 0.23, 0.012),
      glowMat,
      MAXC * 2
    );
    const cabMesh = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.05, 0.2, 0.4),
      cabMat,
      MAXT * 2
    );

    const owner = new Array<Train | null>(MAXC).fill(null);

    [body, stripe, win, roof, leaf, glow, cabMesh].forEach(m => {
      m.castShadow = m !== glow;
      m.frustumCulled = false;
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    });

    return {
      carBody: body,
      carStripe: stripe,
      carWin: win,
      carRoof: roof,
      doorLeaf: leaf,
      doorGlow: glow,
      cab: cabMesh,
      carOwner: owner,
      dummy: new THREE.Object3D(),
    };
  }, []);

  const carPose = (tr: Train, k: number) => {
    const ln = engine.lines[tr.li];
    const pk = tr.p + SIM_CONFIG.TRAIN_L / 2 - SIM_CONFIG.CAR_L * (k + 0.5);
    const d = tr.dir > 0 ? pk : ln.path.L - pk;
    const s = samplePath(ln.path, d);
    const tx = s.tx * tr.dir,
      tz = s.tz * tr.dir;
    const side = tr.dir > 0 ? 1 : -1;
    const x = s.x + -s.tz * side * SIM_CONFIG.TRACK_O,
      z = s.z + s.tx * side * SIM_CONFIG.TRACK_O;
    return { x, z, th: Math.atan2(-tz, tx), y: ln.deckY + 0.22 };
  };

  const doorWorld = (pose: { x: number; z: number; th: number; y: number }, lx: number, lz: number) => {
    const c = Math.cos(pose.th),
      s = Math.sin(pose.th);
    return { x: pose.x + lx * c + lz * s, z: pose.z - lx * s + lz * c };
  };

  const doorOpen = (tr: Train) => {
    if (tr.state !== 'dwell') return 0;
    const t = tr.dwellT,
      e = tr.dwell;
    if (t < 1.2) return 0;
    if (t < 2.2) return t - 1.2;
    if (t > e - 3) return clamp(e - 2 - t, 0, 1);
    return 1;
  };

  useFrame((_, delta) => {
    const dt = Math.min(0.1, delta);
    stepSim(dt);

    for (let i = 0; i < MAXC; i++) carOwner[i] = null;

    engine.trains.forEach(tr => {
      if (tr.state === 'gone') return;
      const isVisible = tr.li === 0 ? filterBlue : filterGreen;
      const lineColor = tr.li === 0 ? THEME.metro.blueLine : THEME.metro.greenLine;
      const open = doorOpen(tr);
      tr.doors = open;

      for (let k = 0; k < SIM_CONFIG.CARS; k++) {
        const c = tr.slot * SIM_CONFIG.CARS + k;
        carOwner[c] = tr;

        if (!isVisible) {
          dummy.position.set(0, -50, 0);
          dummy.scale.set(0, 0, 0);
          dummy.updateMatrix();
          carBody.setMatrixAt(c, dummy.matrix);
          carStripe.setMatrixAt(c, dummy.matrix);
          carWin.setMatrixAt(c, dummy.matrix);
          carRoof.setMatrixAt(c, dummy.matrix);
          continue;
        }

        const P = carPose(tr, k);

        // Body: #FFFFFF
        dummy.position.set(P.x, P.y, P.z);
        dummy.rotation.set(0, P.th, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        carBody.setMatrixAt(c, dummy.matrix);

        // Stripe: Blue Line #2F6BF0 / Green Line #1FA35C
        dummy.position.set(P.x, P.y - 0.06, P.z);
        dummy.updateMatrix();
        carStripe.setMatrixAt(c, dummy.matrix);
        carStripe.setColorAt(c, new THREE.Color(lineColor));

        // Windows: #1F2230
        dummy.position.set(P.x, P.y + 0.07, P.z);
        dummy.updateMatrix();
        carWin.setMatrixAt(c, dummy.matrix);

        // Roof
        dummy.position.set(P.x, P.y + 0.19, P.z);
        dummy.updateMatrix();
        carRoof.setMatrixAt(c, dummy.matrix);

        // Doors
        for (let j = 0; j < 2; j++) {
          const lx = j ? 0.2 : -0.2;
          for (let s = 0; s < 2; s++) {
            const ox = lx + (s ? 1 : -1) * (0.038 + 0.075 * open);
            const w = doorWorld(P, ox, 0.258);
            dummy.position.set(w.x, P.y - 0.01, w.z);
            dummy.rotation.set(0, P.th, 0);
            dummy.scale.set(1, 1, 1);
            dummy.updateMatrix();
            doorLeaf.setMatrixAt(c * 4 + j * 2 + s, dummy.matrix);
          }
          const g = doorWorld(P, lx, 0.252);
          if (open > 0.05) {
            dummy.position.set(g.x, P.y - 0.01, g.z);
            dummy.scale.set(open, 1, 1);
          } else {
            dummy.position.set(0, -50, 0);
            dummy.scale.set(0, 0, 0);
          }
          dummy.updateMatrix();
          doorGlow.setMatrixAt(c * 2 + j, dummy.matrix);
        }

        // End Cabs: #1F2230
        if (k === 0 || k === SIM_CONFIG.CARS - 1) {
          const w = doorWorld(P, (k === 0 ? 1 : -1) * (SIM_CONFIG.CAR_L / 2 - 0.04), 0);
          dummy.position.set(w.x, P.y + 0.06, w.z);
          dummy.rotation.set(0, P.th, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          cab.setMatrixAt(tr.slot * 2 + (k ? 1 : 0), dummy.matrix);
        }
      }
    });

    carBody.instanceMatrix.needsUpdate = true;
    carStripe.instanceMatrix.needsUpdate = true;
    if (carStripe.instanceColor) carStripe.instanceColor.needsUpdate = true;
    carWin.instanceMatrix.needsUpdate = true;
    carRoof.instanceMatrix.needsUpdate = true;
    doorLeaf.instanceMatrix.needsUpdate = true;
    doorGlow.instanceMatrix.needsUpdate = true;
    cab.instanceMatrix.needsUpdate = true;
  });

  return (
    <group
      onClick={e => {
        if (e.instanceId !== undefined && carOwner[e.instanceId]) {
          e.stopPropagation();
          setSelectedTrainId(carOwner[e.instanceId]!.id);
        }
      }}
      onPointerOver={e => {
        if (e.instanceId !== undefined && carOwner[e.instanceId]) {
          document.body.style.cursor = 'pointer';
        }
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'default';
      }}
    >
      <primitive object={carBody} />
      <primitive object={carStripe} />
      <primitive object={carWin} />
      <primitive object={carRoof} />
      <primitive object={doorLeaf} />
      <primitive object={doorGlow} />
      <primitive object={cab} />
    </group>
  );
};
