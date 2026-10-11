import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { Terrain } from './Terrain';
import { MetroTracks } from './MetroTracks';
import { MetroTrains } from './MetroTrains';
import { Passengers } from './Passengers';
import { Landmarks } from './Landmarks';
import { Cranes } from './Cranes';
import { StationLabelsProjector, StationLabelsOverlay } from './StationLabels';
import { CameraController } from './CameraController';
import { geoToWorld } from '../sim/math';
import { GEO_CONFIG } from '../data/config';
import { THEME } from '../theme';

export const SceneContainer: React.FC = () => {
  const start = geoToWorld(13.068, 80.262);

  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden bg-[#E7E6EF]">
      <Canvas
        shadows
        orthographic
        camera={{
          position: [start.x + 120, 125, start.z + 120],
          zoom: 2.4,
          left: -GEO_CONFIG.VIEW / 2,
          right: GEO_CONFIG.VIEW / 2,
          top: GEO_CONFIG.VIEW / 2,
          bottom: -GEO_CONFIG.VIEW / 2,
          near: -2000,
          far: 4000,
        }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
        }}
        onCreated={({ scene }) => {
          scene.background = new THREE.Color(THEME.scene.background);
        }}
      >
        {/* Soft, natural hemisphere fill light */}
        <hemisphereLight
          args={[
            THEME.scene.lights.hemiSky,
            THEME.scene.lights.hemiGround,
            THEME.scene.lights.hemiIntensity,
          ]}
        />

        {/* Orbit Controls */}
        <OrbitControls
          makeDefault
          target={[start.x, 0, start.z]}
          enableDamping
          dampingFactor={0.12}
          screenSpacePanning={false}
          minZoom={0.28}
          maxZoom={9}
          minPolarAngle={0.35}
          maxPolarAngle={1.12}
          mouseButtons={{
            LEFT: THREE.MOUSE.PAN,
            MIDDLE: THREE.MOUSE.DOLLY,
            RIGHT: THREE.MOUSE.ROTATE,
          }}
          touches={{
            ONE: THREE.TOUCH.PAN,
            TWO: THREE.TOUCH.DOLLY_ROTATE,
          }}
        />

        {/* Dynamic Camera & Shadow-casting Sun Controller */}
        <CameraController />

        {/* 3D Scene Components */}
        <Terrain />
        <MetroTracks />
        <MetroTrains />
        <Passengers />
        <Landmarks />
        <Cranes />
        <StationLabelsProjector />
      </Canvas>

      {/* Screen-Space 2D Labels Overlay */}
      <StationLabelsOverlay />
    </div>
  );
};
