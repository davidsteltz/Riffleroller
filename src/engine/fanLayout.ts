export interface FanCardTransform {
  index: number;
  offsetX: number;
  offsetY: number;
  rotateDeg: number;
  zIndex: number;
}

export interface FanRowLayout {
  cards: FanCardTransform[];
  rowWidthPx: number;
  maxArcDropPx: number;
}

/**
 * Splits a card count into balanced fan rows so desktop fans never crush into unreadable slivers
 * or cause horizontal scrollbars. Up to 11 cards stay on one graceful arc; 12+ split evenly.
 */
export function partitionFanRows(count: number, maxPerRow = 11): number[] {
  if (count <= 0) return [];
  if (count <= maxPerRow) return [count];
  const rowCount = Math.ceil(count / maxPerRow);
  const baseSize = Math.floor(count / rowCount);
  const remainder = count % rowCount;
  const rows: number[] = [];
  for (let r = 0; r < rowCount; r++) {
    rows.push(baseSize + (r < remainder ? 1 : 0));
  }
  return rows;
}

/**
 * Computes exact pixel positions, subtle rotations, and natural vertical arc for a single fan row,
 * mathematically clamped so the entire fan always fits inside `containerWidthPx`.
 */
export function computeFanRowLayout(
  count: number,
  containerWidthPx: number,
  cardWidthPx: number
): FanRowLayout {
  if (count <= 0) {
    return { cards: [], rowWidthPx: 0, maxArcDropPx: 0 };
  }
  if (count === 1) {
    return {
      cards: [{ index: 0, offsetX: 0, offsetY: 0, rotateDeg: 0, zIndex: 1 }],
      rowWidthPx: cardWidthPx,
      maxArcDropPx: 0,
    };
  }

  // Reserve outer breathing room for tilted end cards so corners never clip
  const horizontalMargin = Math.max(24, Math.min(64, containerWidthPx * 0.05));
  const usableWidth = Math.max(cardWidthPx + 24, containerWidthPx - horizontalMargin * 2);

  // Comfortable natural spacing shrinks smoothly as count grows so cards never overflow
  const idealStep = count <= 3 ? cardWidthPx * 1.06 : count <= 5 ? cardWidthPx * 0.86 : cardWidthPx * 0.72;
  const maxAllowedStep = (usableWidth - cardWidthPx) / (count - 1);
  const stepPx = Math.max(26, Math.min(idealStep, maxAllowedStep));

  const center = (count - 1) / 2;
  // Taper total outer-edge tilt angle gently as hand widens so cards remain dignified & legible
  const maxEdgeAngle = count <= 3 ? 6 : count <= 6 ? 11 : count <= 9 ? 13 : 14;
  const anglePerCard = center > 0 ? Math.min(4.2, maxEdgeAngle / center) : 0;

  // Gentle vertical parabola proportional to total fan span, capped strictly
  const maxArcDrop = count <= 3 ? 10 : count <= 6 ? 20 : 24;

  const cards: FanCardTransform[] = [];
  for (let i = 0; i < count; i++) {
    const offset = i - center;
    const norm = center > 0 ? offset / center : 0; // -1 .. +1
    cards.push({
      index: i,
      offsetX: Number((offset * stepPx).toFixed(1)),
      offsetY: Number((norm * norm * maxArcDrop).toFixed(1)),
      rotateDeg: Number((offset * anglePerCard).toFixed(2)),
      zIndex: i + 1,
    });
  }

  const rowWidthPx = Number(((count - 1) * stepPx + cardWidthPx).toFixed(1));
  return { cards, rowWidthPx, maxArcDropPx: maxArcDrop };
}
