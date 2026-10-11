import React from 'react';
import { useSimStore } from '../store/useSimStore';
import { formatHHMMSS } from '../sim/timetable';
import { SIM_CONFIG } from '../data/config';
import { geoToWorld } from '../sim/math';

export const Hud: React.FC = () => {
  const simTime = useSimStore(s => s.simTime);
  const mode = useSimStore(s => s.mode);
  const engine = useSimStore(s => s.engine);
  const filterBlue = useSimStore(s => s.filterBlue);
  const filterGreen = useSimStore(s => s.filterGreen);
  const filterPhase2 = useSimStore(s => s.filterPhase2);
  const toggleFilter = useSimStore(s => s.toggleFilter);
  const setCameraFocus = useSimStore(s => s.setCameraFocus);
  const setSelectedTrainId = useSimStore(s => s.setSelectedTrainId);

  // Compute live metrics
  const activeTrains = engine.trains.filter(t => t.state !== 'gone');
  const onBoardCount = activeTrains.reduce((sum, t) => sum + t.onboard, 0);
  let waitingCount = 0;
  engine.waiting.forEach(l => l.forEach(d => (waitingCount += d[0] + d[1])));
  const loadPct = activeTrains.length
    ? Math.round((onBoardCount / (activeTrains.length * SIM_CONFIG.CAPACITY)) * 100)
    : 0;

  const blueCount = activeTrains.filter(t => t.li === 0).length;
  const greenCount = activeTrains.filter(t => t.li === 1).length;

  const handleRecenter = () => {
    const start = geoToWorld(13.068, 80.262);
    setCameraFocus({ x: start.x, z: start.z, zoom: 2.4 });
    setSelectedTrainId(null);
  };

  return (
    <>
      <header className="hud">
        <div className="hud-top">
          <h1>Chennai Metro</h1>
          <div className="clock">
            <span
              className={`live ${
                mode === 'live' ? '' : mode === 'closed' ? 'closed' : 'replay'
              }`}
            >
              <i />
              <span>
                {mode === 'live'
                  ? 'LIVE'
                  : mode === 'replay'
                  ? 'REPLAY · PEAK'
                  : mode === 'closed'
                  ? 'SERVICE CLOSED'
                  : 'SIMULATED'}
              </span>
            </span>
            <b id="clock">{formatHHMMSS(simTime)}</b>
          </div>
        </div>

        <div className="meter">
          <div className="row">
            <span className="lbl">Network load</span>
            <b id="loadPct">{loadPct}%</b>
          </div>
          <div className="bar">
            <i id="loadBar" style={{ width: `${loadPct}%` }} />
          </div>
        </div>

        <div className="stats">
          <div>
            <span className="lbl">Trains</span>
            <b id="sTrains">{activeTrains.length}</b>
          </div>
          <div>
            <span className="lbl">On board</span>
            <b id="sOn">{Math.round(onBoardCount).toLocaleString('en-IN')}</b>
          </div>
          <div>
            <span className="lbl">Waiting</span>
            <b id="sWait">{Math.round(waitingCount).toLocaleString('en-IN')}</b>
          </div>
          <div>
            <span className="lbl">Riders today</span>
            <b id="sDay">{Math.round(engine.dayEntries).toLocaleString('en-IN')}</b>
          </div>
        </div>

        <div className="chips">
          <button
            className="chip"
            aria-pressed={filterBlue}
            onClick={() => toggleFilter('blue')}
            title="Toggle Blue Line visibility"
          >
            <span className="ic" style={{ background: 'var(--blue)' }}>
              <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
                <rect x="2" y="1" width="8" height="8" rx="2" fill="#fff" />
                <rect x="3.3" y="2.5" width="5.4" height="2.4" rx=".6" fill="var(--blue)" />
                <path d="M3 11l1.5-2M9 11L7.5 9" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" />
              </svg>
            </span>
            Blue line <span className="n">{blueCount}</span>
          </button>

          <button
            className="chip"
            aria-pressed={filterGreen}
            onClick={() => toggleFilter('green')}
            title="Toggle Green Line visibility"
          >
            <span className="ic" style={{ background: 'var(--green)' }}>
              <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
                <rect x="2" y="1" width="8" height="8" rx="2" fill="#fff" />
                <rect x="3.3" y="2.5" width="5.4" height="2.4" rx=".6" fill="var(--green)" />
                <path d="M3 11l1.5-2M9 11L7.5 9" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" />
              </svg>
            </span>
            Green line <span className="n">{greenCount}</span>
          </button>

          <button
            className="chip"
            aria-pressed={filterPhase2}
            onClick={() => toggleFilter('phase2')}
            title="Toggle Phase 2 Corridors"
          >
            <span className="ic" style={{ background: '#F08A24' }}>
              <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
                <path d="M2 11V2h7M2 2l3 3M9 2v3" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
            </span>
            Phase 2 <span className="n">3</span>
          </button>
        </div>
      </header>

      {/* Recenter Button */}
      <button
        id="recenterBtn"
        type="button"
        onClick={handleRecenter}
        title="Recenter camera on central network"
        aria-label="Recenter map"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="8" />
          <line x1="12" y1="2" x2="12" y2="6" />
          <line x1="12" y1="18" x2="12" y2="22" />
          <line x1="2" y1="12" x2="6" y2="12" />
          <line x1="18" y1="12" x2="22" y2="12" />
        </svg>
      </button>
    </>
  );
};
