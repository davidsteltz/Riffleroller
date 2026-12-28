import { useEffect, useState } from 'react';
import { resolveEffectiveReducedMotion } from '../engine/travelErgonomics';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

let userReducedMotionOverride = false;
const listeners = new Set<() => void>();

function syncDocumentReducedMotion(effective: boolean): void {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.reducedMotion = effective ? 'true' : 'false';
}

export function isOsReducedMotionPreferred(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

export function isReducedMotionPreferred(): boolean {
  return resolveEffectiveReducedMotion(isOsReducedMotionPreferred(), userReducedMotionOverride);
}

/**
 * Updates the in-app Reduced Motion battery-saver preference and immediately
 * notifies every mounted table plus the document root attribute.
 */
export function setUserReducedMotionPreference(enabled: boolean): void {
  const next = Boolean(enabled);
  const changed = next !== userReducedMotionOverride;
  userReducedMotionOverride = next;
  syncDocumentReducedMotion(isReducedMotionPreferred());
  if (changed) {
    for (const listener of listeners) {
      listener();
    }
  }
}

/**
 * Live hook combining OS `prefers-reduced-motion: reduce` with the user's
 * persisted in-app Reduced Motion toggle.
 */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => isReducedMotionPreferred());

  useEffect(() => {
    const update = () => {
      const effective = isReducedMotionPreferred();
      syncDocumentReducedMotion(effective);
      setReduced(effective);
    };

    update();
    listeners.add(update);

    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return () => {
        listeners.delete(update);
      };
    }

    const mql = window.matchMedia(REDUCED_MOTION_QUERY);
    if (typeof mql.addEventListener === 'function') {
      mql.addEventListener('change', update);
      return () => {
        listeners.delete(update);
        mql.removeEventListener('change', update);
      };
    }
    // Legacy Safari fallback
    mql.addListener(update);
    return () => {
      listeners.delete(update);
      mql.removeListener(update);
    };
  }, []);

  return reduced;
}
