import React, { createContext, useContext, useMemo } from 'react';
import type { PlayingCard } from '../engine/decks';
import { encodeCardBrailleCells } from '../engine/brailleAccessibility';

export const EmbossedBrailleContext = createContext<boolean>(false);

export const EmbossedBrailleProvider: React.FC<{
  enabled: boolean;
  children: React.ReactNode;
}> = ({ enabled, children }) => (
  <EmbossedBrailleContext.Provider value={enabled}>
    {children}
  </EmbossedBrailleContext.Provider>
);

export function useEmbossedBrailleEnabled(): boolean {
  return useContext(EmbossedBrailleContext);
}

/**
 * Purely visual blind-embossed / debossed letterpress UEB Grade-1 Braille cells
 * pressed gently into the opaque warm-ivory cardstock outer margin.
 * Always aria-hidden="true" so screen readers and hardware Braille displays ignore it.
 * Zero blur filters or raster overlays — pure lightweight SVG circles for 60fps deals.
 */
export const EmbossedBrailleMargin: React.FC<{
  card: PlayingCard;
  /** Compact reserve placement for tight thumbnails (e.g. Golf 3x3). */
  compact?: boolean;
  className?: string;
}> = ({ card, compact = false, className = '' }) => {
  const enabled = useEmbossedBrailleEnabled();

  const encoded = useMemo(() => {
    if (!enabled) return null;
    return encodeCardBrailleCells(card);
  }, [enabled, card]);

  if (!enabled || !encoded || encoded.cells.length === 0) return null;

  // Authentic 2x3 Braille cell proportions: horizontal dot spacing ~2.5u, vertical ~2.5u,
  // inter-cell pitch ~6.2u so dots read authentically like pressed stationery embossing.
  const dotR = 0.86;
  const colStep = 2.4;
  const rowStep = 2.45;
  const cellStep = 5.95;
  const padX = 1.4;
  const padY = 1.4;
  const cellCount = encoded.cells.length;
  const viewW = padX * 2 + (cellCount - 1) * cellStep + colStep;
  const viewH = padY * 2 + rowStep * 2;
  const heightPx = compact ? 5.5 : 6.5;
  const widthPx = Number(((viewW / viewH) * heightPx).toFixed(1));

  return (
    <span
      aria-hidden="true"
      data-testid="embossed-braille-mark"
      className={`pointer-events-none select-none transition-[opacity,filter,transform] duration-200 ease-out motion-reduce:transition-none opacity-[0.86] group-hover:opacity-100 group-hover:brightness-[1.05] ${className}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        lineHeight: 0,
      }}
    >
      <svg
        width={widthPx}
        height={heightPx}
        viewBox={`0 0 ${viewW} ${viewH}`}
        className="block overflow-visible"
        aria-hidden="true"
      >
        {encoded.cells.map((dots, cellIdx) => {
          const baseX = padX + cellIdx * cellStep;
          return [1, 2, 3, 4, 5, 6].map((dotNum) => {
            const col = dotNum <= 3 ? 0 : 1;
            const row = (dotNum - 1) % 3;
            const cx = baseX + col * colStep;
            const cy = padY + row * rowStep;
            const isRaised = (dots as readonly number[]).includes(dotNum);

            if (!isRaised) {
              return null;
            }

            return (
              <g key={`${cellIdx}-${dotNum}`}>
                {/* Bottom-right micro-shadow matching ambient parlor lamp angle */}
                <circle
                  cx={cx + 0.34}
                  cy={cy + 0.38}
                  r={dotR}
                  fill="#6E5630"
                  opacity="0.34"
                />
                {/* Soft top-left warm-lamp bevel catchlight */}
                <circle
                  cx={cx - 0.32}
                  cy={cy - 0.34}
                  r={dotR * 0.96}
                  fill="#FFFFFF"
                  opacity="0.92"
                />
                {/* Raised ivory cardstock crown pressed through from reverse */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={dotR * 0.84}
                  fill="#EFE5D0"
                />
              </g>
            );
          });
        })}
      </svg>
    </span>
  );
};
