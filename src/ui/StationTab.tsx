import React from 'react';
import { useSimStore } from '../store/useSimStore';
import landmarksData from '../data/landmarks.json';

export const StationTab: React.FC = () => {
  const engine = useSimStore(s => s.engine);
  const selectedStationKey = useSimStore(s => s.selectedStationKey);
  const setTrip = useSimStore(s => s.setTrip);
  const setActiveTab = useSimStore(s => s.setActiveTab);

  if (!selectedStationKey) {
    return (
      <div className="empty">
        Tap any station on the map to see its platforms, waiting passengers, and the next trains.
      </div>
    );
  }

  const S = engine.stationsMap.get(selectedStationKey);
  if (!S) return null;

  const fullName = (landmarksData.fullNames as Record<string, string>)[S.name];
  const dirName = (li: number, dir: number) =>
    dir > 0 ? engine.lines[li].names[engine.lines[li].n - 1] : engine.lines[li].names[0];

  const formatETA = (s: number) =>
    s < 45 ? 'arriving' : `${Math.floor(s / 60)} min ${String(Math.floor(s % 60)).padStart(2, '0')} s`;

  return (
    <div className="flex flex-col gap-3.5">
      <div>
        <h2>{S.name}</h2>
        {fullName && <p className="sub mt-1.5">{fullName}</p>}
      </div>

      <div className="fare">
        <div>
          <span className="lbl">Entries today</span>
          <b>{Math.round(S.entries).toLocaleString('en-IN')}</b>
        </div>
        <div>
          <span className="lbl">Exits today</span>
          <b>{Math.round(S.exits).toLocaleString('en-IN')}</b>
        </div>
        <div>
          <span className="lbl">Lines</span>
          <b>{S.lines.length}</b>
        </div>
      </div>

      {S.lines.map((l, idx) => {
        const ln = engine.lines[l.lineIndex];
        return (
          <div key={idx} className="card">
            <div className="lhead">
              <span className="lname">
                <span className="sw" style={{ background: ln.color }} />
                {ln.name}
              </span>
              <span className="lbl">Platform level {l.lineIndex === 0 ? '1' : '2'}</span>
            </div>

            {[1, -1].map(dir => {
              const di = dir > 0 ? 0 : 1;
              if ((dir > 0 && l.stationIndex === ln.n - 1) || (dir < 0 && l.stationIndex === 0)) {
                return null;
              }
              const eta = engine.getETA(l.lineIndex, l.stationIndex, dir);
              const waiting = engine.waiting[l.lineIndex][l.stationIndex][di];

              return (
                <div key={dir} className="dirrow">
                  <span className="to">To {dirName(l.lineIndex, dir)}</span>
                  <span className="w">{Math.round(waiting).toLocaleString('en-IN')}</span>
                  <span className="nx">
                    {eta
                      ? eta.s === 0
                        ? `${eta.tr.id} at platform · doors ${eta.tr.doors > 0.5 ? 'open' : 'closing'}`
                        : `Next ${eta.tr.id} in ${formatETA(eta.s)} · ${Math.round(eta.tr.onboard)} on board`
                      : 'No train approaching'}
                  </span>
                </div>
              );
            })}
          </div>
        );
      })}

      <div className="row2">
        <button
          className="btn ghost"
          onClick={() => {
            setTrip(S.key, 'Chennai Airport');
            setActiveTab('trip');
          }}
        >
          Trip from here
        </button>
        <button
          className="btn ghost"
          onClick={() => {
            setTrip('Chennai Central', S.key);
            setActiveTab('trip');
          }}
        >
          Trip to here
        </button>
      </div>
    </div>
  );
};
