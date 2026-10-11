import React from 'react';
import { useSimStore } from '../store/useSimStore';
import { THEME } from '../theme';

export const FollowBanner: React.FC = () => {
  const selectedTrainId = useSimStore(s => s.selectedTrainId);
  const setSelectedTrainId = useSimStore(s => s.setSelectedTrainId);
  const stopRide = useSimStore(s => s.stopRide);
  const rider = useSimStore(s => s.rider);
  const engine = useSimStore(s => s.engine);

  if (!selectedTrainId) return null;

  const tr = engine.trains.find(t => t.id === selectedTrainId);
  if (!tr || tr.state === 'gone') return null;

  const ln = engine.lines[tr.li];
  const isRiding = rider && rider.train === tr;

  const stName = ln.names[engine.curStation(tr)];
  const stopsLeft = ln.n - 1 - tr.stopIdx;
  const who = isRiding ? `YOU ON ${tr.id}` : tr.id;
  const dirName = tr.dir > 0 ? ln.names[ln.n - 1] : ln.names[0];

  const handleExit = () => {
    if (isRiding) stopRide();
    setSelectedTrainId(null);
  };

  return (
    <div id="follow" style={{ background: THEME.ui.infoBanner, color: '#FFFFFF' }}>
      <span className="t">
        {who} → {dirName} · {Math.round(tr.onboard).toLocaleString('en-IN')} on board ·{' '}
        {tr.state === 'dwell' ? 'at' : 'next'}{' '}
        <span className="st-name" style={{ color: THEME.ui.stationHighlight }}>
          {stName}
        </span>{' '}
        · {stopsLeft} stops left
      </span>
      <button onClick={handleExit} type="button">
        Exit
      </button>
    </div>
  );
};
