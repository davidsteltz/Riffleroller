import { useCallback, useEffect, useRef, type RefObject } from 'react';
import {
  SWIPE_CLOSE_MAX_SCROLL_TOP_PX,
  computeSwipeCloseDragState,
  evaluateSwipeClose,
  resolveSwipeCloseLock,
  type SwipeCloseLockAxis,
} from '../engine/cardPanZoom';

export interface UseSwipeDownToCloseOptions {
  isOpen: boolean;
  dialogRef: RefObject<HTMLElement | null>;
  scrollContainerRef: RefObject<HTMLElement | null>;
  backdropRef: RefObject<HTMLElement | null>;
  zoomRef: RefObject<number>;
  reducedMotion: boolean;
  onClose: () => void;
}

const DISMISS_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const DISMISS_ANIM_MS = 220;
const SNAP_BACK_ANIM_MS = 230;

/**
 * Adds GPU-composited swipe-down-to-close to an inspect modal using non-passive
 * touch listeners with zero React re-renders per touchmove.
 *
 * Armed strictly when zoom is 100% AND the modal scroll container starts at scrollTop <= 1.
 * Defers cleanly to native upward scrolling and horizontal card stack-reveal swipes.
 */
export function useSwipeDownToClose({
  isOpen,
  dialogRef,
  scrollContainerRef,
  backdropRef,
  zoomRef,
  reducedMotion,
  onClose,
}: UseSwipeDownToCloseOptions): void {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const reducedMotionRef = useRef(reducedMotion);
  reducedMotionRef.current = reducedMotion;

  const resetTimerRef = useRef<number | null>(null);
  const dismissTimerRef = useRef<number | null>(null);
  const isDismissingRef = useRef(false);

  const clearTimers = useCallback(() => {
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
    if (dismissTimerRef.current !== null) {
      window.clearTimeout(dismissTimerRef.current);
      dismissTimerRef.current = null;
    }
  }, []);

  const resetStyles = useCallback(
    (animate: boolean) => {
      const dialog = dialogRef.current;
      const backdrop = backdropRef.current;
      if (animate && !reducedMotionRef.current) {
        if (dialog) {
          dialog.style.transition = `transform ${SNAP_BACK_ANIM_MS}ms ${DISMISS_EASE}, opacity ${SNAP_BACK_ANIM_MS}ms ${DISMISS_EASE}`;
          dialog.style.transform = 'translate3d(0px, 0px, 0px) scale(1)';
          dialog.style.opacity = '1';
        }
        if (backdrop) {
          backdrop.style.transition = `opacity ${SNAP_BACK_ANIM_MS}ms ${DISMISS_EASE}`;
          backdrop.style.opacity = '1';
        }
        if (resetTimerRef.current !== null) {
          window.clearTimeout(resetTimerRef.current);
        }
        resetTimerRef.current = window.setTimeout(() => {
          if (dialogRef.current) {
            dialogRef.current.style.transition = '';
            dialogRef.current.style.transform = '';
            dialogRef.current.style.opacity = '';
          }
          if (backdropRef.current) {
            backdropRef.current.style.transition = '';
            backdropRef.current.style.opacity = '';
          }
          resetTimerRef.current = null;
        }, SNAP_BACK_ANIM_MS + 20);
      } else {
        if (dialog) {
          dialog.style.transition = '';
          dialog.style.transform = '';
          dialog.style.opacity = '';
        }
        if (backdrop) {
          backdrop.style.transition = '';
          backdrop.style.opacity = '';
        }
      }
    },
    [backdropRef, dialogRef]
  );

  useEffect(() => {
    if (!isOpen) {
      isDismissingRef.current = false;
      clearTimers();
      resetStyles(false);
      return;
    }

    const dialog = dialogRef.current;
    if (!dialog) return;

    let gesture: {
      identifier: number;
      startX: number;
      startY: number;
      lastX: number;
      lastY: number;
      startedAtTop: boolean;
      lockAxis: SwipeCloseLockAxis;
      multiTouchOccurred: boolean;
    } | null = null;

    const getScrollTop = () => scrollContainerRef.current?.scrollTop ?? 0;

    const isIgnoredTarget = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      return Boolean(target.closest('input, textarea, select, [role="listbox"]'));
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (isDismissingRef.current) return;
      if (e.touches.length >= 2) {
        if (gesture) {
          gesture.multiTouchOccurred = true;
          if (gesture.lockAxis === 'dismiss') {
            resetStyles(false);
          }
          gesture.lockAxis = 'ignore';
        }
        return;
      }
      if (e.touches.length !== 1) return;
      if (isIgnoredTarget(e.target)) {
        gesture = null;
        return;
      }

      const zoom = zoomRef.current ?? 1;
      const scrollTop = getScrollTop();
      if (zoom > 1.001 || scrollTop > SWIPE_CLOSE_MAX_SCROLL_TOP_PX) {
        gesture = null;
        return;
      }

      const t = e.touches[0];
      clearTimers();
      gesture = {
        identifier: t.identifier,
        startX: t.clientX,
        startY: t.clientY,
        lastX: t.clientX,
        lastY: t.clientY,
        startedAtTop: scrollTop <= SWIPE_CLOSE_MAX_SCROLL_TOP_PX,
        lockAxis: 'undecided',
        multiTouchOccurred: false,
      };
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!gesture || isDismissingRef.current) return;
      if (e.touches.length !== 1) {
        gesture.multiTouchOccurred = true;
        if (gesture.lockAxis === 'dismiss') {
          resetStyles(false);
        }
        gesture.lockAxis = 'ignore';
        return;
      }

      const touch = Array.from(e.touches).find((item) => item.identifier === gesture!.identifier);
      if (!touch) return;

      gesture.lastX = touch.clientX;
      gesture.lastY = touch.clientY;
      const dx = touch.clientX - gesture.startX;
      const dy = touch.clientY - gesture.startY;
      const currentZoom = zoomRef.current ?? 1;
      const currentScrollTop = getScrollTop();

      if (gesture.lockAxis === 'undecided') {
        gesture.lockAxis = resolveSwipeCloseLock({
          dx,
          dy,
          zoom: currentZoom,
          startedAtTop: gesture.startedAtTop,
          currentScrollTop,
        });
      }

      if (gesture.lockAxis !== 'dismiss') return;

      if (currentZoom > 1.001 || currentScrollTop > SWIPE_CLOSE_MAX_SCROLL_TOP_PX) {
        gesture.lockAxis = 'ignore';
        resetStyles(false);
        return;
      }

      if (e.cancelable) {
        e.preventDefault();
      }

      const state = computeSwipeCloseDragState(dy);
      const d = dialogRef.current;
      const b = backdropRef.current;
      if (d) {
        d.style.transition = 'none';
        d.style.transform = `translate3d(0px, ${state.offsetY}px, 0px) scale(${state.scale})`;
      }
      if (b) {
        b.style.transition = 'none';
        b.style.opacity = `${state.backdropOpacity}`;
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (!gesture || isDismissingRef.current) return;
      const cancelled = e.type === 'touchcancel';
      if (!cancelled && e.touches.length > 0) return;

      const active = gesture;
      gesture = null;

      if (active.lockAxis !== 'dismiss') return;

      const dx = active.lastX - active.startX;
      const dy = active.lastY - active.startY;
      const shouldClose = evaluateSwipeClose({
        dx,
        dy,
        zoom: zoomRef.current ?? 1,
        startedAtTop: active.startedAtTop,
        currentScrollTop: getScrollTop(),
        multiTouchOccurred: active.multiTouchOccurred,
        cancelled,
        lockAxis: active.lockAxis,
      });

      if (!shouldClose) {
        resetStyles(true);
        return;
      }

      if (reducedMotionRef.current) {
        resetStyles(false);
        onCloseRef.current();
        return;
      }

      isDismissingRef.current = true;
      const d = dialogRef.current;
      const b = backdropRef.current;
      const travelY = Math.max(dy + 120, Math.min(window.innerHeight * 0.45, 340));
      if (d) {
        d.style.transition = `transform ${DISMISS_ANIM_MS}ms ${DISMISS_EASE}, opacity ${DISMISS_ANIM_MS}ms ${DISMISS_EASE}`;
        d.style.transform = `translate3d(0px, ${travelY}px, 0px) scale(0.92)`;
        d.style.opacity = '0';
      }
      if (b) {
        b.style.transition = `opacity ${DISMISS_ANIM_MS}ms ${DISMISS_EASE}`;
        b.style.opacity = '0';
      }
      dismissTimerRef.current = window.setTimeout(() => {
        dismissTimerRef.current = null;
        isDismissingRef.current = false;
        onCloseRef.current();
      }, DISMISS_ANIM_MS);
    };

    dialog.addEventListener('touchstart', handleTouchStart, { passive: true });
    dialog.addEventListener('touchmove', handleTouchMove, { passive: false });
    dialog.addEventListener('touchend', handleTouchEnd, { passive: true });
    dialog.addEventListener('touchcancel', handleTouchEnd, { passive: true });

    return () => {
      dialog.removeEventListener('touchstart', handleTouchStart);
      dialog.removeEventListener('touchmove', handleTouchMove);
      dialog.removeEventListener('touchend', handleTouchEnd);
      dialog.removeEventListener('touchcancel', handleTouchEnd);
      clearTimers();
      isDismissingRef.current = false;
    };
  }, [backdropRef, clearTimers, dialogRef, isOpen, resetStyles, scrollContainerRef, zoomRef]);
}
