import { MICRO_CARD_MAX_WIDTH_PX } from './cardCompactLayout';

export type GolfOpponentBandTier = 'spotlight' | 'duo' | 'compact';

export interface GolfWidescreenLayoutMetrics {
  /** Adaptive opponent sizing tier based on opponent count (1 -> spotlight, 2 -> duo, 3+ -> compact). */
  opponentTier: GolfOpponentBandTier;
  /** CSS variable assignment for opponent slot height (below xl stays untouched, xl scales by headcount). */
  opponentCardHeightVarClass: string;
  /** Expected widescreen card height bounds in CSS px (at 800px–1080px viewport heights). */
  opponentCardHeightBoundsPx: { min: number; max: number };
  /** Whether opponent cards clear the <=48px micro threshold on widescreen so deck artwork shows. */
  opponentShowsDeckArtworkOnWidescreen: boolean;
  /** Widescreen spacing & wrapping classes for the >=xl opponents rail. */
  opponentRailLayoutClass: string;
  /** Widescreen padding & gap classes inside each opponent card tray. */
  opponentTrayClass: string;
  /** Widescreen grid gap classes inside each opponent 3x3 tableau. */
  opponentGridGapClass: string;
  /** Widescreen card corner radius class for opponent cards. */
  opponentCardRadiusClass: string;
  /** CSS variable assignment for viewer grid slot height (keeps below-xl exact, balances xl vertical fit). */
  viewerCardHeightVarClass: string;
  /** CSS variable assignment for Stock / Discard / In Hand slot height. */
  pileCardHeightVarClass: string;
}

/**
 * Computes approximate card width in CSS px from a 5:7 aspect-ratio height.
 */
export function computeFiveBySevenWidthPx(heightPx: number): number {
  return Math.round(((heightPx * 5) / 7) * 10) / 10;
}

/**
 * Maps opponent count to the widescreen (>=1280px) opponent band tier:
 * - 1 opponent (2 players): 'spotlight' (~1.5x–2x scale so full deck artwork reads clearly)
 * - 2 opponents (3 players): 'duo' (two balanced medium-sized grids side by side)
 * - 3+ opponents (4+ players): 'compact' (micro rank-over-suit tier <=48px wide)
 */
export function resolveGolfOpponentBandTier(opponentCount: number): GolfOpponentBandTier {
  if (opponentCount <= 1) return 'spotlight';
  if (opponentCount === 2) return 'duo';
  return 'compact';
}

/**
 * Returns adaptive widescreen (>=1280px / Tailwind `xl:`) layout tokens for 9-Card Golf
 * without altering `<1280px` mobile/tablet breakpoints.
 */
export function getGolfWidescreenLayoutMetrics(opponentCount: number): GolfWidescreenLayoutMetrics {
  const tier = resolveGolfOpponentBandTier(opponentCount);

  if (tier === 'spotlight') {
    const minH = 74;
    const maxH = 92;
    return {
      opponentTier: tier,
      opponentCardHeightVarClass:
        '[--golf-opp-h:clamp(34px,4.8dvh,48px)] xl:[--golf-opp-h:clamp(74px,8.2dvh,92px)]',
      opponentCardHeightBoundsPx: { min: minH, max: maxH },
      opponentShowsDeckArtworkOnWidescreen: computeFiveBySevenWidthPx(minH) > MICRO_CARD_MAX_WIDTH_PX,
      opponentRailLayoutClass: 'xl:justify-center xl:gap-6 xl:overflow-visible xl:pb-0.5',
      opponentTrayClass: 'xl:gap-1.5 xl:px-3 xl:py-2',
      opponentGridGapClass: 'gap-[3px] xl:gap-1.5',
      opponentCardRadiusClass: 'rounded-[5px] xl:rounded-[7px]',
      viewerCardHeightVarClass:
        '[--golf-slot-h:clamp(78px,calc((100dvh-460px)/3),132px)] xl:[--golf-slot-h:clamp(80px,calc((100dvh-505px)/3),132px)]',
      pileCardHeightVarClass:
        '[--golf-pile-h:clamp(74px,11dvh,112px)] xl:[--golf-pile-h:clamp(84px,11.5dvh,120px)]',
    };
  }

  if (tier === 'duo') {
    const minH = 56;
    const maxH = 74;
    return {
      opponentTier: tier,
      opponentCardHeightVarClass:
        '[--golf-opp-h:clamp(34px,4.8dvh,48px)] xl:[--golf-opp-h:clamp(56px,6.8dvh,74px)]',
      opponentCardHeightBoundsPx: { min: minH, max: maxH },
      opponentShowsDeckArtworkOnWidescreen: computeFiveBySevenWidthPx(minH) > MICRO_CARD_MAX_WIDTH_PX,
      opponentRailLayoutClass: 'xl:justify-center xl:gap-8 2xl:gap-12 xl:overflow-visible xl:pb-0.5',
      opponentTrayClass: 'xl:gap-1.5 xl:px-2.5 xl:py-2',
      opponentGridGapClass: 'gap-[3px] xl:gap-1',
      opponentCardRadiusClass: 'rounded-[5px] xl:rounded-[6px]',
      viewerCardHeightVarClass:
        '[--golf-slot-h:clamp(78px,calc((100dvh-460px)/3),132px)] xl:[--golf-slot-h:clamp(80px,calc((100dvh-475px)/3),134px)]',
      pileCardHeightVarClass:
        '[--golf-pile-h:clamp(74px,11dvh,112px)] xl:[--golf-pile-h:clamp(84px,11.5dvh,120px)]',
    };
  }

  const minH = 40;
  const maxH = 52;
  return {
    opponentTier: tier,
    opponentCardHeightVarClass:
      '[--golf-opp-h:clamp(34px,4.8dvh,48px)] xl:[--golf-opp-h:clamp(40px,5.0dvh,52px)]',
    opponentCardHeightBoundsPx: { min: minH, max: maxH },
    opponentShowsDeckArtworkOnWidescreen: computeFiveBySevenWidthPx(maxH) > MICRO_CARD_MAX_WIDTH_PX,
    opponentRailLayoutClass:
      'xl:flex-wrap xl:justify-center xl:gap-3.5 2xl:gap-5 xl:overflow-visible xl:pb-0.5',
    opponentTrayClass: 'xl:px-2.5 xl:py-1.5',
    opponentGridGapClass: 'gap-[3px]',
    opponentCardRadiusClass: 'rounded-[5px]',
    viewerCardHeightVarClass:
      '[--golf-slot-h:clamp(78px,calc((100dvh-460px)/3),132px)] xl:[--golf-slot-h:clamp(82px,calc((100dvh-445px)/3),134px)]',
    pileCardHeightVarClass:
      '[--golf-pile-h:clamp(74px,11dvh,112px)] xl:[--golf-pile-h:clamp(84px,11.5dvh,120px)]',
  };
}
