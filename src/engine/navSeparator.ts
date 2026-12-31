/**
 * Pure line-wrap detection helpers for inline horizontal navigation separators.
 * Ensures a separator attached to the trailing edge of an item is hidden
 * whenever the immediately following sibling wraps onto a new visual row.
 */

export function shouldHideWrappedSeparator(
  currentTop: number,
  nextTop: number | null,
  tolerancePx = 4
): boolean {
  if (nextTop === null || !Number.isFinite(currentTop) || !Number.isFinite(nextTop)) {
    return false;
  }
  return nextTop - currentTop > tolerancePx;
}

export function computeHiddenSeparatorIndices(
  itemTops: ReadonlyArray<number>,
  tolerancePx = 4
): Set<number> {
  const hidden = new Set<number>();
  for (let i = 0; i < itemTops.length - 1; i += 1) {
    if (shouldHideWrappedSeparator(itemTops[i], itemTops[i + 1], tolerancePx)) {
      hidden.add(i);
    }
  }
  return hidden;
}
