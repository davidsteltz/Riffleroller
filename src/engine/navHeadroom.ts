export interface NavHeadroomState {
  visible: boolean;
  anchorY: number;
  lastY: number;
}

export interface NavHeadroomOptions {
  /** Force the header visible (e.g. when a drawer/modal is open or header has keyboard focus). */
  pinned?: boolean;
  /** Always reveal when scroll position is at or above this Y offset (px). */
  topRevealY?: number;
  /** Minimum scroll offset (px) before the header is allowed to hide on scroll down. */
  hideAfterY?: number;
  /** Cumulative downward travel (px) required to hide the header. */
  downThresholdPx?: number;
  /** Cumulative upward travel (px) required to reveal the header. */
  upThresholdPx?: number;
}

export function createNavHeadroomState(initialY = 0): NavHeadroomState {
  const y = Math.max(0, initialY);
  return { visible: true, anchorY: y, lastY: y };
}

/**
 * Pure scroll-direction headroom state machine for the sticky navigation bar.
 * Hides on intentional downward scrolling past the header height, reveals promptly
 * on upward scrolling or near the top of the document, and filters tiny touch jitters.
 */
export function stepNavHeadroom(
  prev: NavHeadroomState,
  rawScrollY: number,
  options: NavHeadroomOptions = {}
): NavHeadroomState {
  const {
    pinned = false,
    topRevealY = 24,
    hideAfterY = 72,
    downThresholdPx = 12,
    upThresholdPx = 6,
  } = options;

  const y = Math.max(0, Number.isFinite(rawScrollY) ? rawScrollY : 0);

  if (pinned || y <= topRevealY) {
    return { visible: true, anchorY: y, lastY: y };
  }

  const stepDelta = y - prev.lastY;
  if (stepDelta === 0) {
    return prev;
  }

  // Reset cumulative travel anchor whenever scroll direction reverses
  let anchorY = prev.anchorY;
  const wasMovingDown = prev.lastY > prev.anchorY;
  const wasMovingUp = prev.lastY < prev.anchorY;
  if ((stepDelta < 0 && wasMovingDown) || (stepDelta > 0 && wasMovingUp)) {
    anchorY = prev.lastY;
  }

  const netDelta = y - anchorY;

  if (netDelta >= downThresholdPx && y >= hideAfterY) {
    return { visible: false, anchorY: y, lastY: y };
  }

  if (netDelta <= -upThresholdPx) {
    return { visible: true, anchorY: y, lastY: y };
  }

  return { visible: prev.visible, anchorY, lastY: y };
}
