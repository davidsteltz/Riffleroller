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
