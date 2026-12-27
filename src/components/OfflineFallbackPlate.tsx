import React from 'react';
import { WifiOff } from 'lucide-react';
import { OFFLINE_CARD_FALLBACK_NOTE } from '../engine/offlineParlor';

interface OfflineFallbackPlateProps {
  compact?: boolean;
  label?: string;
  className?: string;
}

/**
 * Calm, press-toned fallback card plate displayed when an un-cached deck or plate
 * is opened while offline — eliminates broken <img> icons cleanly.
 */
export const OfflineFallbackPlate: React.FC<OfflineFallbackPlateProps> = ({
  compact = false,
  label,
  className = '',
}) => {
  return (
    <div
      data-testid="offline-fallback-plate"
      role="status"
      aria-label={OFFLINE_CARD_FALLBACK_NOTE}
      className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-[inherit] bg-[#EFE6D2] text-center text-[#3A2E21] ${
        compact ? 'p-1.5' : 'p-3'
      } ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[3px] rounded-[inherit] border border-[#B08A47]/45"
      />
      <WifiOff
        className={`shrink-0 text-[#8F6A30]/80 ${compact ? 'mb-1 h-3.5 w-3.5' : 'mb-2 h-5 w-5'}`}
        aria-hidden="true"
      />
      {label && !compact && (
        <p className="mb-1 font-display text-[11px] font-semibold tracking-[0.02em] text-[#2A2018]">
          {label}
        </p>
      )}
      <p
        className={`font-sans leading-snug text-[#4E3E2D] ${
          compact ? 'text-[7.5px] sm:text-[8.5px]' : 'max-w-[190px] text-[11px]'
        }`}
      >
        {OFFLINE_CARD_FALLBACK_NOTE}
      </p>
    </div>
  );
};
