import type { DeckType, PlayingCard } from './decks';
import type { DiceRollRule, DieInstance } from './diceEngine';
import type { DiceMaterialPreset } from '../components/DieVisual';
import type { HistoryEntry } from '../components/Overlays';
import type { EuchreState } from './euchreEngine';
import type { DominoTableState, DominoTileSpec } from './dominoEngine';
import type { MtState } from './mexicanTrainEngine';
import type { TrucoOptions, TrucoState } from './trucoEngine';
import type { ClassicDominoMode, ClassicDominoState } from './classicDominoEngine';
import { isValidGolfOnDiscardRule, type GolfOnDiscardRule, type GolfState } from './golfEngine';
import { ALL_SPREAD_LAYOUTS, type SpreadLayout } from './tarotSpreads';

const CARD_STATE_KEY = 'riffleroller-card-session-v1';
const DICE_STATE_KEY = 'riffleroller-dice-session-v1';
const EUCHRE_STATE_KEY = 'riffleroller-euchre-session-v1';
const TRUCO_STATE_KEY = 'riffleroller-truco-session-v1';
const GOLF_STATE_KEY = 'riffleroller-golf-session-v1';
const GOLF_ON_DISCARD_PREF_KEY = 'riffleroller-golf-on-discard-v1';
const DOMINO_STATE_KEY = 'riffleroller-domino-session-v1';
const MEXICAN_TRAIN_STATE_KEY = 'riffleroller-mexican-train-session-v1';
const CLASSIC_DOMINO_STATE_PREFIX = 'riffleroller-classic-domino-v1-';
const DOMINO_MT_VIEW_KEY = 'riffleroller-domino-mt-view-v1';
const DOMINO_CLASSIC_VIEW_KEY = 'riffleroller-domino-classic-view-v1';
const HISTORY_STATE_KEY = 'riffleroller-history-v1';

export interface SavedCardSession {
  deckType: DeckType;
  canonicalDeck: PlayingCard[];
  deck: PlayingCard[];
  drawn: Array<{
    card: PlayingCard;
    faceUp: boolean;
    drawnAt: number;
    dealOrder: number;
  }>;
  spreadLayout: SpreadLayout;
  shuffleStyle: 'riffle' | 'overhand' | 'cut' | 'wash';
  shuffleCount: number;
}

export interface SavedDiceSession {
  dice: DieInstance[];
  rollCount: number;
  modifier: number;
  rollRule: DiceRollRule;
  materialPreset?: DiceMaterialPreset;
}

const VALID_DECK_TYPES = new Set<string>(['standard', 'adirondack', 'thousand-islands', 'tarija', 'la-tigra', 'mizan', 'edo', 'venetia', 'providence', 'cimarron', 'masorah', 'observatory-52', 'grimm', 'wonderland', 'encore', 'wilder', 'ben-day', 'quiet-hours', 'audubon', 'amenhotep', 'urnes', 'sweetgrass', 'harvey', 'hesse', 'north-country', 'spanish', 'tarot', 'thoth', 'euchre']);
const VALID_SPREADS = new Set<string>(ALL_SPREAD_LAYOUTS);
const VALID_STYLES = new Set<string>(['riffle', 'overhand', 'cut', 'wash']);
const VALID_RULES = new Set<string>(['sum', 'advantage', 'disadvantage', 'drop-lowest']);

function isValidCard(raw: unknown): raw is PlayingCard {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
  const c = raw as Record<string, unknown>;
  return (
    typeof c.id === 'string' &&
    typeof c.deckType === 'string' &&
    VALID_DECK_TYPES.has(c.deckType) &&
    typeof c.name === 'string' &&
    typeof c.shortRank === 'string' &&
    typeof c.suit === 'string' &&
    typeof c.suitSymbol === 'string' &&
    typeof c.colorTone === 'string' &&
    typeof c.numericValue === 'number' &&
    Number.isFinite(c.numericValue)
  );
}

function isValidDie(raw: unknown): raw is DieInstance {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
  const d = raw as Record<string, unknown>;
  return (
    typeof d.id === 'string' &&
    typeof d.sides === 'number' &&
    Number.isInteger(d.sides) &&
    d.sides >= 2 &&
    d.sides <= 1000 &&
    typeof d.value === 'number' &&
    Number.isFinite(d.value) &&
    typeof d.held === 'boolean' &&
    typeof d.x === 'number' &&
    typeof d.y === 'number' &&
    typeof d.rotation === 'number' &&
    typeof d.finish === 'string'
  );
}

export function loadCardSession(): SavedCardSession | null {
  try {
    const raw = window.localStorage.getItem(CARD_STATE_KEY);
    if (!raw || raw.length > 180_000) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    const rec = parsed as Record<string, unknown>;
    if (typeof rec.deckType !== 'string' || !VALID_DECK_TYPES.has(rec.deckType)) return null;
    if (!Array.isArray(rec.canonicalDeck) || !Array.isArray(rec.deck) || !Array.isArray(rec.drawn)) {
      return null;
    }
    if (!rec.canonicalDeck.every(isValidCard) || !rec.deck.every(isValidCard)) return null;
    const validDrawn = rec.drawn.filter((item): item is SavedCardSession['drawn'][number] => {
      if (!item || typeof item !== 'object' || Array.isArray(item)) return false;
      const e = item as Record<string, unknown>;
      return (
        isValidCard(e.card) &&
        typeof e.faceUp === 'boolean' &&
        typeof e.drawnAt === 'number' &&
        typeof e.dealOrder === 'number'
      );
    });
    if (validDrawn.length !== rec.drawn.length) return null;
    if (rec.deck.length + validDrawn.length !== rec.canonicalDeck.length) return null;

    return {
      deckType: rec.deckType as DeckType,
      canonicalDeck: rec.canonicalDeck,
      deck: rec.deck,
      drawn: validDrawn,
      spreadLayout:
        typeof rec.spreadLayout === 'string' && VALID_SPREADS.has(rec.spreadLayout)
          ? (rec.spreadLayout as SavedCardSession['spreadLayout'])
          : 'fan',
      shuffleStyle:
        typeof rec.shuffleStyle === 'string' && VALID_STYLES.has(rec.shuffleStyle)
          ? (rec.shuffleStyle as SavedCardSession['shuffleStyle'])
          : 'riffle',
      shuffleCount:
        typeof rec.shuffleCount === 'number' && Number.isFinite(rec.shuffleCount) && rec.shuffleCount >= 0
          ? Math.trunc(rec.shuffleCount)
          : 0,
    };
  } catch {
    return null;
  }
}

export function saveCardSession(session: SavedCardSession): void {
  try {
    window.localStorage.setItem(CARD_STATE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadDiceSession(): SavedDiceSession | null {
  try {
    const raw = window.localStorage.getItem(DICE_STATE_KEY);
    if (!raw || raw.length > 32_000) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    const rec = parsed as Record<string, unknown>;
    if (!Array.isArray(rec.dice) || !rec.dice.every(isValidDie) || rec.dice.length > 12) {
      return null;
    }
    return {
      dice: rec.dice,
      rollCount:
        typeof rec.rollCount === 'number' && Number.isFinite(rec.rollCount) && rec.rollCount >= 0
          ? Math.trunc(rec.rollCount)
          : 0,
      modifier:
        typeof rec.modifier === 'number' && Number.isFinite(rec.modifier)
          ? Math.max(-99, Math.min(99, Math.trunc(rec.modifier)))
          : 0,
      rollRule:
        typeof rec.rollRule === 'string' && VALID_RULES.has(rec.rollRule)
          ? (rec.rollRule as DiceRollRule)
          : 'sum',
    };
  } catch {
    return null;
  }
}

export function saveDiceSession(session: SavedDiceSession): void {
  try {
    window.localStorage.setItem(DICE_STATE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadHistoryEntries(): HistoryEntry[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_STATE_KEY);
    if (!raw || raw.length > 48_000) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is HistoryEntry => {
        if (!item || typeof item !== 'object' || Array.isArray(item)) return false;
        const e = item as Record<string, unknown>;
        return (
          typeof e.id === 'string' &&
          typeof e.timestamp === 'string' &&
          (e.category === 'Card Draw' ||
            e.category === 'Deck Shuffle' ||
            e.category === 'Dice Roll' ||
            e.category === 'Euchre' ||
            e.category === 'Truco' ||
            e.category === 'Dominoes') &&
          typeof e.summary === 'string' &&
          typeof e.detail === 'string'
        );
      })
      .slice(0, 60);
  } catch {
    return [];
  }
}

export function saveHistoryEntries(entries: HistoryEntry[]): void {
  try {
    window.localStorage.setItem(HISTORY_STATE_KEY, JSON.stringify(entries.slice(0, 60)));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadEuchreSession(): EuchreState | null {
  try {
    const raw = window.localStorage.getItem(EUCHRE_STATE_KEY);
    if (!raw || raw.length > 48_000) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    const s = parsed as Record<string, unknown>;
    if (
      typeof s.matchId !== 'string' ||
      typeof s.handNumber !== 'number' ||
      typeof s.phase !== 'string' ||
      !s.hands ||
      typeof s.hands !== 'object' ||
      !s.scores ||
      typeof s.scores !== 'object'
    ) {
      return null;
    }
    const hands = s.hands as Record<string, unknown>;
    for (const seat of ['south', 'west', 'north', 'east']) {
      if (!Array.isArray(hands[seat]) || !hands[seat].every(isValidCard)) {
        return null;
      }
    }
    if (!Array.isArray(s.kitty) || !s.kitty.every(isValidCard)) return null;
    if (s.upcard !== null && !isValidCard(s.upcard)) return null;
    return parsed as EuchreState;
  } catch {
    return null;
  }
}

export function saveEuchreSession(state: EuchreState): void {
  try {
    window.localStorage.setItem(EUCHRE_STATE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadDominoSession(): DominoTableState | null {
  try {
    const raw = window.localStorage.getItem(DOMINO_STATE_KEY);
    if (!raw || raw.length > 96_000) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    const d = parsed as Record<string, unknown>;
    if (
      (d.setId !== 'double-6' && d.setId !== 'double-9' && d.setId !== 'double-12') ||
      !Array.isArray(d.boneyard) ||
      !Array.isArray(d.board) ||
      !d.racks ||
      typeof d.racks !== 'object'
    ) {
      return null;
    }
    return parsed as DominoTableState;
  } catch {
    return null;
  }
}

export function saveDominoSession(state: DominoTableState): void {
  try {
    window.localStorage.setItem(DOMINO_STATE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export interface SavedMexicanTrainSession {
  state: MtState;
  rackSortMode: 'pips' | 'suit' | 'chains';
  customHandOrder?: string[];
}

const VALID_DOMINO_SETS = new Set<string>(['double-6', 'double-9', 'double-12']);
const VALID_MT_PHASES = new Set<string>([
  'playing',
  'awaiting_draw',
  'awaiting_scoring',
  'round_complete',
  'match_complete',
]);
const VALID_MT_SEATS = ['south', 'west', 'north', 'east'] as const;

function isValidDominoTile(raw: unknown): raw is DominoTileSpec {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
  const t = raw as Record<string, unknown>;
  return (
    typeof t.id === 'string' &&
    typeof t.a === 'number' &&
    Number.isInteger(t.a) &&
    t.a >= 0 &&
    t.a <= 12 &&
    typeof t.b === 'number' &&
    Number.isInteger(t.b) &&
    t.b >= 0 &&
    t.b <= 12
  );
}

export function loadMexicanTrainSession(): SavedMexicanTrainSession | null {
  try {
    const raw = window.localStorage.getItem(MEXICAN_TRAIN_STATE_KEY);
    if (!raw || raw.length > 180_000) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    const rec = parsed as Record<string, unknown>;
    const candidateState = (rec.state ?? rec) as Record<string, unknown>;
    if (!candidateState || typeof candidateState !== 'object' || Array.isArray(candidateState)) {
      return null;
    }
    const opts = candidateState.options as Record<string, unknown> | undefined;
    if (!opts || typeof opts !== 'object' || !VALID_DOMINO_SETS.has(String(opts.setId))) {
      return null;
    }
    if (
      typeof candidateState.phase !== 'string' ||
      !VALID_MT_PHASES.has(candidateState.phase) ||
      typeof candidateState.roundNumber !== 'number' ||
      !Number.isFinite(candidateState.roundNumber) ||
      !isValidDominoTile(candidateState.engineTile) ||
      !Array.isArray(candidateState.boneyard) ||
      !candidateState.boneyard.every(isValidDominoTile)
    ) {
      return null;
    }
    const hands = candidateState.hands as Record<string, unknown> | undefined;
    const trains = candidateState.trains as Record<string, unknown> | undefined;
    const scores = candidateState.scores as Record<string, unknown> | undefined;
    const markers = candidateState.markers as Record<string, unknown> | undefined;
    if (!hands || !trains || !scores || !markers) return null;
    for (const seat of VALID_MT_SEATS) {
      if (!Array.isArray(hands[seat]) || !hands[seat].every(isValidDominoTile)) {
        return null;
      }
      if (!Array.isArray(trains[seat])) return null;
      if (typeof scores[seat] !== 'number' || !Number.isFinite(scores[seat])) return null;
      if (typeof markers[seat] !== 'boolean') return null;
    }
    if (!Array.isArray(trains.mexican)) return null;

    const rackSortMode =
      rec.rackSortMode === 'suit' || rec.rackSortMode === 'chains' ? rec.rackSortMode : 'pips';
    const customHandOrder = Array.isArray(rec.customHandOrder)
      ? rec.customHandOrder.filter((id): id is string => typeof id === 'string')
      : [];
    return {
      state: candidateState as unknown as MtState,
      rackSortMode,
      customHandOrder,
    };
  } catch {
    return null;
  }
}

export function saveMexicanTrainSession(session: SavedMexicanTrainSession): void {
  try {
    window.localStorage.setItem(MEXICAN_TRAIN_STATE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadDominoMtRulesView(): boolean {
  try {
    const raw = window.localStorage.getItem(DOMINO_MT_VIEW_KEY);
    if (raw === '0') return false;
    return true;
  } catch {
    return true;
  }
}

export function saveDominoMtRulesView(showRulesBoard: boolean): void {
  try {
    window.localStorage.setItem(DOMINO_MT_VIEW_KEY, showRulesBoard ? '1' : '0');
  } catch {
    // Ignore storage quota errors
  }
}

export interface SavedTrucoSession {
  options: TrucoOptions;
  state: TrucoState;
  customHandOrder?: string[];
}

const VALID_TRUCO_FORMATS = new Set<string>(['1v1', '2v2']);

export function loadTrucoSession(): SavedTrucoSession | null {
  try {
    const raw = window.localStorage.getItem(TRUCO_STATE_KEY);
    if (!raw || raw.length > 96_000) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    const rec = parsed as Record<string, unknown>;
    const candidateState = rec.state as Record<string, unknown> | undefined;
    const candidateOptions = rec.options as Record<string, unknown> | undefined;
    if (!candidateState || typeof candidateState !== 'object' || Array.isArray(candidateState)) {
      return null;
    }
    if (!candidateOptions || typeof candidateOptions !== 'object') return null;
    if (!VALID_TRUCO_FORMATS.has(String(candidateOptions.format))) return null;
    if (candidateOptions.targetScore !== 15 && candidateOptions.targetScore !== 30) return null;
    if (
      typeof candidateState.handNumber !== 'number' ||
      !Number.isFinite(candidateState.handNumber) ||
      typeof candidateState.phase !== 'string' ||
      !candidateState.hands ||
      typeof candidateState.hands !== 'object' ||
      !candidateState.scores ||
      typeof candidateState.scores !== 'object'
    ) {
      return null;
    }
    const hands = candidateState.hands as Record<string, unknown>;
    for (const seat of ['south', 'west', 'north', 'east']) {
      if (hands[seat] !== undefined && (!Array.isArray(hands[seat]) || !hands[seat].every(isValidCard))) {
        return null;
      }
    }
    const customHandOrder = Array.isArray(rec.customHandOrder)
      ? rec.customHandOrder.filter((id): id is string => typeof id === 'string')
      : [];
    return {
      options: {
        format: candidateOptions.format as TrucoOptions['format'],
        targetScore: candidateOptions.targetScore as TrucoOptions['targetScore'],
        florEnabled: Boolean(candidateOptions.florEnabled),
      },
      state: candidateState as unknown as TrucoState,
      customHandOrder,
    };
  } catch {
    return null;
  }
}

export function saveTrucoSession(session: SavedTrucoSession): void {
  try {
    window.localStorage.setItem(TRUCO_STATE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota errors
  }
}

export interface SavedClassicDominoSession {
  state: ClassicDominoState;
  customHandOrder?: string[];
}

export function loadClassicDominoSession(mode: ClassicDominoMode): SavedClassicDominoSession | null {
  try {
    const raw = window.localStorage.getItem(`${CLASSIC_DOMINO_STATE_PREFIX}${mode}`);
    if (!raw || raw.length > 180_000) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    const rec = parsed as Record<string, unknown>;
    const s = rec.state as Record<string, unknown> | undefined;
    if (!s || typeof s !== 'object' || s.mode !== mode) return null;
    if (!VALID_DOMINO_SETS.has(String(s.setId))) return null;
    if (
      (s.phase !== 'playing' && s.phase !== 'round_complete' && s.phase !== 'match_complete') ||
      !Array.isArray(s.boneyard) ||
      !s.boneyard.every(isValidDominoTile) ||
      !s.hands ||
      typeof s.hands !== 'object' ||
      !s.arms ||
      typeof s.arms !== 'object' ||
      !s.scores ||
      typeof s.scores !== 'object'
    ) {
      return null;
    }
    const hands = s.hands as Record<string, unknown>;
    if (!Array.isArray(hands.south) || !hands.south.every(isValidDominoTile)) return null;
    if (!Array.isArray(hands.north) || !hands.north.every(isValidDominoTile)) return null;
    const customHandOrder = Array.isArray(rec.customHandOrder)
      ? rec.customHandOrder.filter((id): id is string => typeof id === 'string')
      : [];
    return {
      state: s as unknown as ClassicDominoState,
      customHandOrder,
    };
  } catch {
    return null;
  }
}

export function saveClassicDominoSession(session: SavedClassicDominoSession): void {
  try {
    window.localStorage.setItem(
      `${CLASSIC_DOMINO_STATE_PREFIX}${session.state.mode}`,
      JSON.stringify(session)
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function loadDominoClassicRulesView(): boolean {
  try {
    const raw = window.localStorage.getItem(DOMINO_CLASSIC_VIEW_KEY);
    if (raw === '0') return false;
    return true;
  } catch {
    return true;
  }
}

export function saveDominoClassicRulesView(showRulesBoard: boolean): void {
  try {
    window.localStorage.setItem(DOMINO_CLASSIC_VIEW_KEY, showRulesBoard ? '1' : '0');
  } catch {
    // Ignore storage quota errors
  }
}

const VALID_GOLF_PHASES = new Set<string>([
  'opening_flip',
  'turn_choose',
  'turn_resolve_stock',
  'turn_resolve_discard',
  'turn_flip_after_discard',
  'hole_complete',
  'match_complete',
]);

export function loadGolfSession(): GolfState | null {
  try {
    const raw = window.localStorage.getItem(GOLF_STATE_KEY);
    if (!raw || raw.length > 220_000) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    const s = parsed as Record<string, unknown>;
    if (typeof s.phase !== 'string' || !VALID_GOLF_PHASES.has(s.phase)) return null;
    if (!Array.isArray(s.players) || s.players.length < 2) return null;
    if (!Array.isArray(s.stock) || !s.stock.every(isValidCard)) return null;
    if (!Array.isArray(s.discard) || !s.discard.every(isValidCard)) return null;
    if (s.drawnCard !== null && !isValidCard(s.drawnCard)) return null;
    const opts = s.options as Record<string, unknown> | undefined;
    if (
      !opts ||
      typeof opts !== 'object' ||
      (opts.totalHoles !== 3 && opts.totalHoles !== 9 && opts.totalHoles !== 18)
    ) {
      return null;
    }
    for (const p of s.players) {
      if (!p || typeof p !== 'object' || Array.isArray(p)) return null;
      const pr = p as Record<string, unknown>;
      if (typeof pr.id !== 'string' || typeof pr.name !== 'string' || !Array.isArray(pr.grid) || pr.grid.length !== 9) {
        return null;
      }
      for (const slot of pr.grid) {
        if (!slot || typeof slot !== 'object') return null;
        const sl = slot as Record<string, unknown>;
        if (!isValidCard(sl.card) || typeof sl.faceUp !== 'boolean') return null;
      }
    }
    const loaded = s as unknown as GolfState;
    return {
      ...loaded,
      options: {
        totalHoles: loaded.options.totalHoles,
        twosMinusTwo: Boolean(loaded.options.twosMinusTwo ?? true),
        includeJokers: Boolean(loaded.options.includeJokers ?? false),
        wildJokers: Boolean(loaded.options.wildJokers ?? false),
        keepTripleTwos: Boolean(loaded.options.keepTripleTwos ?? false),
        botCount:
          loaded.options.botCount === 1 || loaded.options.botCount === 2 || loaded.options.botCount === 3
            ? loaded.options.botCount
            : 3,
        onDiscard: isValidGolfOnDiscardRule(opts.onDiscard) ? opts.onDiscard : 'no-flip',
      },
    };
  } catch {
    return null;
  }
}

export function saveGolfSession(state: GolfState): void {
  try {
    window.localStorage.setItem(GOLF_STATE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadGolfOnDiscardPref(): GolfOnDiscardRule {
  try {
    const raw = window.localStorage.getItem(GOLF_ON_DISCARD_PREF_KEY);
    return isValidGolfOnDiscardRule(raw) ? raw : 'no-flip';
  } catch {
    return 'no-flip';
  }
}

export function saveGolfOnDiscardPref(rule: GolfOnDiscardRule): void {
  try {
    window.localStorage.setItem(GOLF_ON_DISCARD_PREF_KEY, rule);
  } catch {
    // Ignore storage quota errors
  }
}

