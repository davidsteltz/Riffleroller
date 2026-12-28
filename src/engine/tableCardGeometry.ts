export type TableViewportTier = 'mobile' | 'tablet' | 'desktop' | 'wide';

export const CARD_BASE_WIDTH = 176;
export const CARD_BASE_HEIGHT = 248;

export interface TrickCardScatter {
  rotationDeg: number;
  offsetX: number;
  offsetY: number;
}

export type TrickHighlightRole = 'in_progress' | 'winner' | 'non_winner' | 'tied_high';

export interface TrickCardVisualState {
  role: TrickHighlightRole;
  rotationDeg: number;
  offsetX: number;
  offsetY: number;
  scale: number;
  opacity: number;
  zIndex: number;
  showWinnerCue: boolean;
}

export interface EuchreTrickStageLayout {
  cardScale: number;
  cardWidth: number;
  cardHeight: number;
  stageWidth: number;
  stageHeight: number;
  ringDiameter: number;
  gapX: number;
  gapY: number;
}

export interface TrucoTrickStageLayout {
  cardScale: number;
  cardWidth: number;
  cardHeight: number;
  gapPx: number;
  useTwoByTwoGrid: boolean;
}

export interface HeroFanCardLayout {
  index: number;
  marginLeft: number;
  rotationDeg: number;
  translateX: number;
  translateY: number;
  scale: number;
  zIndex: number;
  isActive: boolean;
  isDragging: boolean;
}

export interface HeroFanLayout {
  cardScale: number;
  cardWidth: number;
  cardHeight: number;
  overlapPx: number;
  stepPx: number;
  estimatedTotalWidth: number;
  liftClearanceTopPx: number;
  arcDropBottomPx: number;
  cards: HeroFanCardLayout[];
}

export interface ComputeHeroFanInput {
  cardCount: number;
  availableWidth: number;
  viewportTier: TableViewportTier;
  variant: 'euchre' | 'truco';
  activeIndex: number | null;
  draggingIndex?: number | null;
  reducedMotion?: boolean;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function round1(value: number): number {
  const rounded = Math.round(value * 10) / 10;
  return Object.is(rounded, -0) ? 0 : rounded;
}

function round2(value: number): number {
  const rounded = Math.round(value * 100) / 100;
  return Object.is(rounded, -0) ? 0 : rounded;
}

function hashCardSeed(cardId: string, salt: number): number {
  let hash = 2166136261 ^ salt;
  for (let i = 0; i < cardId.length; i++) {
    hash ^= cardId.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/**
 * Deterministic natural rotational & positional micro-scatter for cards tossed onto felt.
 * Zeroes out completely when prefers-reduced-motion is active.
 */
export function computeTrickCardScatter(
  cardId: string,
  seatIndex: number,
  options?: {
    reducedMotion?: boolean;
    compact?: boolean;
    seatBiasDeg?: number;
  }
): TrickCardScatter {
  if (options?.reducedMotion) {
    return { rotationDeg: 0, offsetX: 0, offsetY: 0 };
  }

  const h1 = hashCardSeed(cardId, seatIndex * 31 + 7);
  const h2 = hashCardSeed(cardId, seatIndex * 53 + 19);
  const h3 = hashCardSeed(cardId, seatIndex * 71 + 37);

  // Subtle organic rotation palette between -4.0 and +4.0 deg
  const tiltTable = [-3.6, 2.8, -2.2, 3.4, -3.1, 2.1, -2.6, 3.8, -1.9, 2.5];
  const baseTilt = tiltTable[h1 % tiltTable.length];
  const bias = options?.seatBiasDeg ?? 0;
  const maxTilt = options?.compact ? 3.8 : 4.4;
  const rotationDeg = round1(clamp(baseTilt + bias, -maxTilt, maxTilt));

  const maxShift = options?.compact ? 2.5 : 4;
  const normX = ((h2 % 1000) / 999) * 2 - 1;
  const normY = ((h3 % 1000) / 999) * 2 - 1;

  return {
    rotationDeg,
    offsetX: round1(normX * maxShift),
    offsetY: round1(normY * maxShift),
  };
}

/**
 * Computes visual hierarchy transforms for a played card on the trick felt:
 * - In progress: full clarity, natural scatter, play-order stacking
 * - Trick complete winner: subtly elevated, slightly straightened for crisp readability, gold cue
 * - Trick complete non-winner: gently receded so the winning card commands immediate attention
 * - Tied high (Truco parda): balanced prominence with no false single-winner cue
 */
export function computeTrickCardVisualState(params: {
  cardId: string;
  seatIndex: number;
  playOrder: number;
  trickComplete: boolean;
  isWinner: boolean;
  isTie?: boolean;
  reducedMotion?: boolean;
  compact?: boolean;
  seatBiasDeg?: number;
}): TrickCardVisualState {
  const scatter = computeTrickCardScatter(params.cardId, params.seatIndex, {
    reducedMotion: params.reducedMotion,
    compact: params.compact,
    seatBiasDeg: params.seatBiasDeg,
  });

  if (!params.trickComplete) {
    return {
      role: 'in_progress',
      rotationDeg: scatter.rotationDeg,
      offsetX: scatter.offsetX,
      offsetY: scatter.offsetY,
      scale: 1,
      opacity: 1,
      zIndex: 12 + params.playOrder,
      showWinnerCue: false,
    };
  }

  if (params.isTie) {
    return {
      role: 'tied_high',
      rotationDeg: round1(scatter.rotationDeg * 0.6),
      offsetX: scatter.offsetX,
      offsetY: scatter.offsetY,
      scale: 1.01,
      opacity: 0.96,
      zIndex: 16 + params.playOrder,
      showWinnerCue: false,
    };
  }

  if (params.isWinner) {
    return {
      role: 'winner',
      // Gently dampen extreme scatter on winning card so rank/suit read effortlessly
      rotationDeg: params.reducedMotion ? 0 : round1(scatter.rotationDeg * 0.45),
      offsetX: scatter.offsetX,
      offsetY: params.reducedMotion ? 0 : round1(scatter.offsetY - 3),
      scale: params.compact ? 1.045 : 1.055,
      opacity: 1,
      zIndex: 26,
      showWinnerCue: true,
    };
  }

  return {
    role: 'non_winner',
    rotationDeg: scatter.rotationDeg,
    offsetX: scatter.offsetX,
    offsetY: scatter.offsetY,
    scale: 0.955,
    opacity: 0.80,
    zIndex: 10 + params.playOrder,
    showWinnerCue: false,
  };
}

/**
 * Computes crisp non-overlapping 4-card compass diamond sizing for Euchre trick showdowns.
 * Guarantees clean felt separation between north/south and west/east cards even with scatter tilt.
 */
export function getEuchreTrickStageLayout(
  viewportTier: TableViewportTier,
  availableWidth: number
): EuchreTrickStageLayout {
  const tierConfig: Record<
    TableViewportTier,
    { maxScale: number; gapX: number; gapY: number }
  > = {
    wide: { maxScale: 0.68, gapX: 20, gapY: 14 },
    desktop: { maxScale: 0.64, gapX: 18, gapY: 14 },
    tablet: { maxScale: 0.60, gapX: 16, gapY: 12 },
    mobile: { maxScale: 0.54, gapX: 12, gapY: 12 },
  };

  const cfg = tierConfig[viewportTier];
  // 3 card widths + 2 horizontal gaps must comfortably fit inside availableWidth
  const usableWidth = Math.max(260, availableWidth - 12);
  const maxFitScale = (usableWidth - cfg.gapX * 2) / (CARD_BASE_WIDTH * 3);
  const cardScale = round2(clamp(Math.min(cfg.maxScale, maxFitScale), 0.44, cfg.maxScale));
  const cardWidth = Math.round(CARD_BASE_WIDTH * cardScale);
  const cardHeight = Math.round(CARD_BASE_HEIGHT * cardScale);
  const stageWidth = cardWidth * 3 + cfg.gapX * 2;
  const stageHeight = cardHeight * 2 + cfg.gapY;
  const ringDiameter = Math.round(Math.min(stageWidth, stageHeight) * 0.56);

  return {
    cardScale,
    cardWidth,
    cardHeight,
    stageWidth,
    stageHeight,
    ringDiameter,
    gapX: cfg.gapX,
    gapY: cfg.gapY,
  };
}

/**
 * Computes crisp responsive sizing for Truco baza showdowns (2 cards in 1v1, up to 4 cards in 2v2).
 */
export function getTrucoTrickStageLayout(
  viewportTier: TableViewportTier,
  availableWidth: number,
  maxCardsInTrick: 2 | 4
): TrucoTrickStageLayout {
  const isFourCard = maxCardsInTrick === 4;
  const useTwoByTwoGrid = isFourCard && (viewportTier === 'mobile' || availableWidth < 540);
  const cols = useTwoByTwoGrid ? 2 : maxCardsInTrick;

  const targetScale = isFourCard
    ? viewportTier === 'wide'
      ? 0.84
      : viewportTier === 'desktop'
        ? 0.78
        : viewportTier === 'tablet'
          ? 0.74
          : 0.66
    : viewportTier === 'wide'
      ? 1.06
      : viewportTier === 'desktop'
        ? 0.96
        : viewportTier === 'tablet'
          ? 0.84
          : 0.72;

  const gapPx =
    viewportTier === 'wide'
      ? isFourCard
        ? 20
        : 28
      : viewportTier === 'desktop'
        ? isFourCard
          ? 18
          : 24
        : viewportTier === 'tablet'
          ? 18
          : 16;

  // Leave margin for subtle rotational overhang (~14px) inside the baza stage
  const usableWidth = Math.max(240, availableWidth - 28);
  const maxFitScale = (usableWidth - gapPx * (cols - 1)) / (CARD_BASE_WIDTH * cols);
  const cardScale = round2(clamp(Math.min(targetScale, maxFitScale), 0.50, targetScale));

  return {
    cardScale,
    cardWidth: Math.round(CARD_BASE_WIDTH * cardScale),
    cardHeight: Math.round(CARD_BASE_HEIGHT * cardScale),
    gapPx,
    useTwoByTwoGrid,
  };
}

/**
 * Computes responsive bottom-edge arc geometry and hero peek lift + neighbor parting
 * for player hands (Euchre 1–6 cards, Truco 1–3 cards).
 *
 * Guarantees:
 * - Rotated bounding span fits within availableWidth with safe edge margins (zero corner clipping).
 * - Smooth parabolic bottom-edge arc centered on the hand.
 * - Gentle lift and horizontal neighbor separation on hover / keyboard focus / touch peek,
 *   clamped on narrow viewports so outer cards remain inside safe horizontal bounds.
 */
export function computeHeroFanLayout(input: ComputeHeroFanInput): HeroFanLayout {
  const {
    cardCount,
    availableWidth,
    viewportTier,
    variant,
    activeIndex,
    draggingIndex = null,
    reducedMotion = false,
  } = input;

  if (cardCount <= 0) {
    return {
      cardScale: 1,
      cardWidth: CARD_BASE_WIDTH,
      cardHeight: CARD_BASE_HEIGHT,
      overlapPx: 0,
      stepPx: 0,
      estimatedTotalWidth: 0,
      liftClearanceTopPx: 28,
      arcDropBottomPx: 8,
      cards: [],
    };
  }

  const isMobile = viewportTier === 'mobile';
  const safeWidth = Math.max(280, availableWidth);
  const safeEdgeMargin = isMobile ? 10 : 20;
  const maxUsableWidth = Math.max(256, safeWidth - safeEdgeMargin * 2);

  // Target scale per variant & tier (Euchre fits up to 6 cards; Truco fits up to 3 cards)
  let baseScale: number;
  if (variant === 'truco') {
    baseScale =
      viewportTier === 'wide'
        ? 0.94
        : viewportTier === 'desktop'
          ? 0.86
          : viewportTier === 'tablet'
            ? 0.76
            : 0.62;
  } else {
    baseScale =
      viewportTier === 'wide'
        ? 0.84
        : viewportTier === 'desktop'
          ? 0.78
          : viewportTier === 'tablet'
            ? 0.68
            : cardCount >= 6
              ? 0.50
              : cardCount === 5
                ? 0.54
                : 0.58;
  }

  // Smooth fan angle step (degrees per card away from center)
  const angleStepDeg = reducedMotion
    ? 0
    : variant === 'truco'
      ? isMobile
        ? 3.2
        : 4.2
      : isMobile
        ? cardCount >= 6
          ? 2.0
          : 2.5
        : cardCount >= 6
          ? 2.8
          : 3.3;

  // Parabolic vertical arc drop (px * offset^2)
  const arcCurvaturePx = reducedMotion
    ? 0
    : variant === 'truco'
      ? isMobile
        ? 4.2
        : 6.5
      : isMobile
        ? 2.4
        : 3.6;

  // Preferred comfortable exposed strip ratio (portion of card width visible per step)
  const preferredStepRatio =
    variant === 'truco'
      ? isMobile
        ? 0.86
        : 0.92
      : cardCount >= 6
        ? isMobile
          ? 0.52
          : 0.64
        : cardCount === 5
          ? isMobile
            ? 0.62
            : 0.72
          : isMobile
            ? 0.70
            : 0.82;

  const mid = (cardCount - 1) / 2;
  const maxOuterAngleRad = (Math.abs(mid) * angleStepDeg * Math.PI) / 180;

  // Compute scale and step so that total rotated width fits within maxUsableWidth
  // while keeping exposed card strips comfortably tappable on mobile (>= 44px when <= 5 cards).
  const minExposedStepPx =
    cardCount <= 1 ? 0 : isMobile ? (cardCount >= 6 ? 40 : 48) : 56;

  let cardScale = baseScale;
  let cardWidth = Math.round(CARD_BASE_WIDTH * cardScale);
  let cardHeight = Math.round(CARD_BASE_HEIGHT * cardScale);
  let rotOverhangTotal = Math.ceil(Math.sin(maxOuterAngleRad) * cardHeight);

  // If even minimum step at baseScale would exceed maxUsableWidth, gently shrink scale
  if (cardCount > 1) {
    const requiredMinWidth = cardWidth + (cardCount - 1) * minExposedStepPx + rotOverhangTotal;
    if (requiredMinWidth > maxUsableWidth) {
      const shrinkRatio = maxUsableWidth / requiredMinWidth;
      cardScale = round2(clamp(cardScale * shrinkRatio, 0.44, baseScale));
      cardWidth = Math.round(CARD_BASE_WIDTH * cardScale);
      cardHeight = Math.round(CARD_BASE_HEIGHT * cardScale);
      rotOverhangTotal = Math.ceil(Math.sin(maxOuterAngleRad) * cardHeight);
    }
  } else {
    const singleFitScale = (maxUsableWidth - rotOverhangTotal) / CARD_BASE_WIDTH;
    cardScale = round2(clamp(Math.min(baseScale, singleFitScale), 0.48, baseScale));
    cardWidth = Math.round(CARD_BASE_WIDTH * cardScale);
    cardHeight = Math.round(CARD_BASE_HEIGHT * cardScale);
    rotOverhangTotal = Math.ceil(Math.sin(maxOuterAngleRad) * cardHeight);
  }

  let stepPx = 0;
  if (cardCount > 1) {
    const preferredStep = Math.round(cardWidth * preferredStepRatio);
    const maxFittingStep = Math.floor(
      (maxUsableWidth - cardWidth - rotOverhangTotal) / (cardCount - 1)
    );
    // Clamp step to never exceed preferred airy overlap or max fitting budget
    stepPx = Math.min(preferredStep, maxFittingStep);
    // Keep at least a usable tap strip even on extreme widths
    stepPx = Math.max(Math.min(minExposedStepPx, maxFittingStep), stepPx);
  }

  const overlapPx = cardCount <= 1 ? 0 : Math.round(stepPx - cardWidth);
  const unrotatedSpan = cardCount <= 1 ? cardWidth : cardWidth + (cardCount - 1) * stepPx;
  const estimatedTotalWidth = unrotatedSpan + rotOverhangTotal;

  // Hero peek lift & monotonic neighbor separation (outer cards shift >= inner cards so they never telescope)
  const effectiveActive =
    draggingIndex !== null && draggingIndex !== undefined ? null : activeIndex;
  const liftPx = isMobile ? 18 : 22;
  const activeScale = isMobile ? 1.04 : 1.055;

  // Dynamically bound neighbor parting so peeked fans open cleanly without clipping outer card corners
  const horizontalSlackPerSide = Math.max(0, (maxUsableWidth - estimatedTotalWidth) / 2);
  const desiredPartPx = reducedMotion
    ? 0
    : variant === 'truco'
      ? isMobile
        ? 11
        : 15
      : isMobile
        ? cardCount >= 5
          ? 20
          : 15
        : 24;
  const maxSafePartPx = isMobile
    ? Math.max(14, Math.min(desiredPartPx, Math.floor(horizontalSlackPerSide + 18)))
    : Math.min(desiredPartPx, Math.floor(horizontalSlackPerSide + 22));
  const neighborPartPx = reducedMotion ? 0 : Math.min(desiredPartPx, maxSafePartPx);

  const cards: HeroFanCardLayout[] = [];
  let maxArcDrop = 0;

  for (let i = 0; i < cardCount; i++) {
    const offset = i - mid;
    const isDragging = draggingIndex === i;
    const isActive = effectiveActive === i;
    const arcDrop = round1(offset * offset * arcCurvaturePx);
    if (arcDrop > maxArcDrop) maxArcDrop = arcDrop;

    let translateX = 0;
    let translateY = arcDrop;
    let rotationDeg = round1(offset * angleStepDeg);
    let scale = 1;
    let zIndex = 10 + i;

    if (isDragging) {
      translateY = -liftPx;
      rotationDeg = 0;
      scale = activeScale;
      zIndex = 50;
    } else if (isActive) {
      translateY = -liftPx;
      rotationDeg = 0;
      scale = activeScale;
      zIndex = 45;
    } else if (effectiveActive !== null && neighborPartPx > 0) {
      const dist = Math.abs(i - effectiveActive);
      const dir = i < effectiveActive ? -1 : 1;
      // Uniform monotonic shift on each side guarantees adjacent cards never slide underneath outer siblings
      translateX = round1(dir * neighborPartPx);
      // Subtle extra outward splay on immediate neighbor so peeked card's corners breathe cleanly
      const tiltBoost = dist === 1 ? (isMobile ? 0.9 : 1.3) : (isMobile ? 0.5 : 0.7);
      rotationDeg = round1(rotationDeg + dir * tiltBoost);
    }

    cards.push({
      index: i,
      marginLeft: i === 0 ? 0 : overlapPx,
      rotationDeg,
      translateX,
      translateY,
      scale,
      zIndex,
      isActive,
      isDragging,
    });
  }

  const liftClearanceTopPx = Math.ceil(liftPx + cardHeight * (activeScale - 1) + 10);
  const arcDropBottomPx = Math.ceil(maxArcDrop + (rotOverhangTotal > 0 ? 8 : 4));

  return {
    cardScale,
    cardWidth,
    cardHeight,
    overlapPx,
    stepPx,
    estimatedTotalWidth,
    liftClearanceTopPx,
    arcDropBottomPx,
    cards,
  };
}
