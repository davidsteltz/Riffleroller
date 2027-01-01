import React, { Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, ChevronDown, ChevronLeft, ChevronRight, Eye, Layers, RotateCcw, Scissors, ScrollText, Shuffle, Sparkles } from 'lucide-react';
import {
  countJokers,
  createDeck,
  getDeckDefinition,
  getMaxJokersForDeck,
  insertCardsIntoDeck,
  isTarotDeck,
  resolvePublicDeckType,
  syncJokerCount,
  type CardReturnPosition,
  type DeckType,
  type PlayingCard,
} from '../engine/decks';
import {
  advanceDualThumbRiffle,
  applyOverhandPass,
  bridgePartialManualRiffle,
  buildRifflePlan,
  computeWashScatterLayout,
  createManualRiffleSession,
  createOverhandSession,
  cutDeckAtIndex,
  estimateDeckDisorder,
  evaluateRiffleEvenness,
  finishManualRiffle,
  finishOverhandSession,
  stepManualRiffleBalanced,
  stepManualRiffleSide,
  stripOverhandPacket,
  swapWashIndices,
  washShuffle,
  type ManualRiffleSession,
  type OverhandSession,
  type RifflePlan,
  type ShuffleStyle,
  type WashCardPose,
} from '../engine/shuffleEngine';
import { computeFanRowLayout, partitionFanRows } from '../engine/fanLayout';
import { computeRiffleKinematics } from '../engine/riffleKinematics';
import {
  resolveDropdownPlacement,
  type DropdownPlacementResult,
} from '../engine/dropdownPlacement';
import { soundEngine } from '../engine/soundEngine';
import { hapticsEngine } from '../engine/hapticsEngine';
import {
  computeCardLandingJitter,
  createImpactDustMotes,
  getCardDealTiming,
  type ImpactDustMote,
} from '../engine/tactileEffects';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { getTarotCardReading } from '../engine/tarotMeanings';
import { resolveCardTableFolioGameId } from '../engine/rulesFolio';
import { RulesFolio } from './RulesFolio';
import { loadCardSession, saveCardSession } from '../engine/sessionStorage';
import { TABLE_THEMES, type TableThemeId } from '../engine/tableThemes';
import type { GamepadAnalogFrame } from '../hooks/useGamepadInput';
import { CardBackArt, InteractiveCard } from './CardVisual';
import { DeckBackHudPill } from './DeckBackSwitcher';
import type { CardBackId } from '../engine/cardBacks';
import { getCardFormat } from '../engine/cardFormat';
import { DeckPersonaName } from './DeckTitle';
import { ImpactDustLayer } from './ImpactDustLayer';
import { TableFrame } from './TableFrame';
import { TablePlatePeekModal } from './TablePlatePeekModal';
import { useTableContextMenu } from './TableContextMenu';
import { DeckExamineFolio } from './DeckExamineFolio';
import { lazyWithRetry } from '../engine/lazyWithRetry';
const BroadsidePressModal = lazyWithRetry(() =>
  import('./BroadsidePressModal').then((m) => ({ default: m.BroadsidePressModal }))
);
import {
  LedgerNotesDrawer,
  loadLedgerNotes,
  saveLedgerNotes,
  type LedgerNoteEntry,
} from './LedgerNotesDrawer';
import {
  PARLOR_NOTES_SYNC_EVENT,
  PARLOR_SPREADS_SYNC_EVENT,
  readLocalSpreadTemplates,
  syncNotesToCloud,
  syncSpreadsToCloud,
  writeLocalSpreadTemplates,
} from '../engine/parlorSync';
import {
  MAX_SAVED_SPREADS,
  MAX_SPREAD_LABEL_LENGTH,
  MAX_SPREAD_NAME_LENGTH,
  PATTERN_SPREAD_LIST,
  TAROT_SPREADS,
  getDefaultLabelsForSpread,
  isPatternSpreadId,
  resolveSpreadLabels,
  type PatternSpreadId,
  type SavedSpreadTemplate,
  type SpreadLayout,
} from '../engine/tarotSpreads';
import { TarotSpreadCanvas } from './TarotSpreadCanvas';
import { getCardLore } from '../data/lore';
import {
  RELATIONSHIP_CATEGORY_LABELS,
  findActiveTablePairings,
} from '../data/relationships';

const WASH_SCATTER_CARDS: Array<{ x1: number; y1: number; r1: number; x2: number; y2: number; r2: number; delayMs: number }> = [
  { x1: -72, y1: -32, r1: -28, x2: 52, y2: 26, r2: 34, delayMs: 0 },
  { x1: 68, y1: -26, r1: 24, x2: -60, y2: 22, r2: -22, delayMs: 25 },
  { x1: -48, y1: 30, r1: 18, x2: 72, y2: -20, r2: -35, delayMs: 45 },
  { x1: 44, y1: 34, r1: -20, x2: -54, y2: -32, r2: 28, delayMs: 15 },
  { x1: -86, y1: 6, r1: -40, x2: 32, y2: -38, r2: 18, delayMs: 60 },
  { x1: 82, y1: -4, r1: 36, x2: -36, y2: 36, r2: -26, delayMs: 35 },
  { x1: 8, y1: -42, r1: 12, x2: -14, y2: 38, r2: -14, delayMs: 50 },
  { x1: -12, y1: 42, r1: -16, x2: 18, y2: -36, r2: 22, delayMs: 10 },
];



interface DrawnCardItem {
  card: PlayingCard;
  faceUp: boolean;
  drawnAt: number;
  dealOrder: number;
}

interface CardTableProps {
  isActive: boolean;
  parlorUid?: string | null;
  tableTheme: TableThemeId;
  tarotReversals: boolean;
  gamepadFrameRef: React.MutableRefObject<GamepadAnalogFrame>;
  controllerName: string | null;
  initialTableMode?: 'shuffle' | 'examine';
  initialDeckType?: DeckType;
  examineSignal?: number;
  deckSwitchRequest?: { deckType: DeckType; nonce: number } | null;
  activeCardBack?: CardBackId;
  deckBackOpen?: boolean;
  onOpenDeckBackSwitcher?: (tab?: 'decks' | 'backs') => void;
  onTableModeChange?: (tableMode: 'shuffle' | 'examine') => void;
  onDeckTypeChange?: (deckType: DeckType) => void;
  onOpenGolf?: () => void;
  onOpenEuchre?: () => void;
  onOpenTruco?: () => void;
  onOpenControls?: () => void;
  onLogEvent: (category: 'Card Draw' | 'Deck Shuffle', summary: string, detail: string) => void;
  registerParlorDrawers?: (handlers: { openNotes: () => void; openChapbook: () => void }) => void;
  onNotesCountChange?: (count: number) => void;
  onChapbookCountChange?: (count: number) => void;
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

type RifflePhase = 'idle' | 'splitting' | 'cascading' | 'bridging' | 'overhand' | 'cutting' | 'washing';

export const CardTable: React.FC<CardTableProps> = ({
  isActive,
  parlorUid,
  tableTheme,
  tarotReversals,
  gamepadFrameRef,
  controllerName,
  initialTableMode = 'shuffle',
  initialDeckType,
  examineSignal,
  deckSwitchRequest = null,
  activeCardBack = 'standard',
  deckBackOpen = false,
  onOpenDeckBackSwitcher,
  onTableModeChange,
  onDeckTypeChange,
  onOpenGolf,
  onOpenEuchre,
  onOpenTruco,
  onOpenControls,
  onLogEvent,
  registerParlorDrawers,
  onNotesCountChange,
  onChapbookCountChange,
  registerGamepadActions,
}) => {
  const initialCardSessionRef = useRef<ReturnType<typeof loadCardSession> | undefined>(undefined);
  if (initialCardSessionRef.current === undefined) {
    initialCardSessionRef.current = loadCardSession();
  }
  const rawInitialCardSession = initialCardSessionRef.current;
  const initialCardSession =
    rawInitialCardSession &&
    resolvePublicDeckType(rawInitialCardSession.deckType) === rawInitialCardSession.deckType
      ? rawInitialCardSession
      : null;

  const [tableMode, setTableMode] = useState<'shuffle' | 'examine'>(
    initialTableMode ?? 'shuffle'
  );

  const effectiveInitialDeckType: DeckType =
    initialDeckType ?? initialCardSession?.deckType ?? 'standard';
  const matchingInitialSession =
    initialCardSession && initialCardSession.deckType === effectiveInitialDeckType
      ? initialCardSession
      : null;

  const [deckType, setDeckType] = useState<DeckType>(effectiveInitialDeckType);
  const [canonicalDeck, setCanonicalDeck] = useState<PlayingCard[]>(() =>
    matchingInitialSession
      ? matchingInitialSession.canonicalDeck
      : createDeck(effectiveInitialDeckType)
  );
  const [deck, setDeck] = useState<PlayingCard[]>(() =>
    matchingInitialSession
      ? matchingInitialSession.deck
      : createDeck(effectiveInitialDeckType)
  );
  const [drawn, setDrawn] = useState<DrawnCardItem[]>(() =>
    matchingInitialSession ? matchingInitialSession.drawn : []
  );
  const [selectedCardId, setSelectedCardId] = useState<string | null>(() =>
    matchingInitialSession?.drawn[0]?.card.id ?? null
  );
  const [hoveredCardId, setHoveredCardId] = useState<string | null>(null);
  const [lastMarkedCardId, setLastMarkedCardId] = useState<string | null>(null);
  const [spreadLayout, setSpreadLayout] = useState<SpreadLayout>(
    () => initialCardSession?.spreadLayout ?? 'fan'
  );
  const [shuffleStyle, setShuffleStyle] = useState<ShuffleStyle>(
    () => initialCardSession?.shuffleStyle ?? 'riffle'
  );
  const [shuffleCount, setShuffleCount] = useState(() => initialCardSession?.shuffleCount ?? 0);
  const [announcement, setAnnouncement] = useState('Card table ready.');
  const reducedMotion = usePrefersReducedMotion();
  const [spreadDustMotes, setSpreadDustMotes] = useState<ImpactDustMote[]>([]);
  const [peekCard, setPeekCard] = useState<PlayingCard | null>(null);
  const [broadsideOpen, setBroadsideOpen] = useState(false);
  const [broadsideInitialView, setBroadsideInitialView] = useState<'proof' | 'chapbook'>('proof');
  const [notesOpen, setNotesOpen] = useState(false);
  const [rulesFolioOpen, setRulesFolioOpen] = useState(false);
  const [ledgerNotes, setLedgerNotes] = useState<LedgerNoteEntry[]>(() => loadLedgerNotes());
  const [activeTieIndex, setActiveTieIndex] = useState(0);
  const [tableTiesCollapsed, setTableTiesCollapsed] = useState(true);
  const [spreadMenuOpen, setSpreadMenuOpen] = useState(false);
  const spreadMenuRef = useRef<HTMLDivElement | null>(null);
  const [spreadMenuPlacement, setSpreadMenuPlacement] = useState<DropdownPlacementResult>({
    align: 'right',
    shiftX: 0,
  });
  const [returnMenuOpen, setReturnMenuOpen] = useState(false);
  const returnMenuRef = useRef<HTMLDivElement | null>(null);
  const [returnMenuPlacement, setReturnMenuPlacement] = useState<DropdownPlacementResult>({
    align: 'right',
    shiftX: 0,
  });
  const [customLabelsBySpread, setCustomLabelsBySpread] = useState<
    Partial<Record<PatternSpreadId, string[]>>
  >({});
  const [savedSpreads, setSavedSpreads] = useState<SavedSpreadTemplate[]>(() =>
    readLocalSpreadTemplates()
  );
  const [activeSpreadTemplateId, setActiveSpreadTemplateId] = useState<string | null>(null);

  useEffect(() => {
    const handleSpreadsSync = () => {
      setSavedSpreads(readLocalSpreadTemplates());
    };
    window.addEventListener(PARLOR_SPREADS_SYNC_EVENT, handleSpreadsSync);
    return () => window.removeEventListener(PARLOR_SPREADS_SYNC_EVENT, handleSpreadsSync);
  }, []);

  useEffect(() => {
    if (!spreadMenuOpen) return;
    const updatePlacement = () => {
      const anchor = spreadMenuRef.current;
      if (!anchor) return;
      const rect = anchor.getBoundingClientRect();
      const menuWidth = Math.min(264, window.innerWidth - 24);
      setSpreadMenuPlacement(
        resolveDropdownPlacement({
          anchorLeft: rect.left,
          anchorRight: rect.right,
          menuWidth,
          boundLeft: 0,
          boundRight: window.innerWidth,
          padding: 12,
        })
      );
    };
    updatePlacement();
    const handleOutside = (e: MouseEvent) => {
      if (spreadMenuRef.current && !spreadMenuRef.current.contains(e.target as Node)) {
        setSpreadMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSpreadMenuOpen(false);
    };
    window.addEventListener('resize', updatePlacement);
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('resize', updatePlacement);
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [spreadMenuOpen]);

  useEffect(() => {
    if (!returnMenuOpen) return;
    const updatePlacement = () => {
      const anchor = returnMenuRef.current;
      if (!anchor) return;
      const rect = anchor.getBoundingClientRect();
      const menuWidth = Math.min(204, window.innerWidth - 24);
      setReturnMenuPlacement(
        resolveDropdownPlacement({
          anchorLeft: rect.left,
          anchorRight: rect.right,
          menuWidth,
          boundLeft: 0,
          boundRight: window.innerWidth,
          padding: 12,
        })
      );
    };
    updatePlacement();
    const handleOutside = (e: MouseEvent) => {
      if (returnMenuRef.current && !returnMenuRef.current.contains(e.target as Node)) {
        setReturnMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setReturnMenuOpen(false);
    };
    window.addEventListener('resize', updatePlacement);
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('resize', updatePlacement);
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [returnMenuOpen]);

  const persistSavedSpreads = useCallback(
    (next: SavedSpreadTemplate[]) => {
      setSavedSpreads(next);
      writeLocalSpreadTemplates(next);
      if (parlorUid) {
        void syncSpreadsToCloud(parlorUid, next).catch((err) =>
          console.warn('Unable to sync spread presets:', err)
        );
      }
    },
    [parlorUid]
  );

  const handleChangeSpreadLabel = useCallback(
    (index: number, value: string) => {
      if (!isPatternSpreadId(spreadLayout)) return;
      const clipped = value.slice(0, MAX_SPREAD_LABEL_LENGTH);
      setActiveSpreadTemplateId(null);
      setCustomLabelsBySpread((prev) => {
        const base = prev[spreadLayout]
          ? [...prev[spreadLayout]!]
          : getDefaultLabelsForSpread(spreadLayout, deckType);
        base[index] = clipped;
        return { ...prev, [spreadLayout]: base };
      });
    },
    [deckType, spreadLayout]
  );

  const handleResetSpreadLabels = useCallback(() => {
    if (!isPatternSpreadId(spreadLayout)) return;
    setActiveSpreadTemplateId(null);
    setCustomLabelsBySpread((prev) => {
      const next = { ...prev };
      delete next[spreadLayout];
      return next;
    });
  }, [spreadLayout]);

  const handleSaveSpreadTemplate = useCallback(
    (rawName: string) => {
      if (!isPatternSpreadId(spreadLayout)) return;
      const cleanedName = rawName.replace(/\s+/g, ' ').trim().slice(0, MAX_SPREAD_NAME_LENGTH);
      if (!cleanedName) return;
      const labels = resolveSpreadLabels(spreadLayout, customLabelsBySpread[spreadLayout], deckType);
      const id = `tpl-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
      const entry: SavedSpreadTemplate = {
        id,
        name: cleanedName,
        baseSpreadId: spreadLayout,
        labels,
        updatedAt: new Date().toISOString(),
      };
      const next = [entry, ...savedSpreads].slice(0, MAX_SAVED_SPREADS);
      persistSavedSpreads(next);
      setActiveSpreadTemplateId(id);
      setAnnouncement(`Saved spread preset "${cleanedName}".`);
    },
    [customLabelsBySpread, deckType, persistSavedSpreads, savedSpreads, spreadLayout]
  );

  const handleApplySpreadTemplate = useCallback((template: SavedSpreadTemplate) => {
    setSpreadLayout(template.baseSpreadId);
    setCustomLabelsBySpread((prev) => ({
      ...prev,
      [template.baseSpreadId]: [...template.labels],
    }));
    setActiveSpreadTemplateId(template.id);
    setSpreadMenuOpen(false);
    setAnnouncement(`Applied spread preset "${template.name}".`);
  }, []);

  const handleDeleteSpreadTemplate = useCallback(
    (templateId: string) => {
      const next = savedSpreads.filter((t) => t.id !== templateId);
      persistSavedSpreads(next);
      if (activeSpreadTemplateId === templateId) {
        setActiveSpreadTemplateId(null);
      }
    },
    [activeSpreadTemplateId, persistSavedSpreads, savedSpreads]
  );

  const handleSaveLedgerNotes = useCallback(
    (next: LedgerNoteEntry[]) => {
      setLedgerNotes(next);
      saveLedgerNotes(next);
      onNotesCountChange?.(next.length);
      if (parlorUid) {
        void syncNotesToCloud(parlorUid, next).catch((err) =>
          console.warn('Unable to sync ledger notes:', err)
        );
      }
    },
    [onNotesCountChange, parlorUid]
  );

  useEffect(() => {
    const handleSync = () => {
      const reloaded = loadLedgerNotes();
      setLedgerNotes(reloaded);
      onNotesCountChange?.(reloaded.length);
    };
    window.addEventListener(PARLOR_NOTES_SYNC_EVENT, handleSync);
    return () => window.removeEventListener(PARLOR_NOTES_SYNC_EVENT, handleSync);
  }, [onNotesCountChange]);

  useEffect(() => {
    onNotesCountChange?.(ledgerNotes.length);
  }, [ledgerNotes.length, onNotesCountChange]);

  useEffect(() => {
    registerParlorDrawers?.({
      openNotes: () => setNotesOpen(true),
      openChapbook: () => {
        setBroadsideInitialView('chapbook');
        setBroadsideOpen(true);
      },
    });
  }, [registerParlorDrawers]);

  const activeTableTies = useMemo(() => findActiveTablePairings(drawn), [drawn]);
  const linkedTieCounts = useMemo(() => {
    const counts = new Map<string, number>();
    const bump = (id: string) => counts.set(id, (counts.get(id) ?? 0) + 1);
    for (const pair of activeTableTies.pairings) {
      bump(pair.cardA.id);
      bump(pair.cardB.id);
    }
    for (const note of activeTableTies.jokerNotes) {
      bump(note.joker.id);
      bump(note.courtCard.id);
    }
    return counts;
  }, [activeTableTies]);
  const faceUpCards = useMemo(
    () => drawn.filter((item) => item.faceUp).map((item) => item.card),
    [drawn]
  );
  const faceUpCardIds = useMemo(
    () => new Set(faceUpCards.map((c) => c.id)),
    [faceUpCards]
  );
  const archiveLookup = useMemo(() => {
    const map = new Map<string, PlayingCard>();
    for (const c of canonicalDeck) map.set(c.id, c);
    for (const c of deck) map.set(c.id, c);
    for (const item of drawn) map.set(item.card.id, item.card);
    return map;
  }, [canonicalDeck, deck, drawn]);

  useEffect(() => {
    if (activeTableTies.totalCount === 0) {
      setActiveTieIndex(0);
    } else if (activeTieIndex >= activeTableTies.totalCount) {
      setActiveTieIndex(0);
    }
  }, [activeTableTies.totalCount, activeTieIndex]);

  // Sync deck stock acoustic patina whenever deck edition changes
  useEffect(() => {
    soundEngine.setDeckStock(
      deckType === 'tarot' || deckType === 'thoth' || deckType === 'venetia'
        ? 'tarot'
        : deckType === 'euchre' || deckType === 'adirondack' || deckType === 'providence'
          ? 'euchre'
          : deckType === 'spanish' || deckType === 'tarija' || deckType === 'mizan'
            ? 'spanish'
            : 'standard'
    );
  }, [deckType]);

  // Sync restored deck type upward once on mount only when caller did not provide initialDeckType
  useEffect(() => {
    if (initialDeckType === undefined && initialCardSession?.deckType) {
      onDeckTypeChange?.(initialCardSession.deckType);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    saveCardSession({
      deckType,
      canonicalDeck,
      deck,
      drawn,
      spreadLayout,
      shuffleStyle,
      shuffleCount,
    });
  }, [deckType, canonicalDeck, deck, drawn, spreadLayout, shuffleStyle, shuffleCount]);

  // Tactile shuffle visual state
  const [phase, setPhase] = useState<RifflePhase>('idle');
  const [splitProgress, setSplitProgress] = useState(0); // 0..1
  const [splitRatio, setSplitRatio] = useState(0.5); // 0.25..0.75
  const [cascadeProgress, setCascadeProgress] = useState(0); // 0..1
  const [bridgeProgress, setBridgeProgress] = useState(0); // 0..1 during bow-up bridge waterfall
  const [manualSession, setManualSession] = useState<ManualRiffleSession | null>(null);
  const [overhandSession, setOverhandSession] = useState<OverhandSession | null>(null);
  const [overhandStripAnim, setOverhandStripAnim] = useState(false);
  const [manualWashActive, setManualWashActive] = useState(false);
  const [washPoses, setWashPoses] = useState<WashCardPose[]>([]);
  const [markedIds, setMarkedIds] = useState<Set<string>>(() => new Set());
  const [fanWidth, setFanWidth] = useState(960);
  const [cutIndex, setCutIndex] = useState(26);
  const [overhandShift, setOverhandShift] = useState(0); // 0..1
  const [activeLeaves, setActiveLeaves] = useState<Array<{ id: number; side: 'left' | 'right'; index: number }>>([]);
  const [undoReturn, setUndoReturn] = useState<{
    deck: PlayingCard[];
    drawn: DrawnCardItem[];
    selectedCardId: string | null;
    markedIds: string[];
  } | null>(null);
  const undoReturnTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (undoReturnTimerRef.current !== null) {
        window.clearTimeout(undoReturnTimerRef.current);
      }
    };
  }, []);

  // Refs for low-latency interaction without stale closures
  const deckRef = useRef(deck);
  deckRef.current = deck;
  const drawnRef = useRef(drawn);
  drawnRef.current = drawn;
  const deckTypeRef = useRef(deckType);
  deckTypeRef.current = deckType;
  const shuffleStyleRef = useRef(shuffleStyle);
  shuffleStyleRef.current = shuffleStyle;
  const tarotReversalsRef = useRef(tarotReversals);
  tarotReversalsRef.current = tarotReversals;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const splitRef = useRef(splitProgress);
  splitRef.current = splitProgress;
  const splitRatioRef = useRef(splitRatio);
  splitRatioRef.current = splitRatio;
  const manualSessionRef = useRef<ManualRiffleSession | null>(manualSession);
  manualSessionRef.current = manualSession;
  const overhandSessionRef = useRef<OverhandSession | null>(overhandSession);
  overhandSessionRef.current = overhandSession;
  const manualWashActiveRef = useRef(manualWashActive);
  manualWashActiveRef.current = manualWashActive;
  const washPosesRef = useRef<WashCardPose[]>(washPoses);
  washPosesRef.current = washPoses;
  const washZCounterRef = useRef(40);
  const washSwapCountRef = useRef(0);
  const washSoundAtRef = useRef(0);
  const lastWashCardRef = useRef(-1);
  const washStageRef = useRef<HTMLDivElement | null>(null);
  const fanContainerRef = useRef<HTMLDivElement | null>(null);
  const cutIndexRef = useRef(cutIndex);
  cutIndexRef.current = cutIndex;

  const canonicalDeckRef = useRef(canonicalDeck);
  canonicalDeckRef.current = canonicalDeck;
  const activePlanRef = useRef<RifflePlan | null>(null);
  const lastLeafIndexRef = useRef(-1);
  const animFrameRef = useRef<number>(0);
  const timersRef = useRef<Set<number>>(new Set());
  const intervalRef = useRef<number | null>(null);
  const gamepadNeedsReturnRef = useRef(false);
  const keyboardNeedsReleaseRef = useRef(false);
  const riffleCooldownUntilRef = useRef(0);
  const keyHoldDurationRef = useRef(0);
  const keyHoldRef = useRef<{
    left: boolean;
    right: boolean;
    up: boolean;
    down: boolean;
    thumbLeft: boolean;
    thumbRight: boolean;
    shift: boolean;
    space: boolean;
    buttonSplit: boolean;
  }>({
    left: false,
    right: false,
    up: false,
    down: false,
    thumbLeft: false,
    thumbRight: false,
    shift: false,
    space: false,
    buttonSplit: false,
  });
  const buttonHoldStartRef = useRef<number | null>(null);
  const dragStateRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    leftAcc: number;
    rightAcc: number;
    moved: boolean;
    pointerId: number | null;
    dualTouch: {
      active: boolean;
      leftId: number;
      rightId: number;
      leftStartX: number;
      leftStartY: number;
      rightStartX: number;
      rightStartY: number;
      leftBase: number;
      rightBase: number;
    } | null;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    leftAcc: 0,
    rightAcc: 0,
    moved: false,
    pointerId: null,
    dualTouch: null,
  });

  const deckDef = useMemo(() => getDeckDefinition(deckType), [deckType]);
  const maxJokers = useMemo(() => getMaxJokersForDeck(deckType), [deckType]);
  const jokerCount = useMemo(() => countJokers(canonicalDeck), [canonicalDeck]);
  const jokerCountRef = useRef(jokerCount);
  jokerCountRef.current = jokerCount;
  const disorderPercent = useMemo(() => estimateDeckDisorder(deck, canonicalDeck), [deck, canonicalDeck]);

  // Observe desktop/mobile Fan container width so cards never overflow horizontally
  useEffect(() => {
    if (spreadLayout !== 'fan') return;
    const node = fanContainerRef.current;
    if (!node) return;
    const updateWidth = () => {
      const next = Math.round(node.getBoundingClientRect().width);
      if (next > 120) setFanWidth(next);
    };
    updateWidth();
    window.addEventListener('resize', updateWidth);
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateWidth) : null;
    observer?.observe(node);
    return () => {
      window.removeEventListener('resize', updateWidth);
      observer?.disconnect();
    };
  }, [spreadLayout, drawn.length]);

  const scheduleTimeout = useCallback((fn: () => void, delayMs: number) => {
    const id = window.setTimeout(() => {
      timersRef.current.delete(id);
      fn();
    }, delayMs);
    timersRef.current.add(id);
    return id;
  }, []);

  const clearScheduledTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current.clear();
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const stopAnimation = useCallback(() => {
    if (animFrameRef.current) {
      window.cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = 0;
    }
    clearScheduledTimers();
  }, [clearScheduledTimers]);

  useEffect(() => {
    return () => {
      stopAnimation();
    };
  }, [stopAnimation]);

  const commitRifflePlan = useCallback(
    (plan: RifflePlan, methodLabel = 'Riffle shuffle') => {
      // Lock out held inputs & drags until released so riffles never accidentally loop
      gamepadNeedsReturnRef.current = true;
      keyboardNeedsReleaseRef.current = true;
      riffleCooldownUntilRef.current = performance.now() + 720;
      keyHoldDurationRef.current = 0;
      buttonHoldStartRef.current = null;
      keyHoldRef.current.buttonSplit = false;
      dragStateRef.current.active = false;
      dragStateRef.current.pointerId = null;
      dragStateRef.current.dualTouch = null;

      stopAnimation();
      setPhase('bridging');
      setCascadeProgress(1);
      setBridgeProgress(0);
      setActiveLeaves([]);
      soundEngine.playBridgeSpring();
      hapticsEngine.pulseBridgeSnap();

      setDeck(plan.resultDeck);
      setShuffleCount((c) => c + 1);
      const def = getDeckDefinition(deckTypeRef.current);
      const nextDisorder = estimateDeckDisorder(plan.resultDeck, canonicalDeckRef.current);
      setAnnouncement(`${methodLabel} complete on ${def.fullLabel}. Deck mix is ${nextDisorder}%.`);
      onLogEvent(
        'Deck Shuffle',
        `${methodLabel} — ${def.fullLabel}`,
        `Split ${plan.leftPacket.length}/${plan.rightPacket.length} · ${nextDisorder}% mixed`
      );

      // Smooth 460ms 3-beat bridge waterfall animation (bow-up -> cascade -> felt settle)
      const bridgeStart = performance.now();
      const bridgeDurationMs = 460;
      const tickBridge = (now: number) => {
        const t = Math.min(1, (now - bridgeStart) / bridgeDurationMs);
        setBridgeProgress(t);
        if (t < 1) {
          animFrameRef.current = window.requestAnimationFrame(tickBridge);
        } else {
          animFrameRef.current = 0;
          setSplitProgress(0);
          setSplitRatio(0.5);
          setCascadeProgress(0);
          setBridgeProgress(0);
          setManualSession(null);
          manualSessionRef.current = null;
          setActiveLeaves([]);
          setPhase('idle');
          activePlanRef.current = null;
          lastLeafIndexRef.current = -1;
        }
      };
      animFrameRef.current = window.requestAnimationFrame(tickBridge);
    },
    [onLogEvent, stopAnimation]
  );

  const commitManualSession = useCallback(
    (session: ManualRiffleSession, methodLabel = 'Dual-thumb riffle') => {
      const remaining = session.leftRemaining.length + session.rightRemaining.length;
      if (remaining > 0) {
        // Honest sloppy/partial bridge: preserve exact woven portion and stack un-woven clumps intact
        const bridged = bridgePartialManualRiffle(session);
        const evenness = evaluateRiffleEvenness(bridged.dropHistory);
        const plan: RifflePlan = {
          leftPacket: deckRef.current.slice(0, session.splitIndex),
          rightPacket: deckRef.current.slice(session.splitIndex),
          dropSequence: bridged.dropHistory,
          resultDeck: bridged.resultDeck,
          splitIndex: session.splitIndex,
        };
        commitRifflePlan(
          plan,
          `Partial bridge (${bridged.wovenCount}/${session.totalCards} woven · ${evenness.alternatingPercent}% weave)`
        );
        return;
      }

      const resultDeck = finishManualRiffle(session);
      const evenness = evaluateRiffleEvenness(session.dropHistory);
      const finalLabel =
        evenness.isPerfectFaro && session.dropHistory.length === session.totalCards
          ? 'Perfect Faro riffle'
          : methodLabel;
      const plan: RifflePlan = {
        leftPacket: deckRef.current.slice(0, session.splitIndex),
        rightPacket: deckRef.current.slice(session.splitIndex),
        dropSequence: session.dropHistory,
        resultDeck,
        splitIndex: session.splitIndex,
      };
      commitRifflePlan(
        plan,
        evenness.isPerfectFaro ? finalLabel : `${finalLabel} (${evenness.alternatingPercent}% weave)`
      );
    },
    [commitRifflePlan]
  );

  const cancelManualSplit = useCallback(() => {
    stopAnimation();
    setManualSession(null);
    manualSessionRef.current = null;
    activePlanRef.current = null;
    lastLeafIndexRef.current = -1;
    setSplitProgress(0);
    setSplitRatio(0.5);
    setCascadeProgress(0);
    setBridgeProgress(0);
    setActiveLeaves([]);
    setPhase('idle');
    soundEngine.playCardFlip();
    setAnnouncement('Deck squared back without shuffling.');
  }, [stopAnimation]);

  /**
   * Advances continuous independent left & right thumb release (0..1 each).
   * Used identically by Gamepad dual analog sticks/triggers, Dual-Touch thumbs,
   * Mouse Glide-and-Lean, and Smooth Keyboard Q/E holds.
   */
  const applyDualThumbProgress = useCallback(
    (targetLeft: number, targetRight: number, methodLabel = 'Dual-thumb riffle') => {
      if (deckRef.current.length <= 1 || phaseRef.current === 'bridging') return;
      if (!manualSessionRef.current && performance.now() < riffleCooldownUntilRef.current) return;
      stopAnimation();

      let current = manualSessionRef.current;
      if (!current) {
        current = createManualRiffleSession(
          deckRef.current,
          splitRatioRef.current,
          isTarotDeck(deckTypeRef.current) && tarotReversalsRef.current
        );
        if (splitRef.current < 0.45) {
          setSplitProgress(0.76);
          soundEngine.playDeckSplit();
        }
      }

      const { session: nextSession, dropped } = advanceDualThumbRiffle(current, targetLeft, targetRight);
      if (nextSession === current && dropped.length === 0) return;

      manualSessionRef.current = nextSession;
      setManualSession(nextSession);
      setPhase('cascading');

      const prog = nextSession.interleaved.length / Math.max(1, nextSession.totalCards);
      setCascadeProgress(prog);
      setSplitProgress(Math.max(0.24, 0.82 * (1 - prog * 0.5)));

      if (dropped.length > 0) {
        // Emit crisp stereophonic audio + dual-motor haptics (cap simultaneous burst to 3 ticks)
        const stride = Math.max(1, Math.ceil(dropped.length / 3));
        for (let i = 0; i < dropped.length; i += stride) {
          const side = dropped[i];
          const delay = Math.min(48, i * 18);
          scheduleTimeout(() => {
            soundEngine.playRiffleTick(side, prog);
            hapticsEngine.pulseCardLeaf(side);
          }, delay);
        }

        const history = nextSession.dropHistory;
        const start = Math.max(0, history.length - 10);
        setActiveLeaves(
          history.slice(start).map((side, i) => ({
            id: start + i,
            side,
            index: i,
          }))
        );
      }

      if (nextSession.leftRemaining.length === 0 && nextSession.rightRemaining.length === 0) {
        commitManualSession(nextSession, methodLabel);
      }
    },
    [commitManualSession, scheduleTimeout, stopAnimation]
  );

  /** Granular single-card tap step for keyboard Q (left thumb), E (right thumb), and Down/S */
  const stepManualLeaves = useCallback(
    (mode: 'left' | 'right' | 'balanced', count = 1) => {
      if (deckRef.current.length <= 1 || phaseRef.current === 'bridging') return;
      if (!manualSessionRef.current && performance.now() < riffleCooldownUntilRef.current) return;
      stopAnimation();

      let current = manualSessionRef.current;
      if (!current) {
        current = createManualRiffleSession(
          deckRef.current,
          splitRatioRef.current,
          isTarotDeck(deckTypeRef.current) && tarotReversalsRef.current
        );
        if (splitRef.current < 0.45) {
          setSplitProgress(0.76);
          soundEngine.playDeckSplit();
        }
      }

      const stepRes =
        mode === 'balanced'
          ? stepManualRiffleBalanced(current, count)
          : stepManualRiffleSide(current, mode, count);

      const nextSession = stepRes.session;
      manualSessionRef.current = nextSession;
      setManualSession(nextSession);
      setPhase('cascading');

      const prog = nextSession.interleaved.length / Math.max(1, nextSession.totalCards);
      setCascadeProgress(prog);
      setSplitProgress(Math.max(0.24, 0.82 * (1 - prog * 0.5)));

      stepRes.dropped.forEach((side, idx) => {
        scheduleTimeout(() => {
          soundEngine.playRiffleTick(side, prog);
          hapticsEngine.pulseCardLeaf(side);
        }, idx * 28);
      });

      const history = nextSession.dropHistory;
      const start = Math.max(0, history.length - 10);
      setActiveLeaves(
        history.slice(start).map((side, i) => ({
          id: start + i,
          side,
          index: i,
        }))
      );

      if (nextSession.leftRemaining.length === 0 && nextSession.rightRemaining.length === 0) {
        commitManualSession(nextSession, 'Dual-thumb riffle');
      }
    },
    [commitManualSession, scheduleTimeout, stopAnimation]
  );

  const emitCascadeTicks = useCallback((plan: RifflePlan, progress: number) => {
    const totalLeaves = plan.dropSequence.length;
    const targetLeaf = Math.min(totalLeaves - 1, Math.floor(progress * totalLeaves));
    if (targetLeaf > lastLeafIndexRef.current) {
      // Emit sound/haptic tick for newly dropped leaves (throttled to feel crisp, not noisy)
      const step = Math.max(1, Math.floor((targetLeaf - lastLeafIndexRef.current) / 2));
      for (let i = lastLeafIndexRef.current + 1; i <= targetLeaf; i += step) {
        const side = plan.dropSequence[i];
        if (i % 2 === 0 || totalLeaves <= 28) {
          soundEngine.playRiffleTick(side, i / totalLeaves);
          hapticsEngine.pulseCardLeaf(side);
        }
      }
      lastLeafIndexRef.current = targetLeaf;
      // Show up to 10 visible interleaving leaves at the center bridge
      const start = Math.max(0, targetLeaf - 9);
      const nextLeaves = [];
      for (let i = start; i <= targetLeaf; i++) {
        nextLeaves.push({ id: i, side: plan.dropSequence[i], index: i - start });
      }
      setActiveLeaves(nextLeaves);
    }
  }, []);

  /** Smoothly runs the card-by-card cascade from current split down into a bridged stack */
  const runAutoCascade = useCallback(
    (handBias = 0) => {
      if (deckRef.current.length <= 1) return;
      stopAnimation();

      const plan =
        activePlanRef.current ??
        buildRifflePlan(deckRef.current, {
          splitRatio: splitRatioRef.current,
          handBias,
          allowReversals: isTarotDeck(deckTypeRef.current) && tarotReversalsRef.current,
        });
      activePlanRef.current = plan;
      lastLeafIndexRef.current = -1;
      setPhase('cascading');

      const startTime = performance.now();
      const durationMs = Math.min(980, Math.max(540, plan.resultDeck.length * 14));
      const initialSplit = Math.max(0.55, splitRef.current);

      const tick = (now: number) => {
        const t = Math.min(1, (now - startTime) / durationMs);
        // Smooth ease-in-out cascade
        const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        setCascadeProgress(eased);
        setSplitProgress(initialSplit * (1 - eased * 0.72));
        emitCascadeTicks(plan, eased);

        if (t < 1) {
          animFrameRef.current = window.requestAnimationFrame(tick);
        } else {
          animFrameRef.current = 0;
          commitRifflePlan(plan, 'Riffle shuffle');
        }
      };

      animFrameRef.current = window.requestAnimationFrame(tick);
    },
    [commitRifflePlan, emitCascadeTicks, stopAnimation]
  );

  /** Bridges the manual weave right where you stopped (or runs a full cascade if only parted with 0 woven cards) */
  const bridgeManualSession = useCallback(() => {
    const current = manualSessionRef.current;
    if (!current || current.interleaved.length === 0) {
      runAutoCascade((splitRatioRef.current - 0.5) * 2);
      return;
    }
    commitManualSession(current, 'Manual thumb riffle');
  }, [commitManualSession, runAutoCascade]);

  /** Triggers a complete split -> cascade -> bridge riffle on a quick click/tap */
  const runFullRiffleSequence = useCallback(() => {
    if (
      deckRef.current.length <= 1 ||
      phaseRef.current === 'cascading' ||
      phaseRef.current === 'bridging' ||
      performance.now() < riffleCooldownUntilRef.current
    ) {
      return;
    }
    stopAnimation();
    setPhase('splitting');
    soundEngine.playDeckSplit();
    hapticsEngine.pulseDeckTension(0.45);

    const startTime = performance.now();
    const splitDuration = 340;

    const tickSplit = (now: number) => {
      const t = Math.min(1, (now - startTime) / splitDuration);
      const eased = 1 - Math.pow(1 - t, 3);
      setSplitProgress(eased);
      if (t < 1) {
        animFrameRef.current = window.requestAnimationFrame(tickSplit);
      } else {
        animFrameRef.current = 0;
        runAutoCascade(0);
      }
    };
    animFrameRef.current = window.requestAnimationFrame(tickSplit);
  }, [runAutoCascade, stopAnimation]);

  /** Overhand automatic animated packet-strip shuffle pass */
  const runOverhandShuffle = useCallback(() => {
    if (deckRef.current.length <= 2 || phaseRef.current !== 'idle') return;
    stopAnimation();
    setOverhandSession(null);
    overhandSessionRef.current = null;
    setOverhandStripAnim(false);
    setPhase('overhand');
    setOverhandShift(1);
    soundEngine.playDeckSplit();
    hapticsEngine.pulseCardTap();

    const passes = 3;
    let step = 0;
    intervalRef.current = window.setInterval(() => {
      step++;
      soundEngine.playRiffleTick(step % 2 === 0 ? 'left' : 'right', step / passes);
      hapticsEngine.pulseCardLeaf(step % 2 === 0 ? 'left' : 'right');
      setOverhandShift(step % 2 === 0 ? 0.35 : 0.95);

      if (step >= passes) {
        if (intervalRef.current !== null) {
          window.clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
        const nextDeck = applyOverhandPass(
          deckRef.current,
          0.65,
          isTarotDeck(deckTypeRef.current) && tarotReversalsRef.current
        );
        setDeck(nextDeck);
        setShuffleCount((c) => c + 1);
        setOverhandShift(0);
        setPhase('idle');
        const def = getDeckDefinition(deckTypeRef.current);
        setAnnouncement(`Overhand shuffle pass complete on ${def.fullLabel}.`);
        onLogEvent('Deck Shuffle', `Overhand pass — ${def.fullLabel}`, `${nextDeck.length} cards stripped and stacked`);
      }
    }, 145);
  }, [onLogEvent, stopAnimation]);

  /** Developed manual Overhand packet-strip shuffle: peel one real chunk per press/drag */
  const handleOverhandStrip = useCallback(() => {
    if (deckRef.current.length <= 2 || phaseRef.current === 'bridging' || phaseRef.current === 'washing') return;
    stopAnimation();
    const allowReversals = isTarotDeck(deckTypeRef.current) && tarotReversalsRef.current;
    const base = overhandSessionRef.current ?? createOverhandSession(deckRef.current, allowReversals);
    if (base.remaining.length === 0) {
      const committed = finishOverhandSession(base);
      setDeck(committed);
      setOverhandSession(null);
      overhandSessionRef.current = null;
      setOverhandStripAnim(false);
      setShuffleCount((c) => c + 1);
      setPhase('idle');
      soundEngine.playBridgeSpring();
      hapticsEngine.pulseBridgeSnap();
      const def = getDeckDefinition(deckTypeRef.current);
      setAnnouncement(`Finished overhand pass on ${def.fullLabel} (${base.stripCount} packets stripped).`);
      onLogEvent('Deck Shuffle', `Manual overhand — ${def.fullLabel}`, `${base.stripCount} packets stripped`);
      return;
    }

    const next = stripOverhandPacket(base);
    overhandSessionRef.current = next;
    setOverhandSession(next);
    setDeck(finishOverhandSession(next));
    setPhase('overhand');
    setOverhandStripAnim(true);
    scheduleTimeout(() => setOverhandStripAnim(false), 180);
    const ratio = next.built.length / Math.max(1, next.totalCards);
    soundEngine.playRiffleTick(next.stripCount % 2 === 0 ? 'left' : 'right', ratio);
    hapticsEngine.pulseCardLeaf(next.stripCount % 2 === 0 ? 'left' : 'right');
    setAnnouncement(
      `Stripped ${next.lastChunkSize} cards. Holding ${next.remaining.length}, stripped ${next.built.length}.`
    );
  }, [onLogEvent, scheduleTimeout, stopAnimation]);

  const handleFinishOverhand = useCallback(() => {
    const active = overhandSessionRef.current;
    if (!active) return;
    const committed = finishOverhandSession(active);
    setDeck(committed);
    setOverhandSession(null);
    overhandSessionRef.current = null;
    setOverhandStripAnim(false);
    setOverhandShift(0);
    setShuffleCount((c) => c + 1);
    setPhase('idle');
    soundEngine.playBridgeSpring();
    hapticsEngine.pulseBridgeSnap();
    const def = getDeckDefinition(deckTypeRef.current);
    setAnnouncement(`Finished manual overhand pass on ${def.fullLabel} (${active.stripCount} strips).`);
    onLogEvent('Deck Shuffle', `Manual overhand — ${def.fullLabel}`, `${active.stripCount} packets stripped and squared`);
  }, [onLogEvent]);

  /** Exact-index deck cut */
  const runExactCut = useCallback(
    (indexOverride?: number) => {
      if (deckRef.current.length <= 1 || phaseRef.current !== 'idle') return;
      stopAnimation();
      const targetIdx = Math.max(1, Math.min(deckRef.current.length - 1, indexOverride ?? cutIndexRef.current));
      setPhase('cutting');
      soundEngine.playDeckSplit();
      hapticsEngine.pulseCardTap();

      scheduleTimeout(() => {
        const nextDeck = cutDeckAtIndex(deckRef.current, targetIdx);
        setDeck(nextDeck);
        setShuffleCount((c) => c + 1);
        soundEngine.playBridgeSpring();
        hapticsEngine.pulseBridgeSnap();
        setPhase('idle');
        const def = getDeckDefinition(deckTypeRef.current);
        setAnnouncement(`Cut ${def.fullLabel} at card ${targetIdx}.`);
        onLogEvent('Deck Shuffle', `Cut deck — ${def.fullLabel}`, `Cut cleanly at card #${targetIdx}`);
      }, 240);
    },
    [onLogEvent, scheduleTimeout, stopAnimation]
  );

  /** Manual tactile Wash spread & gather */
  const handleStartManualWash = useCallback(() => {
    if (deckRef.current.length <= 1) return;
    stopAnimation();
    const scatterCount = Math.min(18, deckRef.current.length);
    const poses = computeWashScatterLayout(scatterCount);
    washPosesRef.current = poses;
    washZCounterRef.current = scatterCount + 5;
    washSwapCountRef.current = 0;
    lastWashCardRef.current = -1;
    setWashPoses(poses);
    setManualWashActive(true);
    manualWashActiveRef.current = true;
    setPhase('idle');
    soundEngine.playWashSwirl();
    hapticsEngine.pulseCardTap();
    setAnnouncement('Deck spread across the felt. Drag and swirl cards to mix them manually, then gather.');
  }, [stopAnimation]);

  const handleGatherManualWash = useCallback(() => {
    if (!manualWashActiveRef.current) return;
    const swaps = washSwapCountRef.current;
    setManualWashActive(false);
    manualWashActiveRef.current = false;
    setWashPoses([]);
    washPosesRef.current = [];
    lastWashCardRef.current = -1;
    if (swaps > 0) {
      setShuffleCount((c) => c + 1);
      const def = getDeckDefinition(deckTypeRef.current);
      setAnnouncement(`Gathered and squared ${def.fullLabel} after ${swaps} wash swirls.`);
      onLogEvent('Deck Shuffle', `Manual wash — ${def.fullLabel}`, `${swaps} card swirls gathered and squared`);
    } else {
      setAnnouncement('Gathered deck back into a neat stack.');
    }
    soundEngine.playBridgeSpring();
    hapticsEngine.pulseBridgeSnap();
  }, [onLogEvent]);

  const applyManualWashDrag = useCallback((clientX: number, clientY: number, moveDist: number) => {
    const stage = washStageRef.current;
    if (!stage || washPosesRef.current.length === 0) return;
    const rect = stage.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    const xPct = Math.max(10, Math.min(90, ((clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(16, Math.min(82, ((clientY - rect.top) / rect.height) * 100));

    const prevPoses = washPosesRef.current;
    let nearestIdx = 0;
    let nearestDist = Infinity;
    for (let i = 0; i < prevPoses.length; i++) {
      const d = Math.hypot(prevPoses[i].xPct - xPct, prevPoses[i].yPct - yPct);
      if (d < nearestDist) {
        nearestDist = d;
        nearestIdx = i;
      }
    }

    const nextPoses = prevPoses.map((pose, i) => {
      const d = Math.hypot(pose.xPct - xPct, pose.yPct - yPct);
      if (i === nearestIdx || d < 22) {
        const pull = i === nearestIdx ? 0.56 : 0.24 * (1 - d / 24);
        const angleJitter = ((xPct - pose.xPct) * 0.45 + (yPct - pose.yPct) * 0.25) * pull;
        const nextZ = i === nearestIdx ? ++washZCounterRef.current : pose.z;
        return {
          xPct: Number(Math.max(12, Math.min(88, pose.xPct + (xPct - pose.xPct) * pull)).toFixed(1)),
          yPct: Number(Math.max(18, Math.min(80, pose.yPct + (yPct - pose.yPct) * pull)).toFixed(1)),
          rotation: Number((((pose.rotation + angleJitter + 180) % 360) - 180).toFixed(1)),
          z: nextZ,
        };
      }
      return pose;
    });

    washPosesRef.current = nextPoses;
    setWashPoses(nextPoses);

    // Swap live deck cards whenever the hand glides over cards or crosses onto a new card
    if (moveDist > 8 && deckRef.current.length > 1) {
      const shouldSwap = lastWashCardRef.current !== nearestIdx || moveDist > 20;
      if (shouldSwap) {
        const curDeck = deckRef.current;
        const allowReversals = isTarotDeck(deckTypeRef.current) && tarotReversalsRef.current;
        const idxA = Math.floor(Math.random() * curDeck.length);
        const idxB = Math.floor(Math.random() * curDeck.length);
        const swapped = swapWashIndices(curDeck, idxA, idxB, allowReversals);
        if (swapped !== curDeck) {
          deckRef.current = swapped;
          setDeck(swapped);
          washSwapCountRef.current += 1;
        }
        lastWashCardRef.current = nearestIdx;
      }

      const now = performance.now();
      if (now - washSoundAtRef.current > 95) {
        washSoundAtRef.current = now;
        const pan = Math.max(-0.75, Math.min(0.75, (xPct / 100 - 0.5) * 1.4));
        soundEngine.playCardFlip(pan);
      }
    }
  }, []);

  /** Full parlor tabletop auto wash (casino scramble) shuffle */
  const runWashShuffle = useCallback(() => {
    if (deckRef.current.length <= 1 || phaseRef.current === 'washing') return;
    stopAnimation();
    setManualWashActive(false);
    manualWashActiveRef.current = false;
    setWashPoses([]);
    washPosesRef.current = [];
    setPhase('washing');
    soundEngine.playWashSwirl();
    hapticsEngine.pulseDeckTension(0.55);

    scheduleTimeout(() => {
      const nextDeck = washShuffle(
        deckRef.current,
        isTarotDeck(deckTypeRef.current) && tarotReversalsRef.current
      );
      setDeck(nextDeck);
      setShuffleCount((c) => c + 1);
      setPhase('idle');
      soundEngine.playBridgeSpring();
      hapticsEngine.pulseBridgeSnap();
      const def = getDeckDefinition(deckTypeRef.current);
      setAnnouncement(`Wash shuffled ${def.fullLabel}.`);
      onLogEvent('Deck Shuffle', `Wash shuffle — ${def.fullLabel}`, `${nextDeck.length} cards scrambled across felt`);
    }, 780);
  }, [onLogEvent, scheduleTimeout, stopAnimation]);

  /** Add or remove custom Jokers (0..getMaxJokersForDeck(deckType)) while conserving deck invariants */
  const handleChangeJokerCount = useCallback(
    (nextTarget: number) => {
      const deckMax = getMaxJokersForDeck(deckTypeRef.current);
      const clamped = Math.max(0, Math.min(deckMax, Math.trunc(nextTarget)));
      if (clamped === jokerCountRef.current) return;
      stopAnimation();
      setOverhandSession(null);
      overhandSessionRef.current = null;
      setOverhandStripAnim(false);
      setManualWashActive(false);
      manualWashActiveRef.current = false;
      setWashPoses([]);
      washPosesRef.current = [];
      setManualSession(null);
      manualSessionRef.current = null;
      setPhase('idle');

      const { nextDeck, nextDrawn, nextCanonical, delta } = syncJokerCount(
        deckRef.current,
        drawnRef.current,
        canonicalDeckRef.current,
        clamped,
        deckTypeRef.current
      );
      setCanonicalDeck(nextCanonical);
      setDeck(nextDeck);
      setDrawn(nextDrawn);

      const liveIds = new Set(nextDrawn.map((d) => d.card.id));
      setMarkedIds((prev) => {
        const next = new Set<string>();
        prev.forEach((id) => {
          if (liveIds.has(id)) next.add(id);
        });
        return next;
      });
      setSelectedCardId((prev) => (prev && liveIds.has(prev) ? prev : nextDrawn[0]?.card.id ?? null));
      setCutIndex((prev) => Math.max(1, Math.min(Math.max(1, nextDeck.length - 1), prev)));
      soundEngine.playCardFlip(delta > 0 ? 0.25 : -0.25);
      hapticsEngine.pulseCardTap();

      const def = getDeckDefinition(deckTypeRef.current);
      setAnnouncement(
        `${clamped === 0 ? 'No Jokers' : `${clamped} ${clamped === 1 ? 'Joker' : 'Jokers'}`} in ${def.fullLabel} (${nextCanonical.length} cards total).`
      );
      onLogEvent(
        'Deck Shuffle',
        delta > 0 ? `Added ${delta} ${delta === 1 ? 'Joker' : 'Jokers'}` : `Removed ${Math.abs(delta)} ${Math.abs(delta) === 1 ? 'Joker' : 'Jokers'}`,
        `${def.fullLabel} now has ${nextCanonical.length} cards`
      );
    },
    [onLogEvent, stopAnimation]
  );

  /** Switch between French (Standard 52), Spanish (Baraja 48), Arcadian (Tarot 78), Meridian (Tarot 78), Victorian (Euchre 24) */
  const handleSelectDeck = useCallback(
    (nextType: DeckType) => {
      stopAnimation();
      const preservedJokers = Math.min(jokerCountRef.current, getMaxJokersForDeck(nextType));
      const fresh = createDeck(nextType, preservedJokers);
      setDeckType(nextType);
      onDeckTypeChange?.(nextType);
      setCanonicalDeck(fresh);
      setDeck(fresh);
      setDrawn([]);
      setSelectedCardId(null);
      setMarkedIds(new Set());
      setShuffleCount(0);
      setSplitProgress(0);
      setSplitRatio(0.5);
      setCascadeProgress(0);
      setBridgeProgress(0);
      setManualSession(null);
      manualSessionRef.current = null;
      setOverhandSession(null);
      overhandSessionRef.current = null;
      setOverhandStripAnim(false);
      setManualWashActive(false);
      manualWashActiveRef.current = false;
      setWashPoses([]);
      washPosesRef.current = [];
      activePlanRef.current = null;
      lastLeafIndexRef.current = -1;
      setActiveLeaves([]);
      setPhase('idle');
      setCutIndex(Math.floor(fresh.length / 2));
      soundEngine.playDeckSplit();
      const def = getDeckDefinition(nextType);
      setAnnouncement(`${def.fullLabel} placed on table with ${fresh.length} cards.`);
    },
    [onDeckTypeChange, stopAnimation]
  );

  useEffect(() => {
    if (!examineSignal) return;
    setTableMode('examine');
    if (initialDeckType && initialDeckType !== deckTypeRef.current) {
      handleSelectDeck(initialDeckType);
    }
  }, [examineSignal, initialDeckType, handleSelectDeck]);

  const lastDeckSwitchNonceRef = useRef<number>(0);
  useLayoutEffect(() => {
    if (!deckSwitchRequest || deckSwitchRequest.nonce === lastDeckSwitchNonceRef.current) return;
    lastDeckSwitchNonceRef.current = deckSwitchRequest.nonce;
    if (deckSwitchRequest.deckType !== deckTypeRef.current) {
      handleSelectDeck(deckSwitchRequest.deckType);
    }
  }, [deckSwitchRequest, handleSelectDeck]);

  useEffect(() => {
    if (isActive) {
      onTableModeChange?.(tableMode);
    }
  }, [isActive, onTableModeChange, tableMode]);

  const handleResetDeck = useCallback(() => {
    stopAnimation();
    const fresh = createDeck(deckTypeRef.current, jokerCountRef.current);
    setCanonicalDeck(fresh);
    setDeck(fresh);
    setDrawn([]);
    setSelectedCardId(null);
    setMarkedIds(new Set());
    setShuffleCount(0);
    setSplitProgress(0);
    setSplitRatio(0.5);
    setCascadeProgress(0);
    setBridgeProgress(0);
    setManualSession(null);
    manualSessionRef.current = null;
    setOverhandSession(null);
    overhandSessionRef.current = null;
    setOverhandStripAnim(false);
    setManualWashActive(false);
    manualWashActiveRef.current = false;
    setWashPoses([]);
    washPosesRef.current = [];
    activePlanRef.current = null;
    lastLeafIndexRef.current = -1;
    setActiveLeaves([]);
    setPhase('idle');
    setCutIndex(Math.floor(fresh.length / 2));
    soundEngine.playBridgeSpring();
    hapticsEngine.pulseCardTap();
    const def = getDeckDefinition(deckTypeRef.current);
    setAnnouncement(`${def.fullLabel} returned to fresh order.`);
  }, [stopAnimation]);

  const handleDrawCards = useCallback(
    (count: number) => {
      if (deckRef.current.length === 0) {
        setAnnouncement('Deck is empty. Reset the deck to continue drawing.');
        return;
      }
      const actualCount = Math.min(count, deckRef.current.length);
      const picked = deckRef.current.slice(0, actualCount);
      const remaining = deckRef.current.slice(actualCount);

      setDeck(remaining);
      const now = Date.now();
      const newItems: DrawnCardItem[] = picked.map((card, i) => ({
        card,
        faceUp: false,
        drawnAt: now + i,
        dealOrder: i,
      }));
      // Store newest-first so Grid shows latest card first while reversed Fan/3-Card reads chronologically left-to-right
      setDrawn((prev) => [...[...newItems].reverse(), ...prev]);
      setSelectedCardId(picked[picked.length - 1].id);
      setCutIndex((prev) => Math.max(1, Math.min(Math.max(1, remaining.length - 1), prev)));

      picked.forEach((card, idx) => {
        const dealPan =
          actualCount === 1
            ? 0
            : ((idx / Math.max(1, actualCount - 1)) - 0.5) * 0.92;
        const timing = getCardDealTiming(idx, actualCount, reducedMotion);
        scheduleTimeout(() => {
          soundEngine.playCardDeal(dealPan, actualCount >= 3 ? 0.84 : 0.72);
          hapticsEngine.pulseCardTap();
          if (!reducedMotion && idx === picked.length - 1) {
            const originX = Math.max(14, Math.min(86, 50 + dealPan * 40));
            setSpreadDustMotes((prev) =>
              createImpactDustMotes(originX, 52, actualCount >= 3 ? 0.82 : 0.65, prev, {
                reducedMotion,
                seed: `${card.id}-${now}`,
                radiusPx: 20,
              })
            );
            scheduleTimeout(() => {
              setSpreadDustMotes([]);
            }, 420);
          }
        }, timing.delayMs);
      });

      const remainingLabel = `${remaining.length} ${remaining.length === 1 ? 'card' : 'cards'} remaining in deck`;
      setAnnouncement(
        `Drew ${actualCount === 1 ? '1 card' : `${actualCount} cards`} face down onto the table. ${remainingLabel}. Click any card to flip and reveal it.`
      );
      onLogEvent(
        'Card Draw',
        actualCount === 1 ? 'Drew 1 card face down' : `Drew ${actualCount} cards face down`,
        remainingLabel
      );
    },
    [onLogEvent, reducedMotion, scheduleTimeout]
  );

  const handleFlipCard = useCallback(
    (cardId: string) => {
      let flippedCard: { card: PlayingCard; nextFaceUp: boolean } | null = null;
      setDrawn((prev) => {
        const idx = prev.findIndex((item) => item.card.id === cardId);
        if (idx === -1) return prev;
        const chronologicalIdx = prev.length - 1 - idx;
        const pan =
          prev.length <= 1
            ? 0
            : ((chronologicalIdx / Math.max(1, prev.length - 1)) - 0.5) * 0.88;
        soundEngine.playCardFlip(pan);
        hapticsEngine.pulseCardTap();
        const target = prev[idx];
        flippedCard = { card: target.card, nextFaceUp: !target.faceUp };
        return prev.map((item) => (item.card.id === cardId ? { ...item, faceUp: !item.faceUp } : item));
      });
      if (flippedCard) {
        const { card, nextFaceUp } = flippedCard as { card: PlayingCard; nextFaceUp: boolean };
        const label = isTarotDeck(card.deckType) && card.reversed ? `${card.name} (Reversed)` : card.name;
        if (nextFaceUp) {
          setAnnouncement(`Revealed ${label}.`);
          onLogEvent('Card Draw', `Revealed ${label}`, card.suit);
        } else {
          setAnnouncement(`Turned ${label} face down.`);
        }
      }
    },
    [onLogEvent]
  );

  const handleFlipAll = useCallback(() => {
    let revealInfo: { revealing: boolean; names: string; count: number } | null = null;
    setDrawn((prev) => {
      if (prev.length === 0) return prev;
      const anyFaceDown = prev.some((i) => !i.faceUp);
      soundEngine.playCardFlip(prev.length > 1 ? -0.34 : 0);
      if (prev.length > 1) {
        scheduleTimeout(() => soundEngine.playCardFlip(0.34), 48);
      }
      hapticsEngine.pulseCardTap();
      if (anyFaceDown) {
        const hiddenCards = prev.filter((i) => !i.faceUp);
        const names = hiddenCards
          .map((i) => (isTarotDeck(i.card.deckType) && i.card.reversed ? `${i.card.name} (Reversed)` : i.card.name))
          .join(', ');
        revealInfo = { revealing: true, names, count: hiddenCards.length };
      } else {
        revealInfo = { revealing: false, names: '', count: prev.length };
      }
      return prev.map((i) => ({ ...i, faceUp: anyFaceDown }));
    });
    if (revealInfo) {
      const info = revealInfo as { revealing: boolean; names: string; count: number };
      if (info.revealing) {
        setAnnouncement(`Revealed ${info.count} ${info.count === 1 ? 'card' : 'cards'}: ${info.names}.`);
        onLogEvent(
          'Card Draw',
          info.count === 1 ? `Revealed ${info.names}` : `Revealed ${info.count} cards`,
          info.names
        );
      } else {
        setAnnouncement(`Turned all ${info.count} ${info.count === 1 ? 'card' : 'cards'} face down.`);
      }
    }
  }, [onLogEvent, scheduleTimeout]);

  const handleToggleMark = useCallback((cardId: string) => {
    setMarkedIds((prev) => {
      const next = new Set(prev);
      if (next.has(cardId)) {
        next.delete(cardId);
        const remaining = Array.from(next);
        const fallbackId = remaining.length > 0 ? remaining[remaining.length - 1] : null;
        setLastMarkedCardId(fallbackId);
        setSelectedCardId(fallbackId);
      } else {
        next.add(cardId);
        setLastMarkedCardId(cardId);
        setSelectedCardId(cardId);
      }
      return next;
    });
    soundEngine.playCardFlip(0.12);
  }, []);

  const handleReturnDrawn = useCallback(() => {
    const currentDrawn = drawnRef.current;
    if (currentDrawn.length === 0) return;
    const prevDeck = deckRef.current;
    const returnedCards = currentDrawn.map((i) => i.card);
    if (undoReturnTimerRef.current !== null) {
      window.clearTimeout(undoReturnTimerRef.current);
    }
    setUndoReturn({
      deck: prevDeck,
      drawn: currentDrawn,
      selectedCardId,
      markedIds: Array.from(markedIds),
    });
    undoReturnTimerRef.current = window.setTimeout(() => {
      setUndoReturn(null);
      undoReturnTimerRef.current = null;
    }, 4500);
    setDrawn([]);
    setDeck((current) => [...current, ...returnedCards]);
    setSelectedCardId(null);
    setLastMarkedCardId(null);
    setHoveredCardId(null);
    setMarkedIds(new Set());
    setReturnMenuOpen(false);
    soundEngine.playBridgeSpring();
    hapticsEngine.pulseCardTap();
    setAnnouncement(
      `Returned all ${returnedCards.length} drawn ${returnedCards.length === 1 ? 'card' : 'cards'} to the deck. Undo available.`
    );
  }, [markedIds, selectedCardId]);

  const handleUndoReturn = useCallback(() => {
    if (!undoReturn) return;
    if (undoReturnTimerRef.current !== null) {
      window.clearTimeout(undoReturnTimerRef.current);
      undoReturnTimerRef.current = null;
    }
    setDeck(undoReturn.deck);
    setDrawn(undoReturn.drawn);
    setSelectedCardId(undoReturn.selectedCardId);
    setMarkedIds(new Set(undoReturn.markedIds));
    setLastMarkedCardId(
      undoReturn.markedIds.length > 0
        ? undoReturn.markedIds[undoReturn.markedIds.length - 1]
        : null
    );
    const count = undoReturn.drawn.length;
    setUndoReturn(null);
    soundEngine.playCardFlip(0);
    hapticsEngine.pulseCardTap();
    setAnnouncement(`Restored ${count} ${count === 1 ? 'card' : 'cards'} to the table spread.`);
  }, [undoReturn]);

  const handleReturnCards = useCallback(
    (position: CardReturnPosition, overrideCardId?: string) => {
      const currentDrawn = drawnRef.current;
      if (currentDrawn.length === 0) return;
      const marked = markedIds;
      const targetItems = overrideCardId
        ? currentDrawn.filter((i) => i.card.id === overrideCardId)
        : marked.size > 0
          ? currentDrawn.filter((i) => marked.has(i.card.id))
          : (() => {
              const chosen =
                (selectedCardId ? currentDrawn.find((i) => i.card.id === selectedCardId) : undefined) ??
                (hoveredCardId ? currentDrawn.find((i) => i.card.id === hoveredCardId) : undefined) ??
                currentDrawn[0];
              return chosen ? [chosen] : [];
            })();
      if (targetItems.length === 0) return;

      const removeIds = new Set(targetItems.map((i) => i.card.id));
      const remaining = currentDrawn.filter((i) => !removeIds.has(i.card.id));
      const nextDeck = insertCardsIntoDeck(
        deckRef.current,
        targetItems.map((i) => i.card),
        position
      );

      setDrawn(remaining);
      setDeck(nextDeck);
      setMarkedIds((prev) => {
        if (!overrideCardId) return new Set();
        const next = new Set(prev);
        next.delete(overrideCardId);
        return next;
      });
      if (!overrideCardId || lastMarkedCardId === overrideCardId) {
        setLastMarkedCardId(null);
      }
      setReturnMenuOpen(false);
      setSelectedCardId(remaining[0]?.card.id ?? null);
      if (hoveredCardId && removeIds.has(hoveredCardId)) {
        setHoveredCardId(null);
      }
      soundEngine.playCardFlip(0);
      hapticsEngine.pulseCardTap();

      const label =
        targetItems.length === 1
          ? targetItems[0].card.name
          : `${targetItems.length} cards`;
      setAnnouncement(`Returned ${label} to the ${position} of the deck.`);
      onLogEvent('Card Draw', `Returned ${label} to ${position}`, 'Placed directly into active deck');
    },
    [hoveredCardId, lastMarkedCardId, markedIds, onLogEvent, selectedCardId]
  );

  const { openCardContextMenu, openFeltContextMenu } = useTableContextMenu();

  const handleDrawnCardContextMenu = useCallback(
    (e: React.MouseEvent<HTMLElement>, item: DrawnCardItem) => {
      const isMarked = markedIds.has(item.card.id);
      openCardContextMenu(e, {
        title: item.faceUp ? item.card.name : 'Face-Down Card',
        subtitle: item.faceUp
          ? item.card.reversed
            ? 'Face Up · Reversed'
            : 'Face Up'
          : 'Face Down',
        actions: [
          {
            id: 'inspect',
            label: 'Inspect Card',
            icon: 'inspect',
            disabled: !item.faceUp,
            hint: item.faceUp ? 'Inspector' : 'Face Down',
            onSelect: () => {
              setSelectedCardId(item.card.id);
              setPeekCard(item.card);
            },
          },
          {
            id: 'flip',
            label: item.faceUp ? 'Flip Face Down' : 'Flip Face Up',
            icon: 'flip',
            hint: 'Click',
            onSelect: () => {
              setSelectedCardId(item.card.id);
              handleFlipCard(item.card.id);
            },
          },
          {
            id: 'mark',
            label: isMarked ? 'Unmark Card' : 'Mark for Return',
            icon: 'mark',
            onSelect: () => handleToggleMark(item.card.id),
          },
          {
            id: 'return',
            label: 'Return to Deck',
            icon: 'return',
            separatorBefore: true,
            onSelect: () => handleReturnCards('bottom', item.card.id),
          },
        ],
      });
    },
    [handleFlipCard, handleReturnCards, handleToggleMark, markedIds, openCardContextMenu]
  );

  const handleFeltContextMenu = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      if (tableMode === 'examine') return;
      const actions = [];
      if (drawnRef.current.length > 0) {
        actions.push({
          id: 'flip-all',
          label: 'Flip All Drawn Cards',
          icon: 'flip' as const,
          hint: 'F',
          onSelect: handleFlipAll,
        });
        actions.push({
          id: 'return-all',
          label: 'Return All to Deck',
          icon: 'return' as const,
          onSelect: handleReturnDrawn,
        });
      }
      actions.push({
        id: 'rules',
        label: 'Rules',
        icon: 'rules' as const,
        separatorBefore: actions.length > 0,
        onSelect: () => setRulesFolioOpen(true),
      });
      actions.push({
        id: 'reset-view',
        label: 'Reset View',
        icon: 'reset' as const,
        separatorBefore: true,
        onSelect: () => {
          setSelectedCardId(null);
          setHoveredCardId(null);
          setMarkedIds(new Set());
          setLastMarkedCardId(null);
          setReturnMenuOpen(false);
          setRulesFolioOpen(false);
          document.getElementById('tabletop')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        },
      });
      openFeltContextMenu(e, {
        title: 'Card Table',
        subtitle: deckDef.label,
        showFeltSwatches: true,
        actions,
      });
    },
    [deckDef.label, handleFlipAll, handleReturnDrawn, openFeltContextMenu, tableMode]
  );

  // Register gamepad face buttons & D-pad only when Card Table is the active view
  useEffect(() => {
    if (!isActive) return;
    registerGamepadActions({
      primary: () => {
        if (phaseRef.current === 'splitting' || phaseRef.current === 'cascading') {
          bridgeManualSession();
        } else {
          handleDrawCards(1);
        }
      },
      secondary: () => {
        if (phaseRef.current === 'splitting' || phaseRef.current === 'cascading') {
          cancelManualSplit();
        } else {
          handleFlipAll();
        }
      },
      tertiary: () => {
        if (shuffleStyleRef.current === 'cut') runExactCut();
        else if (shuffleStyleRef.current === 'overhand') runOverhandShuffle();
        else if (shuffleStyleRef.current === 'wash') runWashShuffle();
        else runFullRiffleSequence();
      },
      reset: () => handleResetDeck(),
      dpadLeft: () => {
        if (shuffleStyleRef.current === 'cut') {
          setCutIndex((prev) => Math.max(1, prev - 1));
        } else if (shuffleStyleRef.current === 'riffle' && !manualSessionRef.current) {
          setSplitRatio((r) => Math.max(0.28, Number((r - 0.04).toFixed(3))));
        } else if (shuffleStyleRef.current === 'riffle') {
          stepManualLeaves('left', 1);
        }
      },
      dpadRight: () => {
        if (shuffleStyleRef.current === 'cut') {
          setCutIndex((prev) => Math.min(Math.max(1, deckRef.current.length - 1), prev + 1));
        } else if (shuffleStyleRef.current === 'riffle' && !manualSessionRef.current) {
          setSplitRatio((r) => Math.min(0.72, Number((r + 0.04).toFixed(3))));
        } else if (shuffleStyleRef.current === 'riffle') {
          stepManualLeaves('right', 1);
        }
      },
      dpadDown: () => {
        if (shuffleStyleRef.current === 'riffle') {
          stepManualLeaves('balanced', 1);
        }
      },
    });
  }, [
    isActive,
    bridgeManualSession,
    cancelManualSplit,
    handleDrawCards,
    handleFlipAll,
    handleResetDeck,
    registerGamepadActions,
    runExactCut,
    runFullRiffleSequence,
    runOverhandShuffle,
    runWashShuffle,
    stepManualLeaves,
  ]);

  // Continuous Keyboard + Gamepad Dual-Thumb Analog Loop (runs only when Card Table is active)
  useEffect(() => {
    if (!isActive) {
      keyHoldRef.current = {
        left: false,
        right: false,
        up: false,
        down: false,
        thumbLeft: false,
        thumbRight: false,
        shift: false,
        space: false,
        buttonSplit: false,
      };
      return;
    }

    let loopId = 0;
    let lastFrameMs = performance.now();
    let lastTensionPulse = 0;

    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameMs) / 1000));
      lastFrameMs = now;

      if (!document.hidden) {
        const gp = gamepadFrameRef.current;
        const kh = keyHoldRef.current;
        const anyRiffleKeyHeld =
          kh.thumbLeft || kh.thumbRight || kh.down || kh.left || kh.right || kh.space || kh.buttonSplit;

        if (keyboardNeedsReleaseRef.current && !anyRiffleKeyHeld) {
          keyboardNeedsReleaseRef.current = false;
        }

        const inCooldown = now < riffleCooldownUntilRef.current;

        // 1. Gamepad 1-to-1 continuous dual-thumb riffle (pull distance = exact cards dropped per hand)
        if (gp.connected && deckRef.current.length > 1) {
          if (shuffleStyleRef.current === 'riffle') {
            if (gamepadNeedsReturnRef.current) {
              if (gp.leftThumbPull < 0.06 && gp.rightThumbPull < 0.06) {
                gamepadNeedsReturnRef.current = false;
              }
            } else if (
              !inCooldown &&
              phaseRef.current !== 'bridging' &&
              (gp.leftThumbPull > 0.08 || gp.rightThumbPull > 0.08)
            ) {
              applyDualThumbProgress(gp.leftThumbPull, gp.rightThumbPull, 'Dual-stick riffle');
            }
          } else if (shuffleStyleRef.current === 'cut' && Math.abs(gp.cutAxis) > 0.22 && now - lastTensionPulse > 80) {
            lastTensionPulse = now;
            setCutIndex((prev) => {
              const delta = gp.cutAxis > 0 ? 1 : -1;
              return Math.max(1, Math.min(Math.max(1, deckRef.current.length - 1), prev + delta));
            });
          }
        }

        // 2. Smooth independent keyboard dual-thumb controls (Q = Left thumb, E = Right thumb, Shift = fine precision)
        if (
          shuffleStyleRef.current === 'riffle' &&
          deckRef.current.length > 1 &&
          phaseRef.current !== 'bridging' &&
          !keyboardNeedsReleaseRef.current &&
          !inCooldown
        ) {
          // Smooth controlled split & balance adjustment before weaving starts
          if ((kh.left || kh.right || kh.space || kh.buttonSplit) && !manualSessionRef.current) {
            const speed = kh.left && kh.right ? 0.92 : 0.68;
            setSplitProgress((prev) => {
              const next = Math.min(1, prev + speed * dt);
              if (next > prev && now - lastTensionPulse > 140) {
                hapticsEngine.pulseDeckTension(next);
                lastTensionPulse = now;
              }
              return next;
            });
            if (kh.left && !kh.right) {
              setSplitRatio((r) => Math.max(0.28, Number((r - 0.2 * dt).toFixed(3))));
            } else if (kh.right && !kh.left) {
              setSplitRatio((r) => Math.min(0.72, Number((r + 0.2 * dt).toFixed(3))));
            }
          }

          // Ease parted halves back inward with Up / W before weaving starts
          if (kh.up && !manualSessionRef.current && splitRef.current > 0) {
            setSplitProgress((prev) => {
              const next = Math.max(0, prev - 0.9 * dt);
              if (next === 0) setPhase('idle');
              return next;
            });
          }

          // Continuous smooth dual-thumb release while holding Q (Left), E (Right), or Down/S (Both in lockstep)
          if (kh.thumbLeft || kh.thumbRight || kh.down) {
            keyHoldDurationRef.current += dt;
            // Gentle ease-in ramp over the first 280ms so brief holds stay super controllable
            const ramp = 0.45 + 0.55 * Math.min(1, keyHoldDurationRef.current / 0.28);
            const baseRate = kh.shift ? 0.12 : 0.34; // ~2.9s full sweep normal, ~8.3s Shift precision
            const rate = baseRate * ramp;
            const curLeft = manualSessionRef.current?.leftProgress ?? 0;
            const curRight = manualSessionRef.current?.rightProgress ?? 0;
            const nextLeft = kh.thumbLeft || kh.down ? Math.min(1, curLeft + rate * dt) : curLeft;
            const nextRight = kh.thumbRight || kh.down ? Math.min(1, curRight + rate * dt) : curRight;
            applyDualThumbProgress(nextLeft, nextRight, 'Dual-thumb riffle');
          } else {
            keyHoldDurationRef.current = 0;
          }
        }
      }

      loopId = window.requestAnimationFrame(step);
    };

    loopId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(loopId);
  }, [isActive, applyDualThumbProgress, gamepadFrameRef]);

  // Global Keyboard Shortcuts (active Card Table Shuffle view only)
  useEffect(() => {
    if (!isActive || tableMode === 'examine') return;

    const isTextInput = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      if (target instanceof HTMLInputElement && target.type === 'range') return false;
      const tag = target.tagName;
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (isTextInput(e.target)) return;
      if (document.querySelector('[role="dialog"]')) return;
      // Preserve native arrow-key scrubbing when a range slider is focused, while letting Q/E/Space/Escape riffle seamlessly
      if (
        e.target instanceof HTMLInputElement &&
        e.target.type === 'range' &&
        (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown')
      ) {
        return;
      }

      const key = e.key.toLowerCase();
      const targetIsButton = e.target instanceof HTMLButtonElement;
      if (e.key === 'Shift') {
        keyHoldRef.current.shift = true;
      }

      if (e.key === 'Escape' && (phaseRef.current === 'splitting' || phaseRef.current === 'cascading')) {
        e.preventDefault();
        cancelManualSplit();
        return;
      }

      if (e.code === 'Space' && !targetIsButton) {
        e.preventDefault();
        if (e.repeat) return;
        if (shuffleStyleRef.current === 'riffle' && deckRef.current.length > 1) {
          if (phaseRef.current === 'splitting' || phaseRef.current === 'cascading') {
            bridgeManualSession();
            return;
          }
          if (phaseRef.current === 'idle') {
            keyHoldRef.current.space = true;
            setPhase('splitting');
            setSplitProgress((p) => Math.max(0.18, p));
            soundEngine.playDeckSplit();
          }
        } else if (shuffleStyleRef.current === 'overhand') {
          handleOverhandStrip();
        } else if (shuffleStyleRef.current === 'wash') {
          if (manualWashActiveRef.current) handleGatherManualWash();
          else runWashShuffle();
        } else if (shuffleStyleRef.current === 'cut') {
          runExactCut();
        }
        return;
      }

      // Split balance adjustment before weaving: A / ArrowLeft and D / ArrowRight
      if (
        shuffleStyleRef.current === 'riffle' &&
        (key === 'a' || key === 'd' || e.key === 'ArrowLeft' || e.key === 'ArrowRight')
      ) {
        e.preventDefault();
        if (deckRef.current.length <= 1 || phaseRef.current === 'bridging') return;
        const isLeft = key === 'a' || e.key === 'ArrowLeft';
        if (isLeft) keyHoldRef.current.left = true;
        else keyHoldRef.current.right = true;

        if (!e.repeat && !manualSessionRef.current) {
          if (phaseRef.current === 'idle') {
            setPhase('splitting');
            soundEngine.playDeckSplit();
          }
          setSplitProgress((prev) => Math.min(1, prev + 0.12));
          setSplitRatio((r) =>
            isLeft ? Math.max(0.28, Number((r - 0.025).toFixed(3))) : Math.min(0.72, Number((r + 0.025).toFixed(3)))
          );
          hapticsEngine.pulseDeckTension(Math.max(0.25, splitRef.current));
        }
        return;
      }

      // Ease parted halves back together: W / ArrowUp
      if (shuffleStyleRef.current === 'riffle' && (key === 'w' || e.key === 'ArrowUp')) {
        e.preventDefault();
        keyHoldRef.current.up = true;
        if (!e.repeat && !manualSessionRef.current && splitRef.current > 0) {
          setSplitProgress((prev) => {
            const next = Math.max(0, prev - 0.12);
            if (next === 0) setPhase('idle');
            return next;
          });
        }
        return;
      }

      // Independent Left Thumb (Q / J), Right Thumb (E / L), and Lockstep Both (S / ArrowDown)
      if (shuffleStyleRef.current === 'riffle' && (key === 'q' || key === 'j')) {
        e.preventDefault();
        keyHoldRef.current.thumbLeft = true;
        if (!e.repeat) stepManualLeaves('left', 1);
        return;
      }
      if (shuffleStyleRef.current === 'riffle' && (key === 'e' || key === 'l')) {
        e.preventDefault();
        keyHoldRef.current.thumbRight = true;
        if (!e.repeat) stepManualLeaves('right', 1);
        return;
      }
      if (shuffleStyleRef.current === 'riffle' && (key === 's' || e.key === 'ArrowDown')) {
        e.preventDefault();
        keyHoldRef.current.down = true;
        if (!e.repeat) {
          const curL = manualSessionRef.current?.leftProgress ?? 0;
          const curR = manualSessionRef.current?.rightProgress ?? 0;
          const cardStep = 1 / Math.max(1, Math.floor(deckRef.current.length / 2));
          applyDualThumbProgress(curL + cardStep, curR + cardStep, 'Dual-thumb riffle');
        }
        return;
      }

      if (shuffleStyleRef.current === 'cut' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
        e.preventDefault();
        setCutIndex((prev) =>
          Math.max(1, Math.min(Math.max(1, deckRef.current.length - 1), prev + (e.key === 'ArrowRight' ? 1 : -1)))
        );
        return;
      }

      if (e.key === 'Enter' && !targetIsButton) {
        e.preventDefault();
        if (shuffleStyleRef.current === 'cut') {
          runExactCut();
        } else if (phaseRef.current === 'splitting' || phaseRef.current === 'cascading') {
          bridgeManualSession();
        } else {
          handleDrawCards(1);
        }
      } else if (key === 'f' && !e.metaKey && !e.ctrlKey) {
        handleFlipAll();
      } else if (key === 'r' && !e.metaKey && !e.ctrlKey) {
        handleResetDeck();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (e.key === 'Shift') keyHoldRef.current.shift = false;
      if (e.code === 'Space') {
        const wasHoldingSpace = keyHoldRef.current.space;
        keyHoldRef.current.space = false;
        if (wasHoldingSpace && phaseRef.current === 'splitting' && splitRef.current >= 0.85) {
          runAutoCascade((splitRatioRef.current - 0.5) * 2);
        }
      }
      if (key === 'a' || e.key === 'ArrowLeft') keyHoldRef.current.left = false;
      if (key === 'd' || e.key === 'ArrowRight') keyHoldRef.current.right = false;
      if (key === 'w' || e.key === 'ArrowUp') keyHoldRef.current.up = false;
      if (key === 's' || e.key === 'ArrowDown') keyHoldRef.current.down = false;
      if (key === 'q' || key === 'j') keyHoldRef.current.thumbLeft = false;
      if (key === 'e' || key === 'l') keyHoldRef.current.thumbRight = false;
    };

    const clearHeldInputs = () => {
      keyHoldRef.current = {
        left: false,
        right: false,
        up: false,
        down: false,
        thumbLeft: false,
        thumbRight: false,
        shift: false,
        space: false,
        buttonSplit: false,
      };
      keyHoldDurationRef.current = 0;
      buttonHoldStartRef.current = null;
      dragStateRef.current.active = false;
      dragStateRef.current.pointerId = null;
      dragStateRef.current.dualTouch = null;
    };

    const onVisibilityChange = () => {
      if (document.hidden) clearHeldInputs();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearHeldInputs);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearHeldInputs);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [
    isActive,
    tableMode,
    applyDualThumbProgress,
    bridgeManualSession,
    cancelManualSplit,
    handleDrawCards,
    handleFlipAll,
    handleGatherManualWash,
    handleOverhandStrip,
    handleResetDeck,
    runAutoCascade,
    runExactCut,
    runOverhandShuffle,
    runWashShuffle,
    stepManualLeaves,
  ]);

  // Mouse Glide-and-Lean Pointer Handlers on the Deck Stage
  // Drag downward straight dead-center = 1:1 Perfect Faro; lean left/right to lead either hand!
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (deck.length <= 1 || phase === 'bridging') return;
    if (!manualSessionRef.current && performance.now() < riffleCooldownUntilRef.current) return;
    if (dragStateRef.current.dualTouch?.active) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const curLeft = manualSessionRef.current?.leftProgress ?? 0;
    const curRight = manualSessionRef.current?.rightProgress ?? 0;
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      leftAcc: curLeft,
      rightAcc: curRight,
      moved: false,
      pointerId: e.pointerId,
      dualTouch: dragStateRef.current.dualTouch,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const ds = dragStateRef.current;
    if (!ds.active || ds.pointerId !== e.pointerId || ds.dualTouch?.active) return;

    const totalDx = e.clientX - ds.startX;
    const totalDy = e.clientY - ds.startY;
    const stepDx = e.clientX - ds.lastX;
    const stepDy = e.clientY - ds.lastY;
    const stepDist = Math.hypot(stepDx, stepDy);
    const prevAbsDx = Math.abs(ds.lastX - ds.startX);
    const curAbsDx = Math.abs(totalDx);
    ds.lastX = e.clientX;
    ds.lastY = e.clientY;

    if (shuffleStyle === 'riffle') {
      // Forward glide: downward drag primarily, plus gentle outward drag fallback
      const outwardGain = Math.max(0, curAbsDx - prevAbsDx);
      const forwardPx = Math.max(0, stepDy) + outwardGain * 0.35;
      if (forwardPx > 0.4) {
        ds.moved = true;
        // Slower, precision-weighted glide curve so subtle leans and micro-drops feel effortless
        const speedCurve = 0.68 + 0.48 * Math.min(1, forwardPx / 16);
        const delta = (forwardPx / 275) * speedCurve;
        // Deadband of ±14px keeps straight downward drag a crisp 1:1 Faro weave
        const lean = Math.abs(totalDx) < 14 ? 0 : Math.max(-1, Math.min(1, (totalDx - Math.sign(totalDx) * 14) / 100));
        const leftFactor = lean < 0 ? 1 + Math.abs(lean) * 0.92 : Math.max(0.06, 1 - lean * 0.92);
        const rightFactor = lean > 0 ? 1 + lean * 0.92 : Math.max(0.06, 1 - Math.abs(lean) * 0.92);
        ds.leftAcc = Math.min(1, ds.leftAcc + delta * leftFactor);
        ds.rightAcc = Math.min(1, ds.rightAcc + delta * rightFactor);
        applyDualThumbProgress(ds.leftAcc, ds.rightAcc, 'Mouse glide riffle');
      }
    } else if (shuffleStyle === 'overhand' && Math.abs(totalDy) > 36) {
      ds.startY = e.clientY;
      ds.lastY = e.clientY;
      handleOverhandStrip();
    } else if (shuffleStyle === 'wash') {
      if (manualWashActiveRef.current) {
        applyManualWashDrag(e.clientX, e.clientY, stepDist);
      } else if (Math.hypot(totalDx, totalDy) > 32) {
        handleStartManualWash();
        applyManualWashDrag(e.clientX, e.clientY, 18);
      }
    } else if (shuffleStyle === 'cut') {
      const rect = e.currentTarget.getBoundingClientRect();
      const rel = Math.max(0.05, Math.min(0.95, (e.clientX - rect.left) / rect.width));
      setCutIndex(Math.max(1, Math.min(deck.length - 1, Math.round(rel * deck.length))));
    }
  };

  const handlePointerUp = () => {
    const ds = dragStateRef.current;
    if (!ds.active) return;
    ds.active = false;
    ds.pointerId = null;

    if (shuffleStyle === 'riffle' && manualSessionRef.current) {
      const prog = manualSessionRef.current.interleaved.length / Math.max(1, manualSessionRef.current.totalCards);
      // Only auto-bridge when virtually complete (>= 94%); otherwise hold the exact partial weave
      if (prog >= 0.94) {
        bridgeManualSession();
      }
    }
  };

  // Native Dual-Thumb Multi-Touch Handlers (two fingers control Left & Right hands independently!)
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!manualSessionRef.current && performance.now() < riffleCooldownUntilRef.current) return;
    if (e.touches.length === 2 && shuffleStyle === 'riffle' && deck.length > 1 && phaseRef.current !== 'bridging') {
      const [t0, t1] = [e.touches[0], e.touches[1]];
      const leftTouch = t0.clientX <= t1.clientX ? t0 : t1;
      const rightTouch = t0.clientX <= t1.clientX ? t1 : t0;
      dragStateRef.current.active = false;
      dragStateRef.current.dualTouch = {
        active: true,
        leftId: leftTouch.identifier,
        rightId: rightTouch.identifier,
        leftStartX: leftTouch.clientX,
        leftStartY: leftTouch.clientY,
        rightStartX: rightTouch.clientX,
        rightStartY: rightTouch.clientY,
        leftBase: manualSessionRef.current?.leftProgress ?? 0,
        rightBase: manualSessionRef.current?.rightProgress ?? 0,
      };
      if (!manualSessionRef.current) {
        setPhase('splitting');
        setSplitProgress(0.76);
        soundEngine.playDeckSplit();
      }
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const dt = dragStateRef.current.dualTouch;
    if (!dt?.active || shuffleStyle !== 'riffle') return;

    let leftProg = dt.leftBase;
    let rightProg = dt.rightBase;
    for (let i = 0; i < e.touches.length; i++) {
      const t = e.touches[i];
      if (t.identifier === dt.leftId) {
        const travel = Math.max(0, t.clientY - dt.leftStartY, dt.leftStartX - t.clientX);
        leftProg = Math.min(1, dt.leftBase + travel / 210);
      } else if (t.identifier === dt.rightId) {
        const travel = Math.max(0, t.clientY - dt.rightStartY, t.clientX - dt.rightStartX);
        rightProg = Math.min(1, dt.rightBase + travel / 210);
      }
    }
    applyDualThumbProgress(leftProg, rightProg, 'Dual-touch riffle');
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (dragStateRef.current.dualTouch?.active && e.touches.length < 2) {
      dragStateRef.current.dualTouch = null;
      if (manualSessionRef.current) {
        const prog = manualSessionRef.current.interleaved.length / Math.max(1, manualSessionRef.current.totalCards);
        if (prog >= 0.94) {
          bridgeManualSession();
        }
      }
    }
  };

  // Accessible Tactile Scrubber (0..100: 0..50 splits deck, 50..100 drives balanced dual-thumb release)
  const scrubberValue =
    phase === 'cascading' || phase === 'bridging'
      ? Math.round(50 + cascadeProgress * 50)
      : Math.round(splitProgress * 50);

  const handleRiffleScrubberChange = (rawVal: number) => {
    if (deck.length <= 1) return;
    if (rawVal <= 50 && !manualSessionRef.current) {
      const sp = rawVal / 50;
      if (sp > 0.04 && phase === 'idle') {
        setPhase('splitting');
        soundEngine.playDeckSplit();
      } else if (sp === 0) {
        setPhase('idle');
      }
      setSplitProgress(sp);
      setCascadeProgress(0);
      setActiveLeaves([]);
    } else if (rawVal > 50) {
      const prog = (rawVal - 50) / 50;
      applyDualThumbProgress(prog, prog, 'Precision riffle');
    }
  };

  const handleRiffleScrubberRelease = () => {
    if (phase === 'splitting' && splitProgress >= 0.28) {
      runAutoCascade(0);
    } else if (phase === 'cascading' && manualSessionRef.current) {
      const prog = manualSessionRef.current.interleaved.length / Math.max(1, manualSessionRef.current.totalCards);
      if (prog >= 0.9) bridgeManualSession();
    } else if (phase === 'splitting') {
      setSplitProgress(0);
      setPhase('idle');
    }
  };

  const themeConfig = TABLE_THEMES[tableTheme];
  const isLightSurface = themeConfig.isLightSurface;
  const checkedDrawn = useMemo(() => {
    if (markedIds.size === 0) return null;
    if (lastMarkedCardId && markedIds.has(lastMarkedCardId)) {
      const exact = drawn.find((d) => d.card.id === lastMarkedCardId);
      if (exact) return exact;
    }
    return drawn.find((d) => markedIds.has(d.card.id)) ?? null;
  }, [drawn, lastMarkedCardId, markedIds]);

  const selectedDrawn = useMemo(
    () => (selectedCardId ? drawn.find((d) => d.card.id === selectedCardId) ?? null : null),
    [drawn, selectedCardId]
  );

  const hoveredDrawn = useMemo(
    () => (hoveredCardId ? drawn.find((d) => d.card.id === hoveredCardId) ?? null : null),
    [drawn, hoveredCardId]
  );

  // Strictly lock Band 2 & Inspect Plate to the checked/selected card; fall back to hovered only when nothing is selected.
  const activeBarCard = checkedDrawn ?? selectedDrawn ?? hoveredDrawn ?? null;

  // Dynamic 3D packet thickness: packets visibly thin card-by-card while the center bridge stack grows!
  const totalInDeck = deck.length;
  const fullStackLayers = Math.min(8, Math.max(1, Math.ceil(totalInDeck / 10)));
  const rawLeftCount = manualSession
    ? manualSession.leftRemaining.length
    : phase === 'cascading' || phase === 'bridging'
      ? Math.max(0, Math.round(totalInDeck * splitRatio * (1 - cascadeProgress)))
      : Math.round(totalInDeck * splitRatio);
  const rawRightCount = manualSession
    ? manualSession.rightRemaining.length
    : phase === 'cascading' || phase === 'bridging'
      ? Math.max(0, Math.round(totalInDeck * (1 - splitRatio) * (1 - cascadeProgress)))
      : Math.max(0, totalInDeck - Math.round(totalInDeck * splitRatio));
  const wovenCount = manualSession
    ? manualSession.interleaved.length
    : phase === 'cascading' || phase === 'bridging'
      ? Math.round(totalInDeck * cascadeProgress)
      : 0;

  const isPartedOrWeaving = shuffleStyle === 'riffle' && (splitProgress > 0.03 || cascadeProgress > 0.03 || phase === 'bridging');
  const leftLayers =
    phase === 'bridging'
      ? Math.max(2, Math.ceil(fullStackLayers / 2))
      : isPartedOrWeaving
        ? rawLeftCount === 0
          ? 0
          : Math.min(6, Math.max(1, Math.ceil(rawLeftCount / 7)))
        : Math.max(1, fullStackLayers - 1);
  const rightLayers =
    phase === 'bridging'
      ? Math.max(2, Math.floor(fullStackLayers / 2))
      : isPartedOrWeaving
        ? rawRightCount === 0
          ? 0
          : Math.min(6, Math.max(1, Math.ceil(rawRightCount / 7)))
        : fullStackLayers;
  const wovenLayers =
    phase === 'bridging'
      ? Math.max(3, fullStackLayers)
      : wovenCount > 0
        ? Math.min(10, Math.max(1, Math.ceil(wovenCount / 5)))
        : 0;

  // Drive center woven stack edge striations from the actual recent drop sequence so 1:1 Faro vs clumps is visibly unmistakable
  const wovenLayerSides: Array<'left' | 'right'> = useMemo(() => {
    if (wovenLayers <= 0) return [];
    const source = manualSession
      ? manualSession.dropHistory
      : activeLeaves.length > 0
        ? activeLeaves.map((l) => l.side)
        : [];
    if (source.length >= wovenLayers) {
      return source.slice(source.length - wovenLayers);
    }
    return Array.from({ length: wovenLayers }, (_, i) =>
      source[i] ?? (i % 2 === 0 ? 'left' : 'right')
    );
  }, [wovenLayers, manualSession, activeLeaves]);

  const kinematics = computeRiffleKinematics({
    splitProgress,
    cascadeProgress,
    splitRatio,
    leftThumbProgress: manualSession ? manualSession.leftProgress : cascadeProgress,
    rightThumbProgress: manualSession ? manualSession.rightProgress : cascadeProgress,
    phase,
    bridgeProgress,
  });

  const activePatternSpreadId = isPatternSpreadId(spreadLayout) ? spreadLayout : null;
  const editableSpreadLabels = useMemo(() => {
    if (!activePatternSpreadId) return [];
    const defaults = getDefaultLabelsForSpread(activePatternSpreadId, deckType);
    const raw = customLabelsBySpread[activePatternSpreadId];
    if (!raw) return defaults;
    return defaults.map((fallback, idx) => (typeof raw[idx] === 'string' ? raw[idx] : fallback));
  }, [activePatternSpreadId, customLabelsBySpread, deckType]);
  const activeSpreadLabels = useMemo(
    () =>
      activePatternSpreadId
        ? resolveSpreadLabels(activePatternSpreadId, customLabelsBySpread[activePatternSpreadId], deckType)
        : [],
    [activePatternSpreadId, customLabelsBySpread, deckType]
  );
  // Order drawn cards chronologically left-to-right for Fan and patterned spreads
  const spreadCardsOrdered = useMemo(() => [...drawn].reverse(), [drawn]);
  const allActiveTieNotes = useMemo(
    () => [...activeTableTies.pairings, ...activeTableTies.jokerNotes],
    [activeTableTies]
  );
  const currentActiveTie =
    allActiveTieNotes.length > 0 ? allActiveTieNotes[activeTieIndex % allActiveTieNotes.length] : null;
  const broadsideCards = useMemo(() => {
    if (activePatternSpreadId) {
      return spreadCardsOrdered.filter((item) => item.faceUp).map((item) => item.card);
    }
    if (!currentActiveTie) return faceUpCards;
    const priorityCards =
      currentActiveTie.kind === 'relationship'
        ? [currentActiveTie.cardA, currentActiveTie.cardB]
        : [currentActiveTie.joker, currentActiveTie.courtCard];
    const priorityIds = new Set(priorityCards.map((c) => c.id));
    return [...priorityCards, ...faceUpCards.filter((c) => !priorityIds.has(c.id))];
  }, [activePatternSpreadId, currentActiveTie, faceUpCards, spreadCardsOrdered]);
  const activeSpreadContext = useMemo(() => {
    if (!activePatternSpreadId) return undefined;
    const def = TAROT_SPREADS[activePatternSpreadId];
    const tpl = activeSpreadTemplateId
      ? savedSpreads.find((t) => t.id === activeSpreadTemplateId && t.baseSpreadId === activePatternSpreadId)
      : undefined;
    const labels = spreadCardsOrdered
      .map((item, idx) => (item.faceUp ? activeSpreadLabels[idx] || `Card ${idx + 1}` : null))
      .filter((v): v is string => v !== null);
    return {
      name: tpl ? `${def.name} · ${tpl.name}` : def.name,
      labels,
    };
  }, [activePatternSpreadId, activeSpreadLabels, activeSpreadTemplateId, savedSpreads, spreadCardsOrdered]);
  const anyDrawnFaceDown = useMemo(() => drawn.some((item) => !item.faceUp), [drawn]);

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      {/* Screen-reader live region (active view only) */}
      {isActive && (
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {announcement}
        </div>
      )}

      {/* Slim Deck Selector, Joker Stepper & Quiet Metadata Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#FAF7F0]/10 pb-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Two-state toggle inside Freestyle: Shuffle | Examine */}
          <div
            role="tablist"
            aria-label="Freestyle table mode"
            className="rr-seg flex-wrap gap-0.5"
            style={{ backgroundColor: themeConfig.controlTrayBg }}
          >
            <button
              type="button"
              role="tab"
              aria-selected={tableMode === 'shuffle'}
              data-active={tableMode === 'shuffle' ? 'true' : 'false'}
              onClick={() => {
                setTableMode('shuffle');
                soundEngine.playCardSlide(0, 0.5);
              }}
              className="rr-seg-item px-3 py-1.5 text-xs font-medium flex items-center gap-1.5 shrink-0"
            >
              <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Shuffle</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tableMode === 'examine'}
              data-active={tableMode === 'examine' ? 'true' : 'false'}
              onClick={() => {
                setTableMode('examine');
                soundEngine.playCardSlide(0, 0.5);
              }}
              className="rr-seg-item px-3 py-1.5 text-xs font-medium flex items-center gap-1.5 shrink-0"
            >
              <Eye className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
              <span>Examine</span>
            </button>
          </div>

          {onOpenDeckBackSwitcher && (
            <DeckBackHudPill
              deckType={deckType}
              cardBack={activeCardBack}
              isOpen={deckBackOpen}
              onClick={() => onOpenDeckBackSwitcher('decks')}
            />
          )}

          {/* Direct Card Table Game Launcher (9-Card Golf, Euchre, Truco) */}
          {(onOpenGolf || onOpenEuchre || onOpenTruco) && (
            <div
              className="inline-flex items-center gap-1 rounded-lg border border-[#C89B54]/24 px-1.5 py-1"
              style={{ backgroundColor: themeConfig.controlTrayBg }}
              aria-label="Playable card games"
            >
              {onOpenGolf && (
                <button
                  type="button"
                  data-testid="card-table-open-golf"
                  onClick={onOpenGolf}
                  className="rounded-md px-2.5 py-1 text-[11.5px] font-medium text-[#E8D5A8] hover:bg-[#C89B54]/18 hover:text-[#FAF7F0] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54]"
                >
                  9-Card Golf
                </button>
              )}
              {onOpenEuchre && (
                <button
                  type="button"
                  onClick={onOpenEuchre}
                  className="rounded-md px-2.5 py-1 text-[11.5px] font-medium text-[#DED6C4] hover:bg-[#C89B54]/18 hover:text-[#FAF7F0] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54]"
                >
                  Euchre
                </button>
              )}
              {onOpenTruco && (
                <button
                  type="button"
                  onClick={onOpenTruco}
                  className="rounded-md px-2.5 py-1 text-[11.5px] font-medium text-[#DED6C4] hover:bg-[#C89B54]/18 hover:text-[#FAF7F0] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54]"
                >
                  Truco
                </button>
              )}
            </div>
          )}

          {/* Compact Joker Count Stepper (Shuffle mode) */}
          {tableMode === 'shuffle' && (
            <div
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#FAF7F0]/14 px-2.5 py-1.5"
              style={{ backgroundColor: themeConfig.controlTrayBg }}
              aria-label="Number of Jokers in deck"
            >
              <span className="text-[11px] font-medium text-[#E8D5A8]">Jokers</span>
              <button
                type="button"
                aria-label="Remove joker"
                disabled={jokerCount <= 0}
                onClick={() => handleChangeJokerCount(jokerCount - 1)}
                className="flex h-6 w-6 items-center justify-center rounded-md border border-[#FAF7F0]/15 text-xs font-semibold text-[#FAF7F0] hover:border-[#C89B54]/60 hover:bg-[#FAF7F0]/8 disabled:opacity-35 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54]"
              >
                −
              </button>
              <span
                data-testid="joker-count-value"
                className="min-w-[1.25rem] text-center font-mono text-xs font-semibold tabular-nums text-[#F5DFB0]"
              >
                {jokerCount}
              </span>
              <button
                type="button"
                aria-label="Add joker"
                disabled={jokerCount >= maxJokers}
                title={jokerCount >= maxJokers ? `Maximum ${maxJokers} Jokers for ${deckDef.formatSubtitle}` : 'Add a Joker'}
                onClick={() => handleChangeJokerCount(jokerCount + 1)}
                className="flex h-6 w-6 items-center justify-center rounded-md border border-[#FAF7F0]/15 text-xs font-semibold text-[#FAF7F0] hover:border-[#C89B54]/60 hover:bg-[#FAF7F0]/8 disabled:opacity-35 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54]"
              >
                +
              </button>
            </div>
          )}
        </div>

        {/* Clean unboxed deck stats (zero pills) & quiet Rules link */}
        <div className="flex flex-wrap items-center gap-2.5">
          {tableMode === 'shuffle' && (
            <div
              data-testid="deck-status-summary"
              className="flex flex-wrap items-center gap-2.5 text-xs text-[#DCE6E0] font-mono tabular-nums"
            >
              <span>{deck.length} in deck</span>
              <span aria-hidden="true" className="text-[#C89B54]/60">·</span>
              <span>{drawn.length} drawn</span>
              <span aria-hidden="true" className="text-[#C89B54]/60">·</span>
              <span>
                {shuffleCount} {shuffleCount === 1 ? 'shuffle' : 'shuffles'}
              </span>
              <span aria-hidden="true" className="text-[#C89B54]/60">·</span>
              <span>{disorderPercent}% mixed</span>
            </div>
          )}

          {tableMode === 'shuffle' && (
            <span aria-hidden="true" className="text-[#C89B54]/45">·</span>
          )}

          <button
            type="button"
            data-testid="card-table-rules-folio-btn"
            aria-haspopup="dialog"
            aria-expanded={rulesFolioOpen}
            onClick={() => setRulesFolioOpen(true)}
            className={`inline-flex min-h-[32px] items-center gap-1 rounded-md px-1.5 py-1 font-sans text-xs font-medium tracking-[0.01em] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C89B54] motion-reduce:transition-none ${
              rulesFolioOpen
                ? 'text-[#F3D793] underline decoration-[#C89B54]/75 underline-offset-4'
                : 'text-[#D6C7A3] hover:text-[#FAF5E9] hover:underline hover:decoration-[#C89B54]/60 hover:underline-offset-4'
            }`}
          >
            <span
              aria-hidden="true"
              className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-current/35 font-serif text-[10px] font-semibold leading-none"
            >
              ?
            </span>
            <span>Rules</span>
          </button>
        </div>
      </div>

      {/* Interactive Physical Deck & Tactile Shuffle Stage inside Beveled Walnut Rail */}
      <TableFrame
        theme={tableTheme}
        onFeltContextMenu={tableMode === 'examine' ? undefined : handleFeltContextMenu}
        ariaLabel={
          tableMode === 'examine'
            ? 'Deck folio and tactile examination stage'
            : 'Interactive card deck and shuffle table'
        }
      >
        {tableMode === 'examine' ? (
          <DeckExamineFolio
            isActive={isActive}
            deckType={deckType}
            tableTheme={tableTheme}
            onSwitchToShuffle={() => setTableMode('shuffle')}
          />
        ) : (
          <>
            <div className="flex flex-col items-center justify-between gap-5 lg:flex-row lg:items-center lg:gap-5">
          {/* Left Context & Shuffle Style Switcher */}
          <div className="w-full max-w-sm lg:w-[244px] xl:w-[262px] shrink-0 space-y-3.5 text-center lg:text-left">
            <div>
              <h1
                className={`font-display optical-align text-2xl sm:text-[1.65rem] font-semibold ${
                  isLightSurface ? 'text-[#1E160E]' : 'text-[#FAF7F0]'
                }`}
              >
                <DeckPersonaName deck={deckDef} />
              </h1>
              <p
                className={`mt-0.5 font-mono text-[11px] uppercase tracking-[0.14em] ${
                  isLightSurface ? 'font-semibold text-[#5E3C12]' : 'text-[#E6BE72]'
                }`}
              >
                {deckDef.contextSubtitle}
              </p>
              <p className={`mt-1 text-xs ${isLightSurface ? 'text-[#342719]' : 'text-[#DCE6E0]'}`}>
                {deckDef.subtitle}
              </p>
              {(deckType === 'standard' || deckType === 'wonderland' || deckType === 'thousand-islands' || deckType === 'la-tigra' || deckType === 'edo' || deckType === 'providence' || deckType === 'cimarron' || deckType === 'masorah' || deckType === 'observatory-52' || deckType === 'grimm' || deckType === 'encore') && onOpenGolf && (
                <button
                  type="button"
                  onClick={onOpenGolf}
                  className="rr-link mt-1.5 text-xs font-medium"
                >
                  Play 9-Card Golf →
                </button>
              )}
              {(deckType === 'euchre' || deckType === 'adirondack' || deckType === 'providence') && onOpenEuchre && (
                <button
                  type="button"
                  onClick={onOpenEuchre}
                  className="rr-link mt-1.5 text-xs font-medium"
                >
                  Play 4-Seat Euchre →
                </button>
              )}
              {(deckType === 'spanish' || deckType === 'tarija' || deckType === 'mizan') && onOpenTruco && (
                <button
                  type="button"
                  onClick={onOpenTruco}
                  className="rr-link mt-1.5 text-xs font-medium"
                >
                  Play Truco (1v1 / 2v2) →
                </button>
              )}
            </div>

            <div
              className="rr-seg max-w-full flex-wrap justify-center lg:justify-start gap-0.5"
              style={{ backgroundColor: themeConfig.controlTrayBg }}
            >
              {(
                [
                  { id: 'riffle', label: 'Riffle' },
                  { id: 'overhand', label: 'Overhand' },
                  { id: 'wash', label: 'Wash' },
                  { id: 'cut', label: 'Cut' },
                ] as Array<{ id: ShuffleStyle; label: string }>
              ).map((style) => {
                const active = shuffleStyle === style.id;
                return (
                  <button
                    key={style.id}
                    type="button"
                    aria-pressed={active}
                    data-active={active ? 'true' : 'false'}
                    onClick={() => {
                      stopAnimation();
                      setShuffleStyle(style.id);
                      setSplitProgress(0);
                      setSplitRatio(0.5);
                      setCascadeProgress(0);
                      setManualSession(null);
                      manualSessionRef.current = null;
                      setOverhandSession(null);
                      overhandSessionRef.current = null;
                      setOverhandStripAnim(false);
                      setManualWashActive(false);
                      manualWashActiveRef.current = false;
                      setWashPoses([]);
                      washPosesRef.current = [];
                      activePlanRef.current = null;
                      lastLeafIndexRef.current = -1;
                      setActiveLeaves([]);
                      setPhase('idle');
                    }}
                    className="rr-seg-item px-2.5 py-1.5 text-[11.5px] font-medium shrink-0"
                  >
                    {style.label}
                  </button>
                );
              })}
            </div>

            <p className={`text-xs leading-relaxed ${isLightSurface ? 'text-[#342719]' : 'text-[#DCE6E0]'}`}>
              {shuffleStyle === 'riffle'
                ? 'Drag down to weave a 1:1 Faro (lean left or right to clump), pull dual controller sticks or touch thumbs, or hold Q / E.'
                : shuffleStyle === 'overhand'
                  ? 'Strip packets manually off the right hand onto the left pile using Strip Packet, drag vertically, or press Space.'
                  : shuffleStyle === 'wash'
                    ? 'Spread the deck and swirl cards across the felt with your pointer or finger, then Gather & Square — or use Auto Wash.'
                    : 'Slide the cut marker to choose your split card, then press Enter or Cut Deck.'}
            </p>
            {controllerName && (
              <p className="text-xs">
                <button
                  type="button"
                  onClick={onOpenControls}
                  className="rr-link text-left text-xs font-medium"
                >
                  Controller active: {controllerName}
                </button>
              </p>
            )}
          </div>

          {/* Center Physical Card Stack Arena with 3D Riffle Depth */}
          <div
            ref={washStageRef}
            role="region"
            aria-label="Interactive card deck shuffle surface"
            data-testid="card-shuffle-stage"
            data-phase={manualWashActive ? 'manual-washing' : phase}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            style={{ backgroundColor: themeConfig.arenaInnerBg }}
            className={`relative flex shrink-0 lg:shrink lg:flex-1 min-w-0 ${
              isTarotDeck(deckType) ? 'h-[312px] sm:h-[378px]' : 'h-[288px] sm:h-[344px]'
            } w-full overflow-hidden [--riffle-spread:60px] sm:[--riffle-spread:96px] lg:[--riffle-spread:86px] xl:[--riffle-spread:116px] cursor-grab active:cursor-grabbing select-none touch-none items-center justify-center rounded-xl border border-dashed ${
              isLightSurface
                ? 'border-[#4A3824]/34 shadow-[inset_0_3px_14px_rgba(32,24,14,0.14)]'
                : 'border-[#C89B54]/28 shadow-[inset_0_4px_20px_rgba(0,0,0,0.42)]'
            }`}
          >
            {deck.length === 0 ? (
              <div className="flex flex-col items-center gap-3 text-center px-4">
                <p className={`font-display text-base ${isLightSurface ? 'font-semibold text-[#1E160E]' : 'text-[#E7DEC8]'}`}>
                  Deck Empty.
                </p>
                <p className={`text-xs ${isLightSurface ? 'text-[#3A2C1D]' : 'text-[#DCE6E0]'}`}>
                  All cards have been dealt onto the table.
                </p>
                <button
                  type="button"
                  onClick={handleResetDeck}
                  className="rounded-lg bg-[#C89B54] px-4 py-2 text-xs font-semibold text-[#111915] hover:bg-[#D7AC67] transition-colors whitespace-nowrap"
                >
                  Restack <DeckPersonaName deck={deckDef} /> ({deckDef.contextSubtitle})
                </button>
              </div>
            ) : (
              <div className="relative flex h-full w-full items-center justify-center pb-4">
                {/* Soft Dynamic Ground Shadow across Felt */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute top-[53%] z-0 ${
                    isTarotDeck(deckType)
                      ? 'h-[246px] w-[144px] sm:h-[304px] sm:w-[178px]'
                      : 'h-[206px] w-[154px] sm:h-[258px] sm:w-[196px]'
                  } -translate-y-1/2 rounded-[16px] bg-black/52 blur-xl transition-all duration-100`}
                  style={{
                    transform: `translate3d(0, ${kinematics.shadowOffsetY.toFixed(1)}px, 0) scaleX(${kinematics.shadowScaleX.toFixed(3)}) scaleY(${
                      phase === 'bridging' ? 1.08 : 1
                    })`,
                    opacity: kinematics.shadowOpacity,
                  }}
                />

                {/* Growing Center Woven Diamond Stack & Bow-Up Bridge Spine */}
                {wovenLayers > 0 && (
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute z-10 ${
                      isTarotDeck(deckType)
                        ? 'h-[249px] w-[144px] sm:h-[314px] sm:w-[182px]'
                        : 'h-[214px] w-[152px] sm:h-[268px] sm:w-[192px]'
                    } will-change-transform`}
                    style={{
                      transform: `perspective(1100px) translate3d(0, ${(kinematics.bridgeLiftPx + 8 - wovenLayers * 0.95).toFixed(1)}px, 0) rotateX(${kinematics.bridgeArchXDeg.toFixed(1)}deg) scale(${kinematics.bridgeScale.toFixed(3)})`,
                      transition: phase === 'bridging' ? 'none' : 'transform 140ms cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                  >
                    {wovenLayerSides.map((side, i) => {
                      const isLeftLayer = side === 'left';
                      const rawOffset = isLeftLayer ? -6.5 : 6.5;
                      const interlockOffset =
                        phase === 'bridging'
                          ? rawOffset * 0.55 * (1 - kinematics.waterfallProgress)
                          : rawOffset;
                      const edgeTint = isLeftLayer ? '#F6E6C6' : '#DCEBE2';
                      const edgeBorder = isLeftLayer ? '#D6B67A' : '#9EBFAF';
                      const edgeBottom = isLeftLayer ? '#8E7342' : '#587868';
                      const edgeShadow = isLeftLayer
                        ? '-2px 1.5px 2px rgba(0, 0, 0, 0.42)'
                        : '2px 1.5px 2px rgba(0, 0, 0, 0.42)';
                      return (
                        <div
                          key={i}
                          className="absolute inset-0 rounded-[12px] border"
                          style={{
                            backgroundColor: edgeTint,
                            borderTopColor: edgeBorder,
                            borderRightColor: edgeBorder,
                            borderLeftColor: edgeBorder,
                            borderBottomColor: edgeBottom,
                            boxShadow: edgeShadow,
                            transform: `translate3d(${interlockOffset.toFixed(2)}px, ${(wovenLayers - i) * 2.2}px, 0)`,
                          }}
                        />
                      );
                    })}
                    <div className="relative h-full w-full overflow-hidden rounded-[12px]">
                      <CardBackArt
                        deckType={deckType}
                        className="relative h-full w-full shadow-[0_16px_30px_rgba(0,0,0,0.5)]"
                      />
                      {/* Arched spine highlight visible during bow-up bridge */}
                      {kinematics.bridgeSpineGlow > 0.02 && (
                        <div
                          className="pointer-events-none absolute inset-0"
                          style={{
                            opacity: kinematics.bridgeSpineGlow * 0.72,
                            background:
                              'linear-gradient(90deg, rgba(0,0,0,0.24) 0%, rgba(255,244,214,0.28) 48%, rgba(255,250,235,0.42) 50%, rgba(255,244,214,0.22) 52%, rgba(0,0,0,0.26) 100%)',
                          }}
                        />
                      )}
                    </div>
                  </div>
                )}

                {/* Rapid Cascading Bow-Up Bridge Waterfall Leaves */}
                {phase === 'bridging' && (
                  <div
                    key={`bridge-wf-${shuffleCount}`}
                    aria-hidden="true"
                    className="pointer-events-none absolute z-30 flex items-center justify-center"
                  >
                    {Array.from({ length: 9 }).map((_, idx) => {
                      const fromLeft = idx % 2 === 0;
                      const startX = (fromLeft ? -1 : 1) * (20 - idx * 1.8);
                      const rot = (fromLeft ? -1 : 1) * (5.5 - idx * 0.5);
                      const endY = (8 - idx) * 0.7;
                      return (
                        <div
                          key={idx}
                          className={`bridge-waterfall-card pointer-events-none absolute ${
                            isTarotDeck(deckType)
                              ? 'h-[249px] w-[144px] sm:h-[311px] sm:w-[180px]'
                              : 'h-[212px] w-[150px] sm:h-[266px] sm:w-[190px]'
                          } will-change-transform`}
                          style={
                            {
                              animationDelay: `${68 + idx * 18}ms`,
                              '--wf-start-x': `${startX.toFixed(1)}px`,
                              '--wf-rot': `${rot.toFixed(1)}deg`,
                              '--wf-end-y': `${endY.toFixed(1)}px`,
                            } as React.CSSProperties
                          }
                        >
                          <CardBackArt
                            deckType={deckType}
                            className="h-full w-full shadow-[0_10px_18px_rgba(0,0,0,0.34)]"
                          />
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Swirling Tabletop Wash Shuffle Cards */}
                {phase === 'washing' && (
                  <div className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center" aria-hidden="true">
                    {WASH_SCATTER_CARDS.map((card, i) => (
                      <div
                        key={i}
                        className={`wash-swirl-card absolute ${
                          isTarotDeck(deckType)
                            ? 'h-[211px] w-[122px] sm:h-[263px] sm:w-[152px]'
                            : 'h-[180px] w-[128px] sm:h-[224px] sm:w-[160px]'
                        }`}
                        style={
                          {
                            animationDelay: `${card.delayMs}ms`,
                            '--wash-x1': `${card.x1}px`,
                            '--wash-y1': `${card.y1}px`,
                            '--wash-r1': `${card.r1}deg`,
                            '--wash-x2': `${card.x2}px`,
                            '--wash-y2': `${card.y2}px`,
                            '--wash-r2': `${card.r2}deg`,
                          } as React.CSSProperties
                        }
                      >
                        <CardBackArt
                          deckType={deckType}
                          className="h-full w-full shadow-[0_12px_24px_rgba(0,0,0,0.46)]"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {/* Manual Tactile Spread-and-Swirl Wash Felt Surface */}
                {shuffleStyle === 'wash' && manualWashActive && washPoses.length > 0 && (
                  <div className="absolute inset-0 z-40" data-testid="manual-wash-arena">
                    {washPoses.map((pose, idx) => (
                      <div
                        key={idx}
                        className={`pointer-events-none absolute ${
                          isTarotDeck(deckType)
                            ? 'h-[131px] w-[76px] sm:h-[162px] sm:w-[94px]'
                            : 'h-[112px] w-[80px] sm:h-[138px] sm:w-[98px]'
                        } -translate-x-1/2 -translate-y-1/2 transition-transform duration-75`}
                        style={{
                          left: `${pose.xPct}%`,
                          top: `${pose.yPct}%`,
                          zIndex: pose.z,
                          transform: `translate(-50%, -50%) rotate(${pose.rotation}deg)`,
                        }}
                      >
                        <CardBackArt
                          deckType={deckType}
                          className="h-full w-full shadow-[0_8px_18px_rgba(0,0,0,0.48)]"
                        />
                      </div>
                    ))}
                    <div className="pointer-events-none absolute bottom-2 left-1/2 z-[120] -translate-x-1/2 whitespace-nowrap rounded-md bg-black/65 px-2.5 py-0.5 font-mono text-[11px] text-[#E8D09B] backdrop-blur-xs">
                      Drag &amp; swirl cards across felt · {disorderPercent}% mixed
                    </div>
                  </div>
                )}

                {/* Developed Manual Overhand Packet-Strip Session (Two Distinct Packets) */}
                {shuffleStyle === 'overhand' && overhandSession && (
                  <div
                    className="relative z-30 flex h-full w-full items-center justify-center gap-10 sm:gap-20 pb-7 pt-2"
                    data-testid="overhand-session-stage"
                  >
                    {/* Left Receiving Pile (growing as chunks strip over) */}
                    <div className="relative flex flex-col items-center">
                      <div className={`relative ${
                        isTarotDeck(deckType)
                          ? 'h-[197px] w-[114px] sm:h-[242px] sm:w-[140px]'
                          : 'h-[168px] w-[120px] sm:h-[206px] sm:w-[148px]'
                      }`}>
                        {overhandSession.built.length === 0 ? (
                          <div className="flex h-full w-full items-center justify-center rounded-[12px] border border-dashed border-[#C89B54]/35 bg-black/15 text-[11px] text-[#DCE6E0]/75">
                            Stripped pile
                          </div>
                        ) : (
                          <>
                            {Array.from({ length: Math.min(6, Math.max(1, Math.ceil(overhandSession.built.length / 8))) }).map((_, i, arr) => {
                              const depth = arr.length - i;
                              return (
                                <div
                                  key={i}
                                  className="pointer-events-none absolute inset-0 rounded-[12px] border border-[#C5B08B]"
                                  style={{
                                    backgroundColor: depth % 2 === 0 ? '#E4DAC3' : '#F3ECDA',
                                    transform: `translate3d(${-(depth - 1) * 0.5}px, ${depth * 2.1}px, 0)`,
                                  }}
                                />
                              );
                            })}
                            <div
                              className={`relative h-full w-full overflow-hidden rounded-[12px] transition-transform duration-150 ${
                                overhandStripAnim ? '-translate-y-1.5 scale-[1.03]' : ''
                              }`}
                            >
                              <CardBackArt deckType={deckType} className="h-full w-full shadow-[0_14px_26px_rgba(0,0,0,0.48)]" />
                            </div>
                          </>
                        )}
                      </div>
                      <span className="mt-4 font-mono text-[11px] font-medium text-[#E8D09B] tabular-nums">
                        Stripped {overhandSession.built.length}
                      </span>
                    </div>

                    {/* Right Drawing Hand (shrinking as chunks peel off) */}
                    <div className="relative flex flex-col items-center">
                      <div className={`relative ${
                        isTarotDeck(deckType)
                          ? 'h-[197px] w-[114px] sm:h-[242px] sm:w-[140px]'
                          : 'h-[168px] w-[120px] sm:h-[206px] sm:w-[148px]'
                      }`}>
                        {overhandSession.remaining.length === 0 ? (
                          <div className="flex h-full w-full items-center justify-center rounded-[12px] border border-dashed border-[#C89B54]/35 bg-black/15 text-[11px] text-[#DCE6E0]/75">
                            Hand empty
                          </div>
                        ) : (
                          <>
                            {Array.from({ length: Math.min(6, Math.max(1, Math.ceil(overhandSession.remaining.length / 8))) }).map((_, i, arr) => {
                              const depth = arr.length - i;
                              return (
                                <div
                                  key={i}
                                  className="pointer-events-none absolute inset-0 rounded-[12px] border border-[#C5B08B]"
                                  style={{
                                    backgroundColor: depth % 2 === 0 ? '#E4DAC3' : '#F3ECDA',
                                    transform: `translate3d(${(depth - 1) * 0.5}px, ${depth * 2.1}px, 0)`,
                                  }}
                                />
                              );
                            })}
                            <div
                              className={`relative h-full w-full overflow-hidden rounded-[12px] transition-transform duration-150 ${
                                overhandStripAnim ? '-translate-x-8 -translate-y-3 -rotate-6' : ''
                              }`}
                            >
                              <CardBackArt deckType={deckType} className="h-full w-full shadow-[0_14px_26px_rgba(0,0,0,0.48)]" />
                            </div>
                          </>
                        )}
                      </div>
                      <span className="mt-4 font-mono text-[11px] font-medium text-[#DCE6E0] tabular-nums">
                        Holding {overhandSession.remaining.length}
                      </span>
                    </div>

                    <div
                      data-testid="overhand-live-status"
                      className="pointer-events-none absolute bottom-1.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-black/60 px-2.5 py-0.5 font-mono text-[11px] text-[#E8D09B] tabular-nums backdrop-blur-xs"
                    >
                      Holding {overhandSession.remaining.length} · Stripped {overhandSession.built.length}
                      {overhandSession.lastChunkSize > 0 ? ` · Peel ${overhandSession.lastChunkSize}` : ''}
                    </div>
                  </div>
                )}

                {/* Left Packet (corner-to-corner V-interlock + live thumb curl + split seam glint) */}
                {leftLayers > 0 && phase !== 'washing' && !manualWashActive && !(shuffleStyle === 'overhand' && overhandSession) && (
                  <div
                    className={`absolute z-20 ${
                      isTarotDeck(deckType)
                        ? 'h-[231px] w-[134px] sm:h-[266px] sm:w-[154px]'
                        : 'h-[196px] w-[140px] sm:h-[228px] sm:w-[162px]'
                    } will-change-transform`}
                    style={{
                      transform:
                        shuffleStyle === 'overhand'
                          ? `translate3d(${-overhandShift * 42}px, ${-overhandShift * 26}px, 0) rotate(${-overhandShift * 7}deg)`
                          : phase === 'cutting'
                            ? 'translate3d(-88px, -16px, 0) rotate(-6deg)'
                            : `perspective(1100px) translate3d(calc(var(--riffle-spread) * ${kinematics.left.spreadFactor.toFixed(3)}), ${kinematics.left.liftPx.toFixed(1)}px, 0) rotate(${kinematics.left.rotateZDeg.toFixed(1)}deg) rotateY(${kinematics.left.rotateYDeg.toFixed(1)}deg) rotateX(${kinematics.left.rotateXDeg.toFixed(1)}deg) scale(${kinematics.left.scale.toFixed(3)})`,
                      opacity: kinematics.left.opacity,
                      transition: phase === 'bridging' ? 'none' : 'transform 105ms cubic-bezier(0.2, 0.9, 0.3, 1), opacity 100ms linear',
                    }}
                  >
                    {Array.from({ length: leftLayers }).map((_, i) => {
                      // Paint bottom-most card first so each upper card leaves a crisp horizontal edge striation visible
                      const depth = leftLayers - i;
                      const isEven = depth % 2 === 0;
                      const sideBorder = isEven ? '#BFA984' : '#D3C5A8';
                      return (
                        <div
                          key={i}
                          className="pointer-events-none absolute inset-0 rounded-[12px] border"
                          style={{
                            backgroundColor: isEven ? '#E6DCC5' : '#F3ECDA',
                            borderTopColor: sideBorder,
                            borderRightColor: sideBorder,
                            borderLeftColor: sideBorder,
                            borderBottomColor: '#7E6F56',
                            boxShadow: '0 1px 0 rgba(16, 12, 8, 0.36)',
                            transform: `translate3d(${-(depth - 1) * 0.38}px, ${depth * 2.35}px, 0)`,
                          }}
                        />
                      );
                    })}
                    <div className="relative h-full w-full overflow-hidden rounded-[12px]">
                      <CardBackArt deckType={deckType} className="relative h-full w-full" />

                      {/* Live Inner-Corner Paper Bend & Curl Specular Shading */}
                      {shuffleStyle === 'riffle' && kinematics.left.curlTension > 0.03 && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0"
                          style={{
                            opacity: kinematics.left.curlTension,
                            background:
                              'linear-gradient(122deg, rgba(0,0,0,0) 42%, rgba(255,244,214,0.22) 72%, rgba(255,250,235,0.34) 84%, rgba(0,0,0,0.32) 100%)',
                          }}
                        />
                      )}

                      {/* Tactile Overhead Thumb-Press Shadow (inner-bottom thumb grip zone) */}
                      {shuffleStyle === 'riffle' && kinematics.left.thumbShadowOpacity > 0.04 && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0"
                          style={{
                            opacity: kinematics.left.thumbShadowOpacity,
                            background:
                              'radial-gradient(ellipse 52% 40% at 88% 82%, rgba(18,12,8,0.46) 0%, rgba(28,18,10,0.2) 52%, transparent 80%)',
                          }}
                        />
                      )}

                      {/* Cream Parchment Card-Edge Split Seam Preview Glint */}
                      {shuffleStyle === 'riffle' && kinematics.left.seamGlintOpacity > 0.04 && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute right-0 top-[6px] bottom-[6px] w-[4px] rounded-r-[8px]"
                          style={{
                            opacity: kinematics.left.seamGlintOpacity,
                            background:
                              'linear-gradient(180deg, rgba(255,248,230,0.25) 0%, rgba(255,248,228,0.92) 48%, rgba(235,220,185,0.35) 100%)',
                            boxShadow: '-1px 0 6px rgba(255,244,214,0.45)',
                          }}
                        />
                      )}
                    </div>
                  </div>
                )}

                {/* Right Packet (corner-to-corner V-interlock + live thumb curl + split seam glint) */}
                {rightLayers > 0 && phase !== 'washing' && !manualWashActive && !(shuffleStyle === 'overhand' && overhandSession) && (
                  <div
                    className={`absolute z-20 ${
                      isTarotDeck(deckType)
                        ? 'h-[231px] w-[134px] sm:h-[266px] sm:w-[154px]'
                        : 'h-[196px] w-[140px] sm:h-[228px] sm:w-[162px]'
                    } will-change-transform`}
                    style={{
                      transform:
                        shuffleStyle === 'overhand'
                          ? `translate3d(${overhandShift * 34}px, ${overhandShift * 14}px, 0) rotate(${overhandShift * 4}deg)`
                          : phase === 'cutting'
                            ? 'translate3d(88px, 16px, 0) rotate(6deg)'
                            : `perspective(1100px) translate3d(calc(var(--riffle-spread) * ${kinematics.right.spreadFactor.toFixed(3)}), ${kinematics.right.liftPx.toFixed(1)}px, 0) rotate(${kinematics.right.rotateZDeg.toFixed(1)}deg) rotateY(${kinematics.right.rotateYDeg.toFixed(1)}deg) rotateX(${kinematics.right.rotateXDeg.toFixed(1)}deg) scale(${kinematics.right.scale.toFixed(3)})`,
                      opacity: kinematics.right.opacity,
                      transition: phase === 'bridging' ? 'none' : 'transform 105ms cubic-bezier(0.2, 0.9, 0.3, 1), opacity 100ms linear',
                    }}
                  >
                    {Array.from({ length: rightLayers }).map((_, i) => {
                      // Paint bottom-most card first so each upper card leaves a crisp horizontal edge striation visible
                      const depth = rightLayers - i;
                      const isEven = depth % 2 === 0;
                      const xShift = isPartedOrWeaving ? (depth - 1) * 0.38 : 0;
                      const sideBorder = isEven ? '#BFA984' : '#D3C5A8';
                      return (
                        <div
                          key={i}
                          className="pointer-events-none absolute inset-0 rounded-[12px] border"
                          style={{
                            backgroundColor: isEven ? '#E6DCC5' : '#F3ECDA',
                            borderTopColor: sideBorder,
                            borderRightColor: sideBorder,
                            borderLeftColor: sideBorder,
                            borderBottomColor: '#7E6F56',
                            boxShadow: '0 1px 0 rgba(16, 12, 8, 0.36)',
                            transform: `translate3d(${xShift}px, ${depth * 2.35}px, 0)`,
                          }}
                        />
                      );
                    })}
                    <div className="relative h-full w-full overflow-hidden rounded-[12px]">
                      <CardBackArt deckType={deckType} className="relative h-full w-full" />

                      {/* Live Inner-Corner Paper Bend & Curl Specular Shading */}
                      {shuffleStyle === 'riffle' && kinematics.right.curlTension > 0.03 && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0"
                          style={{
                            opacity: kinematics.right.curlTension,
                            background:
                              'linear-gradient(238deg, rgba(0,0,0,0) 42%, rgba(255,244,214,0.22) 72%, rgba(255,250,235,0.34) 84%, rgba(0,0,0,0.32) 100%)',
                          }}
                        />
                      )}

                      {/* Tactile Overhead Thumb-Press Shadow (inner-bottom thumb grip zone) */}
                      {shuffleStyle === 'riffle' && kinematics.right.thumbShadowOpacity > 0.04 && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0"
                          style={{
                            opacity: kinematics.right.thumbShadowOpacity,
                            background:
                              'radial-gradient(ellipse 52% 40% at 12% 82%, rgba(18,12,8,0.46) 0%, rgba(28,18,10,0.2) 52%, transparent 80%)',
                          }}
                        />
                      )}

                      {/* Cream Parchment Card-Edge Split Seam Preview Glint */}
                      {shuffleStyle === 'riffle' && kinematics.right.seamGlintOpacity > 0.04 && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute left-0 top-[6px] bottom-[6px] w-[4px] rounded-l-[8px]"
                          style={{
                            opacity: kinematics.right.seamGlintOpacity,
                            background:
                              'linear-gradient(180deg, rgba(255,248,230,0.25) 0%, rgba(255,248,228,0.92) 48%, rgba(235,220,185,0.35) 100%)',
                            boxShadow: '1px 0 6px rgba(255,244,214,0.45)',
                          }}
                        />
                      )}
                    </div>
                  </div>
                )}

                {/* Individual Parabolic Falling Riffle Leaves Peeling Off Left/Right Corners */}
                {phase !== 'bridging' &&
                  activeLeaves.map((leaf) => {
                    const isLeft = leaf.side === 'left';
                    const endX = (isLeft ? -15 : 15) + (leaf.id % 3 - 1) * 1.4;
                    const endY = 5 - leaf.index * 0.9;
                    const endRot = (isLeft ? -2.8 : 2.8) + (leaf.id % 3 - 1) * 0.45;
                    return (
                      <div
                        key={leaf.id}
                        className={`pointer-events-none absolute ${
                          isTarotDeck(deckType)
                            ? 'h-[249px] w-[144px] sm:h-[307px] sm:w-[178px]'
                            : 'h-[210px] w-[150px] sm:h-[264px] sm:w-[188px]'
                        } will-change-transform ${
                          isLeft ? 'riffle-leaf-left' : 'riffle-leaf-right'
                        }`}
                        style={
                          {
                            zIndex: 30 + leaf.index,
                            '--leaf-end-x': `${endX.toFixed(1)}px`,
                            '--leaf-end-y': `${endY.toFixed(1)}px`,
                            '--leaf-end-rot': `${endRot.toFixed(1)}deg`,
                          } as React.CSSProperties
                        }
                      >
                        <div className="relative h-full w-full overflow-hidden rounded-[12px]">
                          <CardBackArt
                            deckType={deckType}
                            className="h-full w-full shadow-[0_14px_22px_rgba(0,0,0,0.52)]"
                          />
                          {/* Subtle warm-left vs cool-right directional paper-edge tint & shadow so 1:1 interleaving reads at a glance */}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 rounded-[12px]"
                            style={{
                              boxShadow: isLeft
                                ? 'inset 3px 0 0 rgba(246, 220, 162, 0.55), inset -1px 0 10px rgba(0, 0, 0, 0.28)'
                                : 'inset -3px 0 0 rgba(196, 232, 218, 0.55), inset 1px 0 10px rgba(0, 0, 0, 0.28)',
                              background: isLeft
                                ? 'linear-gradient(90deg, rgba(255, 235, 184, 0.14) 0%, transparent 28%)'
                                : 'linear-gradient(270deg, rgba(194, 235, 220, 0.14) 0%, transparent 28%)',
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}

                {/* Cut Position Indicator when in Cut Mode */}
                {shuffleStyle === 'cut' && (
                  <div
                    className="pointer-events-none absolute bottom-1.5 left-1/2 z-40 -translate-x-1/2 whitespace-nowrap rounded-md bg-black/70 px-2.5 py-0.5 text-center backdrop-blur-xs"
                    aria-hidden="true"
                  >
                    <span className="font-mono text-[11px] text-[#E8D09B] tabular-nums">
                      Cut line · Card {cutIndex} of {deck.length}
                    </span>
                  </div>
                )}

                {/* Dual Brass Thumb Release Gauges (visible only during active manual riffle) */}
                {shuffleStyle === 'riffle' && manualSession && phase !== 'bridging' && (
                  <>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 flex flex-col items-center gap-1.5"
                    >
                      <span className="font-mono text-[10px] font-semibold text-[#E8C882]">L</span>
                      <div className="relative h-28 w-1.5 overflow-hidden rounded-full bg-black/45 ring-1 ring-[#C89B54]/25">
                        <div
                          className="absolute bottom-0 left-0 right-0 rounded-full bg-[#C89B54] transition-all duration-75"
                          style={{ height: `${Math.round(manualSession.leftProgress * 100)}%` }}
                        />
                      </div>
                      <span className="font-mono text-[10px] text-[#DCE6E0] tabular-nums">
                        {manualSession.leftRemaining.length}
                      </span>
                    </div>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 flex flex-col items-center gap-1.5"
                    >
                      <span className="font-mono text-[10px] font-semibold text-[#E8C882]">R</span>
                      <div className="relative h-28 w-1.5 overflow-hidden rounded-full bg-black/45 ring-1 ring-[#C89B54]/25">
                        <div
                          className="absolute bottom-0 left-0 right-0 rounded-full bg-[#C89B54] transition-all duration-75"
                          style={{ height: `${Math.round(manualSession.rightProgress * 100)}%` }}
                        />
                      </div>
                      <span className="font-mono text-[10px] text-[#DCE6E0] tabular-nums">
                        {manualSession.rightRemaining.length}
                      </span>
                    </div>
                  </>
                )}

                {/* Subtle Split Tension & Live Packet / Faro Weave Readout */}
                {shuffleStyle === 'riffle' && (splitProgress > 0.05 || cascadeProgress > 0.05) && (
                  <div
                    data-testid="riffle-live-status"
                    className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-black/65 px-2.5 py-0.5 font-mono text-[11px] text-[#E8D09B] tabular-nums backdrop-blur-xs"
                  >
                    {phase === 'bridging'
                      ? 'Bridging deck'
                      : manualSession
                        ? (() => {
                            const ev = evaluateRiffleEvenness(manualSession.dropHistory);
                            const quality =
                              manualSession.dropHistory.length >= 4
                                ? ev.isPerfectFaro
                                  ? '100% Faro'
                                  : `${ev.alternatingPercent}% weave`
                                : `${Math.round(cascadeProgress * 100)}% woven`;
                            return `L ${manualSession.leftRemaining.length} · R ${manualSession.rightRemaining.length} · ${quality}`;
                          })()
                        : phase === 'cascading'
                          ? `Interleaving ${Math.round(cascadeProgress * 100)}%`
                          : `Split ${Math.round(splitProgress * 100)}% (${Math.round(deck.length * splitRatio)} / ${deck.length - Math.round(deck.length * splitRatio)}) · Q/E thumbs · Space bridge`}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Primary Action Column */}
          <div className="flex w-full max-w-sm lg:w-[228px] xl:w-[240px] shrink-0 flex-col gap-2">
            <button
              type="button"
              onClick={() => handleDrawCards(1)}
              disabled={deck.length === 0}
              className="rr-btn-primary w-full px-5 py-2.5 text-sm shadow-sm"
            >
              <Layers className="h-4 w-4 shrink-0" aria-hidden="true" />
              Draw Card
            </button>

            {shuffleStyle === 'riffle' ? (
              <button
                type="button"
                disabled={deck.length <= 1}
                onPointerDown={() => {
                  if (deck.length <= 1 || phase !== 'idle') return;
                  buttonHoldStartRef.current = performance.now();
                  keyHoldRef.current.buttonSplit = true;
                  setPhase('splitting');
                  soundEngine.playDeckSplit();
                }}
                onPointerUp={() => {
                  const started = buttonHoldStartRef.current;
                  buttonHoldStartRef.current = null;
                  keyHoldRef.current.buttonSplit = false;
                  if (!started) return;
                  const heldMs = performance.now() - started;
                  if (heldMs < 240 || splitRef.current < 0.25) {
                    runFullRiffleSequence();
                  } else {
                    runAutoCascade((splitRatioRef.current - 0.5) * 2);
                  }
                }}
                onPointerLeave={() => {
                  if (buttonHoldStartRef.current !== null) {
                    buttonHoldStartRef.current = null;
                    keyHoldRef.current.buttonSplit = false;
                    if (splitRef.current >= 0.25) runAutoCascade((splitRatioRef.current - 0.5) * 2);
                    else {
                      setSplitProgress(0);
                      setPhase('idle');
                    }
                  }
                }}
                onClick={(e) => {
                  if (e.detail === 0) {
                    runFullRiffleSequence();
                  }
                }}
                className="rr-btn-secondary w-full px-3 py-2 text-xs"
              >
                <Shuffle className="h-3.5 w-3.5 text-[#E6C580] shrink-0" aria-hidden="true" />
                Pull &amp; Riffle
              </button>
            ) : shuffleStyle === 'overhand' ? (
              <button
                type="button"
                disabled={deck.length <= 2}
                onClick={handleOverhandStrip}
                className="rr-btn-secondary w-full px-3 py-2 text-xs"
              >
                <Shuffle className="h-3.5 w-3.5 text-[#E6C580] shrink-0" aria-hidden="true" />
                {overhandSession?.remaining.length === 0 ? 'Square Pass' : 'Strip Packet'}
              </button>
            ) : shuffleStyle === 'wash' ? (
              <button
                type="button"
                disabled={deck.length <= 1 || phase === 'washing'}
                onClick={() => (manualWashActive ? handleGatherManualWash() : handleStartManualWash())}
                className="rr-btn-secondary w-full px-3 py-2 text-xs"
              >
                <Shuffle className="h-3.5 w-3.5 text-[#E6C580] shrink-0" aria-hidden="true" />
                {manualWashActive ? 'Gather & Square' : 'Spread to Wash'}
              </button>
            ) : (
              <button
                type="button"
                disabled={deck.length <= 1}
                onClick={() => runExactCut()}
                className="rr-btn-secondary w-full px-3 py-2 text-xs"
              >
                <Scissors className="h-3.5 w-3.5 text-[#E6C580] shrink-0" aria-hidden="true" />
                Cut Deck
              </button>
            )}

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleDrawCards(3)}
                disabled={deck.length === 0}
                className="rr-btn-ghost px-2.5 py-2 text-xs"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#D4AB60] shrink-0" aria-hidden="true" />
                Draw 3
              </button>
              {shuffleStyle === 'wash' ? (
                <button
                  type="button"
                  disabled={deck.length <= 1 || phase === 'washing'}
                  onClick={runWashShuffle}
                  className="rr-btn-ghost px-2.5 py-2 text-xs"
                >
                  Auto Wash
                </button>
              ) : shuffleStyle === 'overhand' ? (
                <button
                  type="button"
                  disabled={deck.length <= 2}
                  onClick={runOverhandShuffle}
                  className="rr-btn-ghost px-2.5 py-2 text-xs"
                >
                  Auto Pass
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleResetDeck}
                  className="rr-btn-ghost px-2.5 py-2 text-xs"
                >
                  <RotateCcw className="h-3 w-3 shrink-0" aria-hidden="true" />
                  Reset
                </button>
              )}
            </div>

            {shuffleStyle === 'overhand' && (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={!overhandSession}
                  onClick={handleFinishOverhand}
                  className="rr-btn-ghost px-2.5 py-1.5 text-[11px]"
                >
                  Finish Pass
                </button>
                <button
                  type="button"
                  onClick={handleResetDeck}
                  className="rr-btn-ghost px-2.5 py-1.5 text-[11px]"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  Reset Deck
                </button>
              </div>
            )}

            {shuffleStyle === 'wash' && (
              <button
                type="button"
                onClick={handleResetDeck}
                className="rr-btn-ghost w-full px-2.5 py-1.5 text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset Deck Order
              </button>
            )}
          </div>
        </div>

        {/* Accessible Tactile Control Bar (Precision Riffle Scrubber + Granular Left/Right Thumb Controls) */}
        {shuffleStyle === 'riffle' && deck.length > 1 && (
          <div
            className={`mt-6 border-t pt-4 ${
              isLightSurface ? 'border-[#3A2B1C]/18' : 'border-[#FAF7F0]/10'
            }`}
          >
            <div
              className={`flex flex-wrap items-center justify-between gap-2 text-xs mb-2 ${
                isLightSurface ? 'text-[#3A2C1D]' : 'text-[#DCE6E0]'
              }`}
            >
              <label
                htmlFor="riffle-scrubber"
                className={`font-medium ${isLightSurface ? 'text-[#1E160E]' : 'text-[#EFE6D2]'}`}
              >
                Manual Riffle Control
              </label>
              <span
                className={`font-mono tabular-nums ${
                  isLightSurface ? 'font-semibold text-[#5E3C12]' : 'text-[#E8C478]'
                }`}
              >
                {scrubberValue === 0
                  ? 'Squared'
                  : manualSession
                    ? `Left ${manualSession.leftRemaining.length} · Right ${manualSession.rightRemaining.length} · Woven ${manualSession.interleaved.length}/${manualSession.totalCards}`
                    : scrubberValue <= 50
                      ? `Parted (${scrubberValue * 2}%)`
                      : `Interleaving (${(scrubberValue - 50) * 2}%)`}
              </span>
            </div>
            <input
              id="riffle-scrubber"
              type="range"
              min={0}
              max={100}
              value={scrubberValue}
              onChange={(e) => handleRiffleScrubberChange(Number(e.target.value))}
              onPointerUp={handleRiffleScrubberRelease}
              onKeyUp={(e) => {
                if (e.key === 'Enter' || e.key === ' ') handleRiffleScrubberRelease();
              }}
              aria-valuetext={
                scrubberValue <= 50
                  ? `Splitting deck ${scrubberValue * 2} percent`
                  : `Interleaving cards ${(scrubberValue - 50) * 2} percent`
              }
              className="tactile-slider w-full"
            />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
              <div
                className={`flex flex-wrap items-center gap-2 text-[11px] ${
                  isLightSurface ? 'text-[#3A2C1D]' : 'text-[#DCE6E0]'
                }`}
              >
                <span>
                  <span className={`font-mono ${isLightSurface ? 'font-semibold text-[#1E160E]' : 'text-[#F2E7CF]'}`}>
                    ← / →:
                  </span>{' '}
                  Balance
                </span>
                <span aria-hidden="true" className={isLightSurface ? 'text-[#6B4A1B]/70' : 'text-[#C89B54]/70'}>·</span>
                <span>
                  <span className={`font-mono ${isLightSurface ? 'font-semibold text-[#1E160E]' : 'text-[#F2E7CF]'}`}>
                    Hold Q / E:
                  </span>{' '}
                  Independent thumbs (Shift fine)
                </span>
                <span aria-hidden="true" className={isLightSurface ? 'text-[#6B4A1B]/70' : 'text-[#C89B54]/70'}>·</span>
                <span>Drag down &amp; lean</span>
                <span aria-hidden="true" className={isLightSurface ? 'text-[#6B4A1B]/70' : 'text-[#C89B54]/70'}>·</span>
                <span>
                  <span className={`font-mono ${isLightSurface ? 'font-semibold text-[#1E160E]' : 'text-[#F2E7CF]'}`}>
                    Space:
                  </span>{' '}
                  Bridge
                </span>
              </div>

              {(phase === 'splitting' || phase === 'cascading') && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      if (e.detail > 0) e.currentTarget.blur();
                      stepManualLeaves('left', 1);
                    }}
                    style={{ backgroundColor: themeConfig.controlTrayBg }}
                    className="rr-btn-ghost px-2.5 py-1 text-[11px]"
                  >
                    Left Leaf (Q)
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      if (e.detail > 0) e.currentTarget.blur();
                      stepManualLeaves('right', 1);
                    }}
                    style={{ backgroundColor: themeConfig.controlTrayBg }}
                    className="rr-btn-ghost px-2.5 py-1 text-[11px]"
                  >
                    Right Leaf (E)
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      if (e.detail > 0) e.currentTarget.blur();
                      bridgeManualSession();
                    }}
                    className="rr-btn-primary px-2.5 py-1 text-[11px]"
                  >
                    Bridge (Space)
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      if (e.detail > 0) e.currentTarget.blur();
                      cancelManualSplit();
                    }}
                    className="rr-link-subtle px-1.5 py-1 text-[11px] font-medium whitespace-nowrap"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {shuffleStyle === 'cut' && deck.length > 1 && (
          <div className="mt-6 border-t border-[#FAF7F0]/10 pt-4">
            <div className="flex items-center justify-between text-xs text-[#DCE6E0] mb-2">
              <label htmlFor="cut-position-slider" className="font-medium text-[#EFE6D2]">
                Exact Cut Position
              </label>
              <span className="font-mono tabular-nums text-[#E8C478]">
                Card {cutIndex} / {deck.length}
              </span>
            </div>
            <input
              id="cut-position-slider"
              type="range"
              min={1}
              max={Math.max(1, deck.length - 1)}
              value={Math.min(cutIndex, Math.max(1, deck.length - 1))}
              onChange={(e) => setCutIndex(Number(e.target.value))}
              className="tactile-slider w-full"
            />
          </div>
        )}
          </>
        )}
      </TableFrame>

      {/* Drawn Cards Spread on the Felt with Two Fixed-Height Control Bands */}
      {tableMode === 'shuffle' && (
        <section aria-label="Drawn cards on the table" className="space-y-3">
        {/* Band 1: Global Table Header (Title left; Layout Switcher, Notes, Return all to deck right) */}
        <div
          data-testid="table-spread-header"
          className="flex flex-wrap items-center justify-between gap-x-2.5 gap-y-2 min-h-[38px]"
        >
          <h2 className="order-1 font-display optical-align text-lg font-semibold text-[#FAF7F0] shrink-0">
            Table Spread
          </h2>

          <div className="order-3 sm:order-2 sm:ml-auto flex w-full sm:w-auto flex-wrap items-center justify-between sm:justify-end gap-2">
            {/* Spread Layout Switcher (Fan | Grid | Spreads) */}
            <div ref={spreadMenuRef} className="relative z-40">
              <div
                role="group"
                aria-label="Table spread layout"
                className="rr-seg gap-0.5"
                style={{ backgroundColor: themeConfig.controlTrayBg }}
              >
                {(
                  [
                    { id: 'fan', label: 'Fan' },
                    { id: 'grid', label: 'Grid' },
                  ] as Array<{ id: SpreadLayout; label: string }>
                ).map((opt) => {
                  const active = spreadLayout === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={active}
                      data-active={active ? 'true' : 'false'}
                      onClick={(e) => {
                        if (e.detail > 0) e.currentTarget.blur();
                        setSpreadLayout(opt.id);
                        setSpreadMenuOpen(false);
                      }}
                      className="rr-seg-item px-2.5 py-1 text-[11px] font-medium shrink-0"
                    >
                      {opt.label}
                    </button>
                  );
                })}
                <button
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={spreadMenuOpen}
                  data-testid="spread-menu-btn"
                  data-active={activePatternSpreadId ? 'true' : 'false'}
                  onClick={() => setSpreadMenuOpen((v) => !v)}
                  className="rr-seg-item inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium shrink-0"
                >
                  <span>
                    {activePatternSpreadId ? TAROT_SPREADS[activePatternSpreadId].shortLabel : 'Spreads'}
                  </span>
                  <ChevronDown
                    className={`h-3 w-3 opacity-80 transition-transform duration-150 ${spreadMenuOpen ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>
              </div>

              {spreadMenuOpen && (
                <div
                  role="menu"
                  aria-label="Divination and table spread patterns"
                  style={
                    spreadMenuPlacement.shiftX
                      ? { transform: `translateX(${spreadMenuPlacement.shiftX}px)` }
                      : undefined
                  }
                  className={`absolute ${
                    spreadMenuPlacement.align === 'left' ? 'left-0' : 'right-0'
                  } top-[calc(100%+6px)] z-50 w-[264px] max-w-[calc(100vw-1.5rem)] max-h-[70vh] overflow-y-auto scrollbar-quiet rounded-xl border border-[#C89B54]/55 bg-[#0C0D10]/[0.97] p-1.5 shadow-[0_24px_56px_rgba(0,0,0,0.88)] ring-1 ring-inset ring-[#FAF7F0]/[0.06]`}
                >
                  <p className="px-2.5 pt-1.5 pb-1 font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#E3C88E]">
                    Classic Patterns
                  </p>
                  {PATTERN_SPREAD_LIST.map((sp) => {
                    const active = spreadLayout === sp.id;
                    return (
                      <button
                        key={sp.id}
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setSpreadLayout(sp.id);
                          setActiveSpreadTemplateId(null);
                          setSpreadMenuOpen(false);
                        }}
                        className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#E6BE72] ${
                          active
                            ? 'bg-[#C89B54]/24 text-[#FBF0D2] ring-1 ring-inset ring-[#C89B54]/40'
                            : 'text-[#F3ECE0] hover:bg-white/[0.09] hover:text-[#FAF7F0]'
                        }`}
                      >
                        <span className="font-medium truncate">{sp.name}</span>
                        <span
                          className={`font-mono text-[10px] tabular-nums shrink-0 ${
                            active ? 'text-[#EED296]' : 'text-[#CFC2A4]'
                          }`}
                        >
                          {sp.cardCount}
                        </span>
                      </button>
                    );
                  })}

                  {savedSpreads.length > 0 && (
                    <>
                      <div className="my-1.5 border-t border-[#FAF7F0]/10" />
                      <p className="px-2.5 pt-1 pb-1 font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#D8BE87]">
                        Saved Custom Labels
                      </p>
                      {savedSpreads.map((tpl) => {
                        const base = TAROT_SPREADS[tpl.baseSpreadId];
                        const active = activeSpreadTemplateId === tpl.id && spreadLayout === tpl.baseSpreadId;
                        return (
                          <button
                            key={tpl.id}
                            type="button"
                            role="menuitem"
                            onClick={() => handleApplySpreadTemplate(tpl)}
                            className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#E6BE72] ${
                              active
                                ? 'bg-[#C89B54]/20 text-[#F6E2AE]'
                                : 'text-[#EFE6D2] hover:bg-white/[0.06]'
                            }`}
                          >
                            <span className="truncate font-medium">{tpl.name}</span>
                            <span className="font-mono text-[9.5px] text-[#B9B0A0] shrink-0">
                              {base.shortLabel}
                            </span>
                          </button>
                        );
                      })}
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Personal Ledger Notes Drawer Trigger */}
            <button
              type="button"
              onClick={() => setNotesOpen(true)}
              data-testid="table-notes-btn"
              style={{ backgroundColor: themeConfig.controlTrayBg }}
              className="rr-btn-secondary px-2.5 py-1.5 text-[11px] shrink-0"
            >
              <BookOpen className="h-3.5 w-3.5 text-[#D8B268]" aria-hidden="true" />
              <span>Notes</span>
              {ledgerNotes.length > 0 && (
                <span className="font-mono text-[10px] text-[#E8C478] tabular-nums">
                  · {ledgerNotes.length}
                </span>
              )}
            </button>
          </div>

          {/* Visually separated quiet global deck-return button on far right */}
          {drawn.length > 0 && (
            <div className="order-2 sm:order-3 flex items-center gap-2 shrink-0">
              <span aria-hidden="true" className="hidden sm:inline-block h-4 w-px bg-[#FAF7F0]/14 mx-0.5" />
              <button
                type="button"
                onClick={handleReturnDrawn}
                data-testid="return-all-deck-btn"
                className="rr-btn-ghost px-2.5 py-1.5 text-[11px] shrink-0"
              >
                Return all to deck
              </button>
            </div>
          )}
        </div>

        {/* Band 2: Fixed-Height Active Card Bar (active card label + single-line quote left; consolidated card actions & Inspect Plate right) */}
        {drawn.length > 0 && (
          <div
            data-testid="active-card-bar"
            style={{ backgroundColor: themeConfig.controlTrayBg }}
            className="relative z-30 flex flex-col md:flex-row md:items-center justify-between gap-2 md:gap-3 rounded-xl border border-[#FAF7F0]/12 px-3 py-2 md:h-[46px] md:py-0 backdrop-blur-md"
          >
            <div className="min-w-0 flex-1 overflow-hidden" data-testid="selected-card-reading">
              {activeBarCard ? (
                activeBarCard.faceUp ? (() => {
                  const reading = getTarotCardReading(activeBarCard.card);
                  const lore = getCardLore(activeBarCard.card.id);
                  const titleText = `${lore?.character ? `${lore.character} · ${activeBarCard.card.name}` : activeBarCard.card.name}${reading?.orientation === 'Reversed' ? ' (Reversed)' : ''}`;
                  const quoteText = reading
                    ? `${reading.tag} · ${reading.meaning}`
                    : lore?.lore ?? '';
                  return (
                    <p
                      className="truncate text-xs text-[#DCE6E0] leading-normal"
                      title={quoteText ? `${titleText} — ${quoteText}` : titleText}
                    >
                      <span className="font-semibold text-[#F0DFBA]">{titleText}</span>
                      {reading ? (
                        <>
                          <span aria-hidden="true" className="mx-1.5 text-[#C89B54]/60">·</span>
                          <span className="text-[#E6C584]">{reading.tag}</span>
                          <span aria-hidden="true" className="mx-1.5 text-[#C89B54]/60">·</span>
                          <span>{reading.meaning}</span>
                        </>
                      ) : lore?.lore ? (
                        <>
                          <span aria-hidden="true" className="mx-1.5 text-[#C89B54]/60">·</span>
                          <span className="italic text-[#E4DAC3]">{lore.lore}</span>
                        </>
                      ) : null}
                    </p>
                  );
                })() : (
                  <p className="truncate text-xs text-[#B9C8C0] leading-normal">
                    <span className="font-medium text-[#EFE6D2]">Face-down card</span>
                    <span aria-hidden="true" className="mx-1.5 text-[#C89B54]/60">·</span>
                    <span>Click any card on the baize to reveal its plate.</span>
                  </p>
                )
              ) : (
                <p className="truncate text-xs text-[#B9C8C0]/85 leading-normal">
                  Select or hover a card on the baize to read and inspect its plate.
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between md:justify-end gap-1.5 sm:gap-2 shrink-0">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                {/* Compact Return Position Dropdown */}
                <div ref={returnMenuRef} className="relative">
                  <button
                    type="button"
                    aria-haspopup="menu"
                    aria-expanded={returnMenuOpen}
                    data-testid="return-cards-menu-btn"
                    onClick={() => setReturnMenuOpen((v) => !v)}
                    className="rr-btn-ghost px-2.5 py-1.5 text-[11px] shrink-0"
                  >
                    <span>Return</span>
                    {markedIds.size > 0 && (
                      <span
                        data-testid="return-selected-count"
                        className="inline-flex h-4 min-w-[16px] items-center justify-center rounded bg-[#C89B54]/28 px-1 font-mono text-[10px] font-semibold leading-none text-[#F4D898] tabular-nums"
                      >
                        {markedIds.size}
                      </span>
                    )}
                    <ChevronDown
                      className={`h-3 w-3 opacity-80 transition-transform duration-150 ${returnMenuOpen ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    />
                  </button>

                  {returnMenuOpen && (
                    <div
                      role="menu"
                      aria-label="Return card position in deck"
                      style={
                        returnMenuPlacement.shiftX
                          ? { transform: `translateX(${returnMenuPlacement.shiftX}px)` }
                          : undefined
                      }
                      className={`absolute ${
                        returnMenuPlacement.align === 'left' ? 'left-0' : 'right-0'
                      } top-[calc(100%+6px)] z-50 w-[204px] max-w-[calc(100vw-1.5rem)] rounded-xl border border-[#C89B54]/55 bg-[#0C0D10]/[0.97] p-1.5 shadow-[0_24px_56px_rgba(0,0,0,0.88)] ring-1 ring-inset ring-[#FAF7F0]/[0.06]`}
                    >
                      <p className="px-2.5 pt-1 pb-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#E3C88E] truncate">
                        {markedIds.size > 0
                          ? `Return ${markedIds.size} selected`
                          : activeBarCard?.faceUp
                          ? `Return ${activeBarCard.card.name}`
                          : 'Return active card'}
                      </p>
                      {(
                        [
                          { pos: 'top', label: 'Top of deck' },
                          { pos: 'middle', label: 'Middle of deck' },
                          { pos: 'bottom', label: 'Bottom of deck' },
                        ] as Array<{ pos: CardReturnPosition; label: string }>
                      ).map((opt) => (
                        <button
                          key={opt.pos}
                          type="button"
                          role="menuitem"
                          data-testid={`return-pos-${opt.pos}`}
                          onClick={() => {
                            handleReturnCards(opt.pos);
                            setReturnMenuOpen(false);
                          }}
                          className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-medium text-[#EFE6D2] transition-colors hover:bg-white/[0.08] hover:text-[#FAF7F0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#E6BE72]"
                        >
                          <span>{opt.label}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Clear batch selection */}
                {markedIds.size > 0 && (
                  <button
                    type="button"
                    data-testid="clear-marked-btn"
                    onClick={() => {
                      setMarkedIds(new Set());
                      setLastMarkedCardId(null);
                      setSelectedCardId(null);
                    }}
                    className="rr-btn-ghost px-2.5 py-1.5 text-[11px] shrink-0"
                  >
                    Clear
                  </button>
                )}

                {/* Turn Face Down / Reveal All */}
                <button
                  type="button"
                  data-testid="flip-all-btn"
                  onClick={handleFlipAll}
                  className="rr-btn-ghost px-2.5 py-1.5 text-[11px] shrink-0"
                >
                  {anyDrawnFaceDown ? 'Reveal All' : 'Turn Face Down'}
                </button>
              </div>

              {/* Promoted, bordered Inspect Plate button pinned to the far right edge */}
              <button
                type="button"
                disabled={!activeBarCard || !activeBarCard.faceUp}
                onClick={() => {
                  if (activeBarCard && activeBarCard.faceUp) {
                    setPeekCard(activeBarCard.card);
                  }
                }}
                data-testid="table-inspect-plate-btn"
                className="rr-btn-secondary ml-auto md:ml-0 px-2.5 py-1.5 text-[11px] shrink-0"
              >
                <Eye className="h-3.5 w-3.5 text-[#D8B268]" aria-hidden="true" />
                <span>Inspect Plate</span>
              </button>
            </div>
          </div>
        )}

        {/* Compact Collapsible Brass Ledger Strip: Live Table Pairings & Single Broadside Trigger */}
        {currentActiveTie && (
          <div
            data-testid="live-table-pairings"
            style={{ backgroundColor: themeConfig.controlTrayBg }}
            className="rounded-xl border border-[#C89B54]/28 px-3.5 py-2 text-xs backdrop-blur-md"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden">
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#CFA962] shrink-0">
                  On the Baize
                </span>
                <span aria-hidden="true" className="text-[#C89B54]/50 shrink-0">·</span>
                {currentActiveTie.kind === 'relationship' ? (
                  <>
                    <span
                      className="font-display text-[13.5px] font-semibold text-[#F5DFAD] truncate"
                      title={currentActiveTie.relationship.title}
                    >
                      {currentActiveTie.relationship.title}
                    </span>
                    <span aria-hidden="true" className="hidden lg:inline text-[#C89B54]/50 shrink-0">·</span>
                    <span className="hidden lg:inline font-mono text-[10px] uppercase tracking-[0.12em] text-[#D8BE87] shrink-0">
                      {RELATIONSHIP_CATEGORY_LABELS[currentActiveTie.relationship.category]}
                    </span>
                    <span aria-hidden="true" className="hidden md:inline text-[#C89B54]/50 shrink-0">·</span>
                    <span className="hidden md:inline-flex items-center gap-1 text-[#DCE6E0] truncate">
                      <button
                        type="button"
                        onClick={() => setPeekCard(currentActiveTie.cardA)}
                        className="rounded px-0.5 font-medium text-[#F5EFE2] transition-colors hover:text-[#F4D898] truncate"
                      >
                        {getCardLore(currentActiveTie.cardA.id)?.character ?? currentActiveTie.cardA.name}
                      </button>
                      <span aria-hidden="true" className="text-[#C89B54]/70">&amp;</span>
                      <button
                        type="button"
                        onClick={() => setPeekCard(currentActiveTie.cardB)}
                        className="rounded px-0.5 font-medium text-[#F5EFE2] transition-colors hover:text-[#F4D898] truncate"
                      >
                        {getCardLore(currentActiveTie.cardB.id)?.character ?? currentActiveTie.cardB.name}
                      </button>
                    </span>
                  </>
                ) : (
                  <>
                    <span
                      className="font-display text-[13.5px] font-semibold text-[#F5DFAD] truncate"
                      title={currentActiveTie.title}
                    >
                      {currentActiveTie.title}
                    </span>
                    <span aria-hidden="true" className="hidden md:inline text-[#C89B54]/50 shrink-0">·</span>
                    <span className="hidden md:inline-flex items-center gap-1 text-[#DCE6E0] truncate">
                      <span className="text-[#B9C8C0]">beside</span>
                      <button
                        type="button"
                        onClick={() => setPeekCard(currentActiveTie.courtCard)}
                        className="rounded px-0.5 font-medium text-[#F5EFE2] transition-colors hover:text-[#F4D898] truncate"
                      >
                        {getCardLore(currentActiveTie.courtCard.id)?.character ?? currentActiveTie.courtCard.name}
                      </button>
                    </span>
                  </>
                )}
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-1.5 sm:gap-2 shrink-0 w-full sm:w-auto sm:ml-auto">
                {allActiveTieNotes.length > 1 && (
                  <div className="inline-flex items-center gap-0.5 font-mono text-[10.5px] text-[#C8B998] tabular-nums">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveTieIndex(
                          (i) => (i - 1 + allActiveTieNotes.length) % allActiveTieNotes.length
                        )
                      }
                      aria-label="Previous table pairing"
                      className="inline-flex h-6 w-6 items-center justify-center rounded-md transition-colors hover:bg-[#FAF7F0]/10 hover:text-[#FAF7F0]"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <span className="px-1 select-none">
                      {(activeTieIndex % allActiveTieNotes.length) + 1}/{allActiveTieNotes.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveTieIndex((i) => (i + 1) % allActiveTieNotes.length)}
                      aria-label="Next table pairing"
                      className="inline-flex h-6 w-6 items-center justify-center rounded-md transition-colors hover:bg-[#FAF7F0]/10 hover:text-[#FAF7F0]"
                    >
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  data-testid="press-broadside-btn"
                  onClick={() => {
                    setBroadsideInitialView('proof');
                    setBroadsideOpen(true);
                  }}
                  className="rr-btn-secondary px-2 py-1 text-[11px] shrink-0"
                >
                  <ScrollText className="h-3 w-3 text-[#D8B268]" aria-hidden="true" />
                  <span>Broadside</span>
                </button>

                <button
                  type="button"
                  data-testid="toggle-table-ties-btn"
                  onClick={() => setTableTiesCollapsed((v) => !v)}
                  aria-expanded={!tableTiesCollapsed}
                  className="rr-btn-ghost px-2 py-1 text-[11px] shrink-0"
                >
                  <span>{tableTiesCollapsed ? 'Expand' : 'Hide'}</span>
                  <ChevronDown
                    className={`h-3 w-3 opacity-80 transition-transform duration-150 ${tableTiesCollapsed ? '' : 'rotate-180'}`}
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>

            {!tableTiesCollapsed && (
              <div className="mt-2 border-t border-[#FAF7F0]/10 pt-2 space-y-1.5">
                {/* Mobile/compact character links when expanded */}
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#DCE6E0] md:hidden">
                  {currentActiveTie.kind === 'relationship' ? (
                    <>
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#D8BE87]">
                        {RELATIONSHIP_CATEGORY_LABELS[currentActiveTie.relationship.category]}
                      </span>
                      <span aria-hidden="true" className="text-[#C89B54]/50">·</span>
                      <button
                        type="button"
                        onClick={() => setPeekCard(currentActiveTie.cardA)}
                        className="rounded px-0.5 font-medium text-[#F5EFE2] hover:text-[#F4D898]"
                      >
                        {getCardLore(currentActiveTie.cardA.id)?.character ?? currentActiveTie.cardA.name}
                      </button>
                      <span aria-hidden="true" className="text-[#C89B54]/70">&amp;</span>
                      <button
                        type="button"
                        onClick={() => setPeekCard(currentActiveTie.cardB)}
                        className="rounded px-0.5 font-medium text-[#F5EFE2] hover:text-[#F4D898]"
                      >
                        {getCardLore(currentActiveTie.cardB.id)?.character ?? currentActiveTie.cardB.name}
                      </button>
                    </>
                  ) : (
                    <>
                      <span className="text-[#B9C8C0]">beside</span>
                      <button
                        type="button"
                        onClick={() => setPeekCard(currentActiveTie.courtCard)}
                        className="rounded px-0.5 font-medium text-[#F5EFE2] hover:text-[#F4D898]"
                      >
                        {getCardLore(currentActiveTie.courtCard.id)?.character ?? currentActiveTie.courtCard.name}
                      </button>
                    </>
                  )}
                </div>

                <p
                  data-testid="live-table-pairing-scene"
                  className="font-display italic text-[14px] leading-relaxed text-[#F2E5C6]"
                >
                  “{currentActiveTie.kind === 'relationship' ? currentActiveTie.relationship.scene : currentActiveTie.line}”
                </p>
              </div>
            )}
          </div>
        )}

        {/* Spread Canvas */}
        {activePatternSpreadId ? (
          <div
            data-surface-tone={isLightSurface ? 'light' : 'dark'}
            onContextMenu={handleFeltContextMenu}
          >
            <TarotSpreadCanvas
              spreadId={activePatternSpreadId}
              deckType={deckType}
              cards={spreadCardsOrdered}
              labels={editableSpreadLabels}
              savedTemplates={savedSpreads}
              activeTemplateId={activeSpreadTemplateId}
              deckRemaining={deck.length}
              spreadBg={themeConfig.spreadBg}
              isLightSurface={isLightSurface}
              onChangeLabel={handleChangeSpreadLabel}
              onResetLabels={handleResetSpreadLabels}
              onSaveTemplate={handleSaveSpreadTemplate}
              onApplyTemplate={handleApplySpreadTemplate}
              onDeleteTemplate={handleDeleteSpreadTemplate}
              onDealMissing={(count) => handleDrawCards(count)}
              renderCard={(slotItem, _slotIdx, compact, dimensions) => {
                const fmt = getCardFormat(slotItem.card.deckType);
                const targetW = dimensions?.width ?? (compact ? 144 : undefined);
                const targetH = dimensions?.height ?? (compact ? Math.round(144 / fmt.aspectRatio) : undefined);
                const useScaledWrapper = Boolean(targetW && targetH && targetW < 156);
                const baseW = fmt.baseWidth;
                const baseH = fmt.baseHeight;
                const scale = targetW ? targetW / baseW : 1;

                const cardEl = (
                  <InteractiveCard
                    key={`${slotItem.card.id}-${slotItem.drawnAt}`}
                    card={slotItem.card}
                    faceUp={slotItem.faceUp}
                    selected={selectedCardId === slotItem.card.id}
                    marked={markedIds.has(slotItem.card.id)}
                    multiSelectActive={markedIds.size > 0}
                    linkedCount={linkedTieCounts.get(slotItem.card.id) ?? 0}
                    onInspectTie={() => setPeekCard(slotItem.card)}
                    onHoverChange={(hovering) =>
                      setHoveredCardId((prev) =>
                        hovering ? slotItem.card.id : prev === slotItem.card.id ? null : prev
                      )
                    }
                    onToggleMark={() => handleToggleMark(slotItem.card.id)}
                    onFlip={() => handleFlipCard(slotItem.card.id)}
                    onContextMenu={(e) => handleDrawnCardContextMenu(e, slotItem)}
                    cardSize={useScaledWrapper || compact ? 'compact' : 'default'}
                    onSelect={() => setSelectedCardId(slotItem.card.id)}
                    style={
                      useScaledWrapper
                        ? {
                            width: `${baseW}px`,
                            height: `${baseH}px`,
                            animationDelay: `${getCardDealTiming(slotItem.dealOrder, spreadCardsOrdered.length, reducedMotion).delayMs}ms`,
                          }
                        : targetW && targetH
                          ? {
                              width: `${targetW}px`,
                              height: `${targetH}px`,
                              animationDelay: `${getCardDealTiming(slotItem.dealOrder, spreadCardsOrdered.length, reducedMotion).delayMs}ms`,
                            }
                          : {
                              animationDelay: `${getCardDealTiming(slotItem.dealOrder, spreadCardsOrdered.length, reducedMotion).delayMs}ms`,
                            }
                    }
                  />
                );

                if (!useScaledWrapper || !targetW || !targetH) return cardEl;
                return (
                  <div
                    className="relative shrink-0 overflow-visible"
                    style={{ width: `${targetW}px`, height: `${targetH}px` }}
                  >
                    <div
                      className="origin-top-left"
                      style={{
                        width: `${baseW}px`,
                        height: `${baseH}px`,
                        transform: `scale(${scale.toFixed(4)})`,
                      }}
                    >
                      {cardEl}
                    </div>
                  </div>
                );
              }}
            />
          </div>
        ) : drawn.length === 0 ? (
          <div
            data-surface-tone={isLightSurface ? 'light' : 'dark'}
            style={{ backgroundColor: themeConfig.spreadBg }}
            onContextMenu={handleFeltContextMenu}
            className={`relative overflow-hidden rounded-2xl border px-5 py-9 sm:py-11 text-center backdrop-blur-md ${
              isLightSurface
                ? 'border-[#3A2B1C]/26 shadow-[inset_0_4px_18px_rgba(32,24,14,0.16),0_12px_32px_rgba(0,0,0,0.28)]'
                : 'border-[#C89B54]/22 bg-gradient-to-b from-white/[0.025] to-black/12 shadow-[inset_0_1px_0_rgba(255,244,218,0.08),0_16px_40px_rgba(0,0,0,0.34)]'
            }`}
          >
            {/* Subtle Da Vinci drafting-plate registration etching (kept clear of centered copy) */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              {/* Four hairline corner registration brackets */}
              <span className={`absolute left-3.5 top-3.5 h-3.5 w-3.5 border-l border-t ${isLightSurface ? 'border-[#3A2B1C]/30' : 'border-[#C89B54]/24'}`} />
              <span className={`absolute right-3.5 top-3.5 h-3.5 w-3.5 border-r border-t ${isLightSurface ? 'border-[#3A2B1C]/30' : 'border-[#C89B54]/24'}`} />
              <span className={`absolute bottom-3.5 left-3.5 h-3.5 w-3.5 border-b border-l ${isLightSurface ? 'border-[#3A2B1C]/30' : 'border-[#C89B54]/24'}`} />
              <span className={`absolute bottom-3.5 right-3.5 h-3.5 w-3.5 border-b border-r ${isLightSurface ? 'border-[#3A2B1C]/30' : 'border-[#C89B54]/24'}`} />
              {/* Whisper-thin center compass rule & outer margin ticks */}
              <span className={`hidden sm:block absolute left-10 top-1/2 h-px w-14 -translate-y-1/2 ${isLightSurface ? 'bg-gradient-to-r from-[#3A2B1C]/30 to-transparent' : 'bg-gradient-to-r from-[#C89B54]/28 to-transparent'}`} />
              <span className={`hidden sm:block absolute right-10 top-1/2 h-px w-14 -translate-y-1/2 ${isLightSurface ? 'bg-gradient-to-l from-[#3A2B1C]/30 to-transparent' : 'bg-gradient-to-l from-[#C89B54]/28 to-transparent'}`} />
              <span className={`absolute left-1/2 top-2.5 h-2.5 w-px -translate-x-1/2 ${isLightSurface ? 'bg-[#3A2B1C]/26' : 'bg-[#C89B54]/22'}`} />
              <span className={`absolute bottom-2.5 left-1/2 h-2.5 w-px -translate-x-1/2 ${isLightSurface ? 'bg-[#3A2B1C]/26' : 'bg-[#C89B54]/22'}`} />
              <span className={`absolute left-1/2 top-1/2 h-32 w-32 sm:h-36 sm:w-36 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed ${isLightSurface ? 'border-[#3A2B1C]/18' : 'border-[#C89B54]/12'}`} />
            </div>
            <div className="relative z-10 flex flex-col items-center">
              <p className={`font-display italic text-[17px] ${isLightSurface ? 'font-medium text-[#1E160E]' : 'text-[#EFE6D2]'}`}>
                {isLightSurface ? 'Table is clear.' : 'Felt is clear.'}
              </p>
              <p className={`mt-1 max-w-md text-xs ${isLightSurface ? 'text-[#3A2C1D]' : 'text-[#DCE6E0]/85'}`}>
                Riffle the deck above, then draw a card or press Enter to deal onto the table. Click any dealt card to flip and reveal it.
              </p>
              {undoReturn && (
                <div
                  role="status"
                  aria-live="polite"
                  className="mt-4 inline-flex items-center gap-3 rounded-lg border border-[#C89B54]/45 bg-[#0A120E]/82 px-3.5 py-1.5 text-xs text-[#EFE6D2] backdrop-blur-sm"
                >
                  <span className="tabular-nums">
                    Returned {undoReturn.drawn.length} {undoReturn.drawn.length === 1 ? 'card' : 'cards'} to deck
                  </span>
                  <span aria-hidden="true" className="h-3 w-px bg-[#C89B54]/35" />
                  <button
                    type="button"
                    onClick={handleUndoReturn}
                    className="rr-btn-ghost px-2 py-0.5 text-xs font-semibold whitespace-nowrap"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    Undo
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : spreadLayout === 'fan' ? (
          <div
            ref={fanContainerRef}
            data-testid="drawn-cards-spread"
            data-layout="fan"
            data-surface-tone={isLightSurface ? 'light' : 'dark'}
            style={{ backgroundColor: themeConfig.spreadBg }}
            onContextMenu={handleFeltContextMenu}
            onClick={(e) => {
              if (e.target === e.currentTarget && markedIds.size === 0) {
                setSelectedCardId(null);
              }
            }}
            className={`relative rounded-2xl border px-3 pt-7 pb-5 sm:px-5 sm:pt-8 sm:pb-6 overflow-hidden backdrop-blur-md ${
              isLightSurface
                ? 'border-[#3A2B1C]/26 shadow-[inset_0_4px_18px_rgba(32,24,14,0.16),0_12px_32px_rgba(0,0,0,0.28)]'
                : 'border-[#C89B54]/22 bg-gradient-to-b from-white/[0.025] to-black/12 shadow-[inset_0_1px_0_rgba(255,244,218,0.08),0_16px_40px_rgba(0,0,0,0.34)]'
            }`}
          >
            <ImpactDustLayer motes={spreadDustMotes} reducedMotion={reducedMotion} />
            {(() => {
              const isCompact = fanWidth < 640;
              const innerFanWidth = Math.max(240, fanWidth - (isCompact ? 28 : 44));
              const isTarotFan = isTarotDeck(deckType);
              const cardW = isTarotFan
                ? fanWidth < 640 ? 158 : fanWidth < 960 ? 186 : fanWidth < 1180 ? 204 : 216
                : fanWidth < 640 ? 158 : fanWidth < 960 ? 186 : fanWidth < 1180 ? 214 : 232;
              const cardH = isTarotFan
                ? fanWidth < 640 ? 273 : fanWidth < 960 ? 321 : fanWidth < 1180 ? 353 : 373
                : fanWidth < 640 ? 222 : fanWidth < 960 ? 262 : fanWidth < 1180 ? 302 : 327;
              const rowSizes = partitionFanRows(
                spreadCardsOrdered.length,
                isCompact ? 5 : fanWidth >= 1180 ? 9 : 10
              );
              let cursor = 0;
              return (
                <div className="flex flex-col items-center gap-6">
                  {rowSizes.map((rowSize, rowIdx) => {
                    const rowSlice = spreadCardsOrdered.slice(cursor, cursor + rowSize);
                    cursor += rowSize;
                    const layout = computeFanRowLayout(rowSlice.length, innerFanWidth, cardW, cardH);
                    const topOffsetPx = layout.verticalOverhangPx + 18;
                    const rowHeight = cardH + layout.maxArcDropPx + layout.verticalOverhangPx * 2 + 28;
                    return (
                      <div
                        key={`fan-row-${rowIdx}`}
                        className="relative w-full"
                        style={{ height: `${rowHeight}px` }}
                      >
                        {rowSlice.map((item, localIdx) => {
                          const tf = layout.cards[localIdx];
                          const isSelected = selectedCardId === item.card.id;
                          const isMarked = markedIds.has(item.card.id);
                          const jitter = computeCardLandingJitter(item.card.id, {
                            aligned: false,
                            reducedMotion,
                            strength: 0.9,
                          });
                          return (
                            <div
                              key={`${item.card.id}-${item.drawnAt}`}
                              className="absolute left-1/2 transition-transform duration-200 hover:!z-40 focus-within:!z-40"
                              style={{
                                top: `${topOffsetPx}px`,
                                marginLeft: `${-cardW / 2}px`,
                                transform: `translate3d(${(tf.offsetX + jitter.xPx).toFixed(2)}px, ${(tf.offsetY + jitter.yPx + (isMarked ? -6 : 0)).toFixed(2)}px, 0) rotate(${(tf.rotateDeg + jitter.rotateDeg).toFixed(2)}deg)`,
                                zIndex: isSelected || isMarked ? 32 + localIdx : tf.zIndex,
                              }}
                            >
                              <InteractiveCard
                                card={item.card}
                                faceUp={item.faceUp}
                                selected={isSelected}
                                marked={isMarked}
                                multiSelectActive={markedIds.size > 0}
                                linkedCount={linkedTieCounts.get(item.card.id) ?? 0}
                                onInspectTie={() => setPeekCard(item.card)}
                                onHoverChange={(hovering) =>
                                  setHoveredCardId((prev) =>
                                    hovering ? item.card.id : prev === item.card.id ? null : prev
                                  )
                                }
                                onToggleMark={() => handleToggleMark(item.card.id)}
                                onFlip={() => handleFlipCard(item.card.id)}
                                onContextMenu={(e) => handleDrawnCardContextMenu(e, item)}
                                onSelect={() => {
                                  if (selectedCardId !== item.card.id) {
                                    soundEngine.playCardSlide(0, 0.56);
                                  }
                                  setSelectedCardId(item.card.id);
                                }}
                                style={{
                                  width: `${cardW}px`,
                                  height: `${cardH}px`,
                                  animationDelay: `${getCardDealTiming(item.dealOrder, drawn.length, reducedMotion).delayMs}ms`,
                                }}
                              />
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>
        ) : (
          <div
            data-testid="drawn-cards-spread"
            data-layout="grid"
            data-surface-tone={isLightSurface ? 'light' : 'dark'}
            style={{ backgroundColor: themeConfig.spreadBg }}
            onContextMenu={handleFeltContextMenu}
            onClick={(e) => {
              if (e.target === e.currentTarget && markedIds.size === 0) {
                setSelectedCardId(null);
              }
            }}
            className={`relative flex flex-wrap items-start justify-center sm:justify-start gap-x-4 gap-y-6 rounded-2xl border px-4 pt-6 pb-4 sm:px-5 sm:pt-7 sm:pb-5 backdrop-blur-md ${
              isLightSurface
                ? 'border-[#3A2B1C]/26 shadow-[inset_0_4px_18px_rgba(32,24,14,0.16),0_12px_32px_rgba(0,0,0,0.28)]'
                : 'border-[#C89B54]/20 bg-gradient-to-b from-white/[0.025] to-black/12 shadow-[inset_0_1px_0_rgba(255,244,218,0.08),0_16px_40px_rgba(0,0,0,0.34)]'
            }`}
          >
            <ImpactDustLayer motes={spreadDustMotes} reducedMotion={reducedMotion} />
            {drawn.map((item) => (
              <InteractiveCard
                key={`${item.card.id}-${item.drawnAt}`}
                card={item.card}
                faceUp={item.faceUp}
                selected={selectedCardId === item.card.id}
                marked={markedIds.has(item.card.id)}
                multiSelectActive={markedIds.size > 0}
                linkedCount={linkedTieCounts.get(item.card.id) ?? 0}
                onInspectTie={() => setPeekCard(item.card)}
                onHoverChange={(hovering) =>
                  setHoveredCardId((prev) =>
                    hovering ? item.card.id : prev === item.card.id ? null : prev
                  )
                }
                onToggleMark={() => handleToggleMark(item.card.id)}
                onFlip={() => handleFlipCard(item.card.id)}
                onContextMenu={(e) => handleDrawnCardContextMenu(e, item)}
                onSelect={() => {
                  if (selectedCardId !== item.card.id) {
                    soundEngine.playCardSlide(0, 0.56);
                  }
                  setSelectedCardId(item.card.id);
                }}
                style={{
                  animationDelay: `${getCardDealTiming(item.dealOrder, drawn.length, reducedMotion).delayMs}ms`,
                }}
              />
            ))}
          </div>
        )}
      </section>
      )}

      {/* Table-to-Archive Plate Peek Modal (non-destructive) */}
      <TablePlatePeekModal
        card={peekCard}
        canonicalDeck={canonicalDeck}
        faceUpCards={faceUpCards}
        faceUpCardIds={faceUpCardIds}
        onSelectCard={setPeekCard}
        onClose={() => setPeekCard(null)}
      />

      {/* Personal Parlor Ledger Notes Slide-Over */}
      <LedgerNotesDrawer
        open={notesOpen}
        isCloudSynced={Boolean(parlorUid)}
        tableTheme={tableTheme}
        deckType={deckType}
        faceUpCards={faceUpCards}
        activeTies={activeTableTies}
        notes={ledgerNotes}
        onSaveNotes={handleSaveLedgerNotes}
        onClose={() => setNotesOpen(false)}
      />

      {/* Deterministic Broadside Vignette Press & Chapbook */}
      {broadsideOpen && (
        <Suspense fallback={null}>
          <BroadsidePressModal
            open={broadsideOpen}
            parlorUid={parlorUid}
            tableTheme={tableTheme}
            cards={broadsideCards}
            cardsById={archiveLookup}
            source="table"
            spreadContext={activeSpreadContext}
            initialView={broadsideInitialView}
            onChapbookChange={onChapbookCountChange}
            onInspectCard={(card) => setPeekCard(card)}
            onClose={() => setBroadsideOpen(false)}
          />
        </Suspense>
      )}
      {/* Deck-Native Parchment Rules Folio */}
      <RulesFolio
        open={rulesFolioOpen}
        onClose={() => setRulesFolioOpen(false)}
        gameId={resolveCardTableFolioGameId(deckType)}
        deckType={deckType}
      />
    </div>
  );
};
