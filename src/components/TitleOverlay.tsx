interface TitleOverlayProps {
  bestScore: number;
  onStart: () => void;
}

export function TitleOverlay({ bestScore, onStart }: TitleOverlayProps) {
  return (
    <div
      className="fixed inset-0 z-20 flex flex-col justify-between pointer-events-none"
      style={{
        background:
          'linear-gradient(180deg, rgba(18,13,9,0.52) 0%, rgba(18,13,9,0.12) 45%, rgba(18,13,9,0.68) 100%)',
      }}
    >
      {/* Top negative-space lockup */}
      <div className="pt-12 sm:pt-16 px-6 flex flex-col items-center text-center">
        {/* Custom inline SVG Village Arch Emblem */}
        <svg
          viewBox="0 0 280 86"
          className="w-[240px] sm:w-[300px] h-auto mb-3 drop-shadow-[0_4px_16px_rgba(0,0,0,0.6)]"
          aria-hidden="true"
        >
          <path
            d="M28 74 L28 38 Q140 -6 252 38 L252 74"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="3"
          />
          <path
            d="M42 74 L42 42 Q140 8 238 42 L238 74"
            fill="rgba(26,18,12,0.72)"
            stroke="#fde68a"
            strokeWidth="1.2"
          />
          <circle cx="140" cy="14" r="5" fill="#ea580c" stroke="#fde68a" strokeWidth="1.5" />
          <text
            x="140"
            y="53"
            textAnchor="middle"
            fill="#fef3c7"
            fontFamily="Noto Sans Devanagari, sans-serif"
            fontSize="29"
            fontWeight="800"
          >
            कोनी तिराहा
          </text>
          <text
            x="140"
            y="69"
            textAnchor="middle"
            fill="#f59e0b"
            fontFamily="DM Sans, sans-serif"
            fontSize="10.5"
            fontWeight="700"
            letterSpacing="2.4"
          >
            KONI TIRAHA · 3D VILLAGE
          </text>
        </svg>

        <h1 className="sr-only">Koni Tiraha 3D Village Explorer</h1>
        <p
          className="text-sm sm:text-base text-amber-50/95 max-w-md tracking-wide"
          style={{ textShadow: '0 2px 10px rgba(0,0,0,0.65)' }}
        >
          Gorakhpur · Kasia · Pipraich 9 km
        </p>
      </div>

      {/* Bottom primary start action + flat inline hint */}
      <div className="pb-8 sm:pb-10 px-6 flex flex-col items-center gap-4">
        <button
          type="button"
          data-start="true"
          onClick={onStart}
          className="pointer-events-auto cursor-pointer px-8 py-3.5 rounded-lg bg-amber-500 hover:bg-amber-400 active:bg-amber-600 text-stone-950 font-semibold text-base tracking-wide shadow-[0_8px_28px_rgba(0,0,0,0.45)] transition-colors whitespace-nowrap shrink-0"
        >
          Start Exploration
        </button>

        {bestScore > 0 && (
          <div className="text-xs text-amber-100/90 tabular-nums" style={{ textShadow: '0 1px 6px rgba(0,0,0,0.75)' }}>
            Best Score: {bestScore}
          </div>
        )}

        <p
          className="text-xs text-amber-50/85 tracking-wide text-center"
          style={{ textShadow: '0 1px 6px rgba(0,0,0,0.8)' }}
        >
          WASD / Arrows Move · Shift Sprint · Drag Look · E Inspect · V Camera · M Sound · Esc Pause
        </p>
      </div>
    </div>
  );
}
