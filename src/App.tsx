import { useEffect, useRef, useState } from 'react';
import { GameHud } from './components/GameHud';
import { Minimap, type MinimapHandle } from './components/Minimap';
import { TitleOverlay } from './components/TitleOverlay';
import type { HudSnapshot } from './game/types';
import { VillageEngine } from './three/VillageEngine';

const INITIAL_HUD: HudSnapshot = {
  mode: 'title',
  score: 0,
  bestScore: 0,
  elapsedSeconds: 0,
  discoveredIds: [],
  collectedIds: [],
  nearestLandmark: null,
  activeToast: null,
  timeOfDay: 'golden',
  cameraMode: 'third',
  muted: false,
  playerX: 0,
  playerZ: -2,
  playerYaw: 0,
  roadLabel: 'कोनी तिराहा · Koni Tiraha',
};

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<VillageEngine | null>(null);
  const minimapRef = useRef<MinimapHandle | null>(null);
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const params = new URLSearchParams(window.location.search);
    const autoStart = params.get('autostart') === '1';

    const engine = new VillageEngine(
      container,
      {
        onHudUpdate: (snapshot) => setHud(snapshot),
        onMinimapTick: (x, z, yaw, discovered, collected) => {
          minimapRef.current?.draw(x, z, yaw, discovered, collected);
        },
      },
      autoStart
    );
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  return (
    <main className="relative w-full h-full overflow-hidden bg-[#1c1611]">
      {/* Isolated WebGL canvas mount */}
      <div
        ref={mountRef}
        data-testid="village-canvas"
        className="w-full h-full absolute inset-0"
      />

      {/* Title Screen */}
      {hud.mode === 'title' && (
        <TitleOverlay
          bestScore={hud.bestScore}
          onStart={() => engineRef.current?.startGame()}
        />
      )}

      {/* Playing Minimap (bottom-right, hidden on title) */}
      {hud.mode !== 'title' && (
        <div className="fixed bottom-4 right-4 z-10 pointer-events-none hidden sm:block">
          <Minimap ref={minimapRef} />
        </div>
      )}

      {/* Game HUD, Collapsible Dock & Status Modals */}
      <GameHud
        hud={hud}
        onPause={() => engineRef.current?.pauseGame()}
        onResume={() => engineRef.current?.resumeGame()}
        onRestart={() => engineRef.current?.restartGame()}
        onTitle={() => engineRef.current?.returnToTitle()}
        onKeepExploring={() => engineRef.current?.keepExploringAfterVictory()}
        onToggleMute={() => engineRef.current?.toggleMute()}
        onToggleCamera={() => engineRef.current?.toggleCameraMode()}
        onTimeChange={(t) => engineRef.current?.applyTimeOfDay(t)}
        onWarp={(id) => engineRef.current?.warpToLandmark(id)}
        onInspect={() => engineRef.current?.inspectNearest()}
        onVirtualMove={(x, y) => engineRef.current?.setVirtualMove(x, y)}
        onRotateCamera={(deltaRad) => engineRef.current?.rotateCamera(deltaRad)}
      />
    </main>
  );
}
