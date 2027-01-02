import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Dices, DoorOpen, Minus, Plus, RotateCcw, Trash2, Unlock, Users, X } from 'lucide-react';
import {
  DICE_PRESETS,
  DIE_TYPES,
  MAX_CUSTOM_SIDES,
  MIN_CUSTOM_SIDES,
  appendDieToPool,
  castDicePool,
  clampDiceModifier,
  createDiceFromSides,
  rerollSingleDie,
  sanitizeDieSides,
  summarizeDicePool,
  type DiceRollRule,
  type DieInstance,
  type DieSides,
} from '../engine/diceEngine';
import { soundEngine } from '../engine/soundEngine';
import { hapticsEngine } from '../engine/hapticsEngine';
import { loadDiceSession, saveDiceSession } from '../engine/sessionStorage';
import { TABLE_THEMES, type TableThemeId } from '../engine/tableThemes';
import type { GamepadAnalogFrame } from '../hooks/useGamepadInput';
import { DICE_MATERIAL_OPTIONS, DieVisual, type DiceMaterialPreset } from './DieVisual';
import { ImpactDustLayer } from './ImpactDustLayer';
import { RRMonogramMark } from './RRMonogramMark';
import { TableFrame } from './TableFrame';
import { useTableContextMenu } from './TableContextMenu';
import { YachtLedger } from './YachtLedger';
import {
  createImpactDustMotes,
  type ImpactDustMote,
} from '../engine/tactileEffects';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import {
  commitYachtScore,
  computeYachtTotals,
  createInitialYachtState,
  createYachtDicePool,
  getYachtCategories,
  loadYachtHighScores,
  loadYachtSession,
  saveYachtHighScores,
  saveYachtSession,
  type YachtCategoryId,
  type YachtHighScores,
  type YachtRuleset,
  type YachtState,
} from '../engine/yachtEngine';
import {
  submitLiveYachtCommitCategory,
  submitLiveYachtReleaseAllHolds,
  submitLiveYachtRoll,
  submitLiveYachtToggleHold,
} from '../engine/liveYacht';
import {
  computeLiveYachtStandings,
  findYachtUserPlayer,
  getPlayerYachtState,
  type LiveYachtRoomDoc,
} from '../engine/liveYachtModel';
import type { ParlorUserIdentity } from '../engine/parlorAuth';
import type { DeckType } from '../engine/decks';
import { BidiName } from './BidiName';

type DiceTrayMode = 'free-roll' | 'yacht';

const DICE_MODE_STORAGE_KEY = 'riffleroller-dice-mode-v1';

function loadDiceTrayMode(): DiceTrayMode {
  try {
    return window.localStorage.getItem(DICE_MODE_STORAGE_KEY) === 'yacht' ? 'yacht' : 'free-roll';
  } catch {
    return 'free-roll';
  }
}

const DECK_FELT_ECHO: Record<DeckType, { label: string; glow: string }> = {
  standard: { label: 'French · Standard 52 · Emerald', glow: 'radial-gradient(ellipse at 50% 48%, rgba(28, 102, 74, 0.22) 0%, transparent 72%)' },
  adirondack: { label: 'Adirondack · Euchre 24 · Charcoal & Brick', glow: 'radial-gradient(ellipse at 50% 48%, rgba(168, 162, 148, 0.16) 0%, transparent 72%)' },
  'thousand-islands': { label: 'Thousand Islands · Standard 52 · Indigo', glow: 'radial-gradient(ellipse at 50% 48%, rgba(34, 68, 92, 0.24) 0%, transparent 72%)' },
  tarija: { label: 'Chapaco · Baraja 48 · Cochineal', glow: 'radial-gradient(ellipse at 50% 48%, rgba(166, 38, 57, 0.24) 0%, transparent 72%)' },
  'la-tigra': { label: 'La Tigra · Standard 52 · Quetzal Emerald', glow: 'radial-gradient(ellipse at 50% 48%, rgba(22, 97, 67, 0.26) 0%, transparent 72%)' },
  mizan: { label: 'Mīzān · Baraja 48 · Persian Turquoise & Lapis', glow: 'radial-gradient(ellipse at 50% 48%, rgba(43, 91, 110, 0.26) 0%, transparent 72%)' },
  edo: { label: 'Edo · Standard 52 · Sumi & Maki-e Gold', glow: 'radial-gradient(ellipse at 50% 48%, rgba(196, 154, 78, 0.18) 0%, transparent 72%)' },
  venetia: { label: 'Venetia · Tarot 78 · Lagoon Verdigris & Oxblood', glow: 'radial-gradient(ellipse at 50% 48%, rgba(58, 102, 92, 0.24) 0%, transparent 72%)' },
  providence: { label: 'Providence · Euchre 24 · Wampum Plum & Storm-Navy', glow: 'radial-gradient(ellipse at 50% 48%, rgba(78, 36, 65, 0.26) 0%, transparent 72%)' },
  cimarron: { label: 'Cimarron · Standard 52 · Cerrillos Turquoise & Ultraviolet', glow: 'radial-gradient(ellipse at 50% 48%, rgba(95, 166, 158, 0.24) 0%, transparent 72%)' },
  masorah: { label: 'Masorah · Tarot 78 · Tekhelet Lapis & Gold Leaf', glow: 'radial-gradient(ellipse at 50% 48%, rgba(20, 42, 84, 0.28) 0%, transparent 72%)' },
  'observatory-52': { label: 'Observatory · Standard 52 · Cobalt & Malachite Halftone', glow: 'radial-gradient(ellipse at 50% 48%, rgba(58, 141, 131, 0.24) 0%, transparent 72%)' },
  grimm: { label: 'Folklore · Tarot 78 · Blackthorn & Oxblood', glow: 'radial-gradient(ellipse at 50% 48%, rgba(122, 30, 36, 0.22) 0%, transparent 72%)' },
  wonderland: { label: 'Wonderland · Standard 52 · Boxwood & Crimson', glow: 'radial-gradient(ellipse at 50% 48%, rgba(28, 86, 56, 0.24) 0%, transparent 72%)' },
  encore: { label: 'Midnight Encore · Standard 52 · Obsidian & Orchid', glow: 'radial-gradient(ellipse at 50% 48%, rgba(168, 44, 152, 0.24) 0%, transparent 72%)' },
  wilder: { label: 'Wilder · Standard 52 · Woodland Moss & Bronze', glow: 'radial-gradient(ellipse at 50% 48%, rgba(37, 53, 35, 0.24) 0%, transparent 72%)' },
  'ben-day': { label: 'Golden Age · Tarot 78 · Magenta & Cyan Halftone', glow: 'radial-gradient(ellipse at 50% 48%, rgba(182, 59, 108, 0.22) 0%, transparent 72%)' },
  'quiet-hours': { label: 'Quiet Hours · Standard 52 · Midnight Navy & Amber', glow: 'radial-gradient(ellipse at 50% 48%, rgba(24, 40, 59, 0.28) 0%, transparent 72%)' },
  audubon: { label: 'Audubon · Standard 52 · Marsh Moss & Laid Parchment', glow: 'radial-gradient(ellipse at 50% 48%, rgba(59, 86, 61, 0.24) 0%, transparent 72%)' },
  amenhotep: { label: 'Amenhotep · Standard 52 · Faience Turquoise & Limestone', glow: 'radial-gradient(ellipse at 50% 48%, rgba(38, 83, 99, 0.26) 0%, transparent 72%)' },
  urnes: { label: 'Urnes · Standard 52 · Smoked Timber & Forged Iron', glow: 'radial-gradient(ellipse at 50% 48%, rgba(112, 102, 92, 0.22) 0%, transparent 72%)' },
  sweetgrass: { label: 'Sweetgrass · Tarot 78 · Birchbark & Woven Sage', glow: 'radial-gradient(ellipse at 50% 48%, rgba(90, 109, 60, 0.24) 0%, transparent 72%)' },
  harvey: { label: 'Harvey · Tarot 78 · Charcoal Linen & Woven Silk', glow: 'radial-gradient(ellipse at 50% 48%, rgba(74, 82, 114, 0.25) 0%, transparent 72%)' },
  hesse: { label: 'Hesse · Tarot 78 · Warm Bone Rag & Satin Brass', glow: 'radial-gradient(ellipse at 50% 48%, rgba(182, 152, 92, 0.22) 0%, transparent 72%)' },
  'north-country': { label: 'North Country · Euchre 24 · Midnight Indigo & Frost Silver', glow: 'radial-gradient(ellipse at 50% 48%, rgba(30, 58, 95, 0.28) 0%, transparent 72%)' },
  euchre: { label: 'Victorian · Euchre 24 · Plum', glow: 'radial-gradient(ellipse at 50% 48%, rgba(92, 34, 80, 0.26) 0%, transparent 72%)' },
  spanish: { label: 'Spanish · Baraja 48 · Crimson', glow: 'radial-gradient(ellipse at 50% 48%, rgba(126, 28, 38, 0.24) 0%, transparent 72%)' },
  tarot: { label: 'Arcadian · Tarot 78 · Astral Indigo', glow: 'radial-gradient(ellipse at 50% 48%, rgba(26, 52, 114, 0.28) 0%, transparent 72%)' },
  thoth: { label: 'Meridian · Tarot 78 · Smoked Brass', glow: 'radial-gradient(ellipse at 50% 48%, rgba(184, 150, 74, 0.22) 0%, transparent 72%)' },
};

const CUP_MOTES: Array<{ angleDeg: number; dx: number; dy: number; delayMs: number; size: number }> = [
  { angleDeg: -35, dx: 22, dy: -16, delayMs: 0, size: 3.5 },
  { angleDeg: 25, dx: 24, dy: 12, delayMs: 110, size: 3 },
  { angleDeg: 85, dx: 6, dy: 24, delayMs: 220, size: 2.5 },
  { angleDeg: 145, dx: -22, dy: 18, delayMs: 320, size: 3.5 },
  { angleDeg: -145, dx: -24, dy: -14, delayMs: 180, size: 3 },
  { angleDeg: -95, dx: -8, dy: -26, delayMs: 410, size: 2.5 },
  { angleDeg: -10, dx: 26, dy: -6, delayMs: 280, size: 2.5 },
  { angleDeg: 175, dx: -26, dy: 2, delayMs: 60, size: 3 },
];

const ROLL_RULES: Array<{ id: DiceRollRule; label: string; title: string }> = [
  { id: 'sum', label: 'Sum', title: 'Add all dice together' },
  { id: 'advantage', label: 'Adv', title: 'Keep single highest die' },
  { id: 'disadvantage', label: 'Dis', title: 'Keep single lowest die' },
  { id: 'drop-lowest', label: 'Drop Low', title: 'Drop the lowest die (e.g. 4d6)' },
];

const MAX_DICE = 12;

function loadDiceMaterial(): DiceMaterialPreset {
  try {
    const saved = window.localStorage.getItem('riffleroller-dice-material');
    if (saved === 'ivory' || saved === 'brass' || saved === 'obsidian' || saved === 'mixed') {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'mixed';
}

function randomFaceForSides(sides: DieSides): number {
  if (sides === 100) {
    return (Math.floor(Math.random() * 10) + 1) * 10;
  }
  return Math.floor(Math.random() * sides) + 1;
}

interface DiceTrayProps {
  isActive: boolean;
  tableTheme: TableThemeId;
  activeDeckType?: DeckType;
  syncedMaterialPreset?: DiceMaterialPreset;
  onMaterialPresetChange?: (next: DiceMaterialPreset) => void;
  requestedTrayMode?: { mode: DiceTrayMode; nonce: number } | null;
  onTrayModeChange?: (mode: DiceTrayMode) => void;
  parlorIdentity?: ParlorUserIdentity | null;
  liveYachtRoomCode?: string | null;
  liveYachtRoom?: LiveYachtRoomDoc | null;
  liveYachtSyncError?: string | null;
  onOpenLiveYachtLobby?: () => void;
  onLeaveLiveYachtRoom?: () => void;
  gamepadFrameRef: React.MutableRefObject<GamepadAnalogFrame>;
  controllerName: string | null;
  onOpenControls?: () => void;
  onLogEvent: (category: 'Dice Roll', summary: string, detail: string) => void;
  registerGamepadActions: (actions: {
    primary: () => void;
    secondary: () => void;
    tertiary: () => void;
    reset: () => void;
    dpadLeft?: () => void;
    dpadRight?: () => void;
    dpadDown?: () => void;
  }) => void;
}

export const DiceTray: React.FC<DiceTrayProps> = ({
  isActive,
  tableTheme,
  activeDeckType = 'standard',
  syncedMaterialPreset,
  onMaterialPresetChange,
  requestedTrayMode = null,
  onTrayModeChange,
  parlorIdentity = null,
  liveYachtRoomCode = null,
  liveYachtRoom = null,
  liveYachtSyncError = null,
  onOpenLiveYachtLobby,
  onLeaveLiveYachtRoom,
  gamepadFrameRef,
  controllerName,
  onOpenControls,
  onLogEvent,
  registerGamepadActions,
}) => {
  const initialSessionRef = useRef<ReturnType<typeof loadDiceSession> | undefined>(undefined);
  if (initialSessionRef.current === undefined) {
    initialSessionRef.current = loadDiceSession();
  }
  const initialSession = initialSessionRef.current;

  const initialYachtRef = useRef<ReturnType<typeof loadYachtSession> | undefined>(undefined);
  if (initialYachtRef.current === undefined) {
    initialYachtRef.current = loadYachtSession();
  }
  const initialYacht = initialYachtRef.current;

  const [trayMode, setTrayMode] = useState<DiceTrayMode>(() => loadDiceTrayMode());
  const [dice, setDice] = useState<DieInstance[]>(() =>
    initialSession ? initialSession.dice : createDiceFromSides([6, 6, 20])
  );
  const [yachtDice, setYachtDice] = useState<DieInstance[]>(() =>
    initialYacht ? initialYacht.dice : createYachtDicePool()
  );
  const [yachtState, setYachtState] = useState<YachtState>(() =>
    initialYacht ? initialYacht.state : createInitialYachtState('classic')
  );
  const [yachtHighScores, setYachtHighScores] = useState<YachtHighScores>(() =>
    loadYachtHighScores()
  );
  const [isNewYachtBest, setIsNewYachtBest] = useState(false);
  const [yachtUndo, setYachtUndo] = useState<{
    prevState: YachtState;
    prevDice: DieInstance[];
    prevHighScores: YachtHighScores;
    prevIsNewBest: boolean;
    label: string;
    points: number;
  } | null>(null);
  const [isViewingLedger, setIsViewingLedger] = useState(false);

  const [materialPreset, setMaterialPreset] = useState<DiceMaterialPreset>(
    () => syncedMaterialPreset ?? loadDiceMaterial()
  );
  const [tumbleValues, setTumbleValues] = useState<Record<string, number>>({});
  const [isShaking, setIsShaking] = useState(false);
  const [isRolling, setIsRolling] = useState(false);
  const [shakeEnergy, setShakeEnergy] = useState(0); // 0..1
  const [rollCount, setRollCount] = useState(() => initialSession?.rollCount ?? 0);
  const rollCountRef = useRef(rollCount);
  rollCountRef.current = rollCount;
  const [modifier, setModifier] = useState(() => initialSession?.modifier ?? 0);
  const [rollRule, setRollRule] = useState<DiceRollRule>(() => initialSession?.rollRule ?? 'sum');
  const [announcement, setAnnouncement] = useState('Dice tray ready.');
  const reducedMotion = usePrefersReducedMotion();
  const [castDustMotes, setCastDustMotes] = useState<ImpactDustMote[]>([]);
  const [customOpen, setCustomOpen] = useState(false);
  const [customSidesInput, setCustomSidesInput] = useState('30');
  const [customError, setCustomError] = useState<string | null>(null);
  const [undoClear, setUndoClear] = useState<DieInstance[] | null>(null);
  const undoClearTimerRef = useRef<number | null>(null);
  const customInputRef = useRef<HTMLInputElement | null>(null);
  const customTriggerRef = useRef<HTMLButtonElement | null>(null);
  const diceArenaRef = useRef<HTMLDivElement | null>(null);
  const yachtLedgerAnchorRef = useRef<HTMLDivElement | null>(null);

  const [liveDicePool, setLiveDicePool] = useState<DieInstance[]>(() => createYachtDicePool());
  const [liveRollGen, setLiveRollGen] = useState(0);
  const [viewedLivePlayerId, setViewedLivePlayerId] = useState<string | null>(null);
  const [liveActionError, setLiveActionError] = useState<string | null>(null);
  const liveActionBusyRef = useRef(false);
  const prevLiveMetaRef = useRef<{
    roomCode: string | null;
    version: number;
    rollsUsed: number;
    turnIndex: number;
  }>({ roomCode: null, version: 0, rollsUsed: 0, turnIndex: -1 });
  const prevLiveRoomCodeRef = useRef<string | null>(null);
  const prevWasMyLiveTurnRef = useRef(false);

  const isYacht = trayMode === 'yacht';
  const isLiveYacht = Boolean(isYacht && liveYachtRoomCode && liveYachtRoom);

  const myLivePlayer = useMemo(
    () =>
      liveYachtRoom && parlorIdentity
        ? findYachtUserPlayer(liveYachtRoom.players, parlorIdentity.uid)
        : null,
    [liveYachtRoom, parlorIdentity]
  );

  const activeLivePlayer = useMemo(
    () => (liveYachtRoom ? liveYachtRoom.players[liveYachtRoom.publicState.turnIndex] ?? null : null),
    [liveYachtRoom]
  );

  const isMyLiveTurn = Boolean(
    isLiveYacht &&
      liveYachtRoom?.status === 'active' &&
      myLivePlayer &&
      activeLivePlayer &&
      myLivePlayer.id === activeLivePlayer.id
  );

  const liveStandings = useMemo(
    () =>
      liveYachtRoom
        ? computeLiveYachtStandings(
            liveYachtRoom.publicState,
            liveYachtRoom.players,
            liveYachtRoom.status === 'finished'
          )
        : [],
    [liveYachtRoom]
  );

  const effectiveViewedLivePlayerId = useMemo(() => {
    if (!liveYachtRoom) return null;
    if (viewedLivePlayerId && liveYachtRoom.players.some((p) => p.id === viewedLivePlayerId)) {
      return viewedLivePlayerId;
    }
    return myLivePlayer?.id ?? activeLivePlayer?.id ?? liveYachtRoom.players[0]?.id ?? null;
  }, [activeLivePlayer, liveYachtRoom, myLivePlayer, viewedLivePlayerId]);

  const liveDisplayedYachtState = useMemo(() => {
    if (!liveYachtRoom) return yachtState;
    const targetId =
      effectiveViewedLivePlayerId ?? myLivePlayer?.id ?? liveYachtRoom.players[0]?.id ?? '';
    const base = getPlayerYachtState(liveYachtRoom.publicState, targetId);
    return {
      ...base,
      rollsUsed:
        liveYachtRoom.status === 'active' && targetId === activeLivePlayer?.id
          ? liveYachtRoom.publicState.rollsUsed
          : 0,
    };
  }, [activeLivePlayer, effectiveViewedLivePlayerId, liveYachtRoom, myLivePlayer, yachtState]);

  const shownYachtDice = isLiveYacht ? liveDicePool : yachtDice;
  const shownYachtState = isLiveYacht ? liveDisplayedYachtState : yachtState;
  const shownRollsUsed = isLiveYacht
    ? (liveYachtRoom?.publicState.rollsUsed ?? 0)
    : yachtState.rollsUsed;
  const shownYachtCompleted = isLiveYacht
    ? liveYachtRoom?.status === 'finished'
    : yachtState.completed;

  const activeDice = isYacht ? shownYachtDice : dice;
  const activeDiceRef = useRef(activeDice);
  activeDiceRef.current = activeDice;
  const diceRef = useRef(dice);
  diceRef.current = dice;
  const yachtDiceRef = useRef(yachtDice);
  yachtDiceRef.current = yachtDice;
  const shownYachtDiceRef = useRef(shownYachtDice);
  shownYachtDiceRef.current = shownYachtDice;
  const liveDicePoolRef = useRef(liveDicePool);
  liveDicePoolRef.current = liveDicePool;
  const yachtStateRef = useRef(yachtState);
  yachtStateRef.current = yachtState;
  const yachtHighScoresRef = useRef(yachtHighScores);
  yachtHighScoresRef.current = yachtHighScores;
  const isNewYachtBestRef = useRef(isNewYachtBest);
  isNewYachtBestRef.current = isNewYachtBest;
  const trayModeRef = useRef(trayMode);
  trayModeRef.current = trayMode;
  const isLiveYachtRef = useRef(isLiveYacht);
  isLiveYachtRef.current = isLiveYacht;
  const liveYachtRoomRef = useRef(liveYachtRoom);
  liveYachtRoomRef.current = liveYachtRoom;
  const isMyLiveTurnRef = useRef(isMyLiveTurn);
  isMyLiveTurnRef.current = isMyLiveTurn;
  const parlorIdentityRef = useRef(parlorIdentity);
  parlorIdentityRef.current = parlorIdentity;
  const materialRef = useRef(materialPreset);
  materialRef.current = materialPreset;
  const shakeEnergyRef = useRef(shakeEnergy);
  shakeEnergyRef.current = shakeEnergy;
  const isShakingRef = useRef(isShaking);
  isShakingRef.current = isShaking;
  const modifierRef = useRef(modifier);
  modifierRef.current = modifier;
  const rollRuleRef = useRef(rollRule);
  rollRuleRef.current = rollRule;

  const keyHoldRef = useRef(false);
  const tumbleTimersRef = useRef<number[]>([]);
  const pointerShakeRef = useRef<{
    active: boolean;
    pendingTouch: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    longPressTimer: number | null;
  }>({
    active: false,
    pendingTouch: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    longPressTimer: null,
  });
  const buttonHoldStartRef = useRef<number | null>(null);

  const summary = useMemo(
    () =>
      isYacht
        ? summarizeDicePool(shownYachtDice, { rule: 'sum', modifier: 0 })
        : summarizeDicePool(dice, { rule: rollRule, modifier }),
    [isYacht, shownYachtDice, dice, rollRule, modifier]
  );
  const droppedSet = useMemo(
    () => (isYacht ? new Set<string>() : new Set(summary.droppedIds)),
    [isYacht, summary.droppedIds]
  );
  const yachtDiceValues = useMemo(() => shownYachtDice.map((d) => d.value), [shownYachtDice]);
  const yachtHeldCount = useMemo(() => shownYachtDice.filter((d) => d.held).length, [shownYachtDice]);
  const yachtCanRoll = isLiveYacht
    ? Boolean(
        isMyLiveTurn &&
          liveYachtRoom?.status === 'active' &&
          shownRollsUsed < 3 &&
          (shownRollsUsed === 0 || yachtHeldCount < 5)
      )
    : !yachtState.completed &&
      yachtState.rollsUsed < 3 &&
      (yachtState.rollsUsed === 0 || yachtHeldCount < 5);
  const themeConfig = TABLE_THEMES[tableTheme];
  const isLightSurface = themeConfig.isLightSurface;
  const { openFeltContextMenu } = useTableContextMenu();

  useEffect(() => {
    saveDiceSession({
      dice,
      rollCount,
      modifier,
      rollRule,
    });
  }, [dice, rollCount, modifier, rollRule]);

  useEffect(() => {
    saveYachtSession(yachtState, yachtDice);
  }, [yachtState, yachtDice]);

  useEffect(() => {
    try {
      window.localStorage.setItem(DICE_MODE_STORAGE_KEY, trayMode);
    } catch {
      // ignore storage errors
    }
    onTrayModeChange?.(trayMode);
  }, [onTrayModeChange, trayMode]);

  const clearTumbleTimers = useCallback(() => {
    tumbleTimersRef.current.forEach((id) => window.clearTimeout(id));
    tumbleTimersRef.current = [];
  }, []);

  // Auto-switch into Yacht mode when entering a new Live Yacht room
  useEffect(() => {
    if (liveYachtRoomCode && liveYachtRoomCode !== prevLiveRoomCodeRef.current) {
      setTrayMode('yacht');
      setLiveActionError(null);
    }
    prevLiveRoomCodeRef.current = liveYachtRoomCode ?? null;
  }, [liveYachtRoomCode]);

  // Snap viewed scorecard back to your own sheet when your live turn begins
  useEffect(() => {
    if (isMyLiveTurn && !prevWasMyLiveTurnRef.current && myLivePlayer) {
      setViewedLivePlayerId(myLivePlayer.id);
    }
    prevWasMyLiveTurnRef.current = isMyLiveTurn;
  }, [isMyLiveTurn, myLivePlayer]);

  // Project authoritative Firestore dice into the felt arena & animate on live rolls
  useEffect(() => {
    if (!liveYachtRoom) {
      prevLiveMetaRef.current = { roomCode: null, version: 0, rollsUsed: 0, turnIndex: -1 };
      return;
    }
    const prev = prevLiveMetaRef.current;
    const pub = liveYachtRoom.publicState;
    const isSameRoom = prev.roomCode === liveYachtRoom.roomCode;
    const didRoll =
      isSameRoom &&
      liveYachtRoom.version > prev.version &&
      pub.rollsUsed > 0 &&
      (pub.rollsUsed > prev.rollsUsed || pub.turnIndex !== prev.turnIndex);

    prevLiveMetaRef.current = {
      roomCode: liveYachtRoom.roomCode,
      version: liveYachtRoom.version,
      rollsUsed: pub.rollsUsed,
      turnIndex: pub.turnIndex,
    };

    const currentPool =
      liveDicePoolRef.current.length === 5 ? liveDicePoolRef.current : createYachtDicePool();

    if (didRoll) {
      const prepared = currentPool.map((die, idx) => ({
        ...die,
        held: pub.rollsUsed === 1 ? false : Boolean(pub.dice[idx]?.held),
      }));
      const scattered = castDicePool(prepared, 0.72).map((die, idx) => ({
        ...die,
        value: pub.dice[idx]?.value ?? die.value,
        held: Boolean(pub.dice[idx]?.held),
      }));

      clearTumbleTimers();
      setIsShaking(false);
      setIsRolling(true);
      setShakeEnergy(0);
      setLiveDicePool(scattered);
      setLiveRollGen((g) => g + 1);

      const unheldDice = scattered.filter((d) => !d.held);
      const diePans = unheldDice.map((d) =>
        Math.max(-0.75, Math.min(0.75, ((d.x - 50) / 50) * 0.78))
      );
      soundEngine.playDiceCast(Math.max(1, unheldDice.length), 0.7, materialRef.current, diePans);
      hapticsEngine.pulseDiceCast(0.65);

      const tumbleDelays = [0, 75, 165, 275];
      tumbleDelays.forEach((delayMs) => {
        const timerId = window.setTimeout(() => {
          const transient: Record<string, number> = {};
          scattered.forEach((d) => {
            if (!d.held) transient[d.id] = randomFaceForSides(6);
          });
          setTumbleValues(transient);
        }, delayMs);
        tumbleTimersRef.current.push(timerId);
      });

      const settleTimerId = window.setTimeout(() => {
        setTumbleValues({});
        setIsRolling(false);
      }, 450);
      tumbleTimersRef.current.push(settleTimerId);
      setAnnouncement(pub.statusNote);
      return;
    }

    setLiveDicePool(
      currentPool.map((die, idx) => ({
        ...die,
        value: pub.dice[idx]?.value ?? die.value,
        held: Boolean(pub.dice[idx]?.held),
      }))
    );
  }, [clearTumbleTimers, liveYachtRoom]);

  useEffect(() => {
    return () => {
      clearTumbleTimers();
      if (undoClearTimerRef.current !== null) {
        window.clearTimeout(undoClearTimerRef.current);
      }
      if (pointerShakeRef.current.longPressTimer !== null) {
        window.clearTimeout(pointerShakeRef.current.longPressTimer);
        pointerShakeRef.current.longPressTimer = null;
      }
    };
  }, [clearTumbleTimers]);

  // Track whether the mobile Yacht ledger is scrolled into view for the quick-jump pill
  useEffect(() => {
    if (!isActive || !isYacht) {
      setIsViewingLedger(false);
      return;
    }
    const target = yachtLedgerAnchorRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setIsViewingLedger(entry.isIntersecting && entry.intersectionRatio >= 0.25);
      },
      { threshold: [0, 0.25, 0.5] }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [isActive, isYacht]);

  useEffect(() => {
    if (syncedMaterialPreset && syncedMaterialPreset !== materialRef.current) {
      setMaterialPreset(syncedMaterialPreset);
      materialRef.current = syncedMaterialPreset;
    }
  }, [syncedMaterialPreset]);

  const handleSelectMaterial = useCallback(
    (next: DiceMaterialPreset) => {
      setMaterialPreset(next);
      materialRef.current = next;
      try {
        window.localStorage.setItem('riffleroller-dice-material', next);
      } catch {
        // ignore storage errors
      }
      onMaterialPresetChange?.(next);
      soundEngine.playDiceRattle(0.42, next);
      hapticsEngine.pulseCardTap();
    },
    [onMaterialPresetChange]
  );

  const handleSwitchMode = useCallback((nextMode: DiceTrayMode) => {
    if (nextMode === trayModeRef.current) return;
    clearTumbleTimers();
    setIsShaking(false);
    setIsRolling(false);
    setShakeEnergy(0);
    setTumbleValues({});
    setTrayMode(nextMode);
    soundEngine.playDiceRattle(0.4, materialRef.current);
    hapticsEngine.pulseCardTap();
    setAnnouncement(
      nextMode === 'yacht'
        ? 'Switched to Yacht mode with five six-sided dice. Cast Roll 1 of 3.'
        : 'Switched to Free Roll polyhedral dice sandbox.'
    );
  }, [clearTumbleTimers]);

  useEffect(() => {
    if (!requestedTrayMode) return;
    handleSwitchMode(requestedTrayMode.mode);
  }, [handleSwitchMode, requestedTrayMode]);

  const handleNewYachtLedger = useCallback(
    (rulesetOverride?: YachtRuleset) => {
      const targetRuleset = rulesetOverride ?? yachtStateRef.current.ruleset;
      clearTumbleTimers();
      setIsShaking(false);
      setIsRolling(false);
      setShakeEnergy(0);
      setTumbleValues({});
      setYachtState(createInitialYachtState(targetRuleset));
      setYachtDice(createYachtDicePool());
      setYachtUndo(null);
      setIsNewYachtBest(false);
      soundEngine.playDiceRattle(0.46, materialRef.current);
      hapticsEngine.pulseCardTap();
      setAnnouncement(
        `Started a fresh ${targetRuleset === 'modern' ? 'Modern Ledger (13)' : 'Classic Yacht (12)'} sheet.`
      );
    },
    [clearTumbleTimers]
  );

  const handleCommitYachtCategory = useCallback(
    (category: YachtCategoryId) => {
      if (isLiveYachtRef.current) {
        const room = liveYachtRoomRef.current;
        const id = parlorIdentityRef.current;
        if (!room || !id || room.status !== 'active' || !isMyLiveTurnRef.current) return;
        if (room.publicState.rollsUsed === 0 || liveActionBusyRef.current) return;
        const catMeta = getYachtCategories(room.publicState.ruleset).find(
          (c) => c.id === category
        );
        const label = catMeta?.label ?? category;
        const values = room.publicState.dice.map((d) => d.value);

        liveActionBusyRef.current = true;
        setLiveActionError(null);
        void submitLiveYachtCommitCategory(room.roomCode, id.uid, category)
          .then(({ points, earnedYachtBonus, matchFinished }) => {
            soundEngine.playDieHold(true, 0);
            hapticsEngine.pulseCardTap();
            const bonusNote = earnedYachtBonus ? ' (+100 Yacht Bonus!)' : '';
            setAnnouncement(
              matchFinished
                ? `Scored ${points} in ${label}${bonusNote}. Live Yacht match complete!`
                : `Scored ${points} in ${label}${bonusNote}.`
            );
            onLogEvent(
              'Dice Roll',
              `Live Yacht · ${label}: ${points} pts${bonusNote}`,
              `Room ${room.roomCode} · Dice [${values.join(', ')}]`
            );
          })
          .catch((err) => {
            setLiveActionError(err instanceof Error ? err.message : 'Unable to record score.');
          })
          .finally(() => {
            liveActionBusyRef.current = false;
          });
        return;
      }

      const curState = yachtStateRef.current;
      const curDice = yachtDiceRef.current;
      if (curState.completed || curState.rollsUsed === 0) return;
      const values = curDice.map((d) => d.value);
      const { nextState, points, earnedYachtBonus } = commitYachtScore(curState, category, values);
      if (nextState === curState) return;

      const catMeta = getYachtCategories(curState.ruleset).find((c) => c.id === category);
      const label = catMeta?.label ?? category;

      setYachtUndo({
        prevState: curState,
        prevDice: curDice.map((d) => ({ ...d })),
        prevHighScores: { ...yachtHighScoresRef.current },
        prevIsNewBest: isNewYachtBestRef.current,
        label,
        points,
      });

      setYachtState(nextState);
      // Release holds between turns while keeping dice neatly resting
      setYachtDice((prev) => prev.map((d) => ({ ...d, held: false })));
      setShakeEnergy(0);
      setIsShaking(false);
      soundEngine.playDieHold(true, 0);
      hapticsEngine.pulseCardTap();

      const totals = computeYachtTotals(nextState);
      if (nextState.completed) {
        setYachtHighScores((prev) => {
          const prevBest = prev[nextState.ruleset];
          if (prevBest === null || totals.grandTotal > prevBest) {
            const updated: YachtHighScores = {
              ...prev,
              [nextState.ruleset]: totals.grandTotal,
            };
            saveYachtHighScores(updated);
            setIsNewYachtBest(true);
            return updated;
          }
          setIsNewYachtBest(false);
          return prev;
        });
      }

      const bonusNote = earnedYachtBonus ? ' (+100 Yacht Bonus!)' : '';
      setAnnouncement(
        nextState.completed
          ? `Scored ${points} in ${label}${bonusNote}. Ledger complete with ${totals.grandTotal} points!`
          : `Scored ${points} in ${label}${bonusNote}. Total now ${totals.grandTotal}. Ready for Roll 1 of 3.`
      );
      onLogEvent(
        'Dice Roll',
        `Yacht · ${label}: ${points} pts${bonusNote}`,
        `Dice [${values.join(', ')}] · Running total ${totals.grandTotal}`
      );
    },
    [onLogEvent]
  );

  const handleUndoYachtCommit = useCallback(() => {
    if (!yachtUndo) return;
    setYachtState(yachtUndo.prevState);
    setYachtDice(yachtUndo.prevDice);
    setYachtHighScores(yachtUndo.prevHighScores);
    saveYachtHighScores(yachtUndo.prevHighScores);
    setIsNewYachtBest(yachtUndo.prevIsNewBest);
    const { label, points } = yachtUndo;
    setYachtUndo(null);
    soundEngine.playDieHold(false, 0);
    hapticsEngine.pulseCardTap();
    setAnnouncement(`Undid ${label} (${points} pts). Choose another box or roll again.`);
  }, [yachtUndo]);

  const executeCast = useCallback(
    (energyOverride?: number) => {
      const inYacht = trayModeRef.current === 'yacht';

      if (inYacht && isLiveYachtRef.current) {
        const room = liveYachtRoomRef.current;
        const id = parlorIdentityRef.current;
        setIsShaking(false);
        setShakeEnergy(0);
        if (!room || !id) return;
        if (room.status === 'lobby') {
          setAnnouncement('Open the Live Yacht lobby and start the match first.');
          return;
        }
        if (room.status === 'finished') {
          setAnnouncement('Live Yacht match complete.');
          return;
        }
        if (!isMyLiveTurnRef.current) {
          setAnnouncement('Wait for your turn to cast.');
          return;
        }
        if (room.publicState.rollsUsed >= 3) {
          setAnnouncement('All 3 rolls used this turn. Choose an open box on the Yacht Ledger to score.');
          return;
        }
        if (
          room.publicState.rollsUsed > 0 &&
          room.publicState.dice.every((d) => d.held)
        ) {
          setAnnouncement('All five dice are held. Release a die to roll again or ink a ledger box.');
          return;
        }
        if (liveActionBusyRef.current) return;

        liveActionBusyRef.current = true;
        setLiveActionError(null);
        void submitLiveYachtRoll(room.roomCode, id.uid)
          .catch((err) => {
            setLiveActionError(err instanceof Error ? err.message : 'Unable to cast live roll.');
          })
          .finally(() => {
            liveActionBusyRef.current = false;
          });
        return;
      }

      if (inYacht) {
        const yState = yachtStateRef.current;
        if (yState.completed) {
          setAnnouncement('Yacht ledger complete. Select Play Again to start a new sheet.');
          setIsShaking(false);
          setShakeEnergy(0);
          return;
        }
        if (yState.rollsUsed >= 3) {
          setAnnouncement('All 3 rolls used this turn. Choose an open box on the Yacht Ledger to score.');
          setIsShaking(false);
          setShakeEnergy(0);
          return;
        }

        const basePool =
          yState.rollsUsed === 0
            ? yachtDiceRef.current.map((d) => ({ ...d, held: false }))
            : yachtDiceRef.current;
        const unheldCount = basePool.filter((d) => !d.held).length;
        if (unheldCount === 0) {
          setAnnouncement('All five dice are held. Release a die to roll again or ink a ledger box.');
          setIsShaking(false);
          setShakeEnergy(0);
          return;
        }

        const energy = Math.min(1, Math.max(0.35, energyOverride ?? shakeEnergyRef.current));
        clearTumbleTimers();
        setIsShaking(false);
        setIsRolling(true);
        setShakeEnergy(0);

        const nextPool = castDicePool(basePool, energy);
        const nextRollsUsed = yState.rollsUsed + 1;
        const diePans = nextPool
          .filter((d) => !d.held)
          .map((d) => Math.max(-0.75, Math.min(0.75, ((d.x - 50) / 50) * 0.78)));

        soundEngine.playDiceCast(unheldCount, energy, materialRef.current, diePans);
        hapticsEngine.pulseDiceCast(energy);

        setYachtUndo(null);
        setYachtDice(nextPool);
        setYachtState((prev) => ({ ...prev, rollsUsed: nextRollsUsed }));
        setRollCount((c) => c + 1);

        const tumbleDelays = [0, 75, 165, 275];
        tumbleDelays.forEach((delayMs) => {
          const timerId = window.setTimeout(() => {
            const transient: Record<string, number> = {};
            nextPool.forEach((d) => {
              if (!d.held) transient[d.id] = randomFaceForSides(6);
            });
            setTumbleValues(transient);
          }, delayMs);
          tumbleTimersRef.current.push(timerId);
        });

        const settleTimerId = window.setTimeout(() => {
          setTumbleValues({});
          setIsRolling(false);
        }, 450);
        tumbleTimersRef.current.push(settleTimerId);

        if (!reducedMotion && energy >= 0.65) {
          let nextMotes: ImpactDustMote[] = [];
          nextPool
            .filter((d) => !d.held)
            .slice(0, 3)
            .forEach((d, idx) => {
              nextMotes = createImpactDustMotes(d.x, d.y, energy, nextMotes, {
                reducedMotion,
                seed: `${d.id}-${Date.now()}-${idx}`,
                includeRing: false,
                radiusPx: 16,
              });
            });
          setCastDustMotes(nextMotes);
          const dustClearTimer = window.setTimeout(() => setCastDustMotes([]), 420);
          tumbleTimersRef.current.push(dustClearTimer);
        }

        const faceList = nextPool.map((d) => d.value).join(', ');
        setAnnouncement(
          `Yacht Roll ${nextRollsUsed} of 3: rolled ${faceList}.${nextRollsUsed < 3 ? ' Click any die to hold or select a ledger box.' : ' Choose an open box on the ledger to score.'}`
        );
        return;
      }

      const current = diceRef.current;
      if (current.length === 0) return;

      const unheldCount = current.filter((d) => !d.held).length;
      if (unheldCount === 0) {
        setAnnouncement('All dice are held. Release a die to roll again.');
        setIsShaking(false);
        setShakeEnergy(0);
        return;
      }

      const energy = Math.min(1, Math.max(0.35, energyOverride ?? shakeEnergyRef.current));
      clearTumbleTimers();
      setIsShaking(false);
      setIsRolling(true);
      setShakeEnergy(0);

      const nextPool = castDicePool(current, energy);
      const diePans = nextPool
        .filter((d) => !d.held)
        .map((d) => Math.max(-0.75, Math.min(0.75, ((d.x - 50) / 50) * 0.78)));

      soundEngine.playDiceCast(unheldCount, energy, materialRef.current, diePans);
      hapticsEngine.pulseDiceCast(energy);

      setDice(nextPool);
      setRollCount((c) => c + 1);

      // Rapid decaying mid-roll face tumbling before settling on exact rolled values
      const tumbleDelays = [0, 75, 165, 275];
      tumbleDelays.forEach((delayMs) => {
        const timerId = window.setTimeout(() => {
          const transient: Record<string, number> = {};
          nextPool.forEach((d) => {
            if (!d.held) transient[d.id] = randomFaceForSides(d.sides);
          });
          setTumbleValues(transient);
        }, delayMs);
        tumbleTimersRef.current.push(timerId);
      });

      const settleTimerId = window.setTimeout(() => {
        setTumbleValues({});
        setIsRolling(false);
      }, 450);
      tumbleTimersRef.current.push(settleTimerId);

      if (!reducedMotion && energy >= 0.65) {
        let nextMotes: ImpactDustMote[] = [];
        nextPool
          .filter((d) => !d.held)
          .slice(0, 3)
          .forEach((d, idx) => {
            nextMotes = createImpactDustMotes(d.x, d.y, energy, nextMotes, {
              reducedMotion,
              seed: `${d.id}-${Date.now()}-${idx}`,
              includeRing: false,
              radiusPx: 16,
            });
          });
        setCastDustMotes(nextMotes);
        const dustClearTimer = window.setTimeout(() => setCastDustMotes([]), 420);
        tumbleTimersRef.current.push(dustClearTimer);
      }

      const nextSummary = summarizeDicePool(nextPool, {
        rule: rollRuleRef.current,
        modifier: modifierRef.current,
      });
      const modStr =
        nextSummary.modifier === 0
          ? ''
          : nextSummary.modifier > 0
          ? ` + ${nextSummary.modifier}`
          : ` - ${Math.abs(nextSummary.modifier)}`;
      const ruleLabel =
        nextSummary.rule === 'sum'
          ? ''
          : nextSummary.rule === 'advantage'
          ? ' [Adv]'
          : nextSummary.rule === 'disadvantage'
          ? ' [Dis]'
          : ' [Drop Low]';
      const breakdown = nextPool
        .map((d) => `d${d.sides}:${d.value}${d.held ? '(held)' : ''}`)
        .join(', ');
      setAnnouncement(
        `${nextSummary.notation}${ruleLabel}${modStr} = ${nextSummary.finalTotal}`
      );
      onLogEvent(
        'Dice Roll',
        `Total ${nextSummary.finalTotal} (${nextSummary.notation}${ruleLabel}${modStr})`,
        breakdown
      );
    },
    [clearTumbleTimers, onLogEvent, reducedMotion]
  );

  const handleRerollSingleDie = useCallback(
    (dieId: string) => {
      const target = diceRef.current.find((d) => d.id === dieId);
      if (!target) return;
      const nextPool = rerollSingleDie(diceRef.current, dieId);
      const updated = nextPool.find((d) => d.id === dieId);
      if (!updated) return;

      const pan = Math.max(-0.75, Math.min(0.75, ((target.x - 50) / 50) * 0.78));
      soundEngine.playDiceCast(1, 0.52, materialRef.current, [pan]);
      hapticsEngine.pulseCardTap();

      setDice(nextPool);
      setRollCount((c) => c + 1);

      const nextSummary = summarizeDicePool(nextPool, {
        rule: rollRuleRef.current,
        modifier: modifierRef.current,
      });
      setAnnouncement(`d${updated.sides}: ${updated.value} · total ${nextSummary.finalTotal}`);
      onLogEvent(
        'Dice Roll',
        `Rerolled d${updated.sides} → ${updated.value}`,
        `Total now ${nextSummary.finalTotal} (${nextSummary.notation})`
      );
    },
    [onLogEvent]
  );

  const handleAddDie = useCallback((sides: DieSides) => {
    const safeSides = sanitizeDieSides(sides);
    if (safeSides === null) return;
    setDice((prev) => {
      if (prev.length >= MAX_DICE) {
        setAnnouncement(`Tray holds up to ${MAX_DICE} dice at once.`);
        return prev;
      }
      const next = appendDieToPool(prev, safeSides);
      soundEngine.playDiceRattle(0.35, materialRef.current);
      hapticsEngine.pulseCardTap();
      setAnnouncement(`Added d${safeSides}. Tray now has ${next.length} ${next.length === 1 ? 'die' : 'dice'}.`);
      return next;
    });
  }, []);

  const handleOpenCustomDie = useCallback(() => {
    setCustomError(null);
    setCustomOpen(true);
    window.requestAnimationFrame(() => {
      customInputRef.current?.focus();
      customInputRef.current?.select();
    });
  }, []);

  const handleCloseCustomDie = useCallback(() => {
    setCustomOpen(false);
    setCustomError(null);
    window.requestAnimationFrame(() => {
      customTriggerRef.current?.focus();
    });
  }, []);

  const handleSubmitCustomDie = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const trimmed = customSidesInput.trim();
      const parsed = /^\d+$/.test(trimmed) ? Number(trimmed) : Number.NaN;
      const valid = sanitizeDieSides(parsed);
      if (valid === null) {
        setCustomError(`Enter ${MIN_CUSTOM_SIDES}–${MAX_CUSTOM_SIDES}`);
        return;
      }
      setCustomError(null);
      handleAddDie(valid);
      setCustomOpen(false);
    },
    [customSidesInput, handleAddDie]
  );

  const handleRemoveLastDie = useCallback(() => {
    setDice((prev) => {
      if (prev.length === 0) return prev;
      const removed = prev[prev.length - 1];
      const next = prev.slice(0, -1);
      setAnnouncement(`Removed d${removed.sides}. ${next.length} ${next.length === 1 ? 'die' : 'dice'} remaining.`);
      return next;
    });
  }, []);

  const handleApplyPreset = useCallback((sidesList: DieSides[], label: string) => {
    const next = createDiceFromSides(sidesList);
    setDice(next);
    setRollCount(0);
    setShakeEnergy(0);
    setIsShaking(false);
    soundEngine.playDiceRattle(0.5, materialRef.current);
    hapticsEngine.pulseCardTap();
    setAnnouncement(`Loaded ${label} preset.`);
  }, []);

  const handleToggleHold = useCallback((id: string) => {
    if (trayModeRef.current === 'yacht' && isLiveYachtRef.current) {
      const room = liveYachtRoomRef.current;
      const identity = parlorIdentityRef.current;
      if (!room || !identity || room.status !== 'active') return;
      if (!isMyLiveTurnRef.current) {
        setAnnouncement('Only the active player can hold dice.');
        return;
      }
      if (room.publicState.rollsUsed === 0) {
        setAnnouncement('Cast Roll 1 first before holding dice.');
        hapticsEngine.pulseCardTap();
        return;
      }
      const dieIndex = liveDicePoolRef.current.findIndex((d) => d.id === id);
      if (dieIndex === -1 || liveActionBusyRef.current) return;
      const targetDie = liveDicePoolRef.current[dieIndex];
      const nextHeld = !targetDie.held;
      const pan = Math.max(-0.72, Math.min(0.72, ((targetDie.x - 50) / 50) * 0.72));
      soundEngine.playDieHold(nextHeld, pan);
      hapticsEngine.pulseCardTap();
      setAnnouncement(`d6: ${targetDie.value} · ${nextHeld ? 'held' : 'open'}`);

      liveActionBusyRef.current = true;
      setLiveActionError(null);
      void submitLiveYachtToggleHold(room.roomCode, identity.uid, dieIndex)
        .catch((err) => {
          setLiveActionError(err instanceof Error ? err.message : 'Unable to toggle hold.');
        })
        .finally(() => {
          liveActionBusyRef.current = false;
        });
      return;
    }

    if (trayModeRef.current === 'yacht') {
      const yState = yachtStateRef.current;
      if (yState.completed) return;
      if (yState.rollsUsed === 0) {
        setAnnouncement('Cast Roll 1 first before holding dice.');
        hapticsEngine.pulseCardTap();
        return;
      }
      setYachtDice((prev) =>
        prev.map((d) => {
          if (d.id !== id) return d;
          const nextHeld = !d.held;
          const pan = Math.max(-0.72, Math.min(0.72, ((d.x - 50) / 50) * 0.72));
          soundEngine.playDieHold(nextHeld, pan);
          hapticsEngine.pulseCardTap();
          setAnnouncement(`d6: ${d.value} · ${nextHeld ? 'held' : 'open'}`);
          return { ...d, held: nextHeld };
        })
      );
      return;
    }

    if (rollCountRef.current === 0) {
      setAnnouncement('Cast the dice first before holding.');
      hapticsEngine.pulseCardTap();
      return;
    }

    setDice((prev) =>
      prev.map((d) => {
        if (d.id !== id) return d;
        const nextHeld = !d.held;
        const pan = Math.max(-0.72, Math.min(0.72, ((d.x - 50) / 50) * 0.72));
        soundEngine.playDieHold(nextHeld, pan);
        hapticsEngine.pulseCardTap();
        setAnnouncement(`d${d.sides}: ${d.value} · ${nextHeld ? 'held' : 'open'}`);
        return { ...d, held: nextHeld };
      })
    );
  }, []);

  const handleReleaseAllHolds = useCallback(() => {
    if (trayModeRef.current === 'yacht' && isLiveYachtRef.current) {
      const room = liveYachtRoomRef.current;
      const identity = parlorIdentityRef.current;
      if (
        !room ||
        !identity ||
        room.status !== 'active' ||
        !isMyLiveTurnRef.current ||
        room.publicState.rollsUsed === 0 ||
        liveActionBusyRef.current
      ) {
        return;
      }
      soundEngine.playDieHold(false, 0);
      hapticsEngine.pulseCardTap();
      setAnnouncement('Released all held dice.');
      liveActionBusyRef.current = true;
      setLiveActionError(null);
      void submitLiveYachtReleaseAllHolds(room.roomCode, identity.uid)
        .catch((err) => {
          setLiveActionError(err instanceof Error ? err.message : 'Unable to release holds.');
        })
        .finally(() => {
          liveActionBusyRef.current = false;
        });
      return;
    }

    if (trayModeRef.current === 'yacht') {
      setYachtDice((prev) => prev.map((d) => ({ ...d, held: false })));
    } else {
      setDice((prev) => prev.map((d) => ({ ...d, held: false })));
    }
    soundEngine.playDieHold(false, 0);
    hapticsEngine.pulseCardTap();
    setAnnouncement('Released all held dice.');
  }, []);

  const handleClearTray = useCallback(() => {
    const previous = diceRef.current;
    if (previous.length === 0) return;
    if (undoClearTimerRef.current !== null) {
      window.clearTimeout(undoClearTimerRef.current);
    }
    setUndoClear(previous);
    undoClearTimerRef.current = window.setTimeout(() => {
      setUndoClear(null);
      undoClearTimerRef.current = null;
    }, 4500);
    setDice([]);
    setShakeEnergy(0);
    setIsShaking(false);
    setAnnouncement(`Cleared ${previous.length} ${previous.length === 1 ? 'die' : 'dice'} from tray. Undo available.`);
  }, []);

  const handleUndoClear = useCallback(() => {
    if (!undoClear) return;
    if (undoClearTimerRef.current !== null) {
      window.clearTimeout(undoClearTimerRef.current);
      undoClearTimerRef.current = null;
    }
    setDice(undoClear);
    const count = undoClear.length;
    setUndoClear(null);
    soundEngine.playCardFlip(0);
    hapticsEngine.pulseCardTap();
    setAnnouncement(`Restored ${count} ${count === 1 ? 'die' : 'dice'} to tray.`);
  }, [undoClear]);

  // Register gamepad face buttons only when Dice Tray is the active view
  useEffect(() => {
    if (!isActive) return;
    registerGamepadActions({
      primary: () => {
        if (trayModeRef.current === 'yacht' && !isLiveYachtRef.current && yachtStateRef.current.completed) {
          handleNewYachtLedger();
          return;
        }
        executeCast(0.75);
      },
      secondary: () => handleReleaseAllHolds(),
      tertiary: () => {
        if (trayModeRef.current === 'yacht') {
          // Cycle hold on first unheld or release
          return;
        }
        handleAddDie(6);
      },
      reset: () => {
        if (trayModeRef.current === 'yacht') {
          if (!isLiveYachtRef.current) {
            handleNewYachtLedger();
          }
        } else {
          handleApplyPreset([6, 6, 20], 'Default 2d6 + d20');
        }
      },
    });
  }, [
    isActive,
    executeCast,
    handleAddDie,
    handleApplyPreset,
    handleNewYachtLedger,
    handleReleaseAllHolds,
    registerGamepadActions,
  ]);

  // Continuous Keyboard + Gamepad Shake Cup Loop (runs only when Dice Tray is active)
  useEffect(() => {
    if (!isActive) {
      keyHoldRef.current = false;
      pointerShakeRef.current.active = false;
      buttonHoldStartRef.current = null;
      return;
    }

    let rafId = 0;
    let lastRattleMs = 0;
    let gamepadShaking = false;
    let calmFrames = 0;

    const canShakeNow = () => {
      if (trayModeRef.current === 'yacht') {
        if (isLiveYachtRef.current) {
          const room = liveYachtRoomRef.current;
          if (!room || room.status !== 'active' || !isMyLiveTurnRef.current) return false;
          if (room.publicState.rollsUsed >= 3) return false;
          if (room.publicState.rollsUsed > 0 && room.publicState.dice.every((d) => d.held)) {
            return false;
          }
          return true;
        }
        const yState = yachtStateRef.current;
        if (yState.completed || yState.rollsUsed >= 3) return false;
        if (yState.rollsUsed > 0 && yachtDiceRef.current.every((d) => d.held)) return false;
        return true;
      }
      return diceRef.current.length > 0;
    };

    const tick = (now: number) => {
      if (!document.hidden) {
        const gp = gamepadFrameRef.current;

        // 1. Gamepad thumbstick oscillation or outward pull shakes the cup
        if (gp.connected && canShakeNow()) {
          const stickDrive = Math.max(gp.shakeVelocity, gp.spread * 0.85);
          if (stickDrive > 0.22) {
            gamepadShaking = true;
            calmFrames = 0;
            if (!isShakingRef.current) setIsShaking(true);
            setShakeEnergy((prev) => Math.min(1, prev + stickDrive * 0.045));
            if (now - lastRattleMs > 95) {
              soundEngine.playDiceRattle(Math.max(0.35, shakeEnergyRef.current), materialRef.current);
              hapticsEngine.pulseDiceRattle(Math.max(0.35, shakeEnergyRef.current));
              lastRattleMs = now;
            }
          } else if (gamepadShaking) {
            calmFrames++;
            if (calmFrames > 10) {
              gamepadShaking = false;
              executeCast(Math.max(0.45, shakeEnergyRef.current));
            }
          }
        }

        // 2. Keyboard hold Space to rattle cup
        if (keyHoldRef.current && canShakeNow()) {
          setShakeEnergy((prev) => Math.min(1, prev + 0.028));
          if (now - lastRattleMs > 105) {
            soundEngine.playDiceRattle(Math.max(0.4, shakeEnergyRef.current), materialRef.current);
            hapticsEngine.pulseDiceRattle(Math.max(0.4, shakeEnergyRef.current));
            lastRattleMs = now;
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isActive, executeCast, gamepadFrameRef]);

  // Keyboard shortcuts for Dice Tray (active view only)
  useEffect(() => {
    if (!isActive) return;

    const isInput = (t: EventTarget | null) =>
      t instanceof HTMLElement && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT');

    const canShakeNow = () => {
      if (trayModeRef.current === 'yacht') {
        if (isLiveYachtRef.current) {
          const room = liveYachtRoomRef.current;
          if (!room || room.status !== 'active' || !isMyLiveTurnRef.current) return false;
          if (room.publicState.rollsUsed >= 3) return false;
          if (room.publicState.rollsUsed > 0 && room.publicState.dice.every((d) => d.held)) {
            return false;
          }
          return true;
        }
        const yState = yachtStateRef.current;
        if (yState.completed || yState.rollsUsed >= 3) return false;
        if (yState.rollsUsed > 0 && yachtDiceRef.current.every((d) => d.held)) return false;
        return true;
      }
      return diceRef.current.length > 0;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (isInput(e.target)) return;
      if (document.querySelector('[role="dialog"]')) return;
      const targetIsButton = e.target instanceof HTMLButtonElement;

      // Number keys 1-5 toggle hold on the 5 Yacht dice between rolls
      if (
        trayModeRef.current === 'yacht' &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        e.key >= '1' &&
        e.key <= '5'
      ) {
        const idx = Number(e.key) - 1;
        const targetDie = shownYachtDiceRef.current[idx];
        if (targetDie) {
          e.preventDefault();
          handleToggleHold(targetDie.id);
        }
        return;
      }

      if (e.code === 'Space' && !targetIsButton) {
        e.preventDefault();
        if (!keyHoldRef.current && canShakeNow()) {
          keyHoldRef.current = true;
          setIsShaking(true);
          soundEngine.playDiceRattle(0.45, materialRef.current);
        }
      } else if (e.key === 'Enter' && !targetIsButton) {
        e.preventDefault();
        executeCast(0.75);
      } else if ((e.key === 'a' || e.key === 'd' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !targetIsButton) {
        // Oscillating A/D or Left/Right shakes the cup incrementally
        if (canShakeNow()) {
          setIsShaking(true);
          setShakeEnergy((prev) => Math.min(1, prev + 0.14));
          soundEngine.playDiceRattle(0.55, materialRef.current);
          hapticsEngine.pulseDiceRattle(0.5);
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' && keyHoldRef.current) {
        keyHoldRef.current = false;
        executeCast(Math.max(0.45, shakeEnergyRef.current));
      }
    };

    const clearHeld = () => {
      keyHoldRef.current = false;
      pointerShakeRef.current.active = false;
      buttonHoldStartRef.current = null;
      setIsShaking(false);
    };

    const onVisibility = () => {
      if (document.hidden) clearHeld();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearHeld);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearHeld);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [isActive, executeCast, handleToggleHold]);

  // Pointer / Touch drag-to-shake inside the Dice Arena (scroll-safe on touch!)
  const lastPointerRattleRef = useRef(0);
  const cancelPendingTouchShake = () => {
    const p = pointerShakeRef.current;
    if (p.longPressTimer !== null) {
      window.clearTimeout(p.longPressTimer);
      p.longPressTimer = null;
    }
    p.pendingTouch = false;
  };

  const handleArenaPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    if (isYacht ? !yachtCanRoll : dice.length === 0) return;

    if (e.pointerType === 'touch') {
      // Allow vertical scrolling on touch without triggering a shake.
      // Only enter shake mode on deliberate horizontal swipe or brief press-and-hold.
      cancelPendingTouchShake();
      const targetEl = e.currentTarget;
      const pointerId = e.pointerId;
      pointerShakeRef.current = {
        active: false,
        pendingTouch: true,
        pointerId,
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        lastY: e.clientY,
        longPressTimer: window.setTimeout(() => {
          const cur = pointerShakeRef.current;
          if (!cur.pendingTouch || cur.pointerId !== pointerId) return;
          cur.pendingTouch = false;
          cur.longPressTimer = null;
          cur.active = true;
          try {
            targetEl.setPointerCapture(pointerId);
          } catch {
            // ignore if pointer already ended
          }
          setIsShaking(true);
          setShakeEnergy((prev) => Math.max(0.22, prev));
          soundEngine.playDiceRattle(0.42, materialRef.current);
          hapticsEngine.pulseDiceRattle(0.42);
        }, 260),
      };
      return;
    }

    e.currentTarget.setPointerCapture(e.pointerId);
    pointerShakeRef.current = {
      active: true,
      pendingTouch: false,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      longPressTimer: null,
    };
    setIsShaking(true);
    setShakeEnergy((prev) => Math.max(0.18, prev));
    soundEngine.playDiceRattle(0.4, materialRef.current);
  };

  const handleArenaPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = pointerShakeRef.current;
    if (p.pendingTouch && p.pointerId === e.pointerId) {
      const dx = Math.abs(e.clientX - p.startX);
      const dy = Math.abs(e.clientY - p.startY);
      if (dy > 10 && dy >= dx) {
        // Vertical thumb swipe — let the page scroll smoothly
        cancelPendingTouchShake();
        return;
      }
      if (dx > 20 && dx > dy * 1.6) {
        // Deliberate horizontal swipe — engage cup shaking
        cancelPendingTouchShake();
        p.active = true;
        p.lastX = e.clientX;
        p.lastY = e.clientY;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // ignore
        }
        setIsShaking(true);
        setShakeEnergy((prev) => Math.max(0.22, prev));
        soundEngine.playDiceRattle(0.42, materialRef.current);
      }
      return;
    }

    if (!p.active || p.pointerId !== e.pointerId) return;
    const dist = Math.hypot(e.clientX - p.lastX, e.clientY - p.lastY);
    p.lastX = e.clientX;
    p.lastY = e.clientY;
    if (dist > 4) {
      setShakeEnergy((prev) => Math.min(1, prev + dist / 320));
      const now = performance.now();
      if (now - lastPointerRattleRef.current > 85) {
        soundEngine.playDiceRattle(Math.max(0.4, shakeEnergyRef.current), materialRef.current);
        hapticsEngine.pulseDiceRattle(Math.max(0.4, shakeEnergyRef.current));
        lastPointerRattleRef.current = now;
      }
    }
  };

  const handleArenaPointerUp = () => {
    const p = pointerShakeRef.current;
    if (p.pendingTouch) {
      cancelPendingTouchShake();
      return;
    }
    if (!p.active) return;
    p.active = false;
    executeCast(Math.max(0.42, shakeEnergyRef.current));
  };

  const handleArenaPointerCancel = () => {
    cancelPendingTouchShake();
    if (pointerShakeRef.current.active) {
      pointerShakeRef.current.active = false;
      setIsShaking(false);
      setShakeEnergy(0);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {isActive && (
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {announcement}
        </div>
      )}

      {/* Polyhedral Dice Builder & Preset Bar (Free Roll mode only) */}
      {!isYacht && (
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#FAF7F0]/10 pb-4">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Add polyhedral dice">
          {DIE_TYPES.map((dt) => (
            <button
              key={dt.sides}
              type="button"
              onClick={(e) => {
                if (e.detail > 0) e.currentTarget.blur();
                handleAddDie(dt.sides);
              }}
              disabled={dice.length >= MAX_DICE}
              aria-label={`Add ${dt.label}`}
              style={{ backgroundColor: themeConfig.controlTrayBg }}
              className="inline-flex items-center gap-1 rounded-lg border border-[#FAF7F0]/15 px-3 py-2 text-xs font-mono font-medium text-[#EFEAD8] hover:border-[#C89B54]/60 hover:brightness-125 disabled:opacity-40 transition-all whitespace-nowrap shrink-0"
            >
              <Plus className="h-3 w-3 text-[#C89B54]" aria-hidden="true" />
              {dt.label}
            </button>
          ))}

          {/* Custom dX Die Composer */}
          {customOpen ? (
            <form
              onSubmit={handleSubmitCustomDie}
              style={{ backgroundColor: themeConfig.controlTrayBg }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#C89B54]/65 px-2 py-1"
            >
              <label htmlFor="custom-die-sides" className="pl-1 text-xs font-mono font-semibold text-[#E6C580]">
                d
              </label>
              <input
                ref={customInputRef}
                id="custom-die-sides"
                type="number"
                inputMode="numeric"
                min={MIN_CUSTOM_SIDES}
                max={MAX_CUSTOM_SIDES}
                step={1}
                value={customSidesInput}
                onChange={(e) => {
                  setCustomSidesInput(e.target.value);
                  if (customError) setCustomError(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    e.preventDefault();
                    handleCloseCustomDie();
                  }
                }}
                aria-label={`Custom die sides (${MIN_CUSTOM_SIDES} to ${MAX_CUSTOM_SIDES})`}
                aria-invalid={customError ? true : undefined}
                className="w-16 rounded bg-[#FAF7F0]/10 px-1.5 py-1 text-xs font-mono text-[#FAF7F0] tabular-nums focus:outline-none focus:ring-1 focus:ring-[#C89B54]"
              />
              <button
                type="submit"
                disabled={dice.length >= MAX_DICE}
                className="rounded-md bg-[#C89B54] px-2.5 py-1 text-xs font-semibold text-[#111915] hover:bg-[#D7AC67] disabled:opacity-40 transition-colors whitespace-nowrap"
              >
                Add
              </button>
              <button
                type="button"
                onClick={handleCloseCustomDie}
                aria-label="Cancel custom die"
                className="flex h-6 w-6 items-center justify-center rounded text-[#B9C8C0] hover:bg-[#FAF7F0]/10 hover:text-[#FAF7F0] transition-colors"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              {customError && (
                <span role="alert" className="pr-1 text-[11px] font-medium text-[#F5B096] whitespace-nowrap">
                  {customError}
                </span>
              )}
            </form>
          ) : (
            <button
              ref={customTriggerRef}
              type="button"
              onClick={handleOpenCustomDie}
              disabled={dice.length >= MAX_DICE}
              aria-label="Add custom sided die (dX)"
              style={{ backgroundColor: themeConfig.controlTrayBg }}
              className="inline-flex items-center gap-1 rounded-lg border border-[#C89B54]/40 px-3 py-2 text-xs font-mono font-medium text-[#F2D59B] hover:border-[#C89B54] hover:brightness-125 disabled:opacity-40 transition-all whitespace-nowrap shrink-0"
            >
              <Plus className="h-3 w-3 text-[#C89B54]" aria-hidden="true" />
              dX
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#B9C8C0]/80 mr-1">
            Presets
          </span>
          {DICE_PRESETS.slice(0, 4).map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={(e) => {
                if (e.detail > 0) e.currentTarget.blur();
                handleApplyPreset(preset.dice, preset.label);
              }}
              className="rr-btn-ghost px-2.5 py-1.5 text-xs shrink-0"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>
      )}

      {/* Felt-Lined Dice Arena & Tactile Cup Shake Zone inside Walnut Table Rail */}
      <TableFrame
        theme={tableTheme}
        ariaLabel="Interactive dice tray"
        onFeltContextMenu={(e) =>
          openFeltContextMenu(e, {
            title: isYacht ? 'Yacht Dice Table' : 'Dice Tray',
            subtitle: 'Parlor Felt',
            showFeltSwatches: true,
            actions: [
              {
                id: 'reset-view',
                label: 'Reset View',
                icon: 'reset',
                onSelect: () =>
                  document.getElementById('tabletop')?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
              },
            ],
          })
        }
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h1
              className={`font-display optical-align text-2xl sm:text-[1.65rem] font-semibold ${
                isLightSurface ? 'text-[#1E160E]' : 'text-[#FAF7F0]'
              }`}
            >
              {isYacht ? 'Yacht Dice Table' : 'Polyhedral Dice Tray'}
            </h1>
            <p className={`mt-0.5 text-xs ${isLightSurface ? 'text-[#342719]' : 'text-[#DCE6E0]'}`}>
              {isYacht
                ? 'Roll 5d6 up to three times per turn, hold favored dice (click or press 1–5), and ink an open box on the ledger.'
                : 'Drag across the table, hold Space, or shake controller sticks to rattle the dice cup; release to cast. Click any die to hold it.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            {controllerName && (
              <button
                type="button"
                onClick={onOpenControls}
                className="rr-link text-xs font-medium"
              >
                Controller active: {controllerName}
              </button>
            )}

            {/* Mode Toggle: Free Roll vs Yacht */}
            <div
              role="tablist"
              aria-label="Dice tray mode"
              style={{ backgroundColor: themeConfig.controlTrayBg }}
              className="rr-seg gap-0.5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={!isYacht}
                data-active={!isYacht ? 'true' : 'false'}
                onClick={(e) => {
                  if (e.detail > 0) e.currentTarget.blur();
                  handleSwitchMode('free-roll');
                }}
                className="rr-seg-item px-3 py-1 text-[11px] font-medium shrink-0"
              >
                Free Roll
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={isYacht}
                data-active={isYacht ? 'true' : 'false'}
                onClick={(e) => {
                  if (e.detail > 0) e.currentTarget.blur();
                  handleSwitchMode('yacht');
                }}
                className="rr-seg-item px-3 py-1 text-[11px] font-medium shrink-0"
              >
                Yacht
              </button>
            </div>

            {/* Live Yacht Multiplayer Button (visible in both Free Roll and Yacht modes) */}
            {onOpenLiveYachtLobby && (
              <button
                type="button"
                data-testid="dice-live-yacht-btn"
                onClick={(e) => {
                  if (e.detail > 0) e.currentTarget.blur();
                  onOpenLiveYachtLobby();
                }}
                className={
                  liveYachtRoomCode
                    ? 'inline-flex items-center gap-1.5 rounded-lg border border-[#E6C580]/70 bg-[#C89B54]/22 px-3 py-1.5 text-xs font-semibold text-[#FAF0D7] shadow-xs hover:bg-[#C89B54]/30 transition-colors shrink-0'
                    : 'rr-btn-secondary px-3 py-1.5 text-xs shrink-0'
                }
              >
                <Users className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                <span>{liveYachtRoomCode ? `Live ${liveYachtRoomCode}` : 'Live Yacht'}</span>
              </button>
            )}

            {/* Selectable Dice Material Finishes */}
            <div
              role="group"
              aria-label="Choose dice material finish"
              style={{ backgroundColor: themeConfig.controlTrayBg }}
              className="rr-seg gap-0.5"
            >
              {DICE_MATERIAL_OPTIONS.map((opt) => {
                const active = materialPreset === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    data-active={active ? 'true' : 'false'}
                    onClick={(e) => {
                      if (e.detail > 0) e.currentTarget.blur();
                      handleSelectMaterial(opt.id);
                    }}
                    className="rr-seg-item px-2.5 py-1 text-[11px] font-medium shrink-0"
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-black/35"
                      style={{ backgroundColor: opt.swatch }}
                      aria-hidden="true"
                    />
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Live Yacht Turn & Room Status Strip */}
        {isYacht && (liveYachtRoom || liveYachtSyncError || liveActionError) && (
          <div
            data-testid="live-yacht-status-bar"
            className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#C89B54]/38 bg-black/35 px-3.5 py-2.5 text-xs text-[#F4ECDC] backdrop-blur-[2px]"
          >
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              {liveYachtRoom && (
                <span className="inline-flex items-center gap-1.5 rounded bg-[#C89B54]/20 px-2 py-0.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#F0CE84]">
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${
                      liveYachtRoom.status === 'active'
                        ? 'bg-[#6ED99B]'
                        : liveYachtRoom.status === 'lobby'
                          ? 'bg-[#E6C580]'
                          : 'bg-[#A8B8AF]'
                    }`}
                  />
                  Live · {liveYachtRoom.roomCode}
                </span>
              )}
              {liveYachtRoom && (
                <span className="font-medium text-[#FAF7F0]">
                  {liveYachtRoom.status === 'lobby' ? (
                    `Lobby (${liveYachtRoom.players.length} seated)`
                  ) : liveYachtRoom.status === 'finished' ? (
                    'Match Complete'
                  ) : isMyLiveTurn ? (
                    'Your Turn'
                  ) : activeLivePlayer ? (
                    <>
                      <BidiName name={activeLivePlayer.displayName} />
                      {activeLivePlayer.isBot ? ' (Bot)' : ''}’s Turn
                    </>
                  ) : (
                    'Live Turn'
                  )}
                </span>
              )}
              {liveYachtRoom?.publicState.statusNote && (
                <span className="text-[#C8D4CE] truncate">
                  · {liveYachtRoom.publicState.statusNote}
                </span>
              )}
              {(liveYachtSyncError || liveActionError) && (
                <span role="alert" className="font-medium text-[#F5B096]">
                  {liveActionError ?? liveYachtSyncError}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {onOpenLiveYachtLobby && (
                <button
                  type="button"
                  onClick={onOpenLiveYachtLobby}
                  className="rr-btn-secondary px-2.5 py-1 text-[11px]"
                >
                  <Users className="h-3 w-3 text-[#E6C580]" aria-hidden="true" />
                  <span>{liveYachtRoom?.status === 'lobby' ? 'Open Lobby' : 'Lobby'}</span>
                </button>
              )}
              {onLeaveLiveYachtRoom && liveYachtRoomCode && (
                <button
                  type="button"
                  onClick={onLeaveLiveYachtRoom}
                  className="rr-btn-ghost px-2.5 py-1 text-[11px] text-[#E8C8B8]"
                >
                  <DoorOpen className="h-3 w-3" aria-hidden="true" />
                  <span>Leave</span>
                </button>
              )}
            </div>
          </div>
        )}

        <div
          className={
            isYacht
              ? 'grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_336px] xl:grid-cols-[minmax(0,1fr)_364px] lg:items-start'
              : ''
          }
        >
        <div className="min-w-0">

        {/* Physical Felt Drop Zone */}
        <div
          ref={diceArenaRef}
          role="region"
          aria-label="Interactive dice rolling surface"
          data-testid="dice-arena"
          data-state={isShaking ? 'shaking' : isRolling ? 'rolling' : 'settled'}
          data-material={materialPreset}
          onPointerDown={handleArenaPointerDown}
          onPointerMove={handleArenaPointerMove}
          onPointerUp={handleArenaPointerUp}
          onPointerCancel={handleArenaPointerCancel}
          style={{ backgroundColor: themeConfig.arenaInnerBg }}
          className={`relative h-[320px] sm:h-[372px] lg:h-[404px] w-full scroll-mt-4 cursor-grab active:cursor-grabbing select-none touch-pan-y lg:touch-none overflow-hidden rounded-xl border ${
            isLightSurface
              ? 'border-[#3E2E1D]/34 shadow-[inset_0_6px_22px_rgba(32,24,14,0.18),inset_0_0_0_1px_rgba(44,34,20,0.12)]'
              : 'border-[#C89B54]/42 shadow-[inset_0_10px_34px_rgba(0,0,0,0.58),inset_0_0_0_1px_rgba(0,0,0,0.45)]'
          }`}
        >
          {/* Subtle Deck-Edition Felt Echo Wash */}
          {!isLightSurface && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-[background] duration-500"
              style={{ background: DECK_FELT_ECHO[activeDeckType].glow }}
            />
          )}

          {/* Hand-stitched Saddle Seam & Brass Corner Clasps inside the Rolling Box */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-[8px] rounded-[9px] border border-dashed ${
              isLightSurface ? 'border-[#4A3824]/28' : 'border-[#D8B46C]/22'
            }`}
          />
          <span aria-hidden="true" className="pointer-events-none absolute left-3 top-3 h-2 w-2 rounded-full border border-[#5B3D12] bg-[radial-gradient(circle_at_35%_30%,#F6E2A8,#B9893C_62%,#5C3D12)] shadow-[0_1px_2px_rgba(0,0,0,0.75)]" />
          <span aria-hidden="true" className="pointer-events-none absolute right-3 top-3 h-2 w-2 rounded-full border border-[#5B3D12] bg-[radial-gradient(circle_at_35%_30%,#F6E2A8,#B9893C_62%,#5C3D12)] shadow-[0_1px_2px_rgba(0,0,0,0.75)]" />
          <span aria-hidden="true" className="pointer-events-none absolute bottom-3 left-3 h-2 w-2 rounded-full border border-[#5B3D12] bg-[radial-gradient(circle_at_35%_30%,#F6E2A8,#B9893C_62%,#5C3D12)] shadow-[0_1px_2px_rgba(0,0,0,0.75)]" />
          <span aria-hidden="true" className="pointer-events-none absolute bottom-3 right-3 h-2 w-2 rounded-full border border-[#5B3D12] bg-[radial-gradient(circle_at_35%_30%,#F6E2A8,#B9893C_62%,#5C3D12)] shadow-[0_1px_2px_rgba(0,0,0,0.75)]" />

          {/* Blind-Debossed Interlocking RR Maker's Seal in the Felt Center */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            <RRMonogramMark
              variant="emboss"
              className={`h-[124px] w-[124px] sm:h-[148px] sm:w-[148px] transition-opacity duration-300 ${
                activeDice.length === 0 ? 'opacity-95' : isShaking ? 'opacity-45' : 'opacity-82'
              }`}
            />
          </div>

          {/* Calm low-contrast settled tally mark (replaces any leftover deck label) */}
          {activeDice.length > 0 && (isYacht || rollCount > 0) && (
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute right-6 bottom-3.5 rounded border border-[#E6C580]/22 bg-black/32 px-2.5 py-0.5 font-mono text-[11px] tracking-[0.12em] text-[#E6C580]/85 tabular-nums backdrop-blur-[2px] transition-opacity duration-200 ${
                isShaking || isRolling ? 'opacity-0' : 'opacity-100'
              }`}
            >
              {isYacht
                ? shownRollsUsed === 0
                  ? 'Roll 1 of 3'
                  : `5d6 · ${summary.finalTotal}`
                : `Tally ${summary.finalTotal}`}
            </div>
          )}

          {/* Subtle Brass Leather Cup Ring when Shaking + Glint Dust Motes on Energetic Shakes */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dashed border-[#C89B54]/60 bg-[#241A15]/45 transition-[opacity,transform] duration-200 ${
              isShaking ? 'h-48 w-48 opacity-100 scale-100' : 'h-32 w-32 opacity-0 scale-75'
            }`}
          />
          {isShaking && shakeEnergy > 0.35 && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              {CUP_MOTES.map((mote, i) => {
                const rad = (mote.angleDeg * Math.PI) / 180;
                const radius = 84;
                return (
                  <span
                    key={i}
                    className="cup-mote absolute left-1/2 top-1/2 rounded-full bg-[#F5D68E]"
                    style={
                      {
                        width: `${mote.size}px`,
                        height: `${mote.size}px`,
                        marginLeft: `${Math.cos(rad) * radius}px`,
                        marginTop: `${Math.sin(rad) * radius}px`,
                        animationDelay: `${mote.delayMs}ms`,
                        boxShadow: '0 0 6px rgba(245, 214, 142, 0.85)',
                        '--mote-dx': `${mote.dx}px`,
                        '--mote-dy': `${mote.dy}px`,
                      } as React.CSSProperties
                    }
                  />
                );
              })}
            </div>
          )}

          {activeDice.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 px-4 text-center">
              <p className="font-display text-base text-[#E8DFCB]">Tray is empty.</p>
              <p className="text-xs text-[#DCE6E0]">
                Add any combination of dice above or load a preset to start rolling.
              </p>
              <button
                type="button"
                onClick={() => handleApplyPreset([6, 6, 20], '2d6 + d20')}
                className="rounded-lg bg-[#C89B54] px-4 py-2 text-xs font-semibold text-[#111915] hover:bg-[#D7AC67] transition-colors whitespace-nowrap"
              >
                Load 2d6 + d20
              </button>
            </div>
          ) : (
            activeDice.map((die, idx) => {
              // When shaking, unlocked dice gather and rattle rapidly inside the central cup zone
              const rattleAngle = idx * 1.45 + shakeEnergy * 18;
              const rattleRadius = 10 + (idx % 3) * 6;
              const posX = isShaking && !die.held ? 50 + Math.cos(rattleAngle) * rattleRadius : die.x;
              const posY = isShaking && !die.held ? 50 + Math.sin(rattleAngle) * rattleRadius : die.y;

              return (
                <div
                  key={die.id}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 scale-[0.9] sm:scale-[1.08] lg:scale-[1.16] transition-all ${
                    isShaking && !die.held
                      ? 'duration-75 ease-linear'
                      : 'duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]'
                  }`}
                  style={{ left: `${posX}%`, top: `${posY}%` }}
                >
                  <DieVisual
                    die={die}
                    materialPreset={materialPreset}
                    transientValue={tumbleValues[die.id]}
                    isShaking={isShaking}
                    isRolling={isRolling}
                    shakeEnergy={shakeEnergy}
                    rollGeneration={isLiveYacht ? liveRollGen : rollCount}
                    dropped={droppedSet.has(die.id)}
                    unrolled={!isShaking && !isRolling && (isYacht ? shownRollsUsed === 0 : rollCount === 0)}
                    onToggleHold={() => handleToggleHold(die.id)}
                    onReroll={isYacht ? undefined : () => handleRerollSingleDie(die.id)}
                  />
                </div>
              );
            })
          )}

          <ImpactDustLayer motes={castDustMotes} reducedMotion={reducedMotion} />

          {/* Live Shake Energy Caption */}
          {isShaking && (
            <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 font-mono text-xs text-[#F2D59B] tabular-nums">
              Shaking cup · {Math.round(shakeEnergy * 100)}% kinetic energy — release to cast
            </div>
          )}
        </div>

        {/* Bottom Control Strip */}
        {isYacht ? (
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            {/* Roll Counter & Pips */}
            <div className="flex flex-wrap items-center gap-3">
              <div
                data-testid="yacht-roll-counter"
                className="flex items-center gap-2.5"
              >
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  {[1, 2, 3].map((step) => {
                    const spent = shownRollsUsed >= step;
                    const nextUp = !shownYachtCompleted && shownRollsUsed + 1 === step;
                    return (
                      <span
                        key={step}
                        className={`h-2.5 w-2.5 rounded-full border transition-all ${
                          spent
                            ? 'border-[#F4D898] bg-[#D8AC5E] shadow-[0_0_8px_rgba(216,172,94,0.6)]'
                            : nextUp
                              ? 'border-[#E6C580] bg-[#C89B54]/25'
                              : 'border-[#FAF7F0]/25 bg-black/35'
                        }`}
                      />
                    );
                  })}
                </div>
                <span className="font-mono text-xs font-medium text-[#F4E6C8] tabular-nums">
                  {isLiveYacht && liveYachtRoom?.status === 'lobby'
                    ? 'Waiting in Lobby'
                    : shownYachtCompleted
                      ? isLiveYacht
                        ? 'Match Complete'
                        : 'Ledger Complete'
                      : isLiveYacht && !isMyLiveTurn && activeLivePlayer
                        ? `${activeLivePlayer.displayName} · Roll ${Math.min(3, shownRollsUsed + 1)}/3`
                        : shownRollsUsed === 0
                          ? 'Roll 1 of 3'
                          : shownRollsUsed === 1
                            ? 'Roll 1 of 3 cast · 2 left'
                            : shownRollsUsed === 2
                              ? 'Roll 2 of 3 cast · 1 left'
                              : 'Roll 3 of 3 · Score a box'}
                </span>
              </div>

              {yachtHeldCount > 0 && !shownYachtCompleted && (
                <span className="font-mono text-xs text-[#E6C584] tabular-nums">
                  · {yachtHeldCount} held
                </span>
              )}
            </div>

            {/* Yacht Shake & Cast + Inline Cup Energy + Release Holds */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={!yachtCanRoll}
                onPointerDown={() => {
                  if (!yachtCanRoll) return;
                  buttonHoldStartRef.current = performance.now();
                  keyHoldRef.current = true;
                  setIsShaking(true);
                  soundEngine.playDiceRattle(0.45, materialRef.current);
                }}
                onPointerUp={() => {
                  const started = buttonHoldStartRef.current;
                  buttonHoldStartRef.current = null;
                  keyHoldRef.current = false;
                  if (!started) return;
                  const heldMs = performance.now() - started;
                  executeCast(heldMs < 200 ? 0.72 : Math.max(0.45, shakeEnergyRef.current));
                }}
                onPointerLeave={() => {
                  if (buttonHoldStartRef.current !== null) {
                    buttonHoldStartRef.current = null;
                    keyHoldRef.current = false;
                    executeCast(Math.max(0.45, shakeEnergyRef.current));
                  }
                }}
                onClick={(e) => {
                  if (e.detail === 0) {
                    executeCast(0.76);
                  }
                }}
                className="rr-btn-primary px-5 py-2.5 text-sm shadow-sm"
              >
                <Dices className="h-4 w-4 shrink-0" aria-hidden="true" />
                {isLiveYacht && liveYachtRoom?.status === 'lobby'
                  ? 'Lobby Waiting'
                  : isLiveYacht && liveYachtRoom?.status === 'active' && !isMyLiveTurn
                    ? 'Opponent Turn'
                    : shownRollsUsed === 0
                      ? 'Shake & Cast'
                      : shownRollsUsed < 3
                        ? `Cast Roll ${shownRollsUsed + 1}`
                        : 'Choose Box'}
              </button>

              {yachtCanRoll && (
                <div
                  style={{ backgroundColor: themeConfig.controlTrayBg }}
                  className="flex items-center gap-2 rounded-lg border border-[#C89B54]/28 px-2.5 py-1.5"
                >
                  <label
                    htmlFor="dice-shake-slider"
                    className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#D8BE87] whitespace-nowrap"
                  >
                    Cup
                  </label>
                  <input
                    id="dice-shake-slider"
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(shakeEnergy * 100)}
                    onChange={(e) => {
                      const v = Number(e.target.value) / 100;
                      setShakeEnergy(v);
                      setIsShaking(v > 0.05);
                      if (v > 0.1) {
                        soundEngine.playDiceRattle(v, materialRef.current);
                        hapticsEngine.pulseDiceRattle(v);
                      }
                    }}
                    onPointerUp={() => {
                      if (shakeEnergyRef.current > 0.1) {
                        executeCast(shakeEnergyRef.current);
                      }
                    }}
                    onKeyUp={(e) => {
                      if ((e.key === 'Enter' || e.key === ' ') && shakeEnergyRef.current > 0.1) {
                        executeCast(shakeEnergyRef.current);
                      }
                    }}
                    aria-label="Manual Cup Shake Energy"
                    aria-valuetext={`${Math.round(shakeEnergy * 100)} percent shake energy. Release to cast dice.`}
                    className="tactile-slider-compact w-20 sm:w-24"
                  />
                  <span className="w-8 text-right font-mono text-[11px] tabular-nums text-[#E2BC72]">
                    {Math.round(shakeEnergy * 100)}%
                  </span>
                </div>
              )}

              {yachtHeldCount > 0 && !shownYachtCompleted && (!isLiveYacht || isMyLiveTurn) && (
                <button
                  type="button"
                  onClick={handleReleaseAllHolds}
                  className="rr-btn-secondary px-3 py-2 text-xs"
                >
                  <Unlock className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                  Release Holds
                </button>
              )}
            </div>
          </div>
        ) : (
        <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Clean Unboxed Total & RPG Rule/Modifier Controls */}
          <div className="flex flex-col gap-2.5">
            <div data-testid="dice-total-summary" className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <div className="flex items-baseline gap-2">
                <span className="text-xs font-medium text-[#DCE6E0]">Total</span>
                <span className="font-mono text-3xl font-semibold text-[#FAF7F0] tabular-nums">
                  {rollCount === 0 ? '—' : summary.finalTotal}
                </span>
                {rollCount > 0 && (summary.modifier !== 0 || summary.droppedIds.length > 0) && summary.count > 0 && (
                  <span className="font-mono text-xs text-[#E8C882] tabular-nums">
                    ({summary.keptTotal}
                    {summary.modifier > 0 ? ` + ${summary.modifier}` : summary.modifier < 0 ? ` − ${Math.abs(summary.modifier)}` : ''}
                    )
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#DCE6E0] tabular-nums">
                <span>{summary.notation}</span>
                {rollCount > 0 && summary.count > 0 && (
                  <>
                    <span aria-hidden="true" className="text-[#C89B54]/60">·</span>
                    <span>High {summary.highest}</span>
                    <span aria-hidden="true" className="text-[#C89B54]/60">·</span>
                    <span>Low {summary.lowest}</span>
                  </>
                )}
                {summary.droppedIds.length > 0 && (
                  <>
                    <span aria-hidden="true" className="text-[#C89B54]/60">·</span>
                    <span>{summary.droppedIds.length} dropped</span>
                  </>
                )}
                {summary.heldCount > 0 && (
                  <>
                    <span aria-hidden="true" className="text-[#C89B54]/60">·</span>
                    <span className="text-[#E6C584]">{summary.heldCount} held</span>
                  </>
                )}
                <span aria-hidden="true" className="text-[#C89B54]/60">·</span>
                <span>
                  {rollCount} {rollCount === 1 ? 'roll' : 'rolls'}
                </span>
              </div>
            </div>

            {/* Quiet RPG Roll Rule & Modifier Strip */}
            <div className="flex flex-wrap items-center gap-3">
              <div
                role="group"
                aria-label="Dice scoring rule"
                style={{ backgroundColor: themeConfig.controlTrayBg }}
                className="rr-seg gap-0.5"
              >
                {ROLL_RULES.map((opt) => {
                  const active = rollRule === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      title={opt.title}
                      aria-pressed={active}
                      data-active={active ? 'true' : 'false'}
                      onClick={(e) => {
                        if (e.detail > 0) e.currentTarget.blur();
                        setRollRule(opt.id);
                      }}
                      className="rr-seg-item px-2.5 py-1 text-[11px] font-medium shrink-0"
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <div
                style={{ backgroundColor: themeConfig.controlTrayBg }}
                className="inline-flex items-center gap-1 rounded-lg border border-[#FAF7F0]/14 px-1 py-0.5"
                aria-label="Roll modifier"
              >
                <span className="pl-1.5 pr-1 text-[11px] text-[#DCE6E0]">Mod</span>
                <button
                  type="button"
                  aria-label="Decrease roll modifier"
                  onClick={() => setModifier((m) => clampDiceModifier(m - 1))}
                  className="flex h-6 w-6 items-center justify-center rounded text-[#DCE6E0] hover:bg-[#FAF7F0]/12 hover:text-[#FAF7F0] transition-colors"
                >
                  <Minus className="h-3 w-3" aria-hidden="true" />
                </button>
                <span
                  data-testid="dice-modifier-value"
                  className="min-w-[2.25rem] text-center font-mono text-xs font-semibold text-[#F2D59B] tabular-nums"
                >
                  {modifier > 0 ? `+${modifier}` : modifier}
                </span>
                <button
                  type="button"
                  aria-label="Increase roll modifier"
                  onClick={() => setModifier((m) => clampDiceModifier(m + 1))}
                  className="flex h-6 w-6 items-center justify-center rounded text-[#DCE6E0] hover:bg-[#FAF7F0]/12 hover:text-[#FAF7F0] transition-colors"
                >
                  <Plus className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Primary Shake & Cast Buttons + Compact Inline Cup Shake Energy Meter */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={dice.length === 0}
              onPointerDown={() => {
                if (dice.length === 0) return;
                buttonHoldStartRef.current = performance.now();
                keyHoldRef.current = true;
                setIsShaking(true);
                soundEngine.playDiceRattle(0.45, materialRef.current);
              }}
              onPointerUp={() => {
                const started = buttonHoldStartRef.current;
                buttonHoldStartRef.current = null;
                keyHoldRef.current = false;
                if (!started) return;
                const heldMs = performance.now() - started;
                executeCast(heldMs < 200 ? 0.72 : Math.max(0.45, shakeEnergyRef.current));
              }}
              onPointerLeave={() => {
                if (buttonHoldStartRef.current !== null) {
                  buttonHoldStartRef.current = null;
                  keyHoldRef.current = false;
                  executeCast(Math.max(0.45, shakeEnergyRef.current));
                }
              }}
              onClick={(e) => {
                // Keyboard Enter/Space activation on focused button casts cleanly
                if (e.detail === 0) {
                  executeCast(0.76);
                }
              }}
              className="rr-btn-primary px-5 py-2.5 text-sm shadow-sm"
            >
              <Dices className="h-4 w-4 shrink-0" aria-hidden="true" />
              Shake &amp; Cast
            </button>

            {/* Sleek Inline Cup Shake Energy Meter */}
            {dice.length > 0 && (
              <div
                style={{ backgroundColor: themeConfig.controlTrayBg }}
                className="flex items-center gap-2 rounded-lg border border-[#C89B54]/28 px-2.5 py-1.5"
              >
                <label
                  htmlFor="dice-shake-slider"
                  className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#D8BE87] whitespace-nowrap"
                >
                  Cup
                </label>
                <input
                  id="dice-shake-slider"
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(shakeEnergy * 100)}
                  onChange={(e) => {
                    const v = Number(e.target.value) / 100;
                    setShakeEnergy(v);
                    setIsShaking(v > 0.05);
                    if (v > 0.1) {
                      soundEngine.playDiceRattle(v, materialRef.current);
                      hapticsEngine.pulseDiceRattle(v);
                    }
                  }}
                  onPointerUp={() => {
                    if (shakeEnergyRef.current > 0.1) {
                      executeCast(shakeEnergyRef.current);
                    }
                  }}
                  onKeyUp={(e) => {
                    if ((e.key === 'Enter' || e.key === ' ') && shakeEnergyRef.current > 0.1) {
                      executeCast(shakeEnergyRef.current);
                    }
                  }}
                  aria-label="Manual Cup Shake Energy"
                  aria-valuetext={`${Math.round(shakeEnergy * 100)} percent shake energy. Release to cast dice.`}
                  className="tactile-slider-compact w-20 sm:w-24"
                />
                <span className="w-8 text-right font-mono text-[11px] tabular-nums text-[#E2BC72]">
                  {Math.round(shakeEnergy * 100)}%
                </span>
              </div>
            )}

            {summary.heldCount > 0 && (
              <button
                type="button"
                onClick={handleReleaseAllHolds}
                className="rr-btn-secondary px-3.5 py-2.5 text-xs"
              >
                <Unlock className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                Release Holds
              </button>
            )}

            <button
              type="button"
              onClick={handleRemoveLastDie}
              disabled={dice.length === 0}
              className="rr-btn-ghost px-3 py-2.5 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Remove Last
            </button>

            <button
              type="button"
              onClick={handleClearTray}
              disabled={dice.length === 0}
              className="rr-btn-ghost px-3 py-2.5 text-xs"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Clear
            </button>

            {undoClear && dice.length === 0 && (
              <div
                role="status"
                aria-live="polite"
                className="inline-flex items-center gap-2.5 rounded-lg border border-[#C89B54]/45 bg-[#0A120E]/78 px-3 py-2 text-xs text-[#EFE6D2] backdrop-blur-md"
              >
                <span className="tabular-nums">
                  Cleared {undoClear.length} {undoClear.length === 1 ? 'die' : 'dice'}
                </span>
                <span aria-hidden="true" className="h-3 w-px bg-[#C89B54]/35" />
                <button
                  type="button"
                  onClick={handleUndoClear}
                  className="rr-link text-xs font-semibold whitespace-nowrap"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  Undo
                </button>
              </div>
            )}
          </div>
        </div>
        )}
          </div>

          {isYacht && (
            <div ref={yachtLedgerAnchorRef} className="scroll-mt-4">
              <YachtLedger
                state={shownYachtState}
                diceValues={yachtDiceValues}
                isRollingOrShaking={isRolling || isShaking}
                highScores={yachtHighScores}
                isNewBest={isLiveYacht ? false : isNewYachtBest}
                lastUndo={
                  !isLiveYacht && yachtUndo
                    ? { label: yachtUndo.label, points: yachtUndo.points }
                    : null
                }
                onUndoLastScore={isLiveYacht ? undefined : handleUndoYachtCommit}
                onCommitCategory={handleCommitYachtCategory}
                onSwitchRuleset={(nextRuleset) => handleNewYachtLedger(nextRuleset)}
                onNewLedger={() => handleNewYachtLedger()}
                liveContext={
                  isLiveYacht && liveYachtRoom
                    ? {
                        roomCode: liveYachtRoom.roomCode,
                        status: liveYachtRoom.status,
                        standings: liveStandings,
                        myPlayerId: myLivePlayer?.id ?? null,
                        activePlayerId: activeLivePlayer?.id ?? null,
                        viewedPlayerId: effectiveViewedLivePlayerId,
                        onSelectViewedPlayer: setViewedLivePlayerId,
                        isMyTurn: isMyLiveTurn,
                        statusNote: liveYachtRoom.publicState.statusNote,
                        winnerNames: liveStandings
                          .filter((s) => s.isWinner)
                          .map((s) => s.player.displayName),
                        onOpenLiveLobby: onOpenLiveYachtLobby,
                        onLeaveLiveRoom: onLeaveLiveYachtRoom,
                      }
                    : undefined
                }
              />
            </div>
          )}
        </div>
      </TableFrame>

      {/* Mobile-only sticky quick-jump pill between the 5 dice and the Yacht Ledger */}
      {isActive && isYacht && (
        <button
          type="button"
          data-testid="yacht-mobile-jump-btn"
          onClick={() => {
            const target = isViewingLedger ? diceArenaRef.current : yachtLedgerAnchorRef.current;
            target?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
          }}
          className="fixed right-4 bottom-4 z-30 inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#C89B54]/75 bg-[#1B140E]/92 px-4 py-2 text-xs font-semibold text-[#F6E8CA] shadow-[0_10px_26px_rgba(0,0,0,0.62)] backdrop-blur-md transition-colors hover:border-[#F0CE84] hover:bg-[#291E15] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D2E22] lg:hidden"
        >
          {isViewingLedger ? (
            <>
              <ChevronUp className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
              <span>Back to Dice</span>
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
              <span>Jump to Ledger</span>
            </>
          )}
        </button>
      )}
    </div>
  );
};
