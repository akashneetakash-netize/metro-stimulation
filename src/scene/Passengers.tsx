import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useSimStore } from '../store/useSimStore';

import { THEME } from '../theme';

export const Passengers: React.FC = () => {
  const engine = useSimStore(s => s.engine);
  const filterBlue = useSimStore(s => s.filterBlue);
  const filterGreen = useSimStore(s => s.filterGreen);
  const rider = useSimStore(s => s.rider);

  const MAXP = 1200;

  const { pBody, pHead, dummy } = useMemo(() => {
    const bodyGeo = new THREE.CylinderGeometry(0.065, 0.085, 0.21, 6).translate(0, 0.105, 0);
    const headGeo = new THREE.SphereGeometry(0.055, 6, 5).translate(0, 0.265, 0);

    const bodyMat = new THREE.MeshLambertMaterial({ color: '#FFFFFF' });
    const headMat = new THREE.MeshLambertMaterial({ color: '#4A372C' });

    const body = new THREE.InstancedMesh(bodyGeo, bodyMat, MAXP);
    const head = new THREE.InstancedMesh(headGeo, headMat, MAXP);

    body.castShadow = true;
    head.castShadow = true;

    const SHIRTS = ['#E85D75', '#3D7BE8', '#F2B53A', '#25A38A', '#F4F4F8', '#8B5CF6', '#E0783F', '#6A7BA8', '#D94F8A', '#2E9E6B'].map(
      c => new THREE.Color(c)
    );
    for (let i = 0; i < MAXP; i++) {
      body.setColorAt(i, SHIRTS[i % SHIRTS.length]);
    }

    return {
      pBody: body,
      pHead: head,
      dummy: new THREE.Object3D(),
    };
  }, []);

  const riderRef = useRef<THREE.Group>(null);

  useFrame(state => {
    let pIdx = 0;

    engine.lines.forEach((ln, li) => {
      const isVisible = li === 0 ? filterBlue : filterGreen;
      if (!isVisible) return;

      ln.stations.forEach((_, si) => {
        const f = ln.frames[si];
        const side = 1;
        const nx = -f.tz,
          nz = f.tx;

        for (let di = 0; di < 2; di++) {
          const waitingCount = engine.waiting[li][si][di];
          const count = Math.min(8, Math.ceil(waitingCount / 8));

          for (let k = 0; k < count; k++) {
            if (pIdx >= MAXP) break;
            const lat = (di === 0 ? 1 : -1) * (0.9 + (k % 3) * 0.15);
            const along = ((k - count / 2) * 0.4);
            const x = f.x + f.tx * along + nx * side * lat;
            const y = ln.deckY + 0.18;
            const z = f.z + f.tz * along + nz * side * lat;

            dummy.position.set(x, y, z);
            dummy.scale.set(1, 1, 1);
            dummy.rotation.set(0, (k * 1.5) % 6.28, 0);
            dummy.updateMatrix();

            pBody.setMatrixAt(pIdx, dummy.matrix);
            pHead.setMatrixAt(pIdx, dummy.matrix);
            pIdx++;
          }
        }
      });
    });

    // Clear unused slots
    for (let i = pIdx; i < MAXP; i++) {
      dummy.position.set(0, -50, 0);
      dummy.scale.set(0, 0, 0);
      dummy.updateMatrix();
      pBody.setMatrixAt(i, dummy.matrix);
      pHead.setMatrixAt(i, dummy.matrix);
    }

    pBody.instanceMatrix.needsUpdate = true;
    pHead.instanceMatrix.needsUpdate = true;

    // Animate Rider YOU marker if riding
    if (riderRef.current && rider) {
      if (rider.state === 'wait') {
        riderRef.current.position.set(rider.spot[0], rider.spot[1], rider.spot[2]);
        riderRef.current.rotation.y += 0.03;
      } else if (rider.state === 'ride' && rider.train) {
        // Rides inside the train
        const ln = engine.lines[rider.train.li];
        const pk = rider.train.p;
        const d = rider.train.dir > 0 ? pk : ln.path.L - pk;
        const s = fPose(ln, d, rider.train.dir);
        riderRef.current.position.set(s.x, s.y + 0.25, s.z);
      }
    }
  });

  const fPose = (ln: any, d: number, dir: number) => {
    const s = ln.path.pts[0];
    return { x: s.x, y: ln.deckY, z: s.z };
  };

  return (
    <group>
      <primitive object={pBody} />
      <primitive object={pHead} />

      {/* Interactive Rider YOU 3D Avatar */}
      {rider && (
        <group ref={riderRef}>
          <mesh position={[0, 0.12, 0]} castShadow>
            <cylinderGeometry args={[0.08, 0.1, 0.24, 8]} />
            <meshLambertMaterial color={THEME.metro.platformEdgeStripe} />
          </mesh>
          <mesh position={[0, 0.31, 0]} castShadow>
            <sphereGeometry args={[0.065, 8, 6]} />
            <meshLambertMaterial color="#4A372C" />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
            <ringGeometry args={[0.22, 0.3, 20]} />
            <meshBasicMaterial color={THEME.metro.platformEdgeStripe} side={THREE.DoubleSide} />
          </mesh>
        </group>
      )}
    </group>
  );
};
