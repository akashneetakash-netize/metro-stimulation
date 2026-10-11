import React, { useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { useSimStore } from '../store/useSimStore';
import landmarksData from '../data/landmarks.json';
import linesData from '../data/lines.json';
import { geoToWorld } from '../sim/math';
import { THEME } from '../theme';

// Shared refs map for DOM elements
const labelDomMap = new Map<string, HTMLElement>();

export const StationLabelsProjector: React.FC = () => {
  const { camera, size } = useThree();
  const engine = useSimStore(s => s.engine);
  const filterBlue = useSimStore(s => s.filterBlue);
  const filterGreen = useSimStore(s => s.filterGreen);
  const filterPhase2 = useSimStore(s => s.filterPhase2);
  const selectedStationKey = useSimStore(s => s.selectedStationKey);
  const rider = useSimStore(s => s.rider);

  const _v = useRef(new THREE.Vector3());

  useFrame(() => {
    const v = _v.current;
    const W = size.width;
    const H = size.height;
    const zoom = (camera as THREE.OrthographicCamera).zoom || 1;

    const place = (el: HTMLElement | undefined, x: number, y: number, z: number): boolean => {
      if (!el) return false;
      v.set(x, y, z).project(camera);

      if (v.x < -1.1 || v.x > 1.1 || v.y < -1.1 || v.y > 1.1) {
        el.style.visibility = 'hidden';
        return false;
      }
      el.style.visibility = 'visible';
      el.style.transform = `translate(${(((v.x + 1) / 2) * W).toFixed(1)}px, ${(
        ((1 - v.y) / 2) *
        H
      ).toFixed(1)}px) translate(-50%, -100%)`;
      return true;
    };

    // Project stations
    Array.from(engine.stationsMap.values()).forEach(st => {
      const el = labelDomMap.get(`st-${st.key}`);
      if (!el) return;

      const isLineVisible = st.lines.some(l => (l.lineIndex === 0 ? filterBlue : filterGreen));
      const shouldShow =
        isLineVisible && (zoom > 1.25 || st.weight >= 1.8 || st.key === selectedStationKey);

      if (!shouldShow) {
        el.style.visibility = 'hidden';
        return;
      }

      place(el, st.x, st.maxY + 1.35, st.z);
    });

    // Project landmarks
    landmarksData.labels.forEach((lm, idx) => {
      const el = labelDomMap.get(`lm-${idx}`);
      if (!el) return;

      const isSea = lm.type === 'sea';
      if (zoom < 0.7 && !isSea) {
        el.style.visibility = 'hidden';
        return;
      }

      const g = geoToWorld(lm.lat, lm.lon);
      place(el, g.x, isSea ? 0.05 : 0.6, g.z);
    });

    // Project Phase 2 corridor tags
    linesData.phase2.forEach((c, idx) => {
      const el = labelDomMap.get(`p2-${idx}`);
      if (!el) return;

      if (!filterPhase2) {
        el.style.visibility = 'hidden';
        return;
      }

      const midPt = c.pts[Math.floor(c.pts.length * 0.42)];
      const g = geoToWorld(midPt[0], midPt[1]);
      place(el, g.x, 0.4, g.z);
    });

    // Project YOU marker
    const youEl = labelDomMap.get('you');
    if (youEl) {
      if (rider && rider.state === 'wait') {
        youEl.style.display = 'block';
        place(youEl, rider.spot[0], rider.spot[1] + 0.9, rider.spot[2]);
      } else {
        youEl.style.display = 'none';
      }
    }
  });

  return null;
};

export const StationLabelsOverlay: React.FC = () => {
  const engine = useSimStore(s => s.engine);
  const filterBlue = useSimStore(s => s.filterBlue);
  const filterGreen = useSimStore(s => s.filterGreen);
  const filterPhase2 = useSimStore(s => s.filterPhase2);
  const selectedStationKey = useSimStore(s => s.selectedStationKey);
  const setSelectedStationKey = useSimStore(s => s.setSelectedStationKey);
  const simTime = useSimStore(s => s.simTime);

  return (
    <div id="labels" className="absolute inset-0 pointer-events-none overflow-hidden z-[5]">
      {/* Stations */}
      {Array.from(engine.stationsMap.values()).map(st => {
        const isVisible = st.lines.some(l => (l.lineIndex === 0 ? filterBlue : filterGreen));
        if (!isVisible) return null;

        const isSelected = selectedStationKey === st.key;
        const waitingCount = st.lines.reduce(
          (sum, l) =>
            sum +
            engine.waiting[l.lineIndex][l.stationIndex][0] +
            engine.waiting[l.lineIndex][l.stationIndex][1],
          0
        );

        const isInterchange = st.lines.length > 1;
        const primaryColor = isInterchange ? undefined : engine.lines[st.lines[0].lineIndex].color;

        return (
          <button
            key={st.key}
            ref={el => {
              if (el) labelDomMap.set(`st-${st.key}`, el);
              else labelDomMap.delete(`st-${st.key}`);
            }}
            type="button"
            onClick={() => setSelectedStationKey(st.key)}
            className={`slabel ${isSelected ? 'sel' : ''}`}
            style={{ visibility: 'hidden' }}
          >
            <span
              className={`dot ${isInterchange ? 'two' : ''}`}
              style={!isInterchange ? { background: primaryColor } : undefined}
            />
            <span className="nm">{st.name}</span>
            <span className="ct">{Math.round(waitingCount)}</span>
          </button>
        );
      })}

      {/* Landmarks */}
      {landmarksData.labels.map((lm, idx) => (
        <div
          key={idx}
          ref={el => {
            if (el) labelDomMap.set(`lm-${idx}`, el);
            else labelDomMap.delete(`lm-${idx}`);
          }}
          className={`lm ${lm.type === 'sea' ? 'sea' : ''}`}
          style={{ visibility: 'hidden' }}
        >
          {lm.text}
        </div>
      ))}

      {/* Phase 2 Corridors */}
      {filterPhase2 &&
        linesData.phase2.map((c, idx) => (
          <div
            key={idx}
            ref={el => {
              if (el) labelDomMap.set(`p2-${idx}`, el);
              else labelDomMap.delete(`p2-${idx}`);
            }}
            className="p2"
            style={{ background: c.color, visibility: 'hidden' }}
          >
            {c.name} · {c.span} · under construction
          </div>
        ))}

      {/* YOU Tag Marker */}
      <div
        ref={el => {
          if (el) labelDomMap.set('you', el);
          else labelDomMap.delete('you');
        }}
        className="you"
        style={{ display: 'none' }}
      >
        YOU
      </div>
    </div>
  );
};
