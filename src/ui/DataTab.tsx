import React from 'react';

export const DataTab: React.FC = () => {
  return (
    <div className="flex flex-col gap-3.5">
      <div>
        <h2>Where the numbers come from</h2>
      </div>

      <ul className="src">
        <li>
          <span className="tag real">Real</span> <b>Stations and lines.</b> All 43 platforms on CMRL's Blue Line (Wimco Nagar Depot – Airport, 26 stations) and Green Line (Central – St. Thomas Mount, 17 stations), with interchanges at Central and Alandur. Positions are approximate.
        </li>
        <li>
          <span className="tag real">Real</span> <b>Operating pattern.</b> Service from 05:00 to 23:00 IST, 4-car trains, peak trains about every 6 minutes. The clock follows real Indian Standard Time.
        </li>
        <li>
          <span className="tag real">Real</span> <b>Fares.</b> CMRL distance slabs from ₹10 to ₹50.
        </li>
        <li>
          <span className="tag model">Modeled</span> <b>Train positions, passengers, door events.</b> CMRL does not publish a public live feed of train positions or platform crowds, so these are simulated from the timetable pattern and a demand model tuned to roughly 3 lakh riders a day.
        </li>
        <li>
          <span className="tag model">Modeled</span> <b>Phase 2.</b> Lines 3, 4 and 5 are drawn as dashed construction corridors. The alignments are approximate.
        </li>
        <li>
          <span className="tag model">Modeled</span> <b>City.</b> The buildings are generated. The coastline, Cooum and Adyar rivers, Guindy National Park, IIT Madras, the airport, Central station and the Marina lighthouse are placed at their real locations.
        </li>
      </ul>

      <p className="sub m-0">
        If you get an official or licensed live feed, it can replace the simulated train positions and counts. The map and animation stay the same.
      </p>
    </div>
  );
};
