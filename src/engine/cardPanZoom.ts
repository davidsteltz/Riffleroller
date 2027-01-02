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
export const LOUPE_SWIPE_MIN_OPACITY = 0.68;

export type LoupeSwipeDirection = 'prev' | 'next';
export type LoupeSwipeLockAxis = 'undecided' | 'horizontal' | 'vertical';

export interface LoupeSwipeDragState {
  offsetX: number;
  tiltDeg: number;
  opacity: number;
  blocked: boolean;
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
}): LoupeSwipeDragState {
  const { dx, canSwipePrev, canSwipeNext } = params;
  if (!Number.isFinite(dx) || dx === 0) {
    return { offsetX: 0, tiltDeg: 0, opacity: 1, blocked: false };
  }
  const blocked = (dx > 0 && !canSwipePrev) || (dx < 0 && !canSwipeNext);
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

  const opacity = blocked
    ? Math.max(0.86, 1 - Math.abs(offsetX) / 360)
    : Math.max(LOUPE_SWIPE_MIN_OPACITY, 1 - Math.abs(offsetX) / 520);

  return { offsetX, tiltDeg, opacity, blocked };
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
