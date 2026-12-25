import React from 'react';
import type { ImpactDustMote } from '../engine/tactileEffects';

interface ImpactDustLayerProps {
  motes: readonly ImpactDustMote[];
  reducedMotion?: boolean;
  className?: string;
}

/**
 * Lightweight, strictly capped object-local dust & wool-compression layer.
 * Renders only on high-velocity tabletop impacts and is inert under reduced motion.
 */
export const ImpactDustLayer: React.FC<ImpactDustLayerProps> = ({
  motes,
  reducedMotion = false,
  className = '',
}) => {
  if (reducedMotion || motes.length === 0) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {motes.map((mote) => (
        <React.Fragment key={mote.id}>
          {mote.ring && (
            <span
              className="felt-compression-pulse absolute rounded-full border border-black/35 bg-black/15"
              style={{
                left: `${mote.originX}%`,
                top: `${mote.originY}%`,
                width: '36px',
                height: '36px',
              }}
            />
          )}
          <span
            className="impact-dust-mote absolute rounded-full bg-[#EFE4C8]"
            style={
              {
                left: `${mote.originX}%`,
                top: `${mote.originY}%`,
                width: `${mote.sizePx}px`,
                height: `${mote.sizePx}px`,
                '--mote-dx': `${mote.dxPx}px`,
                '--mote-dy': `${mote.dyPx}px`,
                '--mote-opacity': String(mote.opacity),
              } as React.CSSProperties
            }
          />
        </React.Fragment>
      ))}
    </div>
  );
};
