import React from 'react';
import { useSimStore } from '../store/useSimStore';
import { formatHHMM } from '../sim/timetable';

export const Dock: React.FC = () => {
  const speed = useSimStore(s => s.speed);
  const setSpeed = useSimStore(s => s.setSpeed);
  const syncNow = useSimStore(s => s.syncNow);
  const events = useSimStore(s => s.events);
  const isPanelOpen = useSimStore(s => s.isPanelOpen);
  const setIsPanelOpen = useSimStore(s => s.setIsPanelOpen);

  const latestEvent = events[0];

  return (
    <>
      <div className="dock">
        {/* Live Event Ticker */}
        <div className="ticker" id="ticker">
          <span className="tm" id="tkTime">
            {latestEvent ? formatHHMM(latestEvent.t) : '--:--'}
          </span>
          <span
            className="msg"
            id="tkMsg"
            dangerouslySetInnerHTML={{
              __html: latestEvent
                ? latestEvent.html
                : 'Watching platforms for the next door opening…',
            }}
          />
        </div>

        {/* Speed Multipliers */}
        <div className="seg" role="group" aria-label="Simulation speed">
          {[1, 10, 30, 60].map(s => (
            <button
              key={s}
              aria-pressed={speed === s}
              onClick={() => setSpeed(s)}
            >
              {s === 1 ? '1× LIVE' : `${s}×`}
            </button>
          ))}
        </div>

        {/* Sync Now Button */}
        <button
          className="btn ghost"
          id="syncBtn"
          type="button"
          style={{ borderRadius: 999 }}
          onClick={syncNow}
        >
          Sync now
        </button>

        {/* Mobile Details Toggle */}
        <button
          className="btn more"
          id="moreBtn"
          type="button"
          style={{ borderRadius: 999 }}
          onClick={() => setIsPanelOpen(!isPanelOpen)}
        >
          Details
        </button>
      </div>

      {/* Navigation Hint */}
      <div className="hint">
        Drag to pan · Right-drag to rotate · Scroll to zoom · Tap a train or station
      </div>
    </>
  );
};
