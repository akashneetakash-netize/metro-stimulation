import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useSimStore } from '../store/useSimStore';
import { createRibbonGeometry, samplePath } from '../sim/math';
import { SIM_CONFIG } from '../data/config';
import { THEME } from '../theme';

export const MetroTracks: React.FC = () => {
  const engine = useSimStore(s => s.engine);
  const filterBlue = useSimStore(s => s.filterBlue);
  const filterGreen = useSimStore(s => s.filterGreen);
  const setSelectedStationKey = useSimStore(s => s.setSelectedStationKey);

  const lines3D = useMemo(() => {
    return engine.lines.map((ln, li) => {
      const y = ln.deckY;
      const P = ln.path;
      const lineColor = li === 0 ? THEME.metro.blueLine : THEME.metro.greenLine;

      // Viaduct concrete deck
      const deckGeo = createRibbonGeometry(P, -0.82, 0.82, y, 0.16, undefined, 0.6);

      // Steel rails for both track sides
      const railGeos: THREE.BufferGeometry[] = [];
      for (const s of [-1, 1]) {
        railGeos.push(
          createRibbonGeometry(
            P,
            s * SIM_CONFIG.TRACK_O - 0.08,
            s * SIM_CONFIG.TRACK_O + 0.08,
            y + 0.006,
            0,
            undefined,
            0.6
          )
        );
      }

      // Pillars
      const pilDists: number[] = [];
      for (let d = 2; d < P.L - 2; d += 2.6) {
        if (P.D.some(stD => Math.abs(stD - d) < 2.4)) continue;
        pilDists.push(d);
      }

      const pilGeo = new THREE.BoxGeometry(0.34, 1, 0.34).translate(0, 0.5, 0);
      const pilMat = new THREE.MeshLambertMaterial({ color: THEME.metro.pillars });
      const pilMesh = new THREE.InstancedMesh(pilGeo, pilMat, pilDists.length);
      pilMesh.castShadow = true;
      pilMesh.receiveShadow = true;

      const dummy = new THREE.Object3D();
      pilDists.forEach((d, i) => {
        const s = samplePath(P, d);
        dummy.position.set(s.x, 0, s.z);
        dummy.rotation.set(0, Math.atan2(-s.tz, s.tx), 0);
        dummy.scale.set(1, y - 0.16, 1);
        dummy.updateMatrix();
        pilMesh.setMatrixAt(i, dummy.matrix);
      });

      return {
        line: ln,
        lineColor,
        deckGeo,
        railGeos,
        pilMesh,
      };
    });
  }, [engine]);

  return (
    <group>
      {lines3D.map(({ line, lineColor, deckGeo, railGeos, pilMesh }, li) => {
        const isVisible = li === 0 ? filterBlue : filterGreen;
        if (!isVisible) return null;

        return (
          <group key={line.id}>
            {/* Viaduct Deck */}
            <mesh geometry={deckGeo} castShadow receiveShadow>
              <meshLambertMaterial color={THEME.metro.viaductDeck} side={THREE.DoubleSide} />
            </mesh>

            {/* Rails */}
            {railGeos.map((geo, idx) => (
              <mesh key={idx} geometry={geo}>
                <meshBasicMaterial color={lineColor} side={THREE.DoubleSide} />
              </mesh>
            ))}

            {/* Concrete Pillars */}
            <primitive object={pilMesh} />

            {/* Stations */}
            {line.stations.map((st, si) => {
              const f = line.frames[si];
              const th = Math.atan2(-f.tz, f.tx);
              const y = line.deckY;

              return (
                <group
                  key={st.name}
                  position={[f.x, 0, f.z]}
                  rotation={[0, th, 0]}
                  onClick={e => {
                    e.stopPropagation();
                    setSelectedStationKey(st.name);
                  }}
                  onPointerOver={e => {
                    e.stopPropagation();
                    document.body.style.cursor = 'pointer';
                  }}
                  onPointerOut={() => {
                    document.body.style.cursor = 'default';
                  }}
                >
                  {/* Concourse Box */}
                  <mesh position={[0, (y - 0.18) / 2, 0]} castShadow receiveShadow>
                    <boxGeometry args={[3.6, y - 0.18, 2.7]} />
                    <meshLambertMaterial color={THEME.metro.concourse} />
                  </mesh>

                  {/* Line Stripe */}
                  <mesh position={[0, y - 0.32, 0]}>
                    <boxGeometry args={[3.64, 0.1, 2.74]} />
                    <meshBasicMaterial color={lineColor} />
                  </mesh>

                  {/* Platforms */}
                  {[-1, 1].map(sd => (
                    <group key={sd}>
                      {/* Platform surface: #DCDCE4 */}
                      <mesh position={[0, y + 0.03, sd * 1.0]} castShadow receiveShadow>
                        <boxGeometry args={[4.6, 0.3, 0.56]} />
                        <meshLambertMaterial color={THEME.metro.platformSurface} />
                      </mesh>

                      {/* Platform edge stripe: #F2C230 */}
                      <mesh position={[0, y + 0.185, sd * 0.76]}>
                        <boxGeometry args={[4.6, 0.012, 0.06]} />
                        <meshBasicMaterial color={THEME.metro.platformEdgeStripe} />
                      </mesh>

                      {/* Station Canopy */}
                      <mesh position={[0, y + 1.0, sd * 1.12]} castShadow>
                        <boxGeometry args={[4.8, 0.05, 0.42]} />
                        <meshLambertMaterial color={THEME.metro.canopy} />
                      </mesh>

                      {/* Canopy accent stripe */}
                      <mesh position={[0, y + 0.96, sd * 1.33]}>
                        <boxGeometry args={[4.8, 0.09, 0.03]} />
                        <meshBasicMaterial color={lineColor} />
                      </mesh>

                      {/* Canopy support columns */}
                      {[-2.1, 0, 2.1].map(px => (
                        <mesh key={px} position={[px, y + 0.59, sd * 1.25]} castShadow>
                          <boxGeometry args={[0.06, 0.82, 0.06]} />
                          <meshLambertMaterial color={THEME.metro.canopy} />
                        </mesh>
                      ))}
                    </group>
                  ))}
                </group>
              );
            })}
          </group>
        );
      })}
    </group>
  );
};
