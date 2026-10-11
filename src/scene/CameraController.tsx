import React, { useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { useSimStore } from '../store/useSimStore';
import { clamp, samplePath } from '../sim/math';
import { SIM_CONFIG } from '../data/config';

import { THEME } from '../theme';

export const CameraController: React.FC = () => {
  const { camera, scene } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const selectedTrainId = useSimStore(s => s.selectedTrainId);
  const cameraFocus = useSimStore(s => s.cameraFocus);
  const setCameraFocus = useSimStore(s => s.setCameraFocus);
  const engine = useSimStore(s => s.engine);

  const sunRef = useRef<THREE.DirectionalLight | null>(null);
  const targetPos = useRef(new THREE.Vector3());

  // Setup directional light that follows controls target (intensity ~1.2 with soft shadows)
  useEffect(() => {
    const sun = new THREE.DirectionalLight(
      THEME.scene.lights.sunColor,
      THEME.scene.lights.sunIntensity
    );
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.02;
    scene.add(sun);
    scene.add(sun.target);
    sunRef.current = sun;

    return () => {
      scene.remove(sun);
      scene.remove(sun.target);
    };
  }, [scene]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    let desiredTarget: { x: number; z: number; zoom?: number } | null = null;

    // Follow train if one is selected
    if (selectedTrainId) {
      const tr = engine.trains.find(t => t.id === selectedTrainId);
      if (tr && tr.state !== 'gone') {
        const ln = engine.lines[tr.li];
        const pk = tr.p + SIM_CONFIG.TRAIN_L / 2 - SIM_CONFIG.CAR_L * 0.5;
        const d = tr.dir > 0 ? pk : ln.path.L - pk;
        const s = samplePath(ln.path, d);
        desiredTarget = { x: s.x, z: s.z };
      }
    } else if (cameraFocus) {
      desiredTarget = cameraFocus;
    }

    if (desiredTarget) {
      const k = Math.min(1, delta * 4);
      controls.target.x += (desiredTarget.x - controls.target.x) * k;
      controls.target.z += (desiredTarget.z - controls.target.z) * k;
      camera.position.x += (desiredTarget.x - controls.target.x) * k;
      camera.position.z += (desiredTarget.z - controls.target.z) * k;

      if (desiredTarget.zoom && camera instanceof THREE.OrthographicCamera) {
        camera.zoom += (desiredTarget.zoom - camera.zoom) * k;
        camera.updateProjectionMatrix();
        if (Math.abs(desiredTarget.zoom - camera.zoom) < 0.05 && Math.abs(desiredTarget.x - controls.target.x) < 0.1) {
          setCameraFocus(null);
        }
      }
    }

    // Shadow camera follows target
    if (sunRef.current) {
      sunRef.current.position.set(controls.target.x - 60, 110, controls.target.z + 45);
      sunRef.current.target.position.copy(controls.target);

      if (camera instanceof THREE.OrthographicCamera) {
        const ext = 60 / camera.zoom * 0.95 + 8;
        const sc = sunRef.current.shadow.camera;
        sc.left = -ext;
        sc.right = ext;
        sc.top = ext;
        sc.bottom = -ext;
        sc.near = 1;
        sc.far = 400;
        sc.updateProjectionMatrix();
      }
    }

    controls.update();
  });

  return null;
};
