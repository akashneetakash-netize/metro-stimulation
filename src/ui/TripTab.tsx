import React from 'react';
import { useSimStore } from '../store/useSimStore';
import { planTrip } from '../sim/planner';

export const TripTab: React.FC = () => {
  const engine = useSimStore(s => s.engine);
  const trip = useSimStore(s => s.trip);
  const setTrip = useSimStore(s => s.setTrip);
  const startRide = useSimStore(s => s.startRide);
  const setIsPanelOpen = useSimStore(s => s.setIsPanelOpen);

  const stationKeys = Array.from(engine.stationsMap.keys());
  const plan = planTrip(trip.from, trip.to, engine.stationsMap, engine.lines);

  const dirName = (li: number, dir: number) =>
    dir > 0 ? engine.lines[li].names[engine.lines[li].n - 1] : engine.lines[li].names[0];

  const handleStartRide = () => {
    if (plan) {
      startRide(plan);
      if (window.innerWidth <= 860) setIsPanelOpen(false);
    }
  };

  return (
    <div className="flex flex-col gap-3.5">
      <div>
        <h2>Plan a trip</h2>
        <p className="sub mt-1.5">
          Pick two stations. Ride it to follow a simulated passenger through the network.
        </p>
      </div>

      <label className="f">
        <span className="lbl">From</span>
        <select
          value={trip.from}
          onChange={e => setTrip(e.target.value, trip.to)}
        >
          {stationKeys.map(k => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </select>
      </label>

      <label className="f">
        <span className="lbl">To</span>
        <select
          value={trip.to}
          onChange={e => setTrip(trip.from, e.target.value)}
        >
          {stationKeys.map(k => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </select>
      </label>

      {!plan ? (
        <div className="empty">Choose two different stations.</div>
      ) : (
        <>
          <div className="fare">
            <div>
              <span className="lbl">Fare</span>
              <b>₹{plan.fare}</b>
            </div>
            <div>
              <span className="lbl">Time</span>
              <b>~{plan.mins}m</b>
            </div>
            <div>
              <span className="lbl">Distance</span>
              <b>{plan.km.toFixed(1)}km</b>
            </div>
          </div>

          <div className="card legs">
            {plan.legs.map((leg, i) => {
              const ln = engine.lines[leg.li];
              return (
                <React.Fragment key={i}>
                  <div className="leg">
                    <span className="rail" style={{ background: ln.color }} />
                    <span className="tx">
                      <b>{ln.names[leg.from]}</b> → <b>{ln.names[leg.to]}</b>
                      <small>
                        {ln.name.toUpperCase()} · TOWARDS {dirName(leg.li, leg.dir).toUpperCase()} ·{' '}
                        {leg.stops} STOP{leg.stops > 1 ? 'S' : ''}
                      </small>
                    </span>
                  </div>
                  {i < plan.legs.length - 1 && (
                    <div className="leg">
                      <span />
                      <span className="tx">
                        <small>CHANGE PLATFORMS AT {ln.names[leg.to].toUpperCase()}</small>
                      </span>
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>

          <button className="btn amber" onClick={handleStartRide}>
            Ride this trip
          </button>

          <p className="sub m-0">
            Fare uses CMRL distance slabs (₹10 to ₹50). Times come from the live simulation and change with crowding and the hour.
          </p>
        </>
      )}
    </div>
  );
};
