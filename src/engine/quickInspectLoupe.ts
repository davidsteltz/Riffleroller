export const LOUPE_CARD_BASE_WIDTH = 176;
export const LOUPE_CARD_BASE_HEIGHT = 248;
export const LOUPE_CARD_ASPECT_RATIO = LOUPE_CARD_BASE_WIDTH / LOUPE_CARD_BASE_HEIGHT;

export const LOUPE_LONG_PRESS_MS = 380;
export const LOUPE_HOVER_PAUSE_MS = 680;
export const LOUPE_MOVE_TOLERANCE_PX = 8;

export type LoupeTriggerMode = 'hold' | 'hover' | 'pinned';

export type LoupeDismissReason =
  | 'release'
  | 'pointer_leave'
  | 'tap_outside'
  | 'escape'
  | 'close_button'
  | 'card_action';

export interface LoupeDimensionsInput {
  viewportWidth: number;
  viewportHeight: number;
  mode: LoupeTriggerMode;
}

export interface LoupeCardDimensions {
  width: number;
  height: number;
  aspectRatio: number;
  scaleFromBase: number;
}

/**
 * Computes exact pixel dimensions for the zoomed quick-inspect card preview
 * preserving the full intrinsic 176:248 card aspect ratio with safe viewport
 * margins so borders and corner indices are never clipped on mobile portrait,
 * narrow split-screen, short landscape, or wide desktop viewports.
 */
export function computeLoupeCardDimensions(
  input: LoupeDimensionsInput
): LoupeCardDimensions {
  const safeViewportW = Math.max(240, Math.round(input.viewportWidth));
  const safeViewportH = Math.max(320, Math.round(input.viewportHeight));

  const horizontalMarginTotal = safeViewportW < 480 ? 56 : safeViewportW < 768 ? 72 : 96;
  // Reserve vertical space for the parlor caption bar, dismissal hint, and safe breathing room
  const verticalMarginTotal =
    safeViewportH < 520 ? 116 : safeViewportH < 720 ? 152 : 180;

  const maxAvailW = Math.max(120, safeViewportW - horizontalMarginTotal);
  const maxAvailH = Math.max(169, safeViewportH - verticalMarginTotal);

  const maxWidthCap = input.mode === 'hover' ? 284 : 316;

  let width = Math.floor(Math.min(maxWidthCap, maxAvailW, maxAvailH * LOUPE_CARD_ASPECT_RATIO));
  width = Math.max(120, width);
  let height = Math.round(width / LOUPE_CARD_ASPECT_RATIO);

  // Guarantee strict containment inside vertical budget while staying aspect-locked
  if (height > maxAvailH) {
    height = Math.max(169, Math.floor(maxAvailH));
    width = Math.round(height * LOUPE_CARD_ASPECT_RATIO);
  }
  if (width > maxAvailW) {
    width = Math.max(120, Math.floor(maxAvailW));
    height = Math.round(width / LOUPE_CARD_ASPECT_RATIO);
  }

  return {
    width,
    height,
    aspectRatio: width / height,
    scaleFromBase: Number((width / LOUPE_CARD_BASE_WIDTH).toFixed(2)),
  };
}

/**
 * Determines whether a dismissal event should close the currently open loupe mode.
 */
export function shouldDismissLoupeOnEvent(
  currentMode: LoupeTriggerMode | null,
  reason: LoupeDismissReason
): boolean {
  if (!currentMode) return false;
  switch (reason) {
    case 'escape':
    case 'close_button':
    case 'card_action':
      return true;
    case 'release':
      return currentMode === 'hold';
    case 'pointer_leave':
      return currentMode === 'hover';
    case 'tap_outside':
      return currentMode === 'pinned' || currentMode === 'hover';
  }
}

/**
 * Governs mode priority so passive hover previews never steal focus from
 * deliberate long-press or pinned secondary inspect states.
 */
export function canTransitionLoupeMode(
  currentMode: LoupeTriggerMode | null,
  nextMode: LoupeTriggerMode
): boolean {
  if (nextMode === 'pinned') return true;
  if (nextMode === 'hold') return currentMode !== 'pinned';
  // hover
  return currentMode === null || currentMode === 'hover';
}

/**
 * Returns a concise, plain-language dismissal cue tailored to the active trigger mode.
 */
export function getLoupeDismissHint(mode: LoupeTriggerMode): string {
  switch (mode) {
    case 'hold':
      return 'Release to close';
    case 'hover':
      return 'Move away or press Esc';
    case 'pinned':
      return 'Tap outside or press Esc';
  }
}
