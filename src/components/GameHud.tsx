import { useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Eye,
  Pause,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { DIYA_PICKUPS, LANDMARKS } from '../game/landmarks';
import type { HudSnapshot, TimeOfDay } from '../game/types';
import { formatElapsed } from '../game/worldLogic';

interface GameHudProps {
  hud: HudSnapshot;
  onPause: () => void;
  onResume: () => void;
  onRestart: () => void;
  onTitle: () => void;
  onKeepExploring: () => void;
  onToggleMute: () => void;
  onToggleCamera: () => void;
  onRotateCamera: (deltaRad: number) => void;
  onTimeChange: (t: TimeOfDay) => void;
  onWarp: (landmarkId: string) => void;
  onInspect: () => void;
  onVirtualMove: (x: number, y: number) => void;
}

const TIME_OPTIONS: { id: TimeOfDay; label: string }[] = [
  { id: 'morning', label: 'Morning' },
  { id: 'noon', label: 'Noon' },
  { id: 'golden', label: 'Golden Hour' },
  { id: 'evening', label: 'Evening' },
];

const QUICK_WARPS: { id: string; label: string }[] = [
  { id: 'koni-tiraha', label: 'Tiraha' },
  { id: 'hanuman-sadhu-kuti', label: 'Hanuman' },
  { id: 'gorakhpur-bridge', label: 'Bridge' },
  { id: 'bholenath-shamshan', label: 'Bholenath' },
  { id: 'indianoil-pump', label: 'IndianOil' },
  { id: 'aman-mobile', label: 'Aman Mobile' },
  { id: 'kasia-4lane-gantry', label: '6-Lane' },
  { id: 'temple-complex', label: 'Temples' },
  { id: 'neeraj-mobile', label: 'Mobile' },
  { id: 'pipraich-gate', label: 'Gate' },
  { id: 'gym-class-carpenter', label: 'Gym' },
  { id: 'sunny-kirana', label: 'Kirana' },
  { id: 'hardware-store', label: 'Hardware' },
  { id: 'five-towers-construction', label: '5 Towers' },
  { id: 'csc-medical-iron', label: 'CSC' },
  { id: 'sharma-salon-ro', label: 'RO · Salon' },
  { id: 'kacha-transformer', label: 'Kacha' },
  { id: 'west-kacha-buildings', label: 'W. Kacha' },
  { id: 'dih-baba-temple', label: 'Dih Baba' },
  { id: 'primary-school-koni', label: 'School' },
  { id: 'community-toilet-fork', label: 'Fork' },
  { id: 'panchayat-bhawan', label: 'Panchayat' },
  { id: 'sharma-niwas', label: 'Sharma Niwas' },
  { id: 'village-pond-drain', label: 'Pond' },
  { id: 'kali-mata-mandir', label: 'Kali Mata' },
  { id: 'gupta-janseva', label: 'Gupta' },
  { id: 'ring-highway-overpass', label: '4-Lane' },
  { id: 'pipraich-underpass', label: 'Underpass' },
];

export function GameHud({
  hud,
  onPause,
  onResume,
  onRestart,
  onTitle,
  onKeepExploring,
  onToggleMute,
  onToggleCamera,
  onRotateCamera,
  onTimeChange,
  onWarp,
  onInspect,
  onVirtualMove,
}: GameHudProps) {
  const [dockOpen, setDockOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (hud.mode !== 'playing') return;
      if (e.code === 'KeyH' && !e.repeat) {
        setDockOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hud.mode]);

  if (hud.mode === 'title') return null;

  return (
    <>
      {/* Top-Left Compact Telemetry Readout */}
      <div className="fixed top-3 left-3 sm:top-4 sm:left-4 z-10 pointer-events-none flex flex-col gap-1.5">
        <div
          className="px-2.5 py-2 sm:px-3.5 sm:py-2.5 rounded-lg border border-amber-200/20 flex items-center gap-2.5 sm:gap-4 shadow-md"
          style={{ backgroundColor: 'rgba(24, 19, 14, 0.86)' }}
        >
          <div className="flex flex-col">
            <span className="text-[10px] font-semibold tracking-wider text-amber-300/80 uppercase">
              Score
            </span>
            <span className="text-lg sm:text-xl font-bold leading-none text-amber-50 tabular-nums" data-testid="hud-score">
              {Math.round(hud.score)}
            </span>
          </div>

          <div className="w-px h-6 bg-amber-200/15" aria-hidden="true" />

          <div className="flex items-center gap-1.5 sm:gap-2">
            <svg viewBox="0 0 24 24" className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" aria-hidden="true">
              <path d="M12 2L19 12L12 22L5 12Z" fill="#f59e0b" stroke="#291d14" strokeWidth="1.8" />
              <path d="M12 6L15.5 12L12 18L8.5 12Z" fill="#fde68a" />
            </svg>
            <div className="flex flex-col">
              <span className="text-[10px] font-semibold tracking-wider text-amber-300/80 uppercase">
                Places
              </span>
              <span className="text-base sm:text-lg font-bold leading-none text-amber-50 tabular-nums" data-testid="hud-landmarks">
                {hud.discoveredIds.length}/{LANDMARKS.length}
              </span>
            </div>
          </div>

          <div className="w-px h-6 bg-amber-200/15" aria-hidden="true" />

          <div className="flex items-center gap-1.5 sm:gap-2">
            <svg viewBox="0 0 24 24" className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" aria-hidden="true">
              <path d="M12 3C14 6.5 15.5 8.5 15.5 10.5C15.5 12.6 13.9 14 12 14C10.1 14 8.5 12.6 8.5 10.5C8.5 8.5 10 6.5 12 3Z" fill="#fde047" stroke="#291d14" strokeWidth="1.4" />
              <path d="M4 15H20L17.5 20H6.5L4 15Z" fill="#d97706" stroke="#291d14" strokeWidth="1.6" />
            </svg>
            <div className="flex flex-col">
              <span className="text-[10px] font-semibold tracking-wider text-amber-300/80 uppercase">
                Diyas
              </span>
              <span className="text-base sm:text-lg font-bold leading-none text-amber-50 tabular-nums" data-testid="hud-diyas">
                {hud.collectedIds.length}/{DIYA_PICKUPS.length}
              </span>
            </div>
          </div>
        </div>

        <div
          className="px-2.5 py-1 rounded-md text-[11px] sm:text-xs text-amber-100/95 font-hindi self-start border border-amber-200/15 max-w-[260px] truncate"
          style={{ backgroundColor: 'rgba(24, 19, 14, 0.80)' }}
          data-testid="hud-road"
        >
          {hud.roadLabel}
        </div>
      </div>

      {/* Top-Right Utility Controls */}
      <div className="fixed top-3 right-3 sm:top-4 sm:right-4 z-10 flex items-center gap-1.5 sm:gap-2 pointer-events-auto">
        <button
          type="button"
          tabIndex={-1}
          onClick={(e) => {
            onToggleCamera();
            e.currentTarget.blur();
          }}
          aria-label={hud.cameraMode === 'third' ? 'Switch to first-person camera' : 'Switch to third-person camera'}
          title="Camera view (V)"
          className="w-10 h-10 rounded-lg border border-amber-200/20 text-amber-100 hover:text-amber-300 flex items-center justify-center cursor-pointer transition-colors"
          style={{ backgroundColor: 'rgba(24, 19, 14, 0.86)' }}
        >
          <Eye className="w-4 h-4" />
        </button>
        <button
          type="button"
          tabIndex={-1}
          onClick={(e) => {
            onToggleMute();
            e.currentTarget.blur();
          }}
          aria-label={hud.muted ? 'Unmute audio' : 'Mute audio'}
          title="Sound (M)"
          className="w-10 h-10 rounded-lg border border-amber-200/20 text-amber-100 hover:text-amber-300 flex items-center justify-center cursor-pointer transition-colors"
          style={{ backgroundColor: 'rgba(24, 19, 14, 0.86)' }}
        >
          {hud.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
        <button
          type="button"
          tabIndex={-1}
          onClick={(e) => {
            onPause();
            e.currentTarget.blur();
          }}
          aria-label="Pause game"
          title="Pause (Esc)"
          className="w-10 h-10 rounded-lg border border-amber-200/20 text-amber-100 hover:text-amber-300 flex items-center justify-center cursor-pointer transition-colors"
          style={{ backgroundColor: 'rgba(24, 19, 14, 0.86)' }}
        >
          <Pause className="w-4 h-4" />
        </button>
      </div>

      {/* Discovery Toast — top-center on desktop, safely below top counters on mobile */}
      {hud.activeToast && (
        <div
          className="fixed top-24 sm:top-4 left-1/2 -translate-x-1/2 z-20 max-w-[min(430px,90vw)] w-full pointer-events-none"
          role="status"
          aria-live="polite"
        >
          <div
            className="rounded-lg border border-amber-300/40 px-4 py-2.5 shadow-xl"
            style={{ backgroundColor: 'rgba(24, 18, 13, 0.94)' }}
          >
            <div className="flex items-baseline justify-between gap-3">
              <div className="font-hindi text-sm sm:text-base font-bold text-amber-300 leading-tight">
                {hud.activeToast.titleHi}
              </div>
              <span className="text-xs font-semibold text-emerald-300 tabular-nums shrink-0">
                +{hud.activeToast.points}
              </span>
            </div>
            <div className="text-xs font-medium text-amber-50/90 mt-0.5">
              {hud.activeToast.titleEn}
            </div>
            <p className="font-hindi text-xs text-stone-200/90 mt-1 leading-relaxed">
              {hud.activeToast.descriptionHi}
            </p>
          </div>
        </div>
      )}

      {/* Nearby Landmark Inspect Prompt (mobile: above Look buttons & clear of D-pad; desktop: centered above dock) */}
      {hud.mode === 'playing' && !dockOpen && hud.nearestLandmark && hud.nearestLandmark.distance < 22 && !hud.activeToast && (
        <div className="fixed bottom-[100px] right-3 sm:bottom-12 sm:right-auto sm:left-1/2 sm:-translate-x-1/2 z-10 pointer-events-auto max-w-[calc(100vw-164px)] sm:max-w-[92vw]">
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              onInspect();
              e.currentTarget.blur();
            }}
            className="px-3 py-1.5 sm:px-3.5 rounded-lg border border-amber-300/35 text-xs text-amber-50 font-medium cursor-pointer flex items-center gap-1.5 sm:gap-2 whitespace-nowrap shadow-md max-w-full"
            style={{ backgroundColor: 'rgba(28, 21, 15, 0.90)' }}
          >
            <span className="font-hindi font-semibold text-amber-300 truncate max-w-[135px] sm:max-w-none">
              {hud.nearestLandmark.titleHi}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums shrink-0">{Math.round(hud.nearestLandmark.distance)}m</span>
            <span className="hidden sm:inline" aria-hidden="true">·</span>
            <span className="hidden sm:inline text-amber-200/90">[E] Info</span>
          </button>
        </div>
      )}

      {/* Carefully Managed Collapsible Bottom Control Dock (clears desktop Minimap & respects mobile safe-area) */}
      <div
        className="fixed bottom-0 left-1/2 -translate-x-1/2 z-20 w-[min(96vw,1090px)] sm:w-[min(1090px,calc(100vw-328px))] flex flex-col items-center pointer-events-none"
        style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))' }}
      >
        <button
          type="button"
          tabIndex={-1}
          aria-expanded={dockOpen}
          title="Toggle controls (H)"
          onClick={(e) => {
            setDockOpen((prev) => !prev);
            e.currentTarget.blur();
          }}
          className={`pointer-events-auto px-4 min-h-[32px] ${
            dockOpen ? 'rounded-t-md border-b-0' : 'rounded-md'
          } border border-amber-200/30 text-xs font-medium text-amber-100 hover:text-amber-300 flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 shadow-md`}
          style={{ backgroundColor: 'rgba(24, 19, 14, 0.92)' }}
        >
          {dockOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          <span>{dockOpen ? 'Hide Controls' : 'Map & Lighting'}</span>
        </button>

        {dockOpen && (
          <div
            className="pointer-events-auto w-full rounded-lg border border-amber-200/25 px-3 py-2.5 shadow-2xl flex flex-col gap-2"
            style={{ backgroundColor: 'rgba(24, 19, 14, 0.95)' }}
          >
            {/* Row 1: Lighting + Quick Look Rotate */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1 overflow-x-auto max-w-full">
                <span className="text-[11px] font-medium text-amber-200/75 mr-1 shrink-0">Light:</span>
                {TIME_OPTIONS.map((t) => {
                  const active = hud.timeOfDay === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      tabIndex={-1}
                      onClick={(e) => {
                        onTimeChange(t.id);
                        e.currentTarget.blur();
                      }}
                      className={`px-2.5 min-h-[30px] rounded text-xs font-medium cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                        active
                          ? 'bg-amber-500 text-stone-950 font-semibold'
                          : 'bg-stone-800/90 text-stone-200 hover:bg-stone-700'
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <span className="text-[11px] font-medium text-amber-200/75 mr-1 hidden sm:inline">Look:</span>
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label="Turn camera left"
                  onClick={(e) => {
                    onRotateCamera(0.45);
                    e.currentTarget.blur();
                  }}
                  className="w-8 h-[30px] rounded bg-stone-800/90 hover:bg-stone-700 text-amber-100 flex items-center justify-center cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label="Turn camera right"
                  onClick={(e) => {
                    onRotateCamera(-0.45);
                    e.currentTarget.blur();
                  }}
                  className="w-8 h-[30px] rounded bg-stone-800/90 hover:bg-stone-700 text-amber-100 flex items-center justify-center cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Row 2: Single-line Quick Jump to All 28 Landmarks */}
            <div className="flex items-center gap-1 pt-2 border-t border-amber-200/15 overflow-x-auto max-w-full pb-0.5">
              <span className="text-[11px] font-medium text-amber-200/75 mr-0.5 shrink-0">Jump:</span>
              {QUICK_WARPS.map((w) => {
                const isNear = hud.nearestLandmark?.id === w.id && hud.nearestLandmark.distance < 22;
                const isDone = hud.discoveredIds.includes(w.id);
                return (
                  <button
                    key={w.id}
                    type="button"
                    tabIndex={-1}
                    onClick={(e) => {
                      onWarp(w.id);
                      e.currentTarget.blur();
                    }}
                    className={`px-2 min-h-[28px] rounded text-[11px] font-medium border cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                      isNear
                        ? 'bg-amber-500 text-stone-950 border-amber-300 font-semibold'
                        : isDone
                        ? 'bg-emerald-950/75 text-emerald-200 border-emerald-400/30 hover:bg-emerald-900/75'
                        : 'bg-stone-800/90 hover:bg-amber-500/25 text-amber-100 border-amber-200/15'
                    }`}
                  >
                    {w.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Mobile Touch D-Pad (bottom-left, safely above Map & Lighting toggle, hidden when dock expanded) */}
      {!dockOpen && (
        <div className="fixed bottom-12 left-3 z-10 sm:hidden grid grid-cols-3 gap-1 pointer-events-auto touch-none select-none">
          <div />
          <button
            type="button"
            aria-label="Walk forward"
            onPointerDown={() => onVirtualMove(0, 1)}
            onPointerUp={() => onVirtualMove(0, 0)}
            onPointerLeave={() => onVirtualMove(0, 0)}
            onPointerCancel={() => onVirtualMove(0, 0)}
            className="w-11 h-11 rounded-md border border-amber-200/30 text-amber-100 active:bg-amber-500/40 font-bold text-base touch-none"
            style={{ backgroundColor: 'rgba(24,19,14,0.84)' }}
          >
            ↑
          </button>
          <div />
          <button
            type="button"
            aria-label="Walk left"
            onPointerDown={() => onVirtualMove(-1, 0)}
            onPointerUp={() => onVirtualMove(0, 0)}
            onPointerLeave={() => onVirtualMove(0, 0)}
            onPointerCancel={() => onVirtualMove(0, 0)}
            className="w-11 h-11 rounded-md border border-amber-200/30 text-amber-100 active:bg-amber-500/40 font-bold text-base touch-none"
            style={{ backgroundColor: 'rgba(24,19,14,0.84)' }}
          >
            ←
          </button>
          <button
            type="button"
            aria-label="Walk backward"
            onPointerDown={() => onVirtualMove(0, -1)}
            onPointerUp={() => onVirtualMove(0, 0)}
            onPointerLeave={() => onVirtualMove(0, 0)}
            onPointerCancel={() => onVirtualMove(0, 0)}
            className="w-11 h-11 rounded-md border border-amber-200/30 text-amber-100 active:bg-amber-500/40 font-bold text-base touch-none"
            style={{ backgroundColor: 'rgba(24,19,14,0.84)' }}
          >
            ↓
          </button>
          <button
            type="button"
            aria-label="Walk right"
            onPointerDown={() => onVirtualMove(1, 0)}
            onPointerUp={() => onVirtualMove(0, 0)}
            onPointerLeave={() => onVirtualMove(0, 0)}
            onPointerCancel={() => onVirtualMove(0, 0)}
            className="w-11 h-11 rounded-md border border-amber-200/30 text-amber-100 active:bg-amber-500/40 font-bold text-base touch-none"
            style={{ backgroundColor: 'rgba(24,19,14,0.84)' }}
          >
            →
          </button>
        </div>
      )}

      {/* Mobile Touch Look Controls (bottom-right, mirrors D-pad height, hidden when dock expanded) */}
      {!dockOpen && (
        <div className="fixed bottom-12 right-3 z-10 sm:hidden flex items-center gap-1.5 pointer-events-auto touch-none select-none">
          <button
            type="button"
            aria-label="Turn camera left"
            onClick={() => onRotateCamera(0.45)}
            className="w-11 h-11 rounded-md border border-amber-200/30 text-amber-100 active:bg-amber-500/40 flex items-center justify-center touch-none"
            style={{ backgroundColor: 'rgba(24,19,14,0.84)' }}
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Turn camera right"
            onClick={() => onRotateCamera(-0.45)}
            className="w-11 h-11 rounded-md border border-amber-200/30 text-amber-100 active:bg-amber-500/40 flex items-center justify-center touch-none"
            style={{ backgroundColor: 'rgba(24,19,14,0.84)' }}
          >
            <RotateCw className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Pause Modal */}
      {hud.mode === 'paused' && (
        <div
          className="fixed inset-0 z-30 flex items-center justify-center p-4 pointer-events-auto"
          style={{ backgroundColor: 'rgba(14, 10, 7, 0.72)' }}
          role="dialog"
          aria-modal="true"
          aria-label="Game paused"
        >
          <div
            className="w-full max-w-sm rounded-xl border border-amber-300/30 p-6 shadow-2xl text-center"
            style={{ backgroundColor: '#1f1812' }}
          >
            <h2 className="font-display text-2xl font-bold text-amber-100">Paused</h2>
            <p className="font-hindi text-sm text-amber-200/80 mt-1">कोनी तिराहा यात्रा</p>

            <div className="grid grid-cols-3 gap-2 my-5 py-3 border-y border-amber-200/15">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-stone-400">Score</div>
                <div className="text-lg font-bold text-amber-300 tabular-nums">{hud.score}</div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-stone-400">Places</div>
                <div className="text-lg font-bold text-amber-100 tabular-nums">
                  {hud.discoveredIds.length}/{LANDMARKS.length}
                </div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-stone-400">Time</div>
                <div className="text-lg font-bold text-amber-100 tabular-nums">
                  {formatElapsed(hud.elapsedSeconds)}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onResume}
                className="w-full py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-semibold text-sm cursor-pointer transition-colors"
              >
                Resume
              </button>
              <button
                type="button"
                onClick={onRestart}
                className="w-full py-2.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-amber-100 font-medium text-sm cursor-pointer transition-colors"
              >
                Restart Journey
              </button>
              <button
                type="button"
                onClick={onTitle}
                className="w-full py-2 rounded-lg text-stone-300 hover:text-amber-200 text-xs font-medium cursor-pointer"
              >
                Back to Title
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Victory Modal (All 28 Landmarks Discovered) */}
      {hud.mode === 'victory' && (
        <div
          className="fixed inset-0 z-30 flex items-center justify-center p-4 pointer-events-auto"
          style={{ backgroundColor: 'rgba(14, 10, 7, 0.78)' }}
          role="dialog"
          aria-modal="true"
          aria-label="Village journey complete"
        >
          <div
            className="w-full max-w-md rounded-xl border border-amber-400/45 p-6 shadow-2xl text-center"
            style={{ backgroundColor: '#1f1812' }}
          >
            <p className="font-hindi text-sm font-semibold text-amber-400">यात्रा पूर्ण हुई</p>
            <h2 className="font-display text-3xl font-bold text-amber-50 mt-1">
              Koni Village Explored
            </h2>
            <p className="text-xs text-stone-300 mt-1.5">
              You visited all 28 landmarks from Hanuman Ji &amp; Sadhu Baba kuti, Gorakhpur bridge, seated Bholenath statue &amp; Shamshan Ghat, IndianOil, Aman Mobile, Kasia 6-lane highway with slip roads and 4-lane Jungle Kauria–Lucknow flyover, Koni Tiraha &amp; temples with the 5-tree orchard, 5 walled towers, opposite East/West Kacha roads, Dih Baba, School, Gupta Jan Seva Kendra, Pipraich Road passing under the Jungle Kauria underpass, Panchayat Bhawan, Sharma Niwas with 3 doorless front houses, the east-shifted village pond with 10–10 west homes, Kali Mata Mandir, and the northern 4-lane ring highway with moving buses, cars, autos, and waving bus-stop villagers.
            </p>

            <div className="grid grid-cols-3 gap-2 my-5 py-3 border-y border-amber-200/15">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-stone-400">Score / Best</div>
                <div className="text-lg font-bold text-amber-300 tabular-nums">
                  {hud.score} / {hud.bestScore}
                </div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-stone-400">Places</div>
                <div className="text-lg font-bold text-emerald-300 tabular-nums">
                  {hud.discoveredIds.length}/{LANDMARKS.length}
                </div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-stone-400">Time</div>
                <div className="text-lg font-bold text-amber-100 tabular-nums">
                  {formatElapsed(hud.elapsedSeconds)}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                data-start="true"
                onClick={onRestart}
                className="w-full py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-semibold text-sm cursor-pointer transition-colors"
              >
                Explore Again
              </button>
              <button
                type="button"
                onClick={onKeepExploring}
                className="w-full py-2.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-amber-100 font-medium text-sm cursor-pointer transition-colors"
              >
                Keep Roaming
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
