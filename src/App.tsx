import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { History, SlidersHorizontal } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ParlorFoyer, type FoyerDestination } from './components/ParlorFoyer';
import { FoyerAtmosphere, type AtmosphereRoom } from './components/FoyerAtmosphere';
import { ParlorAmbientLight } from './components/ParlorAmbientLight';
import { RifflerollerWordmark } from './components/RifflerollerWordmark';
import { BrassLozengeSeparator } from './components/BrassLozengeSeparator';
import { CardTable } from './components/CardTable';
import { GolfTable } from './components/GolfTable';
import { EuchreTable } from './components/EuchreTable';
import { TrucoTable } from './components/TrucoTable';
import { DominoTable } from './components/DominoTable';
import { DiceTray } from './components/DiceTray';
import { ArtworkGallery } from './components/ArtworkGallery';
import { TableContextMenuProvider } from './components/TableContextMenu';
import {
  ControlsGuideModal,
  HistoryDrawer,
  ParlorMenuDrawer,
  type HistoryEntry,
  type ParlorMenuGameId,
  type ParlorMenuTableId,
} from './components/Overlays';
import {
  DeckBackHudPill,
  DeckBackSwitcherDrawer,
  type DeckBackSwitcherTab,
} from './components/DeckBackSwitcher';
import { StandaloneDailyBroadside } from './components/StandaloneDailyBroadside';
import { PrivacyPolicy } from './components/PrivacyPolicy';
import { LiveEuchreModal } from './components/LiveEuchreModal';
import { LiveGolfModal } from './components/LiveGolfModal';
import { LiveTrucoModal } from './components/LiveTrucoModal';
import { LiveDominoModal } from './components/LiveDominoModal';
import { LiveYachtModal } from './components/LiveYachtModal';
import { CardBackPreferenceProvider } from './components/cardBackAssets';
import { OfflineParlorProvider } from './engine/offlineParlor';
import {
  getDeckDefinition,
  isTarotDeck,
  resolvePublicDeckType,
  type DeckType,
} from './engine/decks';
import {
  resolveCardBackForDeck,
  resolvePublicCardBackId,
  type CardBackId,
} from './engine/cardBacks';
import {
  DECK_DEFAULT_THEMES,
  TABLE_THEMES,
  resolveTableThemeForDeck,
  type TableThemeId,
} from './engine/tableThemes';
import {
  getPlayTargetForDeck,
  type EuchreCardEdition,
  type TableDeckContext,
} from './engine/deckSwitchModel';
import { resolveDocumentTitle } from './engine/documentTitle';
import {
  createNavHeadroomState,
  stepNavHeadroom,
  type NavHeadroomState,
} from './engine/navHeadroom';
import {
  buildResumeTableSnapshot,
  loadResumeMeta,
  saveResumeMeta,
  type ResumableTableMode,
  type ResumeTableSnapshot,
} from './engine/resumeTableModel';
import {
  loadCardSession,
  loadClassicDominoSession,
  loadDiceSession,
  loadDominoSession,
  loadEuchreSession,
  loadGolfSession,
  loadHistoryEntries,
  loadMexicanTrainSession,
  loadTrucoSession,
  saveHistoryEntries,
} from './engine/sessionStorage';
import { loadYachtSession } from './engine/yachtEngine';
import type { DominoScoringMode } from './engine/dominoEngine';
import { soundEngine } from './engine/soundEngine';
import { hapticsEngine } from './engine/hapticsEngine';
import {
  DEFAULT_TRAVEL_SOUND_ENABLED,
  type ContrastMode,
} from './engine/travelErgonomics';
import {
  useGamepadInput,
  type GamepadAnalogFrame,
} from './hooks/useGamepadInput';
import { useParlorLiveRooms } from './hooks/useParlorLiveRooms';
import { setUserReducedMotionPreference } from './hooks/usePrefersReducedMotion';
import { parseLiveRoomInviteHash } from './engine/liveRoomRouting';

type AppRoute = 'foyer' | 'table' | 'gallery' | 'privacy';
type ActiveTableMode = 'cards' | 'golf' | 'euchre' | 'truco' | 'dominoes' | 'dice';

interface GamepadActionSet {
  primary: () => void;
  secondary: () => void;
  tertiary: () => void;
  reset: () => void;
  dpadLeft?: () => void;
  dpadRight?: () => void;
  dpadDown?: () => void;
}

const LAST_ROOM_STORAGE_KEY = 'riffleroller-last-room-v1';

function readInitialRoute(): AppRoute {
  if (typeof window === 'undefined') return 'foyer';
  const params = new URLSearchParams(window.location.search);
  if (params.get('autostart') === '1') return 'table';
  if (window.location.hash === '#/privacy') return 'privacy';
  if (parseLiveRoomInviteHash(window.location.hash)) return 'table';
  return 'foyer';
}

function readInitialBroadsideOpen(): boolean {
  if (typeof window === 'undefined') return false;
  return window.location.hash === '#/broadside';
}

function getGolfCardEdition(deckType: DeckType) {
  const valid = new Set([
    'standard',
    'adirondack',
    'thousand-islands',
    'tarija',
    'la-tigra',
    'edo',
    'venetia',
    'providence',
    'cimarron',
    'masorah',
    'observatory-52',
    'grimm',
    'wonderland',
    'encore',
  ]);
  return (valid.has(deckType) ? deckType : 'standard') as React.ComponentProps<
    typeof GolfTable
  >['cardEdition'];
}

function getEuchreCardEdition(deckType: DeckType): EuchreCardEdition {
  return deckType === 'adirondack' ? 'adirondack' : 'euchre';
}

function getTrucoCardEdition(deckType: DeckType): 'spanish' | 'tarija' | 'mizan' {
  if (deckType === 'tarija' || deckType === 'mizan') return deckType;
  return 'spanish';
}

function AppShell() {
  const [route, setRoute] = useState<AppRoute>(readInitialRoute);
  const [tableMode, setTableMode] = useState<ActiveTableMode>('cards');
  const [deckType, setDeckType] = useState<DeckType>('standard');
  const [deckSwitchRequest, setDeckSwitchRequest] = useState<{
    deckType: DeckType;
    nonce: number;
  } | null>(null);
  const deckSwitchNonceRef = useRef(0);
  const [cardBack, setCardBack] = useState<CardBackId>('standard');
  const [matchDeckCardBack, setMatchDeckCardBack] = useState(true);
  const [tableTheme, setTableTheme] = useState<TableThemeId>('emerald');
  const [matchDeckTheme, setMatchDeckTheme] = useState(true);
  const [dominoScoringMode, setDominoScoringMode] =
    useState<DominoScoringMode>('freeform');
  const [requestedDominoMode, setRequestedDominoMode] = useState<{
    mode: DominoScoringMode;
    nonce: number;
  } | null>(null);
  const [diceTrayMode, setDiceTrayMode] = useState<'free-roll' | 'yacht'>(
    'free-roll'
  );
  const [requestedDiceMode, setRequestedDiceMode] = useState<{
    mode: 'free-roll' | 'yacht';
    nonce: number;
  } | null>(null);
  const [resetDealSignal, setResetDealSignal] = useState(0);
  const [handInProgress, setHandInProgress] = useState(false);

  // Overlays & drawers (always unmounted when closed so nothing can block input)
  const [menuOpen, setMenuOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [controlsOpen, setControlsOpen] = useState(false);
  const [deckBackOpen, setDeckBackOpen] = useState(false);
  const [deckBackTab, setDeckBackTab] = useState<DeckBackSwitcherTab>('decks');
  const [broadsideOpen, setBroadsideOpen] = useState(readInitialBroadsideOpen);
  const [previousRouteBeforePrivacy, setPreviousRouteBeforePrivacy] =
    useState<AppRoute>('foyer');
  const liveRooms = useParlorLiveRooms();
  const anyLiveModalOpen =
    liveRooms.euchreModalOpen ||
    liveRooms.golfModalOpen ||
    liveRooms.trucoModalOpen ||
    liveRooms.dominoModalOpen ||
    liveRooms.yachtModalOpen;

  // Table Log history & Card Table drawer counts
  const [historyEntries, setHistoryEntries] = useState<HistoryEntry[]>(() =>
    loadHistoryEntries()
  );
  const [notesCount, setNotesCount] = useState(0);
  const [chapbookCount, setChapbookCount] = useState(0);
  const cardDrawersRef = useRef<{
    openNotes: () => void;
    openChapbook: () => void;
  } | null>(null);

  // Parlor tactile & ergonomics preferences
  const [soundEnabled, setSoundEnabled] = useState(DEFAULT_TRAVEL_SOUND_ENABLED);
  const [soundVolume, setSoundVolume] = useState(0.75);
  const [hapticsEnabled, setHapticsEnabled] = useState(true);
  const [hapticIntensity, setHapticIntensity] = useState(0.8);
  const [embossedBraille, setEmbossedBraille] = useState(false);
  const [tarotReversals, setTarotReversals] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [confirmToPlay, setConfirmToPlay] = useState(false);
  const [contrastMode, setContrastMode] = useState<ContrastMode>('standard');

  // Sticky top header headroom on table routes
  const [navHeadroom, setNavHeadroom] = useState<NavHeadroomState>(() =>
    createNavHeadroomState(0)
  );
  const [resumeRefreshTick, setResumeRefreshTick] = useState(0);

  const gamepadFrameRef = useRef<GamepadAnalogFrame>({
    connected: false,
    leftThumbPull: 0,
    rightThumbPull: 0,
    spread: 0,
    bias: 0,
    shakeVelocity: 0,
    cutAxis: 0,
  });

  const activeGamepadActionsRef = useRef<GamepadActionSet>({
    primary: () => {},
    secondary: () => {},
    tertiary: () => {},
    reset: () => {},
  });

  const registerGamepadActions = useCallback((actions: GamepadActionSet) => {
    activeGamepadActionsRef.current = actions;
  }, []);

  const cycleTableTab = useCallback((delta: -1 | 1) => {
    const order: ActiveTableMode[] = ['cards', 'dominoes', 'dice'];
    setRoute('table');
    setTableMode((prev) => {
      const idx = order.indexOf(prev);
      const base = idx === -1 ? 0 : idx;
      return order[(base + delta + order.length) % order.length];
    });
  }, []);

  const {
    controllerName,
    controllers,
    hasReceivedInput,
    selectController,
  } = useGamepadInput(
    useCallback((frame: GamepadAnalogFrame) => {
      gamepadFrameRef.current = frame;
    }, []),
    useMemo(
      () => ({
        onPrimaryAction: () => activeGamepadActionsRef.current.primary(),
        onSecondaryAction: () => activeGamepadActionsRef.current.secondary(),
        onTertiaryAction: () => activeGamepadActionsRef.current.tertiary(),
        onResetAction: () => activeGamepadActionsRef.current.reset(),
        onPrevTab: () => cycleTableTab(-1),
        onNextTab: () => cycleTableTab(1),
        onDpadLeft: () => activeGamepadActionsRef.current.dpadLeft?.(),
        onDpadRight: () => activeGamepadActionsRef.current.dpadRight?.(),
        onDpadDown: () => activeGamepadActionsRef.current.dpadDown?.(),
      }),
      [cycleTableTab]
    )
  );

  // Sync audio, haptics, reduced motion, contrast, and embossed braille attributes
  useEffect(() => {
    soundEngine.configure(soundEnabled, soundVolume);
  }, [soundEnabled, soundVolume]);

  useEffect(() => {
    hapticsEngine.configure(hapticsEnabled, hapticIntensity);
  }, [hapticsEnabled, hapticIntensity]);

  useEffect(() => {
    setUserReducedMotionPreference(reducedMotion);
  }, [reducedMotion]);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.contrast = contrastMode;
    }
  }, [contrastMode]);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.embossedBraille = embossedBraille
        ? 'true'
        : 'false';
    }
  }, [embossedBraille]);

  // Sync document title
  useEffect(() => {
    document.title = resolveDocumentTitle(route, tableMode);
  }, [route, tableMode]);

  // Sticky table header scroll headroom
  useEffect(() => {
    if (route !== 'table') {
      setNavHeadroom(createNavHeadroomState(0));
      return;
    }
    const pinned =
      menuOpen ||
      historyOpen ||
      controlsOpen ||
      deckBackOpen ||
      broadsideOpen ||
      anyLiveModalOpen;
    if (pinned) {
      setNavHeadroom((prev) =>
        stepNavHeadroom(prev, window.scrollY, { pinned: true })
      );
      return;
    }
    const onScroll = () => {
      setNavHeadroom((prev) =>
        stepNavHeadroom(prev, window.scrollY, { pinned: false })
      );
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [
    route,
    menuOpen,
    historyOpen,
    controlsOpen,
    deckBackOpen,
    broadsideOpen,
    anyLiveModalOpen,
  ]);

  const isCardMode =
    tableMode === 'cards' ||
    tableMode === 'golf' ||
    tableMode === 'euchre' ||
    tableMode === 'truco';

  const effectiveTableTheme: TableThemeId = useMemo(
    () =>
      isCardMode
        ? resolveTableThemeForDeck(deckType, tableTheme, matchDeckTheme)
        : tableTheme,
    [isCardMode, deckType, tableTheme, matchDeckTheme]
  );

  const effectiveCardBack: CardBackId = useMemo(
    () =>
      isCardMode
        ? resolveCardBackForDeck(
            deckType,
            resolvePublicCardBackId(cardBack),
            matchDeckCardBack
          )
        : resolvePublicCardBackId(cardBack),
    [isCardMode, deckType, cardBack, matchDeckCardBack]
  );

  // Sync acoustic surface to soundEngine
  useEffect(() => {
    const surface = TABLE_THEMES[effectiveTableTheme]?.material ?? 'baize';
    soundEngine.setSurface(
      surface === 'velvet' || surface === 'leather' ? surface : 'baize'
    );
  }, [effectiveTableTheme]);

  // Persist resume metadata whenever in a playable table
  useEffect(() => {
    if (route !== 'table') return;
    try {
      window.localStorage.setItem(LAST_ROOM_STORAGE_KEY, tableMode);
    } catch {
      // Ignore storage quota errors
    }
    saveResumeMeta({
      mode: tableMode as ResumableTableMode,
      tableTheme,
      matchDeckTheme,
      deckType,
      cardBack,
      matchDeckCardBack,
      dominoSubMode: dominoScoringMode,
      diceSubMode: diceTrayMode,
      updatedAt: Date.now(),
    });
  }, [
    route,
    tableMode,
    tableTheme,
    matchDeckTheme,
    deckType,
    cardBack,
    matchDeckCardBack,
    dominoScoringMode,
    diceTrayMode,
  ]);

  const resumeSnapshot: ResumeTableSnapshot | null = useMemo(() => {
    if (route !== 'foyer') return null;
    // Reference tick so returning to foyer refreshes mid-hand snapshot
    void resumeRefreshTick;
    let lastRoom: string | null = null;
    try {
      lastRoom = window.localStorage.getItem(LAST_ROOM_STORAGE_KEY);
    } catch {
      lastRoom = null;
    }
    const meta = loadResumeMeta();
    if (!lastRoom && !meta) return null;

    const dominoSub = meta?.dominoSubMode;
    const classicDominoSession =
      dominoSub === 'draw' || dominoSub === 'block' || dominoSub === 'all-fives'
        ? loadClassicDominoSession(dominoSub)
        : null;

    return buildResumeTableSnapshot({
      lastRoom,
      meta,
      fallbackTableTheme: tableTheme,
      fallbackMatchDeckTheme: matchDeckTheme,
      fallbackDeckType: deckType,
      fallbackCardBack: cardBack,
      fallbackMatchDeckCardBack: matchDeckCardBack,
      euchreSession: loadEuchreSession(),
      trucoSession: loadTrucoSession(),
      golfSession: loadGolfSession(),
      cardSession: loadCardSession(),
      mexicanTrainSession: loadMexicanTrainSession(),
      classicDominoSession,
      dominoSession: loadDominoSession(),
      diceSession: loadDiceSession(),
    });
  }, [
    route,
    resumeRefreshTick,
    tableTheme,
    matchDeckTheme,
    deckType,
    cardBack,
    matchDeckCardBack,
  ]);

  const handleLogEvent = useCallback(
    (category: HistoryEntry['category'], summary: string, detail: string) => {
      const now = new Date();
      const timestamp = now.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
      const entry: HistoryEntry = {
        id: `${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp,
        category,
        summary,
        detail,
      };
      setHistoryEntries((prev) => {
        const next = [entry, ...prev].slice(0, 60);
        saveHistoryEntries(next);
        return next;
      });
    },
    []
  );

  const handleClearHistory = useCallback(() => {
    setHistoryEntries([]);
    saveHistoryEntries([]);
  }, []);

  const switchDeckAndTable = useCallback(
    (nextDeck: DeckType, targetMode?: ActiveTableMode) => {
      const resolved = resolvePublicDeckType(nextDeck);
      setDeckType(resolved);
      deckSwitchNonceRef.current += 1;
      setDeckSwitchRequest({ deckType: resolved, nonce: deckSwitchNonceRef.current });
      if (targetMode) {
        setTableMode(targetMode);
      }
      setRoute('table');
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    },
    []
  );

  const handleEnterRoom = useCallback(
    (room: FoyerDestination, subMode?: string) => {
      setHandInProgress(false);
      if (room === 'gallery') {
        setRoute('gallery');
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        return;
      }

      if (room === 'cards') {
        if (subMode === 'golf') {
          setDeckType((prev) =>
            getGolfCardEdition(prev) === prev ? prev : 'standard'
          );
          setTableMode('golf');
        } else if (subMode === 'euchre') {
          setDeckType((prev) =>
            prev === 'adirondack' ? 'adirondack' : 'euchre'
          );
          setTableMode('euchre');
        } else if (subMode === 'truco') {
          setDeckType((prev) =>
            prev === 'tarija' || prev === 'mizan' ? prev : 'spanish'
          );
          setTableMode('truco');
        } else if (
          subMode === 'tarot' ||
          subMode === 'thoth' ||
          subMode === 'venetia' ||
          subMode === 'ben-day'
        ) {
          switchDeckAndTable(subMode, 'cards');
          return;
        } else {
          setTableMode('cards');
        }
        setRoute('table');
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        return;
      }

      if (room === 'dominoes') {
        const nextMode: DominoScoringMode =
          subMode === 'mexican-train'
            ? 'mexican-train'
            : subMode === 'draw' || subMode === 'block' || subMode === 'all-fives'
              ? subMode
              : 'freeform';
        setDominoScoringMode(nextMode);
        setRequestedDominoMode({ mode: nextMode, nonce: Date.now() });
        setTableMode('dominoes');
        setRoute('table');
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        return;
      }

      if (room === 'dice') {
        const nextMode: 'free-roll' | 'yacht' =
          subMode === 'yacht' ? 'yacht' : 'free-roll';
        setDiceTrayMode(nextMode);
        setRequestedDiceMode({ mode: nextMode, nonce: Date.now() });
        setTableMode('dice');
        setRoute('table');
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      }
    },
    [switchDeckAndTable]
  );

  const routeLiveInviteFromHash = useCallback(
    (hash: string): boolean => {
      const invite = parseLiveRoomInviteHash(hash);
      if (!invite) return false;
      if (invite.game === 'euchre') {
        handleEnterRoom('cards', 'euchre');
        liveRooms.setEuchreInviteCode(invite.roomCode);
        liveRooms.openEuchreLobby('table');
      } else if (invite.game === 'golf') {
        handleEnterRoom('cards', 'golf');
        liveRooms.setGolfInviteCode(invite.roomCode);
        liveRooms.openGolfLobby();
      } else if (invite.game === 'truco') {
        handleEnterRoom('cards', 'truco');
        liveRooms.setTrucoInviteCode(invite.roomCode);
        liveRooms.openTrucoLobby();
      } else if (invite.game === 'dominoes') {
        handleEnterRoom('dominoes', 'mexican-train');
        liveRooms.setDominoInviteCode(invite.roomCode);
        liveRooms.openDominoLobby();
      } else if (invite.game === 'yacht') {
        handleEnterRoom('dice', 'yacht');
        liveRooms.setYachtInviteCode(invite.roomCode);
        liveRooms.openYachtLobby();
      }
      return true;
    },
    [
      handleEnterRoom,
      liveRooms.openDominoLobby,
      liveRooms.openEuchreLobby,
      liveRooms.openGolfLobby,
      liveRooms.openTrucoLobby,
      liveRooms.openYachtLobby,
      liveRooms.setDominoInviteCode,
      liveRooms.setEuchreInviteCode,
      liveRooms.setGolfInviteCode,
      liveRooms.setTrucoInviteCode,
      liveRooms.setYachtInviteCode,
    ]
  );

  const handledInitialInviteRef = useRef(false);
  useEffect(() => {
    if (handledInitialInviteRef.current || typeof window === 'undefined') return;
    handledInitialInviteRef.current = true;
    routeLiveInviteFromHash(window.location.hash);
  }, [routeLiveInviteFromHash]);

  // Listen for hash routes (#/broadside, #/privacy, and live room invite links)
  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash === '#/broadside') {
        setBroadsideOpen(true);
      } else if (window.location.hash === '#/privacy') {
        setPreviousRouteBeforePrivacy(route);
        setRoute('privacy');
      } else {
        routeLiveInviteFromHash(window.location.hash);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [route, routeLiveInviteFromHash]);

  const handleResumeTable = useCallback(
    (snapshot: ResumeTableSnapshot) => {
      setDeckType(snapshot.deckType);
      setCardBack(snapshot.cardBack);
      setTableTheme(snapshot.tableTheme);
      handleEnterRoom(snapshot.foyerRoom, snapshot.subMode);
    },
    [handleEnterRoom]
  );

  const handleReturnToFoyer = useCallback(() => {
    setMenuOpen(false);
    setDeckBackOpen(false);
    setRoute('foyer');
    setResumeRefreshTick((t) => t + 1);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const handleSelectMenuTable = useCallback((table: ParlorMenuTableId) => {
    if (table === 'cards') {
      setTableMode('cards');
    } else if (table === 'dominoes') {
      setDominoScoringMode('freeform');
      setRequestedDominoMode({ mode: 'freeform', nonce: Date.now() });
      setTableMode('dominoes');
    } else {
      setDiceTrayMode('free-roll');
      setRequestedDiceMode({ mode: 'free-roll', nonce: Date.now() });
      setTableMode('dice');
    }
    setRoute('table');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const handleSelectMenuGame = useCallback(
    (game: ParlorMenuGameId) => {
      if (game === 'golf') {
        handleEnterRoom('cards', 'golf');
      } else if (game === 'euchre') {
        handleEnterRoom('cards', 'euchre');
      } else if (game === 'truco') {
        handleEnterRoom('cards', 'truco');
      } else if (game === 'mexican-train') {
        handleEnterRoom('dominoes', 'mexican-train');
      } else if (game === 'yacht') {
        handleEnterRoom('dice', 'yacht');
      }
    },
    [handleEnterRoom]
  );

  const handlePlayDeckFromGallery = useCallback(
    (dt: DeckType) => {
      const target = getPlayTargetForDeck(dt);
      switchDeckAndTable(target.deckType, target.tableMode);
    },
    [switchDeckAndTable]
  );

  const handleOpenDeckBackSwitcher = useCallback(
    (tab: DeckBackSwitcherTab = 'decks') => {
      setDeckBackTab(tab);
      setDeckBackOpen(true);
    },
    []
  );

  const handleSelectDeckInSwitcher = useCallback(
    (nextDeck: DeckType, options?: { resetDeal: boolean }) => {
      const resolved = resolvePublicDeckType(nextDeck);
      setDeckType(resolved);
      if (tableMode === 'cards') {
        deckSwitchNonceRef.current += 1;
        setDeckSwitchRequest({ deckType: resolved, nonce: deckSwitchNonceRef.current });
      }
      if (options?.resetDeal) {
        setResetDealSignal((s) => s + 1);
      }
    },
    [tableMode]
  );

  const handleSelectCardBack = useCallback((nextBack: CardBackId) => {
    setMatchDeckCardBack(false);
    setCardBack(resolvePublicCardBackId(nextBack));
  }, []);

  const handleSelectTableTheme = useCallback((nextTheme: TableThemeId) => {
    setMatchDeckTheme(false);
    setTableTheme(nextTheme);
  }, []);

  const handleOpenPrivacy = useCallback(() => {
    setPreviousRouteBeforePrivacy(route);
    setRoute('privacy');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [route]);

  const handleCloseBroadside = useCallback(() => {
    setBroadsideOpen(false);
    if (window.location.hash === '#/broadside') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }, []);

  const atmosphereRoom: AtmosphereRoom =
    route === 'gallery' ? 'gallery' : route === 'table' ? 'table' : 'foyer';

  const activeDeckDef = getDeckDefinition(deckType);
  const recommendedSurface = DECK_DEFAULT_THEMES[deckType];
  const activeSurfaceMeta = TABLE_THEMES[effectiveTableTheme] ?? TABLE_THEMES.emerald;

  const activeTableDeckContext: TableDeckContext =
    tableMode === 'golf'
      ? 'golf'
      : tableMode === 'euchre'
        ? 'euchre'
        : tableMode === 'truco'
          ? 'truco'
          : 'cards';

  const activeModeLabel =
    tableMode === 'golf'
      ? '9-Card Golf'
      : tableMode === 'euchre'
        ? 'Euchre'
        : tableMode === 'truco'
          ? 'Truco'
          : tableMode === 'dominoes'
            ? dominoScoringMode === 'mexican-train'
              ? 'Mexican Train'
              : 'Domino Table'
            : tableMode === 'dice'
              ? diceTrayMode === 'yacht'
                ? 'Yacht'
                : 'Dice Table'
              : 'Card Table';

  return (
    <CardBackPreferenceProvider
      cardBack={effectiveCardBack}
      matchDeckCardBack={matchDeckCardBack}
    >
      <TableContextMenuProvider
        tableTheme={effectiveTableTheme}
        onSelectTableTheme={handleSelectTableTheme}
      >
        <div
          className="relative min-h-screen w-full text-[#F5F1E6] font-sans antialiased"
          style={{
            backgroundColor:
              route === 'table'
                ? activeSurfaceMeta.pageBg
                : route === 'gallery'
                  ? '#0E0C09'
                  : '#081510',
          }}
        >
          {/* Persistent non-blocking atmospheric layers */}
          <FoyerAtmosphere room={atmosphereRoom} />
          <ParlorAmbientLight room={atmosphereRoom} />

          {/* Sticky Top Parlor Chrome on Playable Tables */}
          {route === 'table' && (
            <header
              data-testid="parlor-top-header"
              className={`rr-top-header sticky top-0 z-40 border-b border-[#C89B54]/22 bg-[#0A130F]/92 backdrop-blur-md transition-transform duration-200 ease-out ${
                navHeadroom.visible ? 'translate-y-0' : '-translate-y-full'
              }`}
            >
              <div className="mx-auto flex max-w-[1520px] items-center justify-between gap-2.5 px-3 py-2 sm:px-6">
                <button
                  type="button"
                  data-testid="header-foyer-btn"
                  onClick={handleReturnToFoyer}
                  aria-label="Riffleroller — return to Parlor Foyer"
                  className="inline-flex shrink-0 items-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72]"
                >
                  <RifflerollerWordmark variant="table" />
                </button>

                <nav
                  aria-label="Parlor rooms"
                  className="hidden md:flex items-center gap-1.5 lg:gap-2.5"
                >
                  <button
                    type="button"
                    data-testid="nav-cards-btn"
                    data-active={isCardMode ? 'true' : 'false'}
                    onClick={() => handleSelectMenuTable('cards')}
                    className="rr-nav-link"
                  >
                    Card Table
                  </button>
                  <BrassLozengeSeparator />
                  <button
                    type="button"
                    data-testid="nav-dominoes-btn"
                    data-active={tableMode === 'dominoes' ? 'true' : 'false'}
                    onClick={() => handleSelectMenuTable('dominoes')}
                    className="rr-nav-link"
                  >
                    Dominoes
                  </button>
                  <BrassLozengeSeparator />
                  <button
                    type="button"
                    data-testid="nav-dice-btn"
                    data-active={tableMode === 'dice' ? 'true' : 'false'}
                    onClick={() => handleSelectMenuTable('dice')}
                    className="rr-nav-link"
                  >
                    Dice
                  </button>
                  <BrassLozengeSeparator />
                  <button
                    type="button"
                    data-testid="nav-gallery-btn"
                    data-active="false"
                    onClick={() => handleEnterRoom('gallery')}
                    className="rr-nav-link"
                  >
                    Gallery
                  </button>
                </nav>

                <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                  {isCardMode && (
                    <DeckBackHudPill
                      deckType={deckType}
                      cardBack={effectiveCardBack}
                      isOpen={deckBackOpen}
                      onClick={() => handleOpenDeckBackSwitcher('decks')}
                      className="hidden sm:inline-flex"
                    />
                  )}

                  <button
                    type="button"
                    data-testid="header-history-btn"
                    onClick={() => setHistoryOpen(true)}
                    aria-label={`Table log (${historyEntries.length} events)`}
                    className="rr-btn-secondary min-h-[38px] px-2.5 py-1.5 text-xs"
                  >
                    <History className="h-3.5 w-3.5 text-[#C89B54]" aria-hidden="true" />
                    <span className="hidden lg:inline">Log</span>
                    {historyEntries.length > 0 && (
                      <span className="font-mono text-[10px] text-[#E6C580] tabular-nums">
                        {historyEntries.length}
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    data-testid="parlor-menu-btn"
                    aria-haspopup="dialog"
                    aria-expanded={menuOpen}
                    onClick={() => setMenuOpen(true)}
                    className="rr-btn-secondary min-h-[38px] px-3 py-1.5 text-xs"
                  >
                    <SlidersHorizontal
                      className="h-3.5 w-3.5 text-[#E6C580]"
                      aria-hidden="true"
                    />
                    <span>Parlor</span>
                  </button>
                </div>
              </div>
            </header>
          )}

          {/* Active View */}
          {route === 'foyer' && (
            <ParlorFoyer
              onEnterRoom={handleEnterRoom}
              resumeSnapshot={resumeSnapshot}
              onResumeTable={handleResumeTable}
              onOpenTodayBroadside={() => setBroadsideOpen(true)}
              onOpenControls={() => setControlsOpen(true)}
              parlorIdentity={liveRooms.parlorIdentity}
              onOpenAccount={liveRooms.openAccountModal}
              onOpenPrivacy={handleOpenPrivacy}
              controlsOpen={controlsOpen || broadsideOpen || anyLiveModalOpen}
              controllerName={controllerName}
              gamepadFrameRef={gamepadFrameRef}
              registerGamepadActions={registerGamepadActions}
            />
          )}

          {route === 'table' && (
            <main className="relative z-10 mx-auto w-full max-w-[1520px] px-2.5 py-3 sm:px-5 sm:py-5">
              <ErrorBoundary variant="panel" resetKey={tableMode} label={activeModeLabel}>
                {tableMode === 'cards' && (
                  <CardTable
                    isActive={true}
                    tableTheme={effectiveTableTheme}
                    tarotReversals={tarotReversals}
                    gamepadFrameRef={gamepadFrameRef}
                    controllerName={controllerName}
                    initialDeckType={deckType}
                    deckSwitchRequest={deckSwitchRequest}
                    activeCardBack={effectiveCardBack}
                    deckBackOpen={deckBackOpen}
                    onOpenDeckBackSwitcher={handleOpenDeckBackSwitcher}
                    onDeckTypeChange={(dt) => setDeckType(resolvePublicDeckType(dt))}
                    onOpenGolf={() => handleEnterRoom('cards', 'golf')}
                    onOpenEuchre={() => handleEnterRoom('cards', 'euchre')}
                    onOpenTruco={() => handleEnterRoom('cards', 'truco')}
                    onOpenControls={() => setControlsOpen(true)}
                    onLogEvent={handleLogEvent}
                    registerParlorDrawers={(handlers) => {
                      cardDrawersRef.current = handlers;
                    }}
                    onNotesCountChange={setNotesCount}
                    onChapbookCountChange={setChapbookCount}
                    registerGamepadActions={registerGamepadActions}
                  />
                )}

                {tableMode === 'golf' && (
                  <GolfTable
                    isActive={true}
                    tableTheme={effectiveTableTheme}
                    cardEdition={getGolfCardEdition(deckType)}
                    activeCardBack={effectiveCardBack}
                    deckBackOpen={deckBackOpen}
                    onOpenDeckBackSwitcher={handleOpenDeckBackSwitcher}
                    resetDealSignal={resetDealSignal}
                    confirmToPlay={confirmToPlay}
                    onHandInProgressChange={setHandInProgress}
                    parlorIdentity={liveRooms.parlorIdentity}
                    liveRoomCode={liveRooms.golfRoomCode}
                    liveRoom={liveRooms.golfRoom}
                    livePrivatePlayer={liveRooms.golfPrivatePlayer}
                    livePrivateShoe={liveRooms.golfPrivateShoe}
                    liveSyncError={liveRooms.golfSyncError}
                    onOpenLiveLobby={liveRooms.openGolfLobby}
                    onLeaveLiveRoom={liveRooms.leaveGolfRoom}
                    onSubmitLiveAction={liveRooms.submitLiveGolfAction}
                    onStartLiveRoom={liveRooms.startLiveGolfRoom}
                    onOpenFreeShuffle={() => handleEnterRoom('cards', 'cards')}
                    onLogEvent={handleLogEvent}
                    registerGamepadActions={registerGamepadActions}
                  />
                )}

                {tableMode === 'euchre' && (
                  <EuchreTable
                    isActive={true}
                    tableTheme={effectiveTableTheme}
                    cardEdition={getEuchreCardEdition(deckType)}
                    activeCardBack={effectiveCardBack}
                    deckBackOpen={deckBackOpen}
                    onOpenDeckBackSwitcher={handleOpenDeckBackSwitcher}
                    resetDealSignal={resetDealSignal}
                    confirmToPlay={confirmToPlay}
                    onHandInProgressChange={setHandInProgress}
                    parlorIdentity={liveRooms.parlorIdentity}
                    liveRoomCode={liveRooms.euchreRoomCode}
                    liveRoom={liveRooms.euchreRoom}
                    liveSeatDocs={liveRooms.euchreSeatDocs}
                    liveSyncError={liveRooms.euchreSyncError}
                    onRetryLiveSync={liveRooms.retryEuchreSync}
                    onOpenLiveLobby={() => liveRooms.openEuchreLobby('table')}
                    onLeaveLiveRoom={liveRooms.leaveEuchreRoom}
                    onLogEvent={handleLogEvent}
                    registerGamepadActions={registerGamepadActions}
                  />
                )}

                {tableMode === 'truco' && (
                  <TrucoTable
                    isActive={true}
                    tableTheme={effectiveTableTheme}
                    cardEdition={getTrucoCardEdition(deckType)}
                    activeCardBack={effectiveCardBack}
                    deckBackOpen={deckBackOpen}
                    onOpenDeckBackSwitcher={handleOpenDeckBackSwitcher}
                    resetDealSignal={resetDealSignal}
                    confirmToPlay={confirmToPlay}
                    onHandInProgressChange={setHandInProgress}
                    parlorIdentity={liveRooms.parlorIdentity}
                    liveRoomCode={liveRooms.trucoRoomCode}
                    liveRoom={liveRooms.trucoRoom}
                    liveSeatDocs={liveRooms.trucoSeatDocs}
                    liveSyncError={liveRooms.trucoSyncError}
                    onOpenLiveLobby={liveRooms.openTrucoLobby}
                    onLeaveLiveRoom={liveRooms.leaveTrucoRoom}
                    onOpenSpanishDeck={() => switchDeckAndTable('spanish', 'cards')}
                    onLogEvent={handleLogEvent}
                    registerGamepadActions={registerGamepadActions}
                  />
                )}

                {tableMode === 'dominoes' && (
                  <DominoTable
                    isActive={true}
                    tableTheme={effectiveTableTheme}
                    parlorIdentity={liveRooms.parlorIdentity}
                    liveDominoRoomCode={liveRooms.dominoRoomCode}
                    liveDominoRoom={liveRooms.dominoRoom}
                    liveDominoSeatDocs={liveRooms.dominoSeatDocs}
                    liveDominoBoneyard={liveRooms.dominoBoneyard}
                    liveDominoSyncError={liveRooms.dominoSyncError}
                    requestedScoringMode={requestedDominoMode}
                    onScoringModeChange={setDominoScoringMode}
                    onRetryLiveDominoSync={liveRooms.retryDominoSync}
                    onOpenLiveDominoLobby={liveRooms.openDominoLobby}
                    onLeaveLiveDominoRoom={liveRooms.leaveDominoRoom}
                    onLogEvent={handleLogEvent}
                    registerGamepadActions={registerGamepadActions}
                  />
                )}

                {tableMode === 'dice' && (
                  <DiceTray
                    isActive={true}
                    tableTheme={effectiveTableTheme}
                    activeDeckType={deckType}
                    requestedTrayMode={requestedDiceMode}
                    onTrayModeChange={setDiceTrayMode}
                    parlorIdentity={liveRooms.parlorIdentity}
                    liveYachtRoomCode={liveRooms.yachtRoomCode}
                    liveYachtRoom={liveRooms.yachtRoom}
                    liveYachtSyncError={liveRooms.yachtSyncError}
                    onOpenLiveYachtLobby={liveRooms.openYachtLobby}
                    onLeaveLiveYachtRoom={liveRooms.leaveYachtRoom}
                    gamepadFrameRef={gamepadFrameRef}
                    controllerName={controllerName}
                    onOpenControls={() => setControlsOpen(true)}
                    onLogEvent={handleLogEvent}
                    registerGamepadActions={registerGamepadActions}
                  />
                )}
              </ErrorBoundary>
            </main>
          )}

          {route === 'gallery' && (
            <ErrorBoundary variant="panel" label="Gallery Hall">
              <ArtworkGallery
                onBackToTable={() => {
                  setRoute('table');
                  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                }}
                onReturnToFoyer={handleReturnToFoyer}
                onPlayDeck={handlePlayDeckFromGallery}
                onOpenPrivacy={handleOpenPrivacy}
                onChapbookChange={setChapbookCount}
              />
            </ErrorBoundary>
          )}

          {route === 'privacy' && (
            <PrivacyPolicy
              onBack={() => {
                setRoute(previousRouteBeforePrivacy);
                if (window.location.hash === '#/privacy') {
                  window.history.replaceState(
                    null,
                    '',
                    window.location.pathname + window.location.search
                  );
                }
              }}
              onReturnToFoyer={handleReturnToFoyer}
            />
          )}

          {/* Modals & Drawers — strictly unmounted when closed */}
          <ParlorMenuDrawer
            open={menuOpen}
            mode={tableMode}
            activeDominoMode={dominoScoringMode}
            activeDiceMode={diceTrayMode}
            activeModeMeta={activeModeLabel}
            activeSurfaceLabel={activeSurfaceMeta.label}
            historyCount={historyEntries.length}
            notesCount={notesCount}
            chapbookCount={chapbookCount}
            controllerName={controllerName}
            tableTheme={effectiveTableTheme}
            matchDeckTheme={matchDeckTheme}
            cardBack={effectiveCardBack}
            matchDeckCardBack={matchDeckCardBack}
            soundEnabled={soundEnabled}
            soundVolume={soundVolume}
            hapticsEnabled={hapticsEnabled}
            hapticIntensity={hapticIntensity}
            embossedBraille={embossedBraille}
            tarotReversals={tarotReversals}
            reducedMotion={reducedMotion}
            confirmToPlay={confirmToPlay}
            contrastMode={contrastMode}
            isTarotActive={isCardMode && isTarotDeck(deckType)}
            onSelectTable={handleSelectMenuTable}
            onSelectGame={handleSelectMenuGame}
            onOpenFoyer={handleReturnToFoyer}
            onOpenGallery={() => handleEnterRoom('gallery')}
            onOpenTodayBroadside={() => setBroadsideOpen(true)}
            onOpenHistory={() => setHistoryOpen(true)}
            onOpenNotes={() => {
              if (tableMode !== 'cards') {
                setTableMode('cards');
                setRoute('table');
              }
              window.setTimeout(() => cardDrawersRef.current?.openNotes(), 40);
            }}
            onOpenChapbook={() => {
              if (tableMode !== 'cards') {
                setTableMode('cards');
                setRoute('table');
              }
              window.setTimeout(() => cardDrawersRef.current?.openChapbook(), 40);
            }}
            onOpenControls={() => setControlsOpen(true)}
            parlorIdentity={liveRooms.parlorIdentity}
            onOpenAccount={() => {
              setMenuOpen(false);
              liveRooms.openAccountModal();
            }}
            onOpenPrivacy={handleOpenPrivacy}
            onSelectTableTheme={handleSelectTableTheme}
            recommendedTableTheme={recommendedSurface}
            activeDeckLabel={activeDeckDef.label}
            onMatchDeckSurface={() => {
              setMatchDeckTheme(true);
              if (recommendedSurface) {
                setTableTheme(recommendedSurface);
              }
            }}
            onToggleMatchDeckTheme={() => setMatchDeckTheme((v) => !v)}
            onOpenDeckBackSwitcher={handleOpenDeckBackSwitcher}
            onSelectCardBack={handleSelectCardBack}
            onToggleMatchDeckCardBack={() => setMatchDeckCardBack((v) => !v)}
            onToggleSound={() => setSoundEnabled((v) => !v)}
            onSoundVolumeChange={setSoundVolume}
            onToggleHaptics={() => setHapticsEnabled((v) => !v)}
            onHapticIntensityChange={setHapticIntensity}
            onToggleEmbossedBraille={() => setEmbossedBraille((v) => !v)}
            onToggleTarotReversals={() => setTarotReversals((v) => !v)}
            onToggleReducedMotion={() => setReducedMotion((v) => !v)}
            onToggleConfirmToPlay={() => setConfirmToPlay((v) => !v)}
            onToggleContrastMode={() =>
              setContrastMode((c) => (c === 'high' ? 'standard' : 'high'))
            }
            onClose={() => setMenuOpen(false)}
          />

          <DeckBackSwitcherDrawer
            open={deckBackOpen}
            initialTab={deckBackTab}
            tableContext={activeTableDeckContext}
            activeDeckType={deckType}
            cardBack={effectiveCardBack}
            matchDeckCardBack={matchDeckCardBack}
            tableTheme={effectiveTableTheme}
            handInProgress={handInProgress}
            onSelectDeck={handleSelectDeckInSwitcher}
            onSelectCardBack={handleSelectCardBack}
            onToggleMatchDeckCardBack={() => setMatchDeckCardBack((v) => !v)}
            onClose={() => setDeckBackOpen(false)}
          />

          <HistoryDrawer
            open={historyOpen}
            entries={historyEntries}
            onClose={() => setHistoryOpen(false)}
            onClear={handleClearHistory}
          />

          <ControlsGuideModal
            open={controlsOpen}
            controllerName={controllerName}
            controllers={controllers}
            hasReceivedInput={hasReceivedInput}
            onSelectController={selectController}
            onClose={() => setControlsOpen(false)}
          />

          <StandaloneDailyBroadside
            open={broadsideOpen}
            onClose={handleCloseBroadside}
          />

          <LiveEuchreModal
            open={liveRooms.euchreModalOpen}
            initialTab={liveRooms.euchreModalTab}
            identity={liveRooms.parlorIdentity}
            activeRoom={liveRooms.euchreRoom}
            initialInviteCode={liveRooms.euchreInviteCode}
            defaultStickTheDealer={loadEuchreSession()?.options?.stickTheDealer ?? true}
            onEnterRoom={(code) => {
              liveRooms.setEuchreRoomCode(code);
              handleEnterRoom('cards', 'euchre');
            }}
            onLeaveRoom={liveRooms.leaveEuchreRoom}
            onClearInviteCode={() => liveRooms.setEuchreInviteCode(null)}
            onClose={() => liveRooms.setEuchreModalOpen(false)}
          />

          <LiveGolfModal
            open={liveRooms.golfModalOpen}
            identity={liveRooms.parlorIdentity}
            activeRoom={liveRooms.golfRoom}
            initialInviteCode={liveRooms.golfInviteCode}
            onEnterRoom={(code) => {
              liveRooms.setGolfRoomCode(code);
              handleEnterRoom('cards', 'golf');
            }}
            onLeaveRoom={liveRooms.leaveGolfRoom}
            onClearInviteCode={() => liveRooms.setGolfInviteCode(null)}
            onClose={() => liveRooms.setGolfModalOpen(false)}
          />

          <LiveTrucoModal
            open={liveRooms.trucoModalOpen}
            identity={liveRooms.parlorIdentity}
            activeRoom={liveRooms.trucoRoom}
            initialInviteCode={liveRooms.trucoInviteCode}
            onEnterRoom={(code) => {
              liveRooms.setTrucoRoomCode(code);
              handleEnterRoom('cards', 'truco');
            }}
            onLeaveRoom={liveRooms.leaveTrucoRoom}
            onClearInviteCode={() => liveRooms.setTrucoInviteCode(null)}
            onClose={() => liveRooms.setTrucoModalOpen(false)}
          />

          <LiveDominoModal
            open={liveRooms.dominoModalOpen}
            authReady={liveRooms.authReady}
            identity={liveRooms.parlorIdentity}
            activeRoom={liveRooms.dominoRoom}
            initialInviteCode={liveRooms.dominoInviteCode}
            defaultSetId={loadDominoSession()?.setId ?? 'double-12'}
            onEnterRoom={(code) => {
              liveRooms.setDominoRoomCode(code);
              handleEnterRoom('dominoes', 'mexican-train');
            }}
            onLeaveRoom={liveRooms.leaveDominoRoom}
            onOpenAccount={() => {
              liveRooms.setDominoModalOpen(false);
              liveRooms.openAccountModal();
            }}
            onClearInviteCode={() => liveRooms.setDominoInviteCode(null)}
            onClose={() => liveRooms.setDominoModalOpen(false)}
          />

          <LiveYachtModal
            open={liveRooms.yachtModalOpen}
            identity={liveRooms.parlorIdentity}
            activeRoom={liveRooms.yachtRoom}
            initialInviteCode={liveRooms.yachtInviteCode}
            defaultRuleset={loadYachtSession()?.state.ruleset ?? 'classic'}
            onEnterRoom={(code) => {
              liveRooms.setYachtRoomCode(code);
              handleEnterRoom('dice', 'yacht');
            }}
            onLeaveRoom={liveRooms.leaveYachtRoom}
            onClearInviteCode={() => liveRooms.setYachtInviteCode(null)}
            onClose={() => liveRooms.setYachtModalOpen(false)}
          />
        </div>
      </TableContextMenuProvider>
    </CardBackPreferenceProvider>
  );
}

export default function App() {
  return (
    <ErrorBoundary variant="app">
      <OfflineParlorProvider>
        <AppShell />
      </OfflineParlorProvider>
    </ErrorBoundary>
  );
}
