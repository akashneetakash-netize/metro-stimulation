import React from 'react';
import { useSimStore } from '../store/useSimStore';
import { NetworkTab } from './NetworkTab';
import { StationTab } from './StationTab';
import { TripTab } from './TripTab';
import { DataTab } from './DataTab';

export const DetailsPanel: React.FC = () => {
  const activeTab = useSimStore(s => s.activeTab);
  const setActiveTab = useSimStore(s => s.setActiveTab);
  const isPanelOpen = useSimStore(s => s.isPanelOpen);

  return (
    <aside
      id="panel"
      className={`panel ${isPanelOpen ? 'open' : ''}`}
      aria-label="Network Details and Trip Planner"
    >
      {/* Tabs */}
      <div className="tabs" role="tablist">
        <button
          role="tab"
          aria-selected={activeTab === 'network'}
          onClick={() => setActiveTab('network')}
        >
          Network
        </button>
        <button
          role="tab"
          aria-selected={activeTab === 'station'}
          onClick={() => setActiveTab('station')}
        >
          Station
        </button>
        <button
          role="tab"
          aria-selected={activeTab === 'trip'}
          onClick={() => setActiveTab('trip')}
        >
          Trip
        </button>
        <button
          role="tab"
          aria-selected={activeTab === 'data'}
          onClick={() => setActiveTab('data')}
        >
          Data
        </button>
      </div>

      {/* Tab Content Body */}
      <div className="pbody">
        {activeTab === 'network' && <NetworkTab />}
        {activeTab === 'station' && <StationTab />}
        {activeTab === 'trip' && <TripTab />}
        {activeTab === 'data' && <DataTab />}
      </div>
    </aside>
  );
};
