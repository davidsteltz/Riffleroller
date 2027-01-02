export const MIN_LOUPE_ZOOM = 1.0;
export const MAX_LOUPE_ZOOM = 5.0;
export const LOUPE_ZOOM_CYCLE_STOPS = [1.0, 2.5, 5.0] as const;

export interface PanOffset {
  x: number;
  y: number;
}

export interface PanLimits {
  maxPanX: number;
  maxPanY: number;
}

export function clampLoupeZoom(zoom: number): number {
  if (Number.isNaN(zoom)) return MIN_LOUPE_ZOOM;
  return Math.min(MAX_LOUPE_ZOOM, Math.max(MIN_LOUPE_ZOOM, zoom));
}

export function getNextLoupeZoomCycle(currentZoom: number): number {
  if (currentZoom < 1.75) return 2.5;
  if (currentZoom < 3.75) return 5.0;
  return 1.0;
}

export function computeLoupePanLimits(
  frameWidth: number,
  frameHeight: number,
  zoom: number
): PanLimits {
  const z = clampLoupeZoom(zoom);
  return {
    maxPanX: Math.max(0, (frameWidth * (z - 1)) / 2),
    maxPanY: Math.max(0, (frameHeight * (z - 1)) / 2),
  };
}

export function clampLoupePan(
  panX: number,
  panY: number,
  frameWidth: number,
  frameHeight: number,
  zoom: number
): PanOffset {
  const limits = computeLoupePanLimits(frameWidth, frameHeight, zoom);
  return {
    x: Math.max(-limits.maxPanX, Math.min(limits.maxPanX, panX)),
    y: Math.max(-limits.maxPanY, Math.min(limits.maxPanY, panY)),
  };
}

export function computeAnchoredLoupePan(params: {
  currentPan: PanOffset;
  currentZoom: number;
  targetZoom: number;
  anchorX: number;
  anchorY: number;
  frameWidth: number;
  frameHeight: number;
}): PanOffset {
  const { currentPan, currentZoom, targetZoom, anchorX, anchorY, frameWidth, frameHeight } = params;
  const cZoom = clampLoupeZoom(currentZoom);
  const tZoom = clampLoupeZoom(targetZoom);
  if (tZoom <= 1.001) {
    return { x: 0, y: 0 };
  }
  const ratio = tZoom / cZoom;
  const newX = anchorX - (anchorX - currentPan.x) * ratio;
  const newY = anchorY - (anchorY - currentPan.y) * ratio;
  return clampLoupePan(newX, newY, frameWidth, frameHeight, tZoom);
}

export function computeDoubleTapLoupeZoom(params: {
  currentPan: PanOffset;
  currentZoom: number;
  anchorX: number;
  anchorY: number;
  frameWidth: number;
  frameHeight: number;
}): { zoom: number; pan: PanOffset } {
  const { currentPan, currentZoom, anchorX, anchorY, frameWidth, frameHeight } = params;
  const targetZoom = getNextLoupeZoomCycle(currentZoom);
  if (targetZoom <= 1.001) {
    return { zoom: 1.0, pan: { x: 0, y: 0 } };
  }
  const cZoom = clampLoupeZoom(currentZoom);
  const contentX = (anchorX - currentPan.x) / cZoom;
  const contentY = (anchorY - currentPan.y) / cZoom;
  const targetPanX = -contentX * targetZoom;
  const targetPanY = -contentY * targetZoom;
  return {
    zoom: targetZoom,
    pan: clampLoupePan(targetPanX, targetPanY, frameWidth, frameHeight, targetZoom),
  };
}

export function formatLoupeZoomPercentage(zoom: number): string {
  return `${Math.round(zoom * 100)}%`;
}

export const LOUPE_SWIPE_THRESHOLD_PX = 55;
export const LOUPE_SWIPE_FLICK_MIN_PX = 28;
export const LOUPE_SWIPE_FLICK_VELOCITY_PX_PER_MS = 0.45;
export const LOUPE_SWIPE_DIRECTION_RATIO = 1.5;
export const LOUPE_SWIPE_LOCK_PX = 12;
export const LOUPE_SWIPE_TILT_DEG_PER_PX = 0.025;
export const LOUPE_SWIPE_MAX_TILT_DEG = 5;
export const LOUPE_SWIPE_BLOCKED_MAX_PX = 42;
export const LOUPE_SWIPE_BLOCKED_RESISTANCE = 0.35;
export const LOUPE_STACK_NEXT_START_SCALE = 0.95;
export const LOUPE_STACK_NEXT_START_SCRIM = 0.36;
export const LOUPE_STACK_PREV_END_SCALE = 0.96;
export const LOUPE_STACK_PREV_END_SCRIM = 0.28;
export const LOUPE_STACK_PREV_START_TILT_DEG = -3.5;

export const SWIPE_CLOSE_THRESHOLD_PX = 90;
export const SWIPE_CLOSE_LOCK_PX = 12;
export const SWIPE_CLOSE_DIRECTION_RATIO = 1.5;
export const SWIPE_CLOSE_MIN_SCALE = 0.94;
export const SWIPE_CLOSE_SCALE_DISTANCE_PX = 320;
export const SWIPE_CLOSE_BACKDROP_FADE_DISTANCE_PX = 360;
export const SWIPE_CLOSE_MIN_BACKDROP_OPACITY = 0.22;
export const SWIPE_CLOSE_MAX_SCROLL_TOP_PX = 1;

export type LoupeSwipeDirection = 'prev' | 'next';
export type LoupeSwipeLockAxis = 'undecided' | 'horizontal' | 'vertical';
export type SwipeCloseLockAxis = 'undecided' | 'dismiss' | 'ignore';

export interface LoupeSwipeDragState {
  direction: LoupeSwipeDirection | null;
  offsetX: number;
  tiltDeg: number;
  opacity: number;
  progress: number;
  blocked: boolean;
  underlayScale: number;
  underlayScrimOpacity: number;
  currentScale: number;
  currentScrimOpacity: number;
  prevOverlayX: number;
  prevOverlayTiltDeg: number;
}

export interface SwipeCloseDragState {
  offsetY: number;
  scale: number;
  backdropOpacity: number;
}

export function resolveLoupeSwipeLock(
  dx: number,
  dy: number,
  lockPx = LOUPE_SWIPE_LOCK_PX,
  ratio = LOUPE_SWIPE_DIRECTION_RATIO
): LoupeSwipeLockAxis {
  const absX = Math.abs(dx);
  const absY = Math.abs(dy);
  if (absX < lockPx && absY < lockPx) return 'undecided';
  if (absX >= lockPx && absX > absY * ratio) return 'horizontal';
  if (absY >= lockPx && absY >= absX) return 'vertical';
  return 'undecided';
}

export function computeLoupeSwipeDragState(params: {
  dx: number;
  canSwipePrev: boolean;
  canSwipeNext: boolean;
  cardWidth?: number;
}): LoupeSwipeDragState {
  const { dx, canSwipePrev, canSwipeNext, cardWidth = 280 } = params;
  const safeWidth = Math.max(120, Number.isFinite(cardWidth) ? cardWidth : 280);
  if (!Number.isFinite(dx) || dx === 0) {
    return {
      direction: null,
      offsetX: 0,
      tiltDeg: 0,
      opacity: 1,
      progress: 0,
      blocked: false,
      underlayScale: LOUPE_STACK_NEXT_START_SCALE,
      underlayScrimOpacity: LOUPE_STACK_NEXT_START_SCRIM,
      currentScale: 1,
      currentScrimOpacity: 0,
      prevOverlayX: -safeWidth,
      prevOverlayTiltDeg: LOUPE_STACK_PREV_START_TILT_DEG,
    };
  }

  const direction: LoupeSwipeDirection = dx < 0 ? 'next' : 'prev';
  const blocked = (direction === 'prev' && !canSwipePrev) || (direction === 'next' && !canSwipeNext);
  const absDx = Math.abs(dx);
  const sign = dx < 0 ? -1 : 1;

  // Free drag follows 1:1 with finger; blocked bounds apply soft asymptotic rubber-band resistance
  const offsetX = blocked
    ? sign *
      LOUPE_SWIPE_BLOCKED_MAX_PX *
      (1 - 1 / ((absDx * LOUPE_SWIPE_BLOCKED_RESISTANCE) / LOUPE_SWIPE_BLOCKED_MAX_PX + 1))
    : dx;

  const tiltDeg = Math.max(
    -LOUPE_SWIPE_MAX_TILT_DEG,
    Math.min(LOUPE_SWIPE_MAX_TILT_DEG, offsetX * LOUPE_SWIPE_TILT_DEG_PER_PX)
  );

  // Physical stack reveal: top card stays at full opacity (no fade-out).
  const progress = blocked ? 0 : Math.max(0, Math.min(1, Math.abs(offsetX) / (safeWidth * 0.92)));

  // Next (swipe left): incoming card beneath scales 0.95 -> 1.0 as dim scrim clears 0.36 -> 0
  const underlayScale =
    direction === 'next'
      ? LOUPE_STACK_NEXT_START_SCALE + (1 - LOUPE_STACK_NEXT_START_SCALE) * progress
      : 1;
  const underlayScrimOpacity =
    direction === 'next' ? LOUPE_STACK_NEXT_START_SCRIM * (1 - progress) : 0;

  // Prev (swipe right): current card rests beneath (1.0 -> 0.96, scrim 0 -> 0.28)
  // while previous card slides back in over it from the left edge (-width -> 0)
  const currentScale =
    direction === 'prev' ? 1 - (1 - LOUPE_STACK_PREV_END_SCALE) * progress : 1;
  const currentScrimOpacity =
    direction === 'prev' ? LOUPE_STACK_PREV_END_SCRIM * progress : 0;
  const prevOverlayX = direction === 'prev' && !blocked ? -safeWidth + offsetX : -safeWidth;
  const prevOverlayTiltDeg =
    direction === 'prev' && !blocked ? LOUPE_STACK_PREV_START_TILT_DEG * (1 - progress) : LOUPE_STACK_PREV_START_TILT_DEG;

  return {
    direction,
    offsetX,
    tiltDeg,
    opacity: 1,
    progress,
    blocked,
    underlayScale,
    underlayScrimOpacity,
    currentScale,
    currentScrimOpacity,
    prevOverlayX,
    prevOverlayTiltDeg,
  };
}

export function evaluateLoupeSwipe(params: {
  dx: number;
  dy: number;
  durationMs?: number;
  zoom: number;
  multiTouchOccurred: boolean;
  cancelled?: boolean;
  lockAxis?: LoupeSwipeLockAxis;
  canSwipePrev?: boolean;
  canSwipeNext?: boolean;
  thresholdPx?: number;
  flickMinPx?: number;
  flickVelocity?: number;
  ratio?: number;
}): LoupeSwipeDirection | null {
  const {
    dx,
    dy,
    durationMs,
    zoom,
    multiTouchOccurred,
    cancelled = false,
    lockAxis = 'horizontal',
    canSwipePrev = true,
    canSwipeNext = true,
    thresholdPx = LOUPE_SWIPE_THRESHOLD_PX,
    flickMinPx = LOUPE_SWIPE_FLICK_MIN_PX,
    flickVelocity = LOUPE_SWIPE_FLICK_VELOCITY_PX_PER_MS,
    ratio = LOUPE_SWIPE_DIRECTION_RATIO,
  } = params;
  if (cancelled || multiTouchOccurred) return null;
  if (!Number.isFinite(dx) || !Number.isFinite(dy)) return null;
  if (zoom > 1.001) return null;
  if (lockAxis === 'vertical') return null;

  const absX = Math.abs(dx);
  const absY = Math.abs(dy);
  if (absX <= absY * ratio) return null;

  const passedDistance = absX >= thresholdPx;
  const validDuration = typeof durationMs === 'number' && Number.isFinite(durationMs) && durationMs > 0;
  const velocity = validDuration ? absX / durationMs : 0;
  const passedFlick = absX >= flickMinPx && velocity >= flickVelocity;

  if (!passedDistance && !passedFlick) return null;

  if (dx < 0) return canSwipeNext ? 'next' : null;
  return canSwipePrev ? 'prev' : null;
}

export function didLoupeSwipeHitBoundary(params: {
  dx: number;
  dy: number;
  durationMs?: number;
  zoom: number;
  multiTouchOccurred: boolean;
  cancelled?: boolean;
  lockAxis?: LoupeSwipeLockAxis;
  canSwipePrev: boolean;
  canSwipeNext: boolean;
}): boolean {
  const { canSwipePrev, canSwipeNext, ...rest } = params;
  const intended = evaluateLoupeSwipe({
    ...rest,
    canSwipePrev: true,
    canSwipeNext: true,
  });
  if (intended === 'prev' && !canSwipePrev) return true;
  if (intended === 'next' && !canSwipeNext) return true;
  return false;
}

export function resolveSwipeCloseLock(params: {
  dx: number;
  dy: number;
  zoom: number;
  startedAtTop: boolean;
  currentScrollTop: number;
  lockPx?: number;
  ratio?: number;
}): SwipeCloseLockAxis {
  const {
    dx,
    dy,
    zoom,
    startedAtTop,
    currentScrollTop,
    lockPx = SWIPE_CLOSE_LOCK_PX,
    ratio = SWIPE_CLOSE_DIRECTION_RATIO,
  } = params;

  if (zoom > 1.001 || !startedAtTop || currentScrollTop > SWIPE_CLOSE_MAX_SCROLL_TOP_PX) {
    return 'ignore';
  }
  if (!Number.isFinite(dx) || !Number.isFinite(dy)) return 'ignore';

  const absX = Math.abs(dx);
  const absY = Math.abs(dy);
  if (absX < lockPx && absY < lockPx) return 'undecided';
  if (dy < 0 && absY >= lockPx) return 'ignore';
  if (absX >= lockPx && absX > absY * ratio) return 'ignore';
  if (dy >= lockPx && dy > absX * ratio) return 'dismiss';
  return 'undecided';
}

export function computeSwipeCloseDragState(dy: number): SwipeCloseDragState {
  if (!Number.isFinite(dy) || dy <= 0) {
    return { offsetY: 0, scale: 1, backdropOpacity: 1 };
  }
  const scaleT = Math.min(1, dy / SWIPE_CLOSE_SCALE_DISTANCE_PX);
  const backdropT = Math.min(1, dy / SWIPE_CLOSE_BACKDROP_FADE_DISTANCE_PX);
  return {
    offsetY: dy,
    scale: 1 - (1 - SWIPE_CLOSE_MIN_SCALE) * scaleT,
    backdropOpacity: Math.max(
      SWIPE_CLOSE_MIN_BACKDROP_OPACITY,
      1 - (1 - SWIPE_CLOSE_MIN_BACKDROP_OPACITY) * backdropT
    ),
  };
}

export function evaluateSwipeClose(params: {
  dx: number;
  dy: number;
  zoom: number;
  startedAtTop: boolean;
  currentScrollTop: number;
  multiTouchOccurred: boolean;
  cancelled?: boolean;
  lockAxis?: SwipeCloseLockAxis;
  thresholdPx?: number;
  ratio?: number;
}): boolean {
  const {
    dx,
    dy,
    zoom,
    startedAtTop,
    currentScrollTop,
    multiTouchOccurred,
    cancelled = false,
    lockAxis = 'dismiss',
    thresholdPx = SWIPE_CLOSE_THRESHOLD_PX,
    ratio = SWIPE_CLOSE_DIRECTION_RATIO,
  } = params;

  if (cancelled || multiTouchOccurred) return false;
  if (zoom > 1.001) return false;
  if (!startedAtTop || currentScrollTop > SWIPE_CLOSE_MAX_SCROLL_TOP_PX) return false;
  if (lockAxis !== 'dismiss') return false;
  if (!Number.isFinite(dx) || !Number.isFinite(dy)) return false;
  if (dy < thresholdPx) return false;
  if (Math.abs(dy) <= Math.abs(dx) * ratio) return false;
  return true;
}

