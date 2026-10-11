import React from 'react';
import * as THREE from 'three';
import { useSimStore } from '../store/useSimStore';
import { geoToWorld } from '../sim/math';

import { THEME } from '../theme';

export const Landmarks: React.FC = () => {
  const setSelectedStationKey = useSimStore(s => s.setSelectedStationKey);
  const showToast = useSimStore(s => s.showToast);

  // 1. Chennai Central Heritage Station (Red Brick Victorian Gothic + Clock Tower)
  const centralPos = geoToWorld(13.0838, 80.2772);

  // 2. Marina Lighthouse
  const lighthousePos = geoToWorld(13.0398, 80.2815);

  // 3. Anna Nagar Tower
  const annaTowerPos = geoToWorld(13.0855, 80.2105);

  // 4. Chennai International Airport Terminal
  const airportTermPos = geoToWorld(12.9818, 80.167);

  const handleClick = (key: string, name: string) => {
    setSelectedStationKey(key);
    showToast(`Viewing landmark near ${name}`);
  };

  return (
    <group>
      {/* Chennai Central Railway Station */}
      <group
        position={[centralPos.x, 0, centralPos.z]}
        rotation={[0, 0.15, 0]}
        onClick={e => {
          e.stopPropagation();
          handleClick('Chennai Central', 'Chennai Central');
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'default';
        }}
      >
        {/* Main Red-brick Building Base */}
        <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.4, 1.1, 1.6]} />
          <meshLambertMaterial color="#C9644D" />
        </mesh>
        {/* Central Clock Tower */}
        <mesh position={[0, 1.6, 0]} castShadow>
          <boxGeometry args={[0.7, 3.2, 0.7]} />
          <meshLambertMaterial color="#C9644D" />
        </mesh>
        {/* Clock Tower Spire */}
        <mesh position={[0, 3.6, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[0.55, 0.8, 4]} />
          <meshLambertMaterial color="#FAF6EF" />
        </mesh>
        {/* Side Turrets */}
        {[-2, 2].map(sx => (
          <mesh key={sx} position={[sx, 0.9, 0]} castShadow>
            <boxGeometry args={[0.45, 1.8, 0.45]} />
            <meshLambertMaterial color="#C9644D" />
          </mesh>
        ))}
      </group>

      {/* Marina Lighthouse */}
      <group position={[lighthousePos.x, 0, lighthousePos.z]}>
        {[0, 1, 2, 3, 4].map(i => (
          <mesh key={i} position={[0, 0.35 + i * 0.7, 0]} castShadow>
            <cylinderGeometry args={[0.34 - i * 0.02, 0.36 - i * 0.02, 0.7, 14]} />
            <meshLambertMaterial color={i % 2 ? '#FFFFFF' : '#E0524A'} />
          </mesh>
        ))}
        {/* Beacon */}
        <mesh position={[0, 3.7, 0]}>
          <cylinderGeometry args={[0.22, 0.26, 0.4, 10]} />
          <meshBasicMaterial color="#FFE08A" />
        </mesh>
      </group>

      {/* Anna Nagar Tower */}
      <group
        position={[annaTowerPos.x, 0, annaTowerPos.z]}
        onClick={e => {
          e.stopPropagation();
          handleClick('Anna Nagar Tower', 'Anna Nagar Tower');
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'default';
        }}
      >
        {/* Tower Stem */}
        <mesh position={[0, 1.6, 0]} castShadow>
          <cylinderGeometry args={[0.28, 0.38, 3.2, 12]} />
          <meshLambertMaterial color="#E3E0DE" />
        </mesh>
        {/* Observation Viewing Deck */}
        <mesh position={[0, 3.0, 0]} castShadow>
          <cylinderGeometry args={[0.85, 0.65, 0.4, 16]} />
          <meshLambertMaterial color="#4F5366" />
        </mesh>
        {/* Spire */}
        <mesh position={[0, 3.8, 0]}>
          <cylinderGeometry args={[0.04, 0.08, 1.2, 8]} />
          <meshLambertMaterial color="#FFFFFF" />
        </mesh>
      </group>

      {/* Chennai Airport Terminal */}
      <group
        position={[airportTermPos.x, 0, airportTermPos.z]}
        rotation={[0, 0.33, 0]}
        onClick={e => {
          e.stopPropagation();
          handleClick('Chennai Airport', 'Chennai Airport');
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'default';
        }}
      >
        {/* Terminal Hall */}
        <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.2, 0.6, 2.2]} />
          <meshLambertMaterial color="#FFFFFF" />
        </mesh>
        {/* Canopy Roof */}
        <mesh position={[0, 0.7, 0.8]} castShadow>
          <boxGeometry args={[4.6, 0.08, 1.6]} />
          <meshLambertMaterial color={THEME.metro.blueLine} />
        </mesh>
      </group>
    </group>
  );
};
