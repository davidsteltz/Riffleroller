export type HorizontalMenuAlign = 'left' | 'right';

export interface DropdownPlacementInput {
  anchorLeft: number;
  anchorRight: number;
  menuWidth: number;
  boundLeft: number;
  boundRight: number;
  padding?: number;
}

export interface DropdownPlacementResult {
  align: HorizontalMenuAlign;
  /** Optional pixel nudge along X when neither flush-left nor flush-right fits inside narrow bounds */
  shiftX: number;
}

/**
 * Resolves whether an anchored dropdown menu should align flush-left (`left-0`)
 * or flush-right (`right-0`) relative to its trigger button so it never clips
 * against an overflow-hidden parent (such as TableFrame) or viewport edge.
 */
export function resolveDropdownPlacement({
  anchorLeft,
  anchorRight,
  menuWidth,
  boundLeft,
  boundRight,
  padding = 8,
}: DropdownPlacementInput): DropdownPlacementResult {
  const safeLeft = boundLeft + padding;
  const safeRight = boundRight - padding;

  const rightAlignedLeft = anchorRight - menuWidth;
  const leftAlignedRight = anchorLeft + menuWidth;

  const fitsRightAlign = rightAlignedLeft >= safeLeft && anchorRight <= safeRight;
  const fitsLeftAlign = anchorLeft >= safeLeft && leftAlignedRight <= safeRight;

  if (fitsLeftAlign && !fitsRightAlign) {
    return { align: 'left', shiftX: 0 };
  }
  if (fitsRightAlign && !fitsLeftAlign) {
    return { align: 'right', shiftX: 0 };
  }
  if (fitsLeftAlign && fitsRightAlign) {
    const anchorCenter = (anchorLeft + anchorRight) / 2;
    const boundCenter = (safeLeft + safeRight) / 2;
    return { align: anchorCenter > boundCenter ? 'right' : 'left', shiftX: 0 };
  }

  // Narrow viewport fallback: pick left-aligned and nudge horizontally so menu stays inside [safeLeft, safeRight]
  const overflowRight = leftAlignedRight - safeRight;
  const overflowLeft = safeLeft - anchorLeft;
  let shiftX = 0;
  if (overflowLeft > 0) {
    shiftX = overflowLeft;
  } else if (overflowRight > 0) {
    shiftX = -Math.min(overflowRight, Math.max(0, anchorLeft - safeLeft));
  }
  return { align: 'left', shiftX: Math.round(shiftX) };
}
