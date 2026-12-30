import {
  CARD_BACKS,
  isValidCardBackId,
  resolveCardBackForDeck,
  resolvePublicCardBackId,
  type CardBackId,
} from './cardBacks';
import { getDeckDefinition, resolvePublicDeckType, type DeckType } from './decks';
import {
  TABLE_THEMES,
  isValidTableThemeId,
  resolveTableThemeForDeck,
  type TableThemeId,
} from './tableThemes';
import type { DominoScoringMode, DominoTableState } from './dominoEngine';
import type { EuchreState } from './euchreEngine';
import type { GolfState } from './golfEngine';
import type {
  SavedCardSession,
  SavedClassicDominoSession,
  SavedDiceSession,
  SavedMexicanTrainSession,
  SavedTrucoSession,
} from './sessionStorage';

export type ResumableTableMode = 'cards' | 'golf' | 'euchre' | 'truco' | 'dominoes' | 'dice';

export const RESUME_META_STORAGE_KEY = 'riffleroller-resume-meta-v1';

const VALID_RESUMABLE_MODES = new Set<string>([
  'cards',
  'golf',
  'euchre',
  'truco',
  'dominoes',
  'dice',
]);

const VALID_DOMINO_SUBMODES = new Set<string>([
  'freeform',
  'draw',
  'block',
  'all-fives',
  'mexican-train',
]);

const VALID_DICE_SUBMODES = new Set<string>(['free-roll', 'yacht']);

export interface SavedResumeMeta {
  mode: ResumableTableMode;
  tableTheme: TableThemeId;
  matchDeckTheme: boolean;
  deckType: DeckType;
  cardBack: CardBackId;
  matchDeckCardBack: boolean;
  dominoSubMode?: DominoScoringMode;
  diceSubMode?: 'free-roll' | 'yacht';
  updatedAt: number;
}

export interface ResumeTableSnapshot {
  mode: ResumableTableMode;
  foyerRoom: 'cards' | 'dominoes' | 'dice';
  subMode?: string;
  gameTitle: string;
  progressLabel: string | null;
  /** Balanced primary CTA text, e.g. "Resume Euchre · Hand 4" */
  primaryLabel: string;
  /** Optional concise match detail (e.g. "Us 6 – 4 Them" or "Hole 3 of 9") */
  detailLabel: string | null;
  tableTheme: TableThemeId;
  feltLabel: string;
  feltSwatchHex: string;
  deckType: DeckType;
  deckLabel: string | null;
  cardBack: CardBackId;
  cardBackLabel: string | null;
  /** Compact felt + Deck & Back summary */
  pairingSummary: string;
  hasMidHandState: boolean;
}

export interface BuildResumeSnapshotInput {
  lastRoom: string | null;
  meta: SavedResumeMeta | null;
  fallbackTableTheme?: TableThemeId;
  fallbackMatchDeckTheme?: boolean;
  fallbackDeckType?: DeckType;
  fallbackCardBack?: CardBackId;
  fallbackMatchDeckCardBack?: boolean;
  euchreSession?: EuchreState | null;
  trucoSession?: SavedTrucoSession | null;
  golfSession?: GolfState | null;
  cardSession?: SavedCardSession | null;
  mexicanTrainSession?: SavedMexicanTrainSession | null;
  classicDominoSession?: SavedClassicDominoSession | null;
  dominoSession?: DominoTableState | null;
  diceSession?: SavedDiceSession | null;
}

export function isValidResumableMode(value: unknown): value is ResumableTableMode {
  return typeof value === 'string' && VALID_RESUMABLE_MODES.has(value);
}

export function sanitizeSavedResumeMeta(raw: unknown): SavedResumeMeta | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const rec = raw as Record<string, unknown>;
  if (!isValidResumableMode(rec.mode)) return null;

  const tableTheme: TableThemeId = isValidTableThemeId(rec.tableTheme) ? rec.tableTheme : 'emerald';
  const matchDeckTheme = typeof rec.matchDeckTheme === 'boolean' ? rec.matchDeckTheme : false;
  const deckType: DeckType =
    typeof rec.deckType === 'string'
      ? resolvePublicDeckType(rec.deckType as DeckType)
      : 'standard';
  const cardBack: CardBackId = isValidCardBackId(rec.cardBack)
    ? resolvePublicCardBackId(rec.cardBack)
    : 'standard';
  const matchDeckCardBack =
    typeof rec.matchDeckCardBack === 'boolean' ? rec.matchDeckCardBack : true;

  const dominoSubMode =
    typeof rec.dominoSubMode === 'string' && VALID_DOMINO_SUBMODES.has(rec.dominoSubMode)
      ? (rec.dominoSubMode as DominoScoringMode)
      : undefined;
  const diceSubMode =
    typeof rec.diceSubMode === 'string' && VALID_DICE_SUBMODES.has(rec.diceSubMode)
      ? (rec.diceSubMode as 'free-roll' | 'yacht')
      : undefined;

  const updatedAt =
    typeof rec.updatedAt === 'number' && Number.isFinite(rec.updatedAt) && rec.updatedAt > 0
      ? rec.updatedAt
      : Date.now();

  return {
    mode: rec.mode,
    tableTheme,
    matchDeckTheme,
    deckType,
    cardBack,
    matchDeckCardBack,
    dominoSubMode,
    diceSubMode,
    updatedAt,
  };
}

export function saveResumeMeta(meta: SavedResumeMeta): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(RESUME_META_STORAGE_KEY, JSON.stringify(meta));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadResumeMeta(): SavedResumeMeta | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(RESUME_META_STORAGE_KEY);
    if (!raw || raw.length > 2048) return null;
    return sanitizeSavedResumeMeta(JSON.parse(raw));
  } catch {
    return null;
  }
}

function resolveDeckForResume(
  mode: ResumableTableMode,
  metaDeck: DeckType | undefined,
  cardSession: SavedCardSession | null | undefined
): DeckType {
  if (mode === 'euchre') {
    return metaDeck === 'adirondack' ? 'adirondack' : 'euchre';
  }
  if (mode === 'truco') {
    return metaDeck === 'tarija' || metaDeck === 'mizan' ? metaDeck : 'spanish';
  }
  if (mode === 'cards' && cardSession?.deckType) {
    return resolvePublicDeckType(cardSession.deckType);
  }
  if (metaDeck) {
    return resolvePublicDeckType(metaDeck);
  }
  return 'standard';
}

/**
 * Pure builder that fuses the last active room/table metadata with the
 * existing Section-9-coordinated sessionStorage mid-hand state into a
 * single concise Foyer "Resume [Game] · Hand X" descriptor.
 */
export function buildResumeTableSnapshot(
  input: BuildResumeSnapshotInput
): ResumeTableSnapshot | null {
  const {
    lastRoom,
    meta,
    fallbackTableTheme = 'emerald',
    fallbackMatchDeckTheme = true,
    fallbackDeckType = 'standard',
    fallbackCardBack = 'standard',
    fallbackMatchDeckCardBack = true,
    euchreSession = null,
    trucoSession = null,
    golfSession = null,
    cardSession = null,
    mexicanTrainSession = null,
    classicDominoSession = null,
    dominoSession = null,
    diceSession = null,
  } = input;

  // Determine the last active playable table (prefer structured meta when lastRoom is absent or gallery)
  let resolvedMode: ResumableTableMode | null = null;
  if (isValidResumableMode(lastRoom)) {
    resolvedMode = lastRoom;
  } else if (meta && isValidResumableMode(meta.mode)) {
    resolvedMode = meta.mode;
  }

  if (!resolvedMode) {
    return null;
  }

  const deckType = resolveDeckForResume(
    resolvedMode,
    meta?.deckType ?? fallbackDeckType,
    cardSession
  );
  const rawTheme = meta?.tableTheme ?? fallbackTableTheme;
  const matchDeckTheme = meta?.matchDeckTheme ?? fallbackMatchDeckTheme;
  const rawCardBack = meta?.cardBack ?? fallbackCardBack;
  const matchDeckCardBack = meta?.matchDeckCardBack ?? fallbackMatchDeckCardBack;

  const isCardMode =
    resolvedMode === 'cards' ||
    resolvedMode === 'euchre' ||
    resolvedMode === 'truco' ||
    resolvedMode === 'golf';

  const effectiveTheme: TableThemeId = isCardMode
    ? resolveTableThemeForDeck(deckType, rawTheme, matchDeckTheme)
    : rawTheme;
  const themeDef = TABLE_THEMES[effectiveTheme] ?? TABLE_THEMES.emerald;

  const effectiveCardBack: CardBackId = isCardMode
    ? resolveCardBackForDeck(deckType, resolvePublicCardBackId(rawCardBack), matchDeckCardBack)
    : resolvePublicCardBackId(rawCardBack);
  const deckDef = getDeckDefinition(deckType);
  const cardBackDef = CARD_BACKS[resolvePublicCardBackId(effectiveCardBack)];

  let foyerRoom: 'cards' | 'dominoes' | 'dice' = 'cards';
  let subMode: string | undefined;
  let gameTitle = 'Card Table';
  let progressLabel: string | null = null;
  let detailLabel: string | null = null;
  let hasMidHandState = false;

  if (resolvedMode === 'euchre') {
    foyerRoom = 'cards';
    subMode = 'euchre';
    gameTitle = 'Euchre';
    if (euchreSession) {
      const handNo = Math.max(1, Math.trunc(euchreSession.handNumber || 1));
      progressLabel = `Hand ${handNo}`;
      const us = euchreSession.scores?.us ?? 0;
      const them = euchreSession.scores?.them ?? 0;
      detailLabel = `Us ${us} – ${them} Them`;
      hasMidHandState = euchreSession.phase !== 'match_complete';
    } else {
      progressLabel = 'Hand 1';
    }
  } else if (resolvedMode === 'truco') {
    foyerRoom = 'cards';
    subMode = 'truco';
    gameTitle = 'Truco';
    if (trucoSession?.state) {
      const handNo = Math.max(1, Math.trunc(trucoSession.state.handNumber || 1));
      progressLabel = `Hand ${handNo}`;
      const us = trucoSession.state.scores?.us ?? 0;
      const them = trucoSession.state.scores?.them ?? 0;
      detailLabel = `Us ${us} – ${them} Them`;
      hasMidHandState = trucoSession.state.phase !== 'match_complete';
    } else {
      progressLabel = 'Hand 1';
    }
  } else if (resolvedMode === 'golf') {
    foyerRoom = 'cards';
    subMode = 'golf';
    gameTitle = '9-Card Golf';
    if (golfSession) {
      const holeNo = Math.max(1, Math.trunc(golfSession.holeNumber || 1));
      const totalHoles = golfSession.options?.totalHoles ?? 9;
      progressLabel = `Hole ${holeNo}`;
      detailLabel = `Hole ${holeNo} of ${totalHoles}`;
      hasMidHandState = golfSession.phase !== 'match_complete';
    } else {
      progressLabel = 'Hole 1';
    }
  } else if (resolvedMode === 'cards') {
    foyerRoom = 'cards';
    gameTitle = 'Card Table';
    if (cardSession) {
      if (cardSession.drawn.length > 0) {
        progressLabel = `${cardSession.drawn.length} Drawn`;
        hasMidHandState = true;
      } else if (cardSession.shuffleCount > 0) {
        progressLabel = `Shuffle ${cardSession.shuffleCount}`;
        hasMidHandState = true;
      } else {
        progressLabel = 'Fresh Deck';
      }
    }
  } else if (resolvedMode === 'dominoes') {
    foyerRoom = 'dominoes';
    const dominoMode = meta?.dominoSubMode ?? dominoSession?.scoringMode ?? 'freeform';
    if (dominoMode === 'mexican-train') {
      subMode = 'mexican-train';
      gameTitle = 'Mexican Train';
      if (mexicanTrainSession?.state) {
        const roundNo = Math.max(1, Math.trunc(mexicanTrainSession.state.roundNumber || 1));
        progressLabel = `Round ${roundNo}`;
        hasMidHandState = mexicanTrainSession.state.phase !== 'match_complete';
      } else {
        progressLabel = 'Round 1';
      }
    } else if (dominoMode === 'draw' || dominoMode === 'block' || dominoMode === 'all-fives') {
      subMode = dominoMode;
      gameTitle =
        dominoMode === 'all-fives'
          ? 'All-Fives'
          : dominoMode === 'block'
            ? 'Block Dominoes'
            : 'Draw Dominoes';
      if (classicDominoSession?.state) {
        const roundNo = Math.max(1, Math.trunc(classicDominoSession.state.roundNumber || 1));
        progressLabel = `Round ${roundNo}`;
        hasMidHandState = classicDominoSession.state.phase !== 'match_complete';
      } else {
        progressLabel = 'Round 1';
      }
    } else {
      subMode = 'sandbox';
      gameTitle = 'Domino Table';
      if (dominoSession && dominoSession.board.length > 0) {
        progressLabel = `${dominoSession.board.length} Played`;
        hasMidHandState = true;
      }
    }
  } else if (resolvedMode === 'dice') {
    foyerRoom = 'dice';
    const diceMode = meta?.diceSubMode ?? 'free-roll';
    if (diceMode === 'yacht') {
      subMode = 'yacht';
      gameTitle = 'Yacht';
      if (diceSession && diceSession.rollCount > 0) {
        progressLabel = `Roll ${diceSession.rollCount}`;
        hasMidHandState = true;
      } else {
        progressLabel = 'In Play';
      }
    } else {
      gameTitle = 'Dice Table';
      if (diceSession && diceSession.rollCount > 0) {
        progressLabel = `Roll ${diceSession.rollCount}`;
        hasMidHandState = true;
      }
    }
  }

  const primaryLabel = progressLabel
    ? `Resume ${gameTitle} · ${progressLabel}`
    : `Resume ${gameTitle}`;

  const pairingParts: string[] = [themeDef.label];
  if (isCardMode) {
    pairingParts.push(deckDef.label);
    pairingParts.push(`${cardBackDef.label} Back`);
  }

  return {
    mode: resolvedMode,
    foyerRoom,
    subMode,
    gameTitle,
    progressLabel,
    primaryLabel,
    detailLabel,
    tableTheme: effectiveTheme,
    feltLabel: themeDef.label,
    feltSwatchHex: themeDef.swatchHex,
    deckType,
    deckLabel: isCardMode ? deckDef.label : null,
    cardBack: effectiveCardBack,
    cardBackLabel: isCardMode ? cardBackDef.label : null,
    pairingSummary: pairingParts.join(' · '),
    hasMidHandState,
  };
}
