export type ContrastMode = 'standard' | 'high';

/**
 * Default sound state on fresh installs: muted so opening the parlor on a
 * flight, train, or quiet waiting room never surprises nearby travelers.
 * Any explicit saved user choice always overrides this default.
 */
export const DEFAULT_TRAVEL_SOUND_ENABLED = false;

export function isValidContrastMode(value: unknown): value is ContrastMode {
  return value === 'standard' || value === 'high';
}

/**
 * Resolves effective reduced motion by uniting OS/browser preference with the
 * explicit in-app Reduced Motion battery-saver toggle.
 */
export function resolveEffectiveReducedMotion(
  osPrefersReduced: boolean,
  userReducedMotion: boolean
): boolean {
  return Boolean(osPrefersReduced || userReducedMotion);
}

export interface ConfirmToPlayTapInput {
  confirmToPlay: boolean;
  targetId: string;
  armedTargetId: string | null;
  alreadyPeeked: boolean;
  canCommit: boolean;
}

export interface ConfirmToPlayTapResult {
  action: 'arm' | 'peek_only' | 'commit' | 'dismiss';
  nextArmedTargetId: string | null;
  shouldCommit: boolean;
}

/**
 * Pure tap-safety state transition for live hand cards (Euchre, Truco).
 *
 * - When `confirmToPlay` is enabled, the first tap on any playable card arms
 *   it (elevating and marking it ready) and NEVER immediately commits the card,
 *   even if hover already peeked it. A second deliberate tap on the same armed
 *   card commits the play. Tapping a different playable card switches the armed
 *   target without committing either card.
 * - When `confirmToPlay` is disabled, preserves the classic peek-then-play flow.
 */
export function resolveConfirmToPlayTap(input: ConfirmToPlayTapInput): ConfirmToPlayTapResult {
  const { confirmToPlay, targetId, armedTargetId, alreadyPeeked, canCommit } = input;

  if (confirmToPlay) {
    if (!canCommit) {
      return {
        action: alreadyPeeked ? 'dismiss' : 'peek_only',
        nextArmedTargetId: null,
        shouldCommit: false,
      };
    }
    if (armedTargetId !== targetId) {
      return {
        action: 'arm',
        nextArmedTargetId: targetId,
        shouldCommit: false,
      };
    }
    return {
      action: 'commit',
      nextArmedTargetId: null,
      shouldCommit: true,
    };
  }

  if (!alreadyPeeked) {
    return {
      action: 'peek_only',
      nextArmedTargetId: null,
      shouldCommit: false,
    };
  }
  if (!canCommit) {
    return {
      action: 'dismiss',
      nextArmedTargetId: null,
      shouldCommit: false,
    };
  }
  return {
    action: 'commit',
    nextArmedTargetId: null,
    shouldCommit: true,
  };
}

export interface GolfSlotTapInput {
  confirmToPlay: boolean;
  slotIdx: number;
  armedSlotIdx: number | null;
  canInteract: boolean;
}

export interface GolfSlotTapResult {
  action: 'noop' | 'arm' | 'commit';
  nextArmedSlotIdx: number | null;
  shouldCommit: boolean;
}

/**
 * Pure tap-safety transition for 9-Card Golf grid swaps and flips.
 */
export function resolveGolfSlotConfirmTap(input: GolfSlotTapInput): GolfSlotTapResult {
  const { confirmToPlay, slotIdx, armedSlotIdx, canInteract } = input;
  if (!canInteract) {
    return { action: 'noop', nextArmedSlotIdx: null, shouldCommit: false };
  }
  if (confirmToPlay && armedSlotIdx !== slotIdx) {
    return { action: 'arm', nextArmedSlotIdx: slotIdx, shouldCommit: false };
  }
  return { action: 'commit', nextArmedSlotIdx: null, shouldCommit: true };
}

export function formatSoundCalibrationLabel(soundEnabled: boolean, soundVolume: number): string {
  if (!soundEnabled) return 'Muted · Transit-safe';
  const pct = Math.max(0, Math.min(100, Math.round(soundVolume * 100)));
  return `On · ${pct}%`;
}
