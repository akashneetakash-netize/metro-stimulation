import React from 'react';
import { useSimStore } from '../store/useSimStore';
import { formatHHMM, getHeadwayMinutes } from '../sim/timetable';
import { SIM_CONFIG } from '../data/config';

export const NetworkTab: React.FC = () => {
  const engine = useSimStore(s => s.engine);
  const simTime = useSimStore(s => s.simTime);
  const setSelectedTrainId = useSimStore(s => s.setSelectedTrainId);
  const setSelectedStationKey = useSimStore(s => s.setSelectedStationKey);

  const headway = getHeadwayMinutes(simTime / 3600);

  // Line stats
  const lineStats = engine.lines.map((ln, li) => {
    const tr = engine.trains.filter(t => t.li === li && t.state !== 'gone');
    const on = tr.reduce((sum, t) => sum + t.onboard, 0);
    const load = tr.length ? on / (tr.length * SIM_CONFIG.CAPACITY) : 0;
    return { line: ln, count: tr.length, on, load };
  });

  // Busiest trains
  const busyTrains = engine.trains
    .filter(t => t.state !== 'gone')
    .sort((a, b) => b.onboard - a.onboard)
    .slice(0, 6);

  // Busiest platforms
  const busyPlatforms = Array.from(engine.stationsMap.values())
    .map(st => {
      const waiting = st.lines.reduce(
        (sum, l) =>
          sum + engine.waiting[l.lineIndex][l.stationIndex][0] + engine.waiting[l.lineIndex][l.stationIndex][1],
        0
      );
      return { station: st, waiting };
    })
    .sort((a, b) => b.waiting - a.waiting)
    .slice(0, 5);

  const dirName = (li: number, dir: number) =>
    dir > 0 ? engine.lines[li].names[engine.lines[li].n - 1] : engine.lines[li].names[0];

  return (
    <div className="flex flex-col gap-3.5">
      <div>
        <h2>Network right now</h2>
        <p className="sub mt-1.5">
          {formatHHMM(simTime)} IST · trains every {headway} min at this hour
        </p>
      </div>

      {/* Line Cards */}
      {lineStats.map(({ line, count, on, load }) => (
        <div key={line.id} className="card">
          <div className="lhead">
            <span className="lname">
              <span className="sw" style={{ background: line.color }} />
              {line.name}
            </span>
            <span className="lbl">{line.n} stations</span>
          </div>

          <div className="kv">
            <div>
              <span className="lbl">Trains</span>
              <b>{count}</b>
            </div>
            <div>
              <span className="lbl">On board</span>
              <b>{Math.round(on).toLocaleString('en-IN')}</b>
            </div>
            <div>
              <span className="lbl">Load</span>
              <b>{Math.round(load * 100)}%</b>
            </div>
          </div>

          <div className="minibar">
            <i style={{ width: `${Math.round(load * 100)}%`, background: line.color }} />
          </div>

          <span className="lbl tracking-normal">
            {line.names[0]} ↔ {line.names[line.n - 1]}
          </span>
        </div>
      ))}

      {/* Busiest Trains */}
      <div>
        <span className="lbl">Busiest trains · tap to follow</span>
        <div className="list mt-1.5">
          {busyTrains.length ? (
            busyTrains.map(tr => {
              const ln = engine.lines[tr.li];
              const stName = ln.names[engine.curStation(tr)];
              return (
                <button
                  key={tr.id}
                  onClick={() => setSelectedTrainId(tr.id)}
                >
                  <span className="tid" style={{ background: ln.color }}>
                    {tr.id}
                  </span>
                  <span className="mid">
                    {tr.state === 'dwell' ? 'At' : 'Next'} {stName} → {dirName(tr.li, tr.dir)}
                  </span>
                  <span className="rt">{Math.round(tr.onboard).toLocaleString('en-IN')}</span>
                </button>
              );
            })
          ) : (
            <div className="empty">No trains in service. Service runs 05:00 to 23:00.</div>
          )}
        </div>
      </div>

      {/* Busiest Platforms */}
      <div>
        <span className="lbl">Busiest platforms</span>
        <div className="list mt-1.5">
          {busyPlatforms.map(({ station, waiting }) => (
            <button
              key={station.key}
              onClick={() => setSelectedStationKey(station.key)}
            >
              <span
                className="sw"
                style={{
                  background:
                    station.lines.length > 1
                      ? 'linear-gradient(135deg,var(--blue) 50%,var(--green) 50%)'
                      : engine.lines[station.lines[0].lineIndex].color,
                }}
              />
              <span className="mid">{station.name}</span>
              <span className="rt">{Math.round(waiting).toLocaleString('en-IN')} waiting</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
