import React, { useEffect } from 'react';
import { shouldHideWrappedSeparator } from '../engine/navSeparator';

interface BrassLozengeSeparatorProps {
  className?: string;
  size?: number;
}

/**
 * Subtle inline antique-brass lozenge separator (~4–5px rotated diamond)
 * matching the active #D4AB60 underline accent at ~45% opacity.
 * Marked aria-hidden & pointer-events-none so navigation semantics remain clean.
 */
export const BrassLozengeSeparator: React.FC<BrassLozengeSeparatorProps> = ({
  className = '',
  size = 5,
}) => (
  <span
    aria-hidden="true"
    data-lozenge-sep="true"
    className={`pointer-events-none shrink-0 inline-flex items-center justify-center self-center select-none text-[#D4AB60]/45 transition-opacity duration-150 ${className}`}
  >
    <svg
      width={size}
      height={size}
      viewBox="0 0 8 8"
      fill="none"
      aria-hidden="true"
      className="block"
    >
      <polygon points="4,0.35 7.65,4 4,7.65 0.35,4" fill="currentColor" />
    </svg>
  </span>
);

/**
 * Observes a flex-wrap navigation container and hides any trailing `[data-lozenge-sep]`
 * whose immediately following `[data-lozenge-slot]` wrapped onto a lower line,
 * preventing dangling diamonds at line endings without triggering reflow loops.
 */
export function useLineEndSeparatorVisibility(
  containerRef: React.RefObject<HTMLElement | null>,
  depsKey?: string | number
): void {
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const update = () => {
      const slots = Array.from(
        container.querySelectorAll<HTMLElement>('[data-lozenge-slot="true"]')
      ).filter((el) => el.offsetParent !== null);

      for (const slot of slots) {
        const sep = slot.querySelector<HTMLElement>('[data-lozenge-sep="true"]');
        if (!sep) continue;
        const sibling = slot.nextElementSibling;
        const nextSlot =
          sibling instanceof HTMLElement &&
          sibling.getAttribute('data-lozenge-slot') === 'true' &&
          sibling.offsetParent !== null
            ? sibling
            : null;
        if (!nextSlot) {
          sep.style.opacity = '';
          sep.removeAttribute('data-line-end');
          continue;
        }
        const currentTop = slot.getBoundingClientRect().top;
        const nextTop = nextSlot.getBoundingClientRect().top;
        const hide = shouldHideWrappedSeparator(currentTop, nextTop);
        if (hide) {
          sep.style.opacity = '0';
          sep.setAttribute('data-line-end', 'true');
        } else {
          sep.style.opacity = '';
          sep.removeAttribute('data-line-end');
        }
      }
    };

    const rafId = window.requestAnimationFrame(update);

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(update);
      ro.observe(container);
    }
    window.addEventListener('resize', update);

    let cancelled = false;
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) update();
      });
    }

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener('resize', update);
    };
  }, [containerRef, depsKey]);
}
