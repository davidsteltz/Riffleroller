import { useCallback, useEffect, useRef, useState } from 'react';
import type React from 'react';
import type { PlayingCard } from '../engine/decks';
import { hapticsEngine } from '../engine/hapticsEngine';
import {
  LOUPE_HOVER_PAUSE_MS,
  LOUPE_LONG_PRESS_MS,
  LOUPE_MOVE_TOLERANCE_PX,
  canTransitionLoupeMode,
  shouldDismissLoupeOnEvent,
  type LoupeDismissReason,
  type LoupeTriggerMode,
} from '../engine/quickInspectLoupe';

export interface QuickInspectLoupeItem {
  card: PlayingCard;
  mode: LoupeTriggerMode;
  contextNote?: string;
  sourceId?: string;
}

export interface InspectCardOptions {
  contextNote?: string;
  sourceId?: string;
  /** Disable hover-pause trigger on specific surfaces if desired (defaults to true). */
  enableHoverPause?: boolean;
  /** Disable long-press trigger on specific surfaces if desired (defaults to true). */
  enableLongPress?: boolean;
  /** Disable double-click trigger when rapid double-tap is an action (defaults to true). */
  enableDoubleClick?: boolean;
}

export interface UseQuickInspectLoupeOptions {
  /**
   * When supplied, secondary/pinned inspect triggers (inspect button, double-click,
   * or pinned menu action) open this unified Card Inspector directly instead of an
   * intermediate static preview overlay.
   */
  onPinnedInspect?: (
    card: PlayingCard,
    options?: Pick<InspectCardOptions, 'contextNote' | 'sourceId'>
  ) => void;
}

function isFineHoverDevice(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

/**
 * Shared quick-inspect loupe controller for all live gameplay tables.
 * Supports three non-conflicting triggers:
 * 1. Long-press (stationary hold >= 380ms) -> opens in `hold` mode, closes cleanly on release or Escape.
 * 2. Hover-pause (mouse stationary >= 680ms on fine hover devices) -> opens in `hover` mode, closes on pointer leave, click, or Escape.
 * 3. Secondary inspect (right-click, double-click, or inspect button) -> opens the unified Card Inspector (or `pinned` mode when no callback is provided).
 */
export function useQuickInspectLoupe(hookOptions?: UseQuickInspectLoupeOptions) {
  const [loupeItem, setLoupeItem] = useState<QuickInspectLoupeItem | null>(null);
  const loupeItemRef = useRef<QuickInspectLoupeItem | null>(null);
  loupeItemRef.current = loupeItem;
  const onPinnedInspectRef = useRef(hookOptions?.onPinnedInspect);
  onPinnedInspectRef.current = hookOptions?.onPinnedInspect;

  const hoverTimerRef = useRef<number | null>(null);
  const holdTimerRef = useRef<number | null>(null);
  const holdCleanupRef = useRef<(() => void) | null>(null);
  const suppressClickUntilRef = useRef<number>(0);

  const clearHoverTimer = useCallback(() => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  }, []);

  const clearHoldTracking = useCallback(() => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    holdCleanupRef.current?.();
    holdCleanupRef.current = null;
  }, []);

  const cancelPendingInspect = useCallback(() => {
    clearHoverTimer();
    clearHoldTracking();
  }, [clearHoldTracking, clearHoverTimer]);

  const openWithMode = useCallback(
    (card: PlayingCard, mode: LoupeTriggerMode, options?: Pick<InspectCardOptions, 'contextNote' | 'sourceId'>) => {
      const current = loupeItemRef.current;
      if (!canTransitionLoupeMode(current?.mode ?? null, mode)) return;
      if (mode === 'pinned' || mode === 'hold') {
        clearHoverTimer();
      }
      setLoupeItem({
        card,
        mode,
        contextNote: options?.contextNote,
        sourceId: options?.sourceId,
      });
    },
    [clearHoverTimer]
  );

  const openPinned = useCallback(
    (card: PlayingCard, options?: Pick<InspectCardOptions, 'contextNote' | 'sourceId'>) => {
      cancelPendingInspect();
      if (onPinnedInspectRef.current) {
        setLoupeItem(null);
        onPinnedInspectRef.current(card, options);
        return;
      }
      openWithMode(card, 'pinned', options);
    },
    [cancelPendingInspect, openWithMode]
  );

  const openHold = useCallback(
    (card: PlayingCard, options?: Pick<InspectCardOptions, 'contextNote' | 'sourceId'>) => {
      clearHoverTimer();
      openWithMode(card, 'hold', options);
    },
    [clearHoverTimer, openWithMode]
  );

  const openHover = useCallback(
    (card: PlayingCard, options?: Pick<InspectCardOptions, 'contextNote' | 'sourceId'>) => {
      openWithMode(card, 'hover', options);
    },
    [openWithMode]
  );

  const dismissLoupe = useCallback(
    (reason: LoupeDismissReason) => {
      if (reason === 'card_action') {
        cancelPendingInspect();
      } else if (reason === 'pointer_leave') {
        clearHoverTimer();
      } else if (reason === 'release' || reason === 'escape' || reason === 'close_button') {
        cancelPendingInspect();
      }

      const current = loupeItemRef.current;
      if (!current) return;
      if (shouldDismissLoupeOnEvent(current.mode, reason)) {
        setLoupeItem(null);
      }
    },
    [cancelPendingInspect, clearHoverTimer]
  );

  const consumeSuppressedClick = useCallback((): boolean => {
    if (performance.now() <= suppressClickUntilRef.current) {
      suppressClickUntilRef.current = 0;
      return true;
    }
    return false;
  }, []);

  /**
   * Starts a stationary long-press tracker on pointerdown.
   * Cancels automatically if the pointer moves beyond tolerance (allowing drag-to-play/reorder).
   * When triggered, releasing the pointer anywhere closes the hold loupe and suppresses the trailing click.
   */
  const startLongPress = useCallback(
    (
      e: React.PointerEvent<HTMLElement>,
      card: PlayingCard,
      options?: Pick<InspectCardOptions, 'contextNote' | 'sourceId'>
    ) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      // Do not interrupt clicks on nested buttons like the discreet loupe button
      const targetEl = e.target as HTMLElement | null;
      if (targetEl?.closest('[data-loupe-trigger-btn="true"]')) return;

      clearHoverTimer();
      clearHoldTracking();

      const pointerId = e.pointerId;
      const startX = e.clientX;
      const startY = e.clientY;
      let triggered = false;

      const handleMove = (ev: PointerEvent) => {
        if (ev.pointerId !== pointerId) return;
        if (!triggered) {
          if (Math.hypot(ev.clientX - startX, ev.clientY - startY) > LOUPE_MOVE_TOLERANCE_PX) {
            clearHoldTracking();
          }
        }
      };

      const handleRelease = (ev: PointerEvent) => {
        if (ev.pointerId !== pointerId) return;
        const wasTriggered = triggered;
        clearHoldTracking();
        if (wasTriggered) {
          suppressClickUntilRef.current = performance.now() + 260;
          dismissLoupe('release');
        }
      };

      window.addEventListener('pointermove', handleMove, { passive: true });
      window.addEventListener('pointerup', handleRelease, true);
      window.addEventListener('pointercancel', handleRelease, true);

      holdCleanupRef.current = () => {
        window.removeEventListener('pointermove', handleMove);
        window.removeEventListener('pointerup', handleRelease, true);
        window.removeEventListener('pointercancel', handleRelease, true);
      };

      holdTimerRef.current = window.setTimeout(() => {
        holdTimerRef.current = null;
        if (loupeItemRef.current?.mode === 'pinned') {
          clearHoldTracking();
          return;
        }
        triggered = true;
        suppressClickUntilRef.current = performance.now() + 5000;
        hapticsEngine.pulseCardTap();
        openHold(card, options);
      }, LOUPE_LONG_PRESS_MS);
    },
    [clearHoldTracking, clearHoverTimer, dismissLoupe, openHold]
  );

  const scheduleHoverPause = useCallback(
    (
      e: React.PointerEvent<HTMLElement>,
      card: PlayingCard,
      options?: Pick<InspectCardOptions, 'contextNote' | 'sourceId'>
    ) => {
      if (e.pointerType !== 'mouse' || !isFineHoverDevice()) return;
      if (loupeItemRef.current?.mode === 'pinned' || loupeItemRef.current?.mode === 'hold') return;
      clearHoverTimer();
      hoverTimerRef.current = window.setTimeout(() => {
        hoverTimerRef.current = null;
        openHover(card, options);
      }, LOUPE_HOVER_PAUSE_MS);
    },
    [clearHoverTimer, openHover]
  );

  const handleHoverLeave = useCallback(
    (e?: React.PointerEvent<HTMLElement>) => {
      if (e && e.pointerType !== 'mouse') return;
      clearHoverTimer();
      if (loupeItemRef.current?.mode === 'hover') {
        dismissLoupe('pointer_leave');
      }
    },
    [clearHoverTimer, dismissLoupe]
  );

  /**
   * Ready-to-spread pointer & secondary-inspect bindings for live-table cards.
   */
  const bindCardInspect = useCallback(
    (card: PlayingCard | null | undefined, options?: InspectCardOptions) => {
      if (!card) return {};
      const enableHover = options?.enableHoverPause ?? true;
      const enableHold = options?.enableLongPress ?? true;
      const enableDblClick = options?.enableDoubleClick ?? true;

      return {
        onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
          // Pressing down immediately cancels any active hover loupe
          if (loupeItemRef.current?.mode === 'hover') {
            dismissLoupe('card_action');
          } else {
            clearHoverTimer();
          }
          if (enableHold) {
            startLongPress(e, card, options);
          }
        },
        onPointerEnter: enableHover
          ? (e: React.PointerEvent<HTMLElement>) => {
              scheduleHoverPause(e, card, options);
            }
          : undefined,
        onPointerLeave: enableHover
          ? (e: React.PointerEvent<HTMLElement>) => {
              handleHoverLeave(e);
            }
          : undefined,
        onContextMenu: (e: React.MouseEvent<HTMLElement>) => {
          e.preventDefault();
          e.stopPropagation();
          if (loupeItemRef.current) return;
          openPinned(card, options);
        },
        onDoubleClick: enableDblClick
          ? (e: React.MouseEvent<HTMLElement>) => {
              e.preventDefault();
              openPinned(card, options);
            }
          : undefined,
      };
    },
    [clearHoverTimer, dismissLoupe, handleHoverLeave, openPinned, scheduleHoverPause, startLongPress]
  );

  // Global Escape & window blur dismissal while any loupe mode is open
  useEffect(() => {
    if (!loupeItem) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        dismissLoupe('escape');
      }
    };

    const handleBlur = () => {
      if (loupeItemRef.current?.mode === 'hold' || loupeItemRef.current?.mode === 'hover') {
        dismissLoupe('escape');
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    window.addEventListener('blur', handleBlur);
    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
      window.removeEventListener('blur', handleBlur);
    };
  }, [dismissLoupe, loupeItem]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cancelPendingInspect();
    };
  }, [cancelPendingInspect]);

  return {
    loupeItem,
    isLoupeOpen: Boolean(loupeItem),
    openPinned,
    openHold,
    openHover,
    dismissLoupe,
    cancelPendingInspect,
    consumeSuppressedClick,
    startLongPress,
    scheduleHoverPause,
    handleHoverLeave,
    bindCardInspect,
  };
}
