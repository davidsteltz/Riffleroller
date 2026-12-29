import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildResumeTableSnapshot,
  sanitizeSavedResumeMeta,
  type SavedResumeMeta,
} from './resumeTableModel.ts';
import type { EuchreState } from './euchreEngine.ts';
import type { GolfState } from './golfEngine.ts';
import type { SavedTrucoSession } from './sessionStorage.ts';

describe('resumeTableModel', () => {
  it('returns null when no prior table room or resume meta exists', () => {
    const snapshot = buildResumeTableSnapshot({
      lastRoom: null,
      meta: null,
    });
    assert.equal(snapshot, null);
  });

  it('builds a balanced "Resume Euchre · Hand X" descriptor with felt and Deck & Back pairing', () => {
    const meta: SavedResumeMeta = {
      mode: 'euchre',
      tableTheme: 'smoked',
      matchDeckTheme: false,
      deckType: 'adirondack',
      cardBack: 'tarot',
      matchDeckCardBack: false,
      updatedAt: 1700000000000,
    };
    const mockEuchre = {
      handNumber: 4,
      phase: 'playing',
      scores: { us: 6, them: 4 },
    } as unknown as EuchreState;

    const snapshot = buildResumeTableSnapshot({
      lastRoom: 'euchre',
      meta,
      euchreSession: mockEuchre,
    });

    assert.ok(snapshot);
    assert.equal(snapshot.mode, 'euchre');
    assert.equal(snapshot.foyerRoom, 'cards');
    assert.equal(snapshot.subMode, 'euchre');
    assert.equal(snapshot.primaryLabel, 'Resume Euchre · Hand 4');
    assert.equal(snapshot.detailLabel, 'Us 6 – 4 Them');
    assert.equal(snapshot.tableTheme, 'smoked');
    assert.equal(snapshot.feltLabel, 'Smoked Velvet');
    assert.equal(snapshot.deckType, 'adirondack');
    assert.equal(snapshot.cardBack, 'tarot');
    assert.equal(snapshot.hasMidHandState, true);
    assert.match(snapshot.pairingSummary, /Smoked Velvet/);
  });

  it('builds a balanced "Resume Truco · Hand X" and "Resume 9-Card Golf · Hole X" descriptor', () => {
    const trucoSnap = buildResumeTableSnapshot({
      lastRoom: 'truco',
      meta: {
        mode: 'truco',
        tableTheme: 'claret',
        matchDeckTheme: false,
        deckType: 'spanish',
        cardBack: 'spanish',
        matchDeckCardBack: true,
        updatedAt: 1700000000000,
      },
      trucoSession: {
        options: { format: '1v1', targetScore: 15, florEnabled: false },
        state: { handNumber: 3, phase: 'playing', scores: { us: 7, them: 5 } },
      } as unknown as SavedTrucoSession,
    });

    assert.ok(trucoSnap);
    assert.equal(trucoSnap.primaryLabel, 'Resume Truco · Hand 3');
    assert.equal(trucoSnap.subMode, 'truco');
    assert.equal(trucoSnap.feltLabel, 'Oxblood Burgundy');

    const golfSnap = buildResumeTableSnapshot({
      lastRoom: 'golf',
      meta: {
        mode: 'golf',
        tableTheme: 'emerald',
        matchDeckTheme: false,
        deckType: 'standard',
        cardBack: 'standard',
        matchDeckCardBack: true,
        updatedAt: 1700000000000,
      },
      golfSession: {
        holeNumber: 5,
        phase: 'turn_choose',
        options: { totalHoles: 9 },
      } as unknown as GolfState,
    });

    assert.ok(golfSnap);
    assert.equal(golfSnap.primaryLabel, 'Resume 9-Card Golf · Hole 5');
    assert.equal(golfSnap.detailLabel, 'Hole 5 of 9');
    assert.equal(golfSnap.subMode, 'golf');
  });

  it('falls back to saved playable table meta when lastRoom was the Gallery Hall', () => {
    const snapshot = buildResumeTableSnapshot({
      lastRoom: 'gallery',
      meta: {
        mode: 'dominoes',
        tableTheme: 'smoked',
        matchDeckTheme: false,
        deckType: 'standard',
        cardBack: 'standard',
        matchDeckCardBack: true,
        dominoSubMode: 'mexican-train',
        updatedAt: 1700000000000,
      },
      mexicanTrainSession: {
        rackSortMode: 'pips',
        state: { roundNumber: 2, phase: 'playing' },
      } as never,
    });

    assert.ok(snapshot);
    assert.equal(snapshot.mode, 'dominoes');
    assert.equal(snapshot.subMode, 'mexican-train');
    assert.equal(snapshot.primaryLabel, 'Resume Mexican Train · Round 2');
    assert.equal(snapshot.feltLabel, 'Smoked Velvet');
  });

  it('sanitizes malformed resume metadata safely', () => {
    assert.equal(sanitizeSavedResumeMeta(null), null);
    assert.equal(sanitizeSavedResumeMeta({ mode: 'invalid-room' }), null);

    const sanitized = sanitizeSavedResumeMeta({
      mode: 'euchre',
      tableTheme: 'not-a-theme',
      cardBack: 'not-a-back',
      deckType: 'euchre',
      updatedAt: 1234567890,
    });
    assert.ok(sanitized);
    assert.equal(sanitized.tableTheme, 'emerald');
    assert.equal(sanitized.cardBack, 'standard');
    assert.equal(sanitized.mode, 'euchre');
  });
});
