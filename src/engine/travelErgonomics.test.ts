import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_TRAVEL_SOUND_ENABLED,
  formatSoundCalibrationLabel,
  isValidContrastMode,
  resolveConfirmToPlayTap,
  resolveEffectiveReducedMotion,
  resolveGolfSlotConfirmTap,
} from './travelErgonomics.ts';

describe('travelErgonomics', () => {
  it('defaults audio muted for respectful public-transit launches', () => {
    assert.equal(DEFAULT_TRAVEL_SOUND_ENABLED, false);
    assert.equal(formatSoundCalibrationLabel(false, 0.75), 'Muted · Transit-safe');
    assert.equal(formatSoundCalibrationLabel(true, 0.75), 'On · 75%');
  });

  it('validates contrast mode values strictly', () => {
    assert.equal(isValidContrastMode('standard'), true);
    assert.equal(isValidContrastMode('high'), true);
    assert.equal(isValidContrastMode('dim'), false);
    assert.equal(isValidContrastMode(null), false);
  });

  it('unites OS reduced motion with user battery-saver toggle', () => {
    assert.equal(resolveEffectiveReducedMotion(false, false), false);
    assert.equal(resolveEffectiveReducedMotion(true, false), true);
    assert.equal(resolveEffectiveReducedMotion(false, true), true);
    assert.equal(resolveEffectiveReducedMotion(true, true), true);
  });

  it('requires two deliberate taps when confirmToPlay is enabled, even if already hovered/peeked', () => {
    const firstTap = resolveConfirmToPlayTap({
      confirmToPlay: true,
      targetId: 's-A',
      armedTargetId: null,
      alreadyPeeked: true,
      canCommit: true,
    });
    assert.deepEqual(firstTap, {
      action: 'arm',
      nextArmedTargetId: 's-A',
      shouldCommit: false,
    });

    // Tapping a different card switches armed target without playing either card
    const switchTap = resolveConfirmToPlayTap({
      confirmToPlay: true,
      targetId: 'h-K',
      armedTargetId: 's-A',
      alreadyPeeked: true,
      canCommit: true,
    });
    assert.deepEqual(switchTap, {
      action: 'arm',
      nextArmedTargetId: 'h-K',
      shouldCommit: false,
    });

    // Tapping the armed card commits the play
    const confirmTap = resolveConfirmToPlayTap({
      confirmToPlay: true,
      targetId: 'h-K',
      armedTargetId: 'h-K',
      alreadyPeeked: true,
      canCommit: true,
    });
    assert.deepEqual(confirmTap, {
      action: 'commit',
      nextArmedTargetId: null,
      shouldCommit: true,
    });
  });

  it('allows peeking non-playable cards under confirmToPlay without committing', () => {
    const peekDisabled = resolveConfirmToPlayTap({
      confirmToPlay: true,
      targetId: 'c-9',
      armedTargetId: null,
      alreadyPeeked: false,
      canCommit: false,
    });
    assert.deepEqual(peekDisabled, {
      action: 'peek_only',
      nextArmedTargetId: null,
      shouldCommit: false,
    });

    const dismissDisabled = resolveConfirmToPlayTap({
      confirmToPlay: true,
      targetId: 'c-9',
      armedTargetId: null,
      alreadyPeeked: true,
      canCommit: false,
    });
    assert.deepEqual(dismissDisabled, {
      action: 'dismiss',
      nextArmedTargetId: null,
      shouldCommit: false,
    });
  });

  it('preserves standard peek-then-play flow when confirmToPlay is disabled', () => {
    const mobileFirstTap = resolveConfirmToPlayTap({
      confirmToPlay: false,
      targetId: 's-A',
      armedTargetId: null,
      alreadyPeeked: false,
      canCommit: true,
    });
    assert.equal(mobileFirstTap.action, 'peek_only');
    assert.equal(mobileFirstTap.shouldCommit, false);

    const desktopHoverClick = resolveConfirmToPlayTap({
      confirmToPlay: false,
      targetId: 's-A',
      armedTargetId: null,
      alreadyPeeked: true,
      canCommit: true,
    });
    assert.equal(desktopHoverClick.action, 'commit');
    assert.equal(desktopHoverClick.shouldCommit, true);
  });

  it('guards 9-Card Golf grid swaps and flips when confirmToPlay is enabled', () => {
    const first = resolveGolfSlotConfirmTap({
      confirmToPlay: true,
      slotIdx: 4,
      armedSlotIdx: null,
      canInteract: true,
    });
    assert.deepEqual(first, {
      action: 'arm',
      nextArmedSlotIdx: 4,
      shouldCommit: false,
    });

    const second = resolveGolfSlotConfirmTap({
      confirmToPlay: true,
      slotIdx: 4,
      armedSlotIdx: 4,
      canInteract: true,
    });
    assert.deepEqual(second, {
      action: 'commit',
      nextArmedSlotIdx: null,
      shouldCommit: true,
    });

    const unguarded = resolveGolfSlotConfirmTap({
      confirmToPlay: false,
      slotIdx: 2,
      armedSlotIdx: null,
      canInteract: true,
    });
    assert.equal(unguarded.shouldCommit, true);
  });
});
