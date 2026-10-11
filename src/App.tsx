import React from 'react';
import { SceneContainer } from './scene/SceneContainer';
import { Hud } from './ui/Hud';
import { FollowBanner } from './ui/FollowBanner';
import { DetailsPanel } from './ui/DetailsPanel';
import { Dock } from './ui/Dock';
import { Toast } from './ui/Toast';

export const App: React.FC = () => {
  return (
    <div id="app" className="relative w-full h-full overflow-hidden select-none">
      {/* 3D WebGL Three.js Fiber Canvas */}
      <SceneContainer />

      {/* Frosted Glass HUD */}
      <Hud />

      {/* Train Follow Banner Pill */}
      <FollowBanner />

      {/* Details Slide-out Panel */}
      <DetailsPanel />

      {/* Bottom Dock Controls & Ticker */}
      <Dock />

      {/* Toast Notification Alert */}
      <Toast />
    </div>
  );
};

export default App;
