import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import {
  CARD_BACK_FILIGREE,
  CardBackPreferenceProvider,
  EUCHRE_CARD_BACK,
  SPANISH_CARD_BACK,
  TAROT_CARD_BACK,
} from './components/cardBackAssets';
import { EmbossedBrailleProvider } from './components/EmbossedBrailleMark';
import { TableContextMenuProvider } from './components/TableContextMenu';
import {
  ControlsGuideModal,
  HistoryDrawer,
  ParlorMenuDrawer,
  type HistoryEntry,
  type ParlorMenuGameId,
  type ParlorMenuTableId,
} from './components/Overlays';
import { soundEngine } from './engine/soundEngine';
import { hapticsEngine } from './engine/hapticsEngine';
import { loadHistoryEntries, saveHistoryEntries } from './engine/sessionStorage';
import {
  getDeckDefaultSurfaceId,
  getDeckDefinition,
  isTarotDeck,
  resolvePublicDeckType,
  type DeckType,
} from './engine/decks';
import {
  DeckBackSwitcherDrawer,
  type DeckBackSwitcherTab,
} from './components/DeckBackSwitcher';
import {
  getPlayTargetForDeck,
  resolveDeckForTable,
  resolveDeckSwitchBackState,
  resolveEuchreCardEdition,
  resolveManualBackSelectionState,
  type TableDeckContext,
} from './engine/deckSwitchModel';
import type { EuchreSeat } from './engine/euchreEngine';
import type { TrucoSeat } from './engine/trucoEngine';
import type { DominoScoringMode, DominoTileSpec } from './engine/dominoEngine';
import type { MtSeat } from './engine/mexicanTrainEngine';
import {
  getLiveTrucoRoom,
  leaveLiveTrucoRoom,
  subscribeLiveTrucoRoom,
  syncSeatIdentityInLiveTrucoRoom,
} from './engine/liveTruco';
import {
  findTrucoUserSeat,
  type LiveTrucoRoomDoc,
  type LiveTrucoSeatDoc,
} from './engine/liveTrucoModel';
import {
  enqueueLiveGolfAction,
  executeHostGolfAction,
  getLiveGolfRoom,
  leaveLiveGolfRoom,
  processLiveGolfActionAsHost,
  startLiveGolfMatch,
  stepLiveGolfBotAsHost,
  subscribeLiveGolfRoom,
  syncIdentityInLiveGolfRoom,
} from './engine/liveGolf';
import {
  findGolfUserPlayer,
  type LiveGolfActionDoc,
  type LiveGolfActionKind,
  type LiveGolfPrivatePlayerDoc,
  type LiveGolfPrivateShoeDoc,
  type LiveGolfRoomDoc,
} from './engine/liveGolfModel';
import {
  getLiveEuchreRoom,
  leaveLiveEuchreRoom,
  subscribeLiveEuchreRoom,
  syncSeatIdentityInLiveEuchreRoom,
} from './engine/liveEuchre';
import {
  getLiveDominoRoom,
  leaveLiveDominoRoom,
  subscribeLiveDominoRoom,
  syncSeatIdentityInLiveDominoRoom,
} from './engine/liveMexicanTrain';
import {
  findDominoUserSeat,
  type LiveDominoRoomDoc,
  type LiveDominoSeatDoc,
} from './engine/liveMexicanTrainModel';
import {
  findUserSeat,
  isValidRoomCodeFormat,
  normalizeRoomCode,
  type LiveEuchreRoomDoc,
  type LiveEuchreSeatDoc,
} from './engine/liveEuchreModel';
import { subscribeParlorAuth, type ParlorUserIdentity } from './engine/parlorAuth';
import {
  cancelPendingPreferencesSync,
  hydrateUserParlorState,
  scheduleSyncPreferencesToCloud,
} from './engine/parlorSync';
import {
  isValidDiceMaterial,
  type SyncedParlorPreferences,
} from './engine/parlorSyncModel';
import {
  TABLE_THEMES,
  isValidTableThemeId,
  resolveTableThemeForDeck,
  type TableThemeId,
} from './engine/tableThemes';
import {
  isValidCardBackId,
  resolveCardBackForDeck,
  resolvePublicCardBackId,
  type CardBackId,
} from './engine/cardBacks';
import type { DiceMaterialPreset } from './components/DieVisual';
import { SurfaceTexture } from './components/SurfaceTexture';
import { RifflerollerWordmark } from './components/RifflerollerWordmark';
import { RRVectorMonogram } from './components/RRMonogramMark';
import { ParlorFoyer, type FoyerDestination } from './components/ParlorFoyer';
import { FoyerAtmosphere } from './components/FoyerAtmosphere';
import { ParlorAmbientLight } from './components/ParlorAmbientLight';
import { FooterImprint } from './components/FooterAlmanacDateline';
import { createNavHeadroomState, stepNavHeadroom } from './engine/navHeadroom';
import { useGamepadInput, type GamepadAnalogFrame } from './hooks/useGamepadInput';
import {
  loadCardSession,
  saveCardSession,
  loadDominoSession,
  saveDominoSession,
  loadEuchreSession,
  loadTrucoSession,
  loadGolfSession,
  loadMexicanTrainSession,
  loadClassicDominoSession,
  loadDiceSession,
} from './engine/sessionStorage';
import {
  buildResumeTableSnapshot,
  loadResumeMeta,
  saveResumeMeta,
  type ResumeTableSnapshot,
} from './engine/resumeTableModel';
import {
  DEFAULT_TRAVEL_SOUND_ENABLED,
  isValidContrastMode,
  type ContrastMode,
} from './engine/travelErgonomics';
import { setUserReducedMotionPreference } from './hooks/usePrefersReducedMotion';
import { createDeck } from './engine/decks';
import { lazyWithRetry } from './engine/lazyWithRetry';
import { ErrorBoundary } from './components/ErrorBoundary';
import tableFeltTexture from './assets/images/table_baize_felt_1797437003642.webp';

const TABLE_FELT_TEXTURE = tableFeltTexture;

const CardTable = lazyWithRetry(() =>
  import('./components/CardTable').then((m) => ({ default: m.CardTable }))
);
const GolfTable = lazyWithRetry(() =>
  import('./components/GolfTable').then((m) => ({ default: m.GolfTable }))
);
const EuchreTable = lazyWithRetry(() =>
  import('./components/EuchreTable').then((m) => ({ default: m.EuchreTable }))
);
const TrucoTable = lazyWithRetry(() =>
  import('./components/TrucoTable').then((m) => ({ default: m.TrucoTable }))
);
const DominoTable = lazyWithRetry(() =>
  import('./components/DominoTable').then((m) => ({ default: m.DominoTable }))
);
const DiceTray = lazyWithRetry(() =>
  import('./components/DiceTray').then((m) => ({ default: m.DiceTray }))
);
const LiveEuchreModal = lazyWithRetry(() =>
  import('./components/LiveEuchreModal').then((m) => ({ default: m.LiveEuchreModal }))
);
const LiveTrucoModal = lazyWithRetry(() =>
  import('./components/LiveTrucoModal').then((m) => ({ default: m.LiveTrucoModal }))
);
const LiveGolfModal = lazyWithRetry(() =>
  import('./components/LiveGolfModal').then((m) => ({ default: m.LiveGolfModal }))
);
const LiveDominoModal = lazyWithRetry(() =>
  import('./components/LiveDominoModal').then((m) => ({ default: m.LiveDominoModal }))
);
const ArtworkGallery = lazyWithRetry(() =>
  import('./components/ArtworkGallery').then((m) => ({ default: m.ArtworkGallery }))
);
const StandaloneDailyBroadside = lazyWithRetry(() =>
  import('./components/StandaloneDailyBroadside').then((m) => ({
    default: m.StandaloneDailyBroadside,
  }))
);
const PrivacyPolicy = lazyWithRetry(() =>
  import('./components/PrivacyPolicy').then((m) => ({ default: m.PrivacyPolicy }))
);

function GalleryLoadingFallback() {
  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center bg-[#081510] px-6 text-center text-[#E8DFCB]"
      role="status"
      aria-live="polite"
    >
      <RifflerollerWordmark variant="table" />
      <div className="my-4 h-px w-24 bg-[#C89B54]/40" aria-hidden="true" />
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#B9B0A0]">
        Opening The Woodblock Gallery…
      </p>
    </div>
  );
}

function TableLoadingFallback({ label }: { label: string }) {
  return (
    <div
      className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center text-[#E8DFCB]"
      role="status"
      aria-live="polite"
    >
      <RRVectorMonogram tone="foil" className="h-11 w-auto opacity-90" />
      <div className="my-3 h-px w-14 bg-[#C89B54]/40" aria-hidden="true" />
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#C8C0B0]">
        Preparing {label}…
      </p>
    </div>
  );
}

type TableMode = 'cards' | 'golf' | 'euchre' | 'truco' | 'dominoes' | 'dice';

interface Preferences {
  soundEnabled: boolean;
  soundVolume: number;
  hapticsEnabled: boolean;
  hapticIntensity: number;
  embossedBraille: boolean;
  tarotReversals: boolean;
  tableTheme: TableThemeId;
  matchDeckTheme: boolean;
  cardBack: CardBackId;
  matchDeckCardBack: boolean;
  reducedMotion: boolean;
  confirmToPlay: boolean;
  contrastMode: ContrastMode;
}

const DEFAULT_PREFS: Preferences = {
  soundEnabled: DEFAULT_TRAVEL_SOUND_ENABLED,
  soundVolume: 0.75,
  hapticsEnabled: true,
  hapticIntensity: 0.85,
  embossedBraille: false,
  tarotReversals: true,
  tableTheme: 'emerald',
  matchDeckTheme: false,
  cardBack: 'standard',
  matchDeckCardBack: true,
  reducedMotion: false,
  confirmToPlay: false,
  contrastMode: 'standard',
};

function readStoredArrayCount(key: string): number {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return 0;
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.length : 0;
  } catch {
    return 0;
  }
}

function clampUnit(value: unknown, fallback: number, min = 0, max = 1): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, value));
}

function loadPreferences(): Preferences {
  try {
    const raw = window.localStorage.getItem('riffle-and-roll-prefs');
    if (!raw || raw.length > 4096) return DEFAULT_PREFS;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return DEFAULT_PREFS;
    }
    const rec = parsed as Record<string, unknown>;
    const validTheme: TableThemeId = isValidTableThemeId(rec.tableTheme) ? rec.tableTheme : 'emerald';
    const validCardBack: CardBackId = isValidCardBackId(rec.cardBack)
      ? resolvePublicCardBackId(rec.cardBack)
      : 'standard';
    return {
      soundEnabled: typeof rec.soundEnabled === 'boolean' ? rec.soundEnabled : DEFAULT_PREFS.soundEnabled,
      soundVolume: clampUnit(rec.soundVolume, DEFAULT_PREFS.soundVolume, 0, 1),
      hapticsEnabled: typeof rec.hapticsEnabled === 'boolean' ? rec.hapticsEnabled : DEFAULT_PREFS.hapticsEnabled,
      hapticIntensity: clampUnit(rec.hapticIntensity, DEFAULT_PREFS.hapticIntensity, 0.1, 1),
      embossedBraille:
        typeof rec.embossedBraille === 'boolean'
          ? rec.embossedBraille
          : DEFAULT_PREFS.embossedBraille,
      tarotReversals: typeof rec.tarotReversals === 'boolean' ? rec.tarotReversals : DEFAULT_PREFS.tarotReversals,
      tableTheme: validTheme,
      matchDeckTheme: typeof rec.matchDeckTheme === 'boolean' ? rec.matchDeckTheme : DEFAULT_PREFS.matchDeckTheme,
      cardBack: validCardBack,
      matchDeckCardBack:
        typeof rec.matchDeckCardBack === 'boolean'
          ? rec.matchDeckCardBack
          : DEFAULT_PREFS.matchDeckCardBack,
      reducedMotion:
        typeof rec.reducedMotion === 'boolean'
          ? rec.reducedMotion
          : DEFAULT_PREFS.reducedMotion,
      confirmToPlay:
        typeof rec.confirmToPlay === 'boolean'
          ? rec.confirmToPlay
          : DEFAULT_PREFS.confirmToPlay,
      contrastMode: isValidContrastMode(rec.contrastMode)
        ? rec.contrastMode
        : DEFAULT_PREFS.contrastMode,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

const SKIP_FOYER_KEY = 'riffleroller-skip-foyer';
const LAST_ROOM_KEY = 'riffleroller-last-room';
const DICE_MATERIAL_KEY = 'riffleroller-dice-material';
const ACTIVE_EUCHRE_ROOM_KEY = 'riffleroller-active-euchre-room-v1';
const ACTIVE_TRUCO_ROOM_KEY = 'riffleroller-active-truco-room-v1';
const ACTIVE_GOLF_ROOM_KEY = 'riffleroller-active-golf-room-v1';
const ACTIVE_DOMINO_ROOM_KEY = 'riffleroller-active-domino-room-v1';

function readActiveRoomCode(key: string): string | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const normalized = normalizeRoomCode(raw);
    return isValidRoomCodeFormat(normalized) ? normalized : null;
  } catch {
    return null;
  }
}

function saveActiveRoomCode(key: string, code: string | null): void {
  try {
    if (code) {
      window.localStorage.setItem(key, normalizeRoomCode(code));
    } else {
      window.localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage errors
  }
}

type AppRoute = 'foyer' | 'table' | 'gallery' | 'privacy';

function readSkipFoyerPref(): boolean {
  try {
    return window.localStorage.getItem(SKIP_FOYER_KEY) === '1';
  } catch {
    return false;
  }
}

function readDiceMaterialPref(): DiceMaterialPreset {
  try {
    const raw = window.localStorage.getItem(DICE_MATERIAL_KEY);
    return isValidDiceMaterial(raw) ? raw : 'mixed';
  } catch {
    return 'mixed';
  }
}

function readLastRoom(): FoyerDestination | 'golf' | 'euchre' | 'truco' {
  try {
    const saved = window.localStorage.getItem(LAST_ROOM_KEY);
    if (
      saved === 'gallery' ||
      saved === 'cards' ||
      saved === 'golf' ||
      saved === 'euchre' ||
      saved === 'truco' ||
      saved === 'dominoes' ||
      saved === 'dice'
    ) {
      return saved;
    }
  } catch {
    // Ignore storage errors
  }
  return 'cards';
}

function parseEuchreRoomHash(hash: string): string | null {
  const match = /^#\/euchre\/([A-Za-z0-9]{4,8})$/.exec(hash.trim());
  if (!match) return null;
  const normalized = normalizeRoomCode(match[1]);
  return isValidRoomCodeFormat(normalized) ? normalized : null;
}

function parseDominoRoomHash(hash: string): string | null {
  const match = /^#\/dominoes\/([A-Za-z0-9]{4,8})$/.exec(hash.trim());
  if (!match) return null;
  const normalized = normalizeRoomCode(match[1]);
  return isValidRoomCodeFormat(normalized) ? normalized : null;
}

function parseTrucoRoomHash(hash: string): string | null {
  const match = /^#\/truco\/([A-Za-z0-9]{4,8})$/.exec(hash.trim());
  if (!match) return null;
  const normalized = normalizeRoomCode(match[1]);
  return isValidRoomCodeFormat(normalized) ? normalized : null;
}

function parseGolfRoomHash(hash: string): string | null {
  const match = /^#\/golf\/([A-Za-z0-9]{4,8})$/.exec(hash.trim());
  if (!match) return null;
  const normalized = normalizeRoomCode(match[1]);
  return isValidRoomCodeFormat(normalized) ? normalized : null;
}

function resolveInitialLocation(): {
  route: AppRoute;
  mode: TableMode;
  focusBroadside: boolean;
  inviteRoomCode: string | null;
  trucoInviteRoomCode: string | null;
  golfInviteRoomCode: string | null;
  dominoInviteRoomCode: string | null;
} {
  const base = {
    focusBroadside: false,
    inviteRoomCode: null as string | null,
    trucoInviteRoomCode: null as string | null,
    golfInviteRoomCode: null as string | null,
    dominoInviteRoomCode: null as string | null,
  };
  if (typeof window === 'undefined') {
    return { ...base, route: 'foyer', mode: 'cards' };
  }
  const hash = window.location.hash;
  const inviteRoomCode = parseEuchreRoomHash(hash);
  if (inviteRoomCode) {
    return { ...base, route: 'table', mode: 'euchre', inviteRoomCode };
  }
  const trucoInviteRoomCode = parseTrucoRoomHash(hash);
  if (trucoInviteRoomCode) {
    return { ...base, route: 'table', mode: 'truco', trucoInviteRoomCode };
  }
  const golfInviteRoomCode = parseGolfRoomHash(hash);
  if (golfInviteRoomCode) {
    return { ...base, route: 'table', mode: 'golf', golfInviteRoomCode };
  }
  const dominoInviteRoomCode = parseDominoRoomHash(hash);
  if (dominoInviteRoomCode) {
    return { ...base, route: 'table', mode: 'dominoes', dominoInviteRoomCode };
  }
  if (hash === '#/privacy' || (hash === '' && window.location.pathname.endsWith('/privacy'))) {
    return { ...base, route: 'privacy', mode: 'cards' };
  }
  if (hash === '#/broadside') {
    return { ...base, route: 'foyer', mode: 'cards', focusBroadside: true };
  }
  if (hash === '#/gallery') {
    return { ...base, route: 'gallery', mode: 'cards' };
  }
  if (hash === '#/cards') {
    return { ...base, route: 'table', mode: 'cards' };
  }
  if (hash === '#/golf') {
    return { ...base, route: 'table', mode: 'golf' };
  }
  if (hash === '#/euchre') {
    return { ...base, route: 'table', mode: 'euchre' };
  }
  if (hash === '#/truco') {
    return { ...base, route: 'table', mode: 'truco' };
  }
  if (hash === '#/dominoes') {
    return { ...base, route: 'table', mode: 'dominoes' };
  }
  if (hash === '#/dice') {
    return { ...base, route: 'table', mode: 'dice' };
  }
  if (hash === '#/foyer') {
    return { ...base, route: 'foyer', mode: 'cards' };
  }

  if (readSkipFoyerPref()) {
    const last = readLastRoom();
    if (last === 'gallery') {
      return { ...base, route: 'gallery', mode: 'cards' };
    }
    return { ...base, route: 'table', mode: last };
  }
  return { ...base, route: 'foyer', mode: 'cards' };
}

export default function App() {
  const initialLocation = resolveInitialLocation();
  const [route, setRoute] = useState<AppRoute>(initialLocation.route);
  const [mode, setMode] = useState<TableMode>(initialLocation.mode);
  const [visitedTables, setVisitedTables] = useState<Partial<Record<TableMode, boolean>>>(() =>
    initialLocation.route === 'table' ? { [initialLocation.mode]: true } : {}
  );
  useEffect(() => {
    if (route !== 'table') return;
    setVisitedTables((prev) => (prev[mode] ? prev : { ...prev, [mode]: true }));
  }, [route, mode]);
  const [broadsideRequestId, setBroadsideRequestId] = useState<number>(
    initialLocation.focusBroadside ? 1 : 0
  );
  const [skipFoyerOnReturn, setSkipFoyerOnReturn] = useState<boolean>(readSkipFoyerPref);
  const [diceMaterial, setDiceMaterial] = useState<DiceMaterialPreset>(readDiceMaterialPref);
  const [activeDeckType, setActiveDeckType] = useState<DeckType>(() => {
    if (typeof window === 'undefined') return 'standard';
    try {
      const saved = window.localStorage.getItem('riffleroller-active-deck-v1');
      if (saved) return resolvePublicDeckType(saved as DeckType);
    } catch {
      // Ignore storage read errors
    }
    return 'standard';
  });
  useEffect(() => {
    try {
      window.localStorage.setItem('riffleroller-active-deck-v1', activeDeckType);
    } catch {
      // Ignore storage quota errors
    }
  }, [activeDeckType]);
  const [prefs, setPrefs] = useState<Preferences>(loadPreferences);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [controlsOpen, setControlsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [deckBackOpen, setDeckBackOpen] = useState(false);
  const [deckBackInitialTab, setDeckBackInitialTab] = useState<DeckBackSwitcherTab>('decks');
  const [cardTableMode, setCardTableMode] = useState<'shuffle' | 'examine'>('shuffle');
  const [deckSwitchRequest, setDeckSwitchRequest] = useState<{
    deckType: DeckType;
    nonce: number;
  } | null>(null);
  const [euchreResetNonce, setEuchreResetNonce] = useState(0);
  const [trucoResetNonce, setTrucoResetNonce] = useState(0);
  const [golfResetNonce, setGolfResetNonce] = useState(0);
  const [activeHandInProgress, setActiveHandInProgress] = useState(false);
  const [dailyBroadsideOpen, setDailyBroadsideOpen] = useState<boolean>(
    initialLocation.focusBroadside
  );
  const [parlorIdentity, setParlorIdentity] = useState<ParlorUserIdentity | null>(null);
  const [parlorAuthReady, setParlorAuthReady] = useState(false);
  const [liveRoomCode, setLiveRoomCode] = useState<string | null>(null);
  const [liveRoom, setLiveRoom] = useState<LiveEuchreRoomDoc | null>(null);
  const [liveRoomError, setLiveRoomError] = useState<string | null>(null);
  const [liveRoomReconnectNonce, setLiveRoomReconnectNonce] = useState(0);
  const [liveSeatDocs, setLiveSeatDocs] = useState<
    Partial<Record<EuchreSeat, LiveEuchreSeatDoc | null>>
  >({});
  const [pendingInviteCode, setPendingInviteCode] = useState<string | null>(
    initialLocation.inviteRoomCode
  );
  const [liveModalOpen, setLiveModalOpen] = useState<boolean>(false);
  const [liveModalTab, setLiveModalTab] = useState<'table' | 'account'>('table');
  const [liveDominoRoomCode, setLiveDominoRoomCode] = useState<string | null>(null);
  const [liveDominoRoom, setLiveDominoRoom] = useState<LiveDominoRoomDoc | null>(null);
  const [liveDominoRoomError, setLiveDominoRoomError] = useState<string | null>(null);
  const [liveDominoReconnectNonce, setLiveDominoReconnectNonce] = useState(0);
  const [liveDominoSeatDocs, setLiveDominoSeatDocs] = useState<
    Partial<Record<MtSeat, LiveDominoSeatDoc | null>>
  >({});
  const [liveDominoBoneyard, setLiveDominoBoneyard] = useState<DominoTileSpec[]>([]);
  const [pendingDominoInviteCode, setPendingDominoInviteCode] = useState<string | null>(
    initialLocation.dominoInviteRoomCode
  );
  const [liveDominoModalOpen, setLiveDominoModalOpen] = useState<boolean>(false);
  const [liveTrucoRoomCode, setLiveTrucoRoomCode] = useState<string | null>(null);
  const [liveTrucoRoom, setLiveTrucoRoom] = useState<LiveTrucoRoomDoc | null>(null);
  const [liveTrucoRoomError, setLiveTrucoRoomError] = useState<string | null>(null);
  const [liveTrucoSeatDocs, setLiveTrucoSeatDocs] = useState<
    Partial<Record<TrucoSeat, LiveTrucoSeatDoc | null>>
  >({});
  const [pendingTrucoInviteCode, setPendingTrucoInviteCode] = useState<string | null>(
    initialLocation.trucoInviteRoomCode
  );
  const [liveTrucoModalOpen, setLiveTrucoModalOpen] = useState<boolean>(false);
  const [liveGolfRoomCode, setLiveGolfRoomCode] = useState<string | null>(null);
  const [liveGolfRoom, setLiveGolfRoom] = useState<LiveGolfRoomDoc | null>(null);
  const [liveGolfRoomError, setLiveGolfRoomError] = useState<string | null>(null);
  const [liveGolfPrivatePlayer, setLiveGolfPrivatePlayer] =
    useState<LiveGolfPrivatePlayerDoc | null>(null);
  const [liveGolfPrivateShoe, setLiveGolfPrivateShoe] =
    useState<LiveGolfPrivateShoeDoc | null>(null);
  const [liveGolfPendingActions, setLiveGolfPendingActions] = useState<LiveGolfActionDoc[]>([]);
  const [pendingGolfInviteCode, setPendingGolfInviteCode] = useState<string | null>(
    initialLocation.golfInviteRoomCode
  );
  const [liveGolfModalOpen, setLiveGolfModalOpen] = useState<boolean>(false);
  const prevSignedInUidRef = useRef<string | null>(null);
  const euchreResumeAttemptedRef = useRef<string | null>(null);
  const trucoResumeAttemptedRef = useRef<string | null>(null);
  const golfResumeAttemptedRef = useRef<string | null>(null);
  const dominoResumeAttemptedRef = useRef<string | null>(null);
  const lastEuchreIdentitySyncRef = useRef<string | null>(null);
  const lastTrucoIdentitySyncRef = useRef<string | null>(null);
  const lastGolfIdentitySyncRef = useRef<string | null>(null);
  const lastDominoIdentitySyncRef = useRef<string | null>(null);
  const processingGolfActionRef = useRef<boolean>(false);
  const [navVisible, setNavVisible] = useState(true);
  const [history, setHistory] = useState<HistoryEntry[]>(() => loadHistoryEntries());
  const [notesCount, setNotesCount] = useState<number>(() =>
    readStoredArrayCount('riffleroller-ledger-notes-v1')
  );
  const [chapbookCount, setChapbookCount] = useState<number>(() =>
    readStoredArrayCount('riffleroller_chapbook_v1')
  );
  const [activeDominoMode, setActiveDominoMode] = useState<DominoScoringMode>('freeform');
  const [activeDiceMode, setActiveDiceMode] = useState<'free-roll' | 'yacht'>('free-roll');
  const [dominoModeRequest, setDominoModeRequest] = useState<{
    mode: DominoScoringMode;
    nonce: number;
  } | null>(null);
  const [diceModeRequest, setDiceModeRequest] = useState<{
    mode: 'free-roll' | 'yacht';
    nonce: number;
  } | null>(null);
  const [examineRequest, setExamineRequest] = useState<{
    deckType: DeckType;
    nonce: number;
  } | null>(null);
  const [feltError, setFeltError] = useState(false);

  const parlorDrawersRef = useRef<{
    openNotes: () => void;
    openChapbook: () => void;
  }>({
    openNotes: () => {},
    openChapbook: () => {},
  });

  const registerParlorDrawers = useCallback(
    (handlers: { openNotes: () => void; openChapbook: () => void }) => {
      parlorDrawersRef.current = handlers;
    },
    []
  );

  const rememberRoom = useCallback((room: FoyerDestination | 'golf' | 'euchre' | 'truco') => {
    try {
      window.localStorage.setItem(LAST_ROOM_KEY, room);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleSkipFoyer = useCallback(() => {
    setSkipFoyerOnReturn((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SKIP_FOYER_KEY, next ? '1' : '0');
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const replaceRouteHash = useCallback((targetHash: string) => {
    const pathname = window.location.pathname;
    if (pathname.endsWith('/privacy')) {
      const cleanedPath = pathname.slice(0, -'/privacy'.length) || '/';
      window.history.replaceState(null, '', `${cleanedPath}${window.location.search}${targetHash}`);
      return;
    }
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
  }, []);

  const navigateToFoyer = useCallback(() => {
    replaceRouteHash('#/foyer');
    setMenuOpen(false);
    setHistoryOpen(false);
    setControlsOpen(false);
    setRoute('foyer');
    setNavVisible(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [replaceRouteHash]);

  const navigateToGallery = useCallback(() => {
    replaceRouteHash('#/gallery');
    rememberRoom('gallery');
    setMenuOpen(false);
    setHistoryOpen(false);
    setControlsOpen(false);
    setBroadsideRequestId(0);
    setRoute('gallery');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [rememberRoom, replaceRouteHash]);

  const navigateToPrivacy = useCallback(() => {
    if (window.location.hash !== '#/privacy') {
      window.location.hash = '#/privacy';
    }
    setMenuOpen(false);
    setHistoryOpen(false);
    setControlsOpen(false);
    setDailyBroadsideOpen(false);
    setLiveModalOpen(false);
    setRoute('privacy');
    setNavVisible(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const openTodayBroadside = useCallback(() => {
    setMenuOpen(false);
    setHistoryOpen(false);
    setControlsOpen(false);
    setDailyBroadsideOpen(true);
  }, []);

  const navigateToTable = useCallback(
    (targetMode?: TableMode) => {
      const resolvedMode = targetMode ?? mode;
      const targetHash =
        resolvedMode === 'dice'
          ? '#/dice'
          : resolvedMode === 'dominoes'
            ? liveDominoRoomCode
              ? `#/dominoes/${liveDominoRoomCode}`
              : '#/dominoes'
            : resolvedMode === 'golf'
              ? liveGolfRoomCode
                ? `#/golf/${liveGolfRoomCode}`
                : '#/golf'
              : resolvedMode === 'truco'
                ? liveTrucoRoomCode
                  ? `#/truco/${liveTrucoRoomCode}`
                  : '#/truco'
                : resolvedMode === 'euchre'
                  ? liveRoomCode
                    ? `#/euchre/${liveRoomCode}`
                    : '#/euchre'
                  : '#/cards';
      replaceRouteHash(targetHash);
      rememberRoom(resolvedMode);
      setMode(resolvedMode);
      setChapbookCount(readStoredArrayCount('riffleroller_chapbook_v1'));
      setMenuOpen(false);
      setHistoryOpen(false);
      setControlsOpen(false);
      setRoute('table');
      setNavVisible(true);
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [liveDominoRoomCode, liveGolfRoomCode, liveRoomCode, liveTrucoRoomCode, mode, rememberRoom, replaceRouteHash]
  );

  const handleInspectDeckFromGallery = useCallback(
    (targetDeck: DeckType) => {
      const resolved = resolvePublicDeckType(targetDeck);
      setActiveDeckType(resolved);
      setPrefs((p) => ({ ...p, ...resolveDeckSwitchBackState(resolved) }));
      setExamineRequest((prev) => ({
        deckType: resolved,
        nonce: (prev?.nonce ?? 0) + 1,
      }));
      navigateToTable('cards');
    },
    [navigateToTable]
  );

  const handlePlayDeckFromGallery = useCallback(
    (targetDeck: DeckType) => {
      const resolved = resolvePublicDeckType(targetDeck);
      const target = getPlayTargetForDeck(resolved);
      setActiveDeckType(target.deckType);
      setPrefs((p) => ({ ...p, ...resolveDeckSwitchBackState(target.deckType) }));
      setDeckBackOpen(false);
      if (target.tableMode === 'cards') {
        setExamineRequest(null);
        setDeckSwitchRequest((prev) => ({
          deckType: target.deckType,
          nonce: (prev?.nonce ?? 0) + 1,
        }));
      }
      navigateToTable(target.tableMode);
    },
    [navigateToTable]
  );

  const handleOpenDeckBackSwitcher = useCallback((tab: DeckBackSwitcherTab = 'decks') => {
    setHistoryOpen(false);
    setControlsOpen(false);
    setMenuOpen(false);
    setDeckBackInitialTab(tab);
    setDeckBackOpen(true);
  }, []);

  const handleSelectDeckFromSwitcher = useCallback(
    (nextDeck: DeckType, options?: { resetDeal: boolean }) => {
      const resolved = resolvePublicDeckType(nextDeck);
      setActiveDeckType(resolved);
      setPrefs((p) => ({ ...p, ...resolveDeckSwitchBackState(resolved) }));
      if (mode === 'cards') {
        setDeckSwitchRequest((prev) => ({
          deckType: resolved,
          nonce: (prev?.nonce ?? 0) + 1,
        }));
      } else if (options?.resetDeal) {
        if (mode === 'euchre') setEuchreResetNonce((n) => n + 1);
        else if (mode === 'truco') setTrucoResetNonce((n) => n + 1);
        else if (mode === 'golf') setGolfResetNonce((n) => n + 1);
      }
    },
    [mode]
  );

  const handleEnterFromFoyer = useCallback(
    (room: FoyerDestination, subMode?: string) => {
      if (room === 'gallery') {
        navigateToGallery();
      } else if (room === 'cards') {
        if (subMode === 'golf') {
          navigateToTable('golf');
        } else if (subMode === 'euchre') {
          navigateToTable('euchre');
        } else if (subMode === 'truco') {
          navigateToTable('truco');
        } else if (subMode === 'tarot' || subMode === 'thoth' || subMode === 'venetia') {
          const targetDeck = subMode;
          setActiveDeckType(targetDeck);
          setPrefs((p) => ({ ...p, ...resolveDeckSwitchBackState(targetDeck) }));
          try {
            const current = loadCardSession();
            saveCardSession({
              deckType: targetDeck,
              canonicalDeck: createDeck(targetDeck),
              deck: createDeck(targetDeck),
              drawn: [],
              spreadLayout: current?.spreadLayout ?? 'fan',
              shuffleStyle: current?.shuffleStyle ?? 'riffle',
              shuffleCount: current?.shuffleCount ?? 0,
            });
          } catch {
            // Ignore session errors
          }
          navigateToTable('cards');
        } else {
          navigateToTable('cards');
        }
      } else if (room === 'dominoes') {
        if (subMode === 'mexican-train') {
          try {
            const current = loadDominoSession();
            if (current) {
              saveDominoSession({ ...current, scoringMode: 'mexican-train' });
            }
          } catch {
            // Ignore session errors
          }
          setDominoModeRequest((prev) => ({ mode: 'mexican-train', nonce: (prev?.nonce ?? 0) + 1 }));
        } else if (subMode === 'sandbox') {
          try {
            const current = loadDominoSession();
            if (current) {
              saveDominoSession({ ...current, scoringMode: 'freeform' });
            }
          } catch {
            // Ignore session errors
          }
          setDominoModeRequest((prev) => ({ mode: 'freeform', nonce: (prev?.nonce ?? 0) + 1 }));
        }
        navigateToTable('dominoes');
      } else {
        navigateToTable(room);
      }
    },
    [navigateToGallery, navigateToTable]
  );

  const handleResumeFromFoyer = useCallback(
    (snapshot: ResumeTableSnapshot) => {
      // Restore saved felt, Deck & Back pairing, and submode before entering the table
      const savedMeta = loadResumeMeta();
      if (savedMeta) {
        setActiveDeckType(resolvePublicDeckType(savedMeta.deckType));
        setPrefs((prev) => ({
          ...prev,
          tableTheme: savedMeta.tableTheme,
          matchDeckTheme: savedMeta.matchDeckTheme,
          cardBack: resolvePublicCardBackId(savedMeta.cardBack),
          matchDeckCardBack: savedMeta.matchDeckCardBack,
        }));
      } else {
        setActiveDeckType(resolvePublicDeckType(snapshot.deckType));
      }

      if (snapshot.mode === 'dominoes' && snapshot.subMode) {
        const dominoSub = snapshot.subMode === 'sandbox' ? 'freeform' : snapshot.subMode;
        if (
          dominoSub === 'freeform' ||
          dominoSub === 'draw' ||
          dominoSub === 'block' ||
          dominoSub === 'all-fives' ||
          dominoSub === 'mexican-train'
        ) {
          setDominoModeRequest((prev) => ({ mode: dominoSub, nonce: (prev?.nonce ?? 0) + 1 }));
        }
      } else if (snapshot.mode === 'dice' && snapshot.subMode === 'yacht') {
        setDiceModeRequest((prev) => ({ mode: 'yacht', nonce: (prev?.nonce ?? 0) + 1 }));
      }

      navigateToTable(snapshot.mode);
    },
    [navigateToTable]
  );

  const handleSelectMenuTable = useCallback(
    (table: ParlorMenuTableId) => {
      if (table === 'cards') {
        navigateToTable('cards');
      } else if (table === 'dominoes') {
        setDominoModeRequest((prev) => ({ mode: 'freeform', nonce: (prev?.nonce ?? 0) + 1 }));
        navigateToTable('dominoes');
      } else {
        setDiceModeRequest((prev) => ({ mode: 'free-roll', nonce: (prev?.nonce ?? 0) + 1 }));
        navigateToTable('dice');
      }
    },
    [navigateToTable]
  );

  const handleSelectMenuGame = useCallback(
    (game: ParlorMenuGameId) => {
      if (game === 'golf' || game === 'euchre' || game === 'truco') {
        navigateToTable(game);
      } else if (game === 'mexican-train') {
        setDominoModeRequest((prev) => ({ mode: 'mexican-train', nonce: (prev?.nonce ?? 0) + 1 }));
        navigateToTable('dominoes');
      } else {
        setDiceModeRequest((prev) => ({ mode: 'yacht', nonce: (prev?.nonce ?? 0) + 1 }));
        navigateToTable('dice');
      }
    },
    [navigateToTable]
  );

  // Optional Firebase Auth listener (solo parlor tables always work without sign-in)
  useEffect(() => {
    return subscribeParlorAuth((identity) => {
      setParlorIdentity(identity);
      setParlorAuthReady(true);
      if (identity?.uid) {
        prevSignedInUidRef.current = identity.uid;
      } else {
        // Only wipe persisted active rooms on an actual sign-out transition, not cold boot
        if (prevSignedInUidRef.current) {
          saveActiveRoomCode(ACTIVE_EUCHRE_ROOM_KEY, null);
          saveActiveRoomCode(ACTIVE_DOMINO_ROOM_KEY, null);
        }
        prevSignedInUidRef.current = null;
        euchreResumeAttemptedRef.current = null;
        dominoResumeAttemptedRef.current = null;
        setLiveRoomCode(null);
        setLiveRoom(null);
        setLiveRoomError(null);
        setLiveSeatDocs({});
        setLiveDominoRoomCode(null);
        setLiveDominoRoom(null);
        setLiveDominoRoomError(null);
        setLiveDominoSeatDocs({});
        setLiveDominoBoneyard([]);
      }
    });
  }, []);

  const latestSyncedPrefsRef = useRef<SyncedParlorPreferences>({
    ...prefs,
    diceMaterial,
    skipFoyerOnReturn,
  });
  latestSyncedPrefsRef.current = {
    ...prefs,
    diceMaterial,
    skipFoyerOnReturn,
  };
  const hydratedUidRef = useRef<string | null>(null);

  // Hydrate signed-in user's parlor preferences, ledger notes, and chapbook with zero-loss merge
  useEffect(() => {
    const uid = parlorIdentity?.uid;
    if (!uid) {
      hydratedUidRef.current = null;
      cancelPendingPreferencesSync();
      return;
    }
    if (hydratedUidRef.current === uid) return;

    let cancelled = false;
    void hydrateUserParlorState(uid, latestSyncedPrefsRef.current)
      .then((hydrated) => {
        if (cancelled || !hydrated) return;
        hydratedUidRef.current = uid;
        setPrefs((prev) => ({
          soundEnabled: hydrated.preferences.soundEnabled,
          soundVolume: hydrated.preferences.soundVolume,
          hapticsEnabled: hydrated.preferences.hapticsEnabled,
          hapticIntensity: hydrated.preferences.hapticIntensity,
          embossedBraille: prev.embossedBraille,
          tarotReversals: hydrated.preferences.tarotReversals,
          tableTheme: hydrated.preferences.tableTheme,
          matchDeckTheme: hydrated.preferences.matchDeckTheme,
          cardBack: resolvePublicCardBackId(hydrated.preferences.cardBack),
          matchDeckCardBack: hydrated.preferences.matchDeckCardBack,
          reducedMotion: hydrated.preferences.reducedMotion,
          confirmToPlay: hydrated.preferences.confirmToPlay,
          contrastMode: hydrated.preferences.contrastMode,
        }));
        setDiceMaterial(hydrated.preferences.diceMaterial);
        setSkipFoyerOnReturn(hydrated.preferences.skipFoyerOnReturn);
        setNotesCount(hydrated.notesCount);
        setChapbookCount(hydrated.chapbookCount);
      })
      .catch((err) => {
        if (!cancelled) {
          hydratedUidRef.current = uid;
          console.warn('Unable to hydrate parlor preferences:', err);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [parlorIdentity?.uid]);

  // Debounce-sync preference, material, audio/haptics, and skip-foyer changes to Firebase
  useEffect(() => {
    const uid = parlorIdentity?.uid;
    if (!uid || hydratedUidRef.current !== uid) return;
    scheduleSyncPreferencesToCloud(uid, {
      ...prefs,
      diceMaterial,
      skipFoyerOnReturn,
    });
  }, [parlorIdentity?.uid, prefs, diceMaterial, skipFoyerOnReturn]);

  // Subscribe to active live Euchre room & private seat hand documents
  useEffect(() => {
    if (!liveRoomCode || !parlorIdentity?.uid) {
      setLiveRoom(null);
      setLiveSeatDocs({});
      if (!liveRoomCode) setLiveRoomError(null);
      return;
    }

    setLiveRoomError(null);
    return subscribeLiveEuchreRoom(liveRoomCode, parlorIdentity.uid, {
      onRoom: (room) => {
        setLiveRoomError(null);
        if (!room || room.status === 'finished') {
          saveActiveRoomCode(ACTIVE_EUCHRE_ROOM_KEY, null);
          setLiveRoom(null);
          setLiveSeatDocs({});
          setLiveRoomCode(null);
          return;
        }
        setLiveRoom(room);
      },
      onSeats: (seatDocs) => {
        setLiveSeatDocs(seatDocs);
      },
      onError: (err) => {
        console.warn('Live room subscription error:', err);
        setLiveRoomError(
          'Live table sync interrupted. Reconnect to stay aligned with the other players.'
        );
      },
    });
  }, [liveRoomCode, parlorIdentity?.uid, liveRoomReconnectNonce]);

  // Keep the player's own display name & account badge synced inside active live Euchre/Dominoes rooms
  useEffect(() => {
    if (!parlorIdentity || !liveRoom || liveRoom.status === 'finished') return;
    const mySeat = findUserSeat(liveRoom.seats, parlorIdentity.uid);
    if (!mySeat) return;
    const slot = liveRoom.seats[mySeat];
    if (
      slot.displayName === parlorIdentity.displayName &&
      slot.accountKind === parlorIdentity.accountKind
    ) {
      return;
    }
    const syncKey = `${liveRoom.roomCode}:${parlorIdentity.uid}:${parlorIdentity.displayName}:${parlorIdentity.accountKind}`;
    if (lastEuchreIdentitySyncRef.current === syncKey) return;
    lastEuchreIdentitySyncRef.current = syncKey;
    void syncSeatIdentityInLiveEuchreRoom(liveRoom.roomCode, parlorIdentity).catch((err) => {
      console.warn('Unable to sync display name to live Euchre room:', err);
    });
  }, [liveRoom, parlorIdentity]);

  useEffect(() => {
    if (!parlorIdentity || !liveDominoRoom || liveDominoRoom.status === 'finished') return;
    const mySeat = findDominoUserSeat(liveDominoRoom.seats, parlorIdentity.uid);
    if (!mySeat) return;
    const slot = liveDominoRoom.seats[mySeat];
    if (
      slot.displayName === parlorIdentity.displayName &&
      slot.accountKind === parlorIdentity.accountKind
    ) {
      return;
    }
    const syncKey = `${liveDominoRoom.roomCode}:${parlorIdentity.uid}:${parlorIdentity.displayName}:${parlorIdentity.accountKind}`;
    if (lastDominoIdentitySyncRef.current === syncKey) return;
    lastDominoIdentitySyncRef.current = syncKey;
    void syncSeatIdentityInLiveDominoRoom(liveDominoRoom.roomCode, parlorIdentity).catch((err) => {
      console.warn('Unable to sync display name to live Domino room:', err);
    });
  }, [liveDominoRoom, parlorIdentity]);

  // Auto-rejoin live Euchre room on reload / return without flashing the lobby modal when already seated
  useEffect(() => {
    if (!parlorAuthReady || liveRoomCode) return;
    const uid = parlorIdentity?.uid ?? null;
    const candidate = pendingInviteCode ?? (uid ? readActiveRoomCode(ACTIVE_EUCHRE_ROOM_KEY) : null);
    if (!candidate) return;

    const attemptKey = `${uid ?? 'anon'}:${candidate}`;
    if (euchreResumeAttemptedRef.current === attemptKey) return;
    euchreResumeAttemptedRef.current = attemptKey;

    if (!uid) {
      if (pendingInviteCode) {
        setLiveModalTab('table');
        setLiveModalOpen(true);
      }
      return;
    }

    let cancelled = false;
    void getLiveEuchreRoom(candidate)
      .then((room) => {
        if (cancelled) return;
        if (room && room.status !== 'finished' && room.memberUids.includes(uid)) {
          saveActiveRoomCode(ACTIVE_EUCHRE_ROOM_KEY, room.roomCode);
          setLiveRoomCode(room.roomCode);
          setPendingInviteCode(null);
          setLiveModalOpen(false);
          if (route === 'table' && mode === 'euchre') {
            const nextHash = `#/euchre/${room.roomCode}`;
            if (window.location.hash !== nextHash) {
              window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}${nextHash}`);
            }
          }
          return;
        }
        if (pendingInviteCode) {
          setLiveModalTab('table');
          setLiveModalOpen(true);
        } else {
          saveActiveRoomCode(ACTIVE_EUCHRE_ROOM_KEY, null);
        }
      })
      .catch(() => {
        if (!cancelled && pendingInviteCode) {
          setLiveModalTab('table');
          setLiveModalOpen(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [parlorAuthReady, parlorIdentity?.uid, liveRoomCode, pendingInviteCode, route, mode]);

  const handleEnterLiveRoom = useCallback((code: string) => {
    const normalized = normalizeRoomCode(code);
    if (!normalized) return;
    saveActiveRoomCode(ACTIVE_EUCHRE_ROOM_KEY, normalized);
    euchreResumeAttemptedRef.current = null;
    setLiveRoomCode(normalized);
    setPendingInviteCode(null);
    setMode('euchre');
    setRoute('table');
    setNavVisible(true);
    const nextHash = `#/euchre/${normalized}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
  }, []);

  const handleLeaveLiveRoom = useCallback(async () => {
    saveActiveRoomCode(ACTIVE_EUCHRE_ROOM_KEY, null);
    if (liveRoomCode && parlorIdentity?.uid) {
      try {
        await leaveLiveEuchreRoom(liveRoomCode, parlorIdentity.uid);
      } catch (err) {
        console.warn('Error leaving live room:', err);
      }
    }
    setLiveRoomCode(null);
    setLiveRoom(null);
    setLiveRoomError(null);
    setLiveSeatDocs({});
    if (window.location.hash.startsWith('#/euchre/')) {
      window.location.hash = '#/euchre';
    }
  }, [liveRoomCode, parlorIdentity?.uid]);

  // Subscribe to active live Truco room & private seat hands
  useEffect(() => {
    if (!liveTrucoRoomCode || !parlorIdentity?.uid) {
      setLiveTrucoRoom(null);
      setLiveTrucoSeatDocs({});
      setLiveTrucoRoomError(null);
      return;
    }
    setLiveTrucoRoomError(null);
    return subscribeLiveTrucoRoom(liveTrucoRoomCode, parlorIdentity.uid, {
      onRoom: (room) => {
        if (!room) {
          saveActiveRoomCode(ACTIVE_TRUCO_ROOM_KEY, null);
          setLiveTrucoRoom(null);
          setLiveTrucoSeatDocs({});
          setLiveTrucoRoomCode(null);
          return;
        }
        setLiveTrucoRoom(room);
        setLiveTrucoRoomError(null);
      },
      onSeats: (seatsMap) => setLiveTrucoSeatDocs(seatsMap),
      onError: (err) => {
        console.warn('Live Truco sync error:', err);
        setLiveTrucoRoomError('Live sync paused briefly — check connection.');
      },
    });
  }, [liveTrucoRoomCode, parlorIdentity?.uid]);

  useEffect(() => {
    if (!parlorIdentity || !liveTrucoRoom || liveTrucoRoom.status === 'finished') return;
    const format = liveTrucoRoom.publicState.options.format;
    const mySeat = findTrucoUserSeat(liveTrucoRoom.seats, parlorIdentity.uid, format);
    if (!mySeat) return;
    const slot = liveTrucoRoom.seats[mySeat];
    if (
      slot.displayName === parlorIdentity.displayName &&
      slot.accountKind === parlorIdentity.accountKind
    ) {
      return;
    }
    const syncKey = `${liveTrucoRoom.roomCode}:${parlorIdentity.uid}:${parlorIdentity.displayName}:${parlorIdentity.accountKind}`;
    if (lastTrucoIdentitySyncRef.current === syncKey) return;
    lastTrucoIdentitySyncRef.current = syncKey;
    void syncSeatIdentityInLiveTrucoRoom(liveTrucoRoom.roomCode, parlorIdentity).catch((err) => {
      console.warn('Unable to sync display name to live Truco room:', err);
    });
  }, [liveTrucoRoom, parlorIdentity]);

  useEffect(() => {
    if (!parlorAuthReady || liveTrucoRoomCode) return;
    const uid = parlorIdentity?.uid ?? null;
    const candidate = pendingTrucoInviteCode ?? (uid ? readActiveRoomCode(ACTIVE_TRUCO_ROOM_KEY) : null);
    if (!candidate) return;
    const attemptKey = `${uid ?? 'anon'}:${candidate}`;
    if (trucoResumeAttemptedRef.current === attemptKey) return;
    trucoResumeAttemptedRef.current = attemptKey;

    if (!uid) {
      if (pendingTrucoInviteCode) setLiveTrucoModalOpen(true);
      return;
    }

    let cancelled = false;
    void getLiveTrucoRoom(candidate)
      .then((room) => {
        if (cancelled) return;
        if (room && room.status !== 'finished' && room.memberUids.includes(uid)) {
          saveActiveRoomCode(ACTIVE_TRUCO_ROOM_KEY, room.roomCode);
          setLiveTrucoRoomCode(room.roomCode);
          setPendingTrucoInviteCode(null);
          setLiveTrucoModalOpen(false);
          return;
        }
        if (pendingTrucoInviteCode) setLiveTrucoModalOpen(true);
        else saveActiveRoomCode(ACTIVE_TRUCO_ROOM_KEY, null);
      })
      .catch(() => {
        if (!cancelled && pendingTrucoInviteCode) setLiveTrucoModalOpen(true);
      });
    return () => {
      cancelled = true;
    };
  }, [parlorAuthReady, parlorIdentity?.uid, liveTrucoRoomCode, pendingTrucoInviteCode]);

  const handleEnterLiveTrucoRoom = useCallback((code: string) => {
    const normalized = normalizeRoomCode(code);
    if (!normalized) return;
    saveActiveRoomCode(ACTIVE_TRUCO_ROOM_KEY, normalized);
    trucoResumeAttemptedRef.current = null;
    setLiveTrucoRoomCode(normalized);
    setPendingTrucoInviteCode(null);
    setMode('truco');
    setRoute('table');
    setNavVisible(true);
    const nextHash = `#/truco/${normalized}`;
    if (window.location.hash !== nextHash) window.location.hash = nextHash;
  }, []);

  const handleLeaveLiveTrucoRoom = useCallback(async () => {
    saveActiveRoomCode(ACTIVE_TRUCO_ROOM_KEY, null);
    if (liveTrucoRoomCode && parlorIdentity?.uid) {
      try {
        await leaveLiveTrucoRoom(liveTrucoRoomCode, parlorIdentity.uid);
      } catch (err) {
        console.warn('Error leaving live Truco room:', err);
      }
    }
    setLiveTrucoRoomCode(null);
    setLiveTrucoRoom(null);
    setLiveTrucoRoomError(null);
    setLiveTrucoSeatDocs({});
    if (window.location.hash.startsWith('#/truco/')) {
      window.location.hash = '#/truco';
    }
  }, [liveTrucoRoomCode, parlorIdentity?.uid]);

  // Subscribe to active live 9-Card Golf room, private drawn card, host shoe, and action queue
  useEffect(() => {
    if (!liveGolfRoomCode || !parlorIdentity?.uid) {
      setLiveGolfRoom(null);
      setLiveGolfPrivatePlayer(null);
      setLiveGolfPrivateShoe(null);
      setLiveGolfPendingActions([]);
      if (!liveGolfRoomCode) setLiveGolfRoomError(null);
      return;
    }

    setLiveGolfRoomError(null);
    return subscribeLiveGolfRoom(liveGolfRoomCode, parlorIdentity.uid, {
      onRoom: (room) => {
        setLiveGolfRoomError(null);
        if (!room || room.status === 'finished') {
          saveActiveRoomCode(ACTIVE_GOLF_ROOM_KEY, null);
          setLiveGolfRoom(null);
          setLiveGolfPrivatePlayer(null);
          setLiveGolfPrivateShoe(null);
          setLiveGolfPendingActions([]);
          setLiveGolfRoomCode(null);
          return;
        }
        setLiveGolfRoom(room);
      },
      onPrivatePlayer: (docData) => setLiveGolfPrivatePlayer(docData),
      onPrivateShoe: (shoe) => setLiveGolfPrivateShoe(shoe),
      onPendingActions: (actions) => setLiveGolfPendingActions(actions),
      onError: (msg) => setLiveGolfRoomError(msg),
    });
  }, [liveGolfRoomCode, parlorIdentity?.uid]);

  // Keep player's display name synced in active live Golf room
  useEffect(() => {
    if (!liveGolfRoom || !parlorIdentity?.uid) return;
    const myPlayer = findGolfUserPlayer(liveGolfRoom.players, parlorIdentity.uid);
    if (!myPlayer) return;
    const syncKey = `${liveGolfRoom.roomCode}:${parlorIdentity.uid}:${parlorIdentity.displayName}`;
    if (lastGolfIdentitySyncRef.current === syncKey) return;
    lastGolfIdentitySyncRef.current = syncKey;
    void syncIdentityInLiveGolfRoom(liveGolfRoom.roomCode, parlorIdentity).catch((err) => {
      console.warn('Unable to sync display name to live Golf room:', err);
    });
  }, [liveGolfRoom, parlorIdentity]);

  // Auto-rejoin live Golf room on reload or invite link
  useEffect(() => {
    if (!parlorAuthReady || liveGolfRoomCode) return;
    const uid = parlorIdentity?.uid ?? null;
    const candidate =
      pendingGolfInviteCode ?? (uid ? readActiveRoomCode(ACTIVE_GOLF_ROOM_KEY) : null);
    if (!candidate) return;
    const attemptKey = `${uid ?? 'anon'}:${candidate}`;
    if (golfResumeAttemptedRef.current === attemptKey) return;
    golfResumeAttemptedRef.current = attemptKey;

    if (!uid) {
      if (pendingGolfInviteCode) setLiveGolfModalOpen(true);
      return;
    }

    let cancelled = false;
    void getLiveGolfRoom(candidate)
      .then((room) => {
        if (cancelled) return;
        if (room && room.status !== 'finished' && room.memberUids.includes(uid)) {
          saveActiveRoomCode(ACTIVE_GOLF_ROOM_KEY, room.roomCode);
          setLiveGolfRoomCode(room.roomCode);
          setPendingGolfInviteCode(null);
          setLiveGolfModalOpen(false);
          return;
        }
        if (pendingGolfInviteCode) setLiveGolfModalOpen(true);
        else saveActiveRoomCode(ACTIVE_GOLF_ROOM_KEY, null);
      })
      .catch(() => {
        if (!cancelled && pendingGolfInviteCode) setLiveGolfModalOpen(true);
      });
    return () => {
      cancelled = true;
    };
  }, [parlorAuthReady, parlorIdentity?.uid, liveGolfRoomCode, pendingGolfInviteCode]);

  // Host-authoritative processing of queued non-host actions in live Golf
  useEffect(() => {
    if (
      !liveGolfRoom ||
      !liveGolfPrivateShoe ||
      !parlorIdentity?.uid ||
      liveGolfRoom.hostUid !== parlorIdentity.uid ||
      liveGolfRoom.status !== 'active' ||
      liveGolfPendingActions.length === 0
    ) {
      return;
    }
    if (processingGolfActionRef.current) return;
    const nextAction = liveGolfPendingActions[0];
    processingGolfActionRef.current = true;
    void processLiveGolfActionAsHost(liveGolfRoom, liveGolfPrivateShoe, nextAction)
      .catch((err) => {
        console.warn('Error processing live Golf action:', err);
      })
      .finally(() => {
        processingGolfActionRef.current = false;
      });
  }, [liveGolfPendingActions, liveGolfPrivateShoe, liveGolfRoom, parlorIdentity?.uid]);

  // Host-authoritative parlor bot turns in live Golf
  useEffect(() => {
    if (
      !liveGolfRoom ||
      !liveGolfPrivateShoe ||
      !parlorIdentity?.uid ||
      liveGolfRoom.hostUid !== parlorIdentity.uid ||
      liveGolfRoom.status !== 'active' ||
      liveGolfPendingActions.length > 0
    ) {
      return;
    }
    const pub = liveGolfRoom.publicState;
    const needsBotOpening =
      pub.phase === 'opening_flip' &&
      liveGolfRoom.players.some(
        (p) => p.isBot && (pub.playerGrids[p.id]?.filter(Boolean).length ?? 0) < 2
      );
    const activePlayer = liveGolfRoom.players[pub.turnIndex];
    const needsBotTurn =
      (pub.phase === 'turn_choose' ||
        pub.phase === 'turn_resolve_stock' ||
        pub.phase === 'turn_resolve_discard' ||
        pub.phase === 'turn_flip_after_discard') &&
      Boolean(activePlayer?.isBot);

    if (!needsBotOpening && !needsBotTurn) return;

    const timer = window.setTimeout(() => {
      if (processingGolfActionRef.current) return;
      processingGolfActionRef.current = true;
      void stepLiveGolfBotAsHost(liveGolfRoom, liveGolfPrivateShoe)
        .catch((err) => {
          console.warn('Error stepping live Golf bot:', err);
        })
        .finally(() => {
          processingGolfActionRef.current = false;
        });
    }, needsBotOpening ? 380 : 580);

    return () => window.clearTimeout(timer);
  }, [liveGolfPendingActions.length, liveGolfPrivateShoe, liveGolfRoom, parlorIdentity?.uid]);

  const handleEnterLiveGolfRoom = useCallback((code: string) => {
    const normalized = normalizeRoomCode(code);
    if (!normalized) return;
    saveActiveRoomCode(ACTIVE_GOLF_ROOM_KEY, normalized);
    golfResumeAttemptedRef.current = null;
    setLiveGolfRoomCode(normalized);
    setPendingGolfInviteCode(null);
    setMode('golf');
    setRoute('table');
    setNavVisible(true);
    const nextHash = `#/golf/${normalized}`;
    if (window.location.hash !== nextHash) window.location.hash = nextHash;
  }, []);

  const handleLeaveLiveGolfRoom = useCallback(async () => {
    saveActiveRoomCode(ACTIVE_GOLF_ROOM_KEY, null);
    if (liveGolfRoomCode && parlorIdentity?.uid) {
      try {
        await leaveLiveGolfRoom(liveGolfRoomCode, parlorIdentity.uid);
      } catch (err) {
        console.warn('Error leaving live Golf room:', err);
      }
    }
    setLiveGolfRoomCode(null);
    setLiveGolfRoom(null);
    setLiveGolfRoomError(null);
    setLiveGolfPrivatePlayer(null);
    setLiveGolfPrivateShoe(null);
    setLiveGolfPendingActions([]);
    if (window.location.hash.startsWith('#/golf/')) {
      window.location.hash = '#/golf';
    }
  }, [liveGolfRoomCode, parlorIdentity?.uid]);

  const handleSubmitLiveGolfAction = useCallback(
    async (kind: LiveGolfActionKind, slotIndex?: number) => {
      if (!liveGolfRoom || !parlorIdentity?.uid) return;
      const myPlayer = findGolfUserPlayer(liveGolfRoom.players, parlorIdentity.uid);
      if (!myPlayer) return;
      if (liveGolfRoom.hostUid === parlorIdentity.uid && liveGolfPrivateShoe) {
        await executeHostGolfAction(
          liveGolfRoom,
          liveGolfPrivateShoe,
          myPlayer.id,
          kind,
          slotIndex
        );
      } else {
        await enqueueLiveGolfAction(
          liveGolfRoom.roomCode,
          myPlayer.id,
          parlorIdentity.uid,
          kind,
          slotIndex
        );
      }
    },
    [liveGolfPrivateShoe, liveGolfRoom, parlorIdentity?.uid]
  );

  const handleStartLiveGolfRoom = useCallback(async () => {
    if (!liveGolfRoom) return;
    await startLiveGolfMatch(liveGolfRoom);
  }, [liveGolfRoom]);

  // Subscribe to active live Domino (Mexican Train) room, private racks, and host-only boneyard
  useEffect(() => {
    if (!liveDominoRoomCode || !parlorIdentity?.uid) {
      setLiveDominoRoom(null);
      setLiveDominoSeatDocs({});
      setLiveDominoBoneyard([]);
      if (!liveDominoRoomCode) setLiveDominoRoomError(null);
      return;
    }

    setLiveDominoRoomError(null);
    return subscribeLiveDominoRoom(liveDominoRoomCode, parlorIdentity.uid, {
      onRoom: (room) => {
        setLiveDominoRoomError(null);
        if (!room || room.status === 'finished') {
          saveActiveRoomCode(ACTIVE_DOMINO_ROOM_KEY, null);
          setLiveDominoRoom(null);
          setLiveDominoSeatDocs({});
          setLiveDominoBoneyard([]);
          setLiveDominoRoomCode(null);
          return;
        }
        setLiveDominoRoom(room);
      },
      onSeats: (seatDocs) => {
        setLiveDominoSeatDocs(seatDocs);
      },
      onBoneyard: (tiles) => {
        setLiveDominoBoneyard(tiles);
      },
      onError: (err) => {
        console.warn('Live domino room subscription error:', err);
        setLiveDominoRoomError(
          'Live domino sync interrupted. Reconnect to stay aligned with the other players.'
        );
      },
    });
  }, [liveDominoRoomCode, parlorIdentity?.uid, liveDominoReconnectNonce]);

  // Auto-rejoin live Mexican Train room on reload / return without flashing the lobby modal when already seated
  useEffect(() => {
    if (!parlorAuthReady || liveDominoRoomCode) return;
    const uid = parlorIdentity?.uid ?? null;
    const candidate =
      pendingDominoInviteCode ?? (uid ? readActiveRoomCode(ACTIVE_DOMINO_ROOM_KEY) : null);
    if (!candidate) return;

    const attemptKey = `${uid ?? 'anon'}:${candidate}`;
    if (dominoResumeAttemptedRef.current === attemptKey) return;
    dominoResumeAttemptedRef.current = attemptKey;

    if (!uid) {
      if (pendingDominoInviteCode) {
        setLiveDominoModalOpen(true);
      }
      return;
    }

    let cancelled = false;
    void getLiveDominoRoom(candidate)
      .then((room) => {
        if (cancelled) return;
        if (room && room.status !== 'finished' && room.memberUids.includes(uid)) {
          saveActiveRoomCode(ACTIVE_DOMINO_ROOM_KEY, room.roomCode);
          setLiveDominoRoomCode(room.roomCode);
          setPendingDominoInviteCode(null);
          setLiveDominoModalOpen(false);
          if (route === 'table' && mode === 'dominoes') {
            const nextHash = `#/dominoes/${room.roomCode}`;
            if (window.location.hash !== nextHash) {
              window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}${nextHash}`);
            }
          }
          return;
        }
        if (pendingDominoInviteCode) {
          setLiveDominoModalOpen(true);
        } else {
          saveActiveRoomCode(ACTIVE_DOMINO_ROOM_KEY, null);
        }
      })
      .catch(() => {
        if (!cancelled && pendingDominoInviteCode) {
          setLiveDominoModalOpen(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [parlorAuthReady, parlorIdentity?.uid, liveDominoRoomCode, pendingDominoInviteCode, route, mode]);

  const handleEnterLiveDominoRoom = useCallback((code: string) => {
    const normalized = normalizeRoomCode(code);
    if (!normalized) return;
    saveActiveRoomCode(ACTIVE_DOMINO_ROOM_KEY, normalized);
    dominoResumeAttemptedRef.current = null;
    setLiveDominoRoomCode(normalized);
    setPendingDominoInviteCode(null);
    setMode('dominoes');
    setRoute('table');
    setNavVisible(true);
    const nextHash = `#/dominoes/${normalized}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
  }, []);

  const handleLeaveLiveDominoRoom = useCallback(async () => {
    saveActiveRoomCode(ACTIVE_DOMINO_ROOM_KEY, null);
    if (liveDominoRoomCode && parlorIdentity?.uid) {
      try {
        await leaveLiveDominoRoom(liveDominoRoomCode, parlorIdentity.uid);
      } catch (err) {
        console.warn('Error leaving live domino room:', err);
      }
    }
    setLiveDominoRoomCode(null);
    setLiveDominoRoom(null);
    setLiveDominoRoomError(null);
    setLiveDominoSeatDocs({});
    setLiveDominoBoneyard([]);
    if (window.location.hash.startsWith('#/dominoes/')) {
      window.location.hash = '#/dominoes';
    }
  }, [liveDominoRoomCode, parlorIdentity?.uid]);

  useEffect(() => {
    const syncRoute = () => {
      const hash = window.location.hash;
      const inviteCode = parseEuchreRoomHash(hash);
      if (inviteCode) {
        setMode('euchre');
        setRoute('table');
        setNavVisible(true);
        setLiveRoomCode((current) => {
          if (current !== inviteCode) {
            setPendingInviteCode(inviteCode);
            setLiveModalTab('table');
            setLiveModalOpen(true);
          }
          return current;
        });
        return;
      }
      const dominoInviteCode = parseDominoRoomHash(hash);
      if (dominoInviteCode) {
        setMode('dominoes');
        setRoute('table');
        setNavVisible(true);
        setLiveDominoRoomCode((current) => {
          if (current !== dominoInviteCode) {
            setPendingDominoInviteCode(dominoInviteCode);
            setLiveDominoModalOpen(true);
          }
          return current;
        });
        return;
      }
      const trucoInviteCode = parseTrucoRoomHash(hash);
      if (trucoInviteCode) {
        setMode('truco');
        setRoute('table');
        setNavVisible(true);
        setLiveTrucoRoomCode((current) => {
          if (current !== trucoInviteCode) {
            setPendingTrucoInviteCode(trucoInviteCode);
            setLiveTrucoModalOpen(true);
          }
          return current;
        });
        return;
      }
      const golfInviteCode = parseGolfRoomHash(hash);
      if (golfInviteCode) {
        setMode('golf');
        setRoute('table');
        setNavVisible(true);
        setLiveGolfRoomCode((current) => {
          if (current !== golfInviteCode) {
            setPendingGolfInviteCode(golfInviteCode);
            setLiveGolfModalOpen(true);
          }
          return current;
        });
        return;
      }
      if (hash === '#/broadside') {
        setMenuOpen(false);
        setHistoryOpen(false);
        setControlsOpen(false);
        setDailyBroadsideOpen(true);
      } else if (hash === '#/gallery') {
        setMenuOpen(false);
        setHistoryOpen(false);
        setControlsOpen(false);
        setBroadsideRequestId(0);
        setRoute('gallery');
        window.scrollTo({ top: 0, behavior: 'auto' });
      } else if (hash === '#/dice') {
        setMode('dice');
        setRoute('table');
        setNavVisible(true);
      } else if (hash === '#/dominoes') {
        setMode('dominoes');
        setRoute('table');
        setNavVisible(true);
      } else if (hash === '#/golf') {
        setMode('golf');
        setRoute('table');
        setNavVisible(true);
      } else if (hash === '#/truco') {
        setMode('truco');
        setRoute('table');
        setNavVisible(true);
      } else if (hash === '#/euchre') {
        setMode('euchre');
        setRoute('table');
        setNavVisible(true);
      } else if (hash === '#/cards') {
        setMode('cards');
        setRoute('table');
        setNavVisible(true);
      } else if (hash === '#/privacy') {
        setMenuOpen(false);
        setHistoryOpen(false);
        setControlsOpen(false);
        setDailyBroadsideOpen(false);
        setLiveModalOpen(false);
        setRoute('privacy');
        setNavVisible(true);
        window.scrollTo({ top: 0, behavior: 'auto' });
      } else if (hash === '#/foyer' || hash === '') {
        setMenuOpen(false);
        setHistoryOpen(false);
        setControlsOpen(false);
        setRoute('foyer');
        setNavVisible(true);
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    };
    window.addEventListener('hashchange', syncRoute);
    return () => window.removeEventListener('hashchange', syncRoute);
  }, []);

  useEffect(() => {
    document.title =
      route === 'privacy'
        ? 'Privacy Policy — Riffleroller'
        : route === 'gallery'
          ? 'The Woodblock Gallery — Riffleroller'
          : route === 'table' && mode === 'golf'
            ? '9-Card Golf — Riffleroller'
            : route === 'table' && mode === 'euchre'
              ? 'Euchre Parlor Table — Riffleroller'
              : route === 'table' && mode === 'truco'
                ? 'Truco Parlor Table — Riffleroller'
                : route === 'table' && mode === 'dominoes'
                  ? 'Domino Table — Riffleroller'
                  : 'Riffleroller — The art of chance.';
  }, [mode, route]);

  const headroomRef = useRef(createNavHeadroomState(0));
  const navPinned =
    menuOpen ||
    historyOpen ||
    controlsOpen ||
    dailyBroadsideOpen ||
    liveModalOpen ||
    liveTrucoModalOpen ||
    liveGolfModalOpen ||
    liveDominoModalOpen;
  const navPinnedRef = useRef(navPinned);
  navPinnedRef.current = navPinned;

  // Keep header visible whenever an overlay opens
  useEffect(() => {
    if (navPinned) {
      headroomRef.current = createNavHeadroomState(window.scrollY);
      setNavVisible(true);
    }
  }, [navPinned]);

  // Passive rAF-throttled scroll listener: hide sticky nav on scroll down, reveal on scroll up
  useEffect(() => {
    headroomRef.current = createNavHeadroomState(window.scrollY);
    let rafId = 0;

    const handleScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const next = stepNavHeadroom(headroomRef.current, window.scrollY, {
          pinned: navPinnedRef.current,
        });
        const changed = next.visible !== headroomRef.current.visible;
        headroomRef.current = next;
        if (changed) {
          setNavVisible(next.visible);
        }
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Detect desktop fullscreen (native F11 / macOS fullscreen or Fullscreen API) so sticky
  // top menus sit cleanly below the OS/browser top-edge reveal strip.
  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const displayFullscreen = window.matchMedia('(display-mode: fullscreen)');

    const syncDesktopFullscreen = () => {
      const docWithWebkit = document as Document & { webkitFullscreenElement?: Element | null };
      const apiFullscreen = Boolean(document.fullscreenElement || docWithWebkit.webkitFullscreenElement);
      const outerFillsScreen =
        window.outerWidth >= window.screen.availWidth - 4 &&
        window.outerHeight >= window.screen.availHeight - 4;
      const chromeHidden =
        Math.abs(window.outerWidth - window.innerWidth) <= 16 &&
        Math.abs(window.outerHeight - window.innerHeight) <= 16;
      const viewportMatchesScreen =
        (outerFillsScreen && chromeHidden) ||
        (window.outerWidth >= window.screen.width - 4 &&
          window.outerHeight >= window.screen.height - 4 &&
          window.innerWidth >= window.screen.width - 4 &&
          window.innerHeight >= window.screen.height - 4);
      const isDesktopFs =
        finePointer.matches &&
        (apiFullscreen || displayFullscreen.matches || viewportMatchesScreen);

      if (isDesktopFs) {
        document.documentElement.dataset.desktopFullscreen = 'true';
      } else {
        delete document.documentElement.dataset.desktopFullscreen;
      }
    };

    syncDesktopFullscreen();
    window.addEventListener('resize', syncDesktopFullscreen, { passive: true });
    document.addEventListener('fullscreenchange', syncDesktopFullscreen);
    document.addEventListener('webkitfullscreenchange', syncDesktopFullscreen);
    displayFullscreen.addEventListener?.('change', syncDesktopFullscreen);

    return () => {
      window.removeEventListener('resize', syncDesktopFullscreen);
      document.removeEventListener('fullscreenchange', syncDesktopFullscreen);
      document.removeEventListener('webkitfullscreenchange', syncDesktopFullscreen);
      displayFullscreen.removeEventListener?.('change', syncDesktopFullscreen);
      delete document.documentElement.dataset.desktopFullscreen;
    };
  }, []);

  const gamepadFrameRef = useRef<GamepadAnalogFrame>({
    connected: false,
    leftThumbPull: 0,
    rightThumbPull: 0,
    spread: 0,
    bias: 0,
    shakeVelocity: 0,
    cutAxis: 0,
  });

  const activeGamepadActionsRef = useRef<{
    primary: () => void;
    secondary: () => void;
    tertiary: () => void;
    reset: () => void;
    dpadLeft?: () => void;
    dpadRight?: () => void;
    dpadDown?: () => void;
  }>({
    primary: () => {},
    secondary: () => {},
    tertiary: () => {},
    reset: () => {},
  });

  const registerGamepadActions = useCallback(
    (actions: {
      primary: () => void;
      secondary: () => void;
      tertiary: () => void;
      reset: () => void;
      dpadLeft?: () => void;
      dpadRight?: () => void;
      dpadDown?: () => void;
    }) => {
      activeGamepadActionsRef.current = actions;
    },
    []
  );

  const routeRef = useRef<AppRoute>(route);
  routeRef.current = route;
  const modeRef = useRef<TableMode>(mode);
  modeRef.current = mode;

  useEffect(() => {
    if (route === 'gallery') {
      activeGamepadActionsRef.current = {
        primary: () => {},
        secondary: () => {},
        tertiary: () => {},
        reset: () => {},
      };
    }
  }, [route]);

  // Sync audio, haptics, reduced-motion, and cabin contrast registers + persist in localStorage
  useEffect(() => {
    soundEngine.configure(prefs.soundEnabled, prefs.soundVolume);
    hapticsEngine.configure(prefs.hapticsEnabled, prefs.hapticIntensity);
    setUserReducedMotionPreference(prefs.reducedMotion);
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.contrast = prefs.contrastMode;
    }
    try {
      window.localStorage.setItem('riffle-and-roll-prefs', JSON.stringify(prefs));
    } catch {
      // Ignore storage quota errors
    }
  }, [prefs]);

  const { controllerName, controllers, selectController, hasReceivedInput } = useGamepadInput(
    useCallback((frame: GamepadAnalogFrame) => {
      gamepadFrameRef.current = frame;
    }, []),
    {
      onPrimaryAction: () => activeGamepadActionsRef.current.primary(),
      onSecondaryAction: () => activeGamepadActionsRef.current.secondary(),
      onTertiaryAction: () => activeGamepadActionsRef.current.tertiary(),
      onResetAction: () => activeGamepadActionsRef.current.reset(),
      onPrevTab: () => {
        if (routeRef.current === 'table') {
          const order: TableMode[] = ['cards', 'golf', 'euchre', 'truco', 'dominoes', 'dice'];
          const idx = order.indexOf(modeRef.current);
          navigateToTable(order[(idx - 1 + order.length) % order.length]);
        } else if (routeRef.current === 'foyer') {
          activeGamepadActionsRef.current.dpadLeft?.();
        }
      },
      onNextTab: () => {
        if (routeRef.current === 'table') {
          const order: TableMode[] = ['cards', 'golf', 'euchre', 'truco', 'dominoes', 'dice'];
          const idx = order.indexOf(modeRef.current);
          navigateToTable(order[(idx + 1) % order.length]);
        } else if (routeRef.current === 'foyer') {
          activeGamepadActionsRef.current.dpadRight?.();
        }
      },
      onDpadLeft: () => activeGamepadActionsRef.current.dpadLeft?.(),
      onDpadRight: () => activeGamepadActionsRef.current.dpadRight?.(),
      onDpadDown: () => activeGamepadActionsRef.current.dpadDown?.(),
    }
  );

  const handleLogEvent = useCallback(
    (category: HistoryEntry['category'], summary: string, detail: string) => {
      const now = new Date();
      const timestamp = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      const entry: HistoryEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp,
        category,
        summary,
        detail,
      };
      setHistory((prev) => [entry, ...prev].slice(0, 60));
    },
    []
  );

  const publicActiveDeckType = resolvePublicDeckType(activeDeckType);
  const effectiveDeckForTable: DeckType =
    mode === 'golf' || mode === 'euchre' || mode === 'truco'
      ? resolveDeckForTable(mode, activeDeckType)
      : publicActiveDeckType;
  const effectiveTableTheme = resolveTableThemeForDeck(
    effectiveDeckForTable,
    prefs.tableTheme,
    prefs.matchDeckTheme
  );
  const effectiveCardBack = resolveCardBackForDeck(
    effectiveDeckForTable,
    resolvePublicCardBackId(prefs.cardBack),
    prefs.matchDeckCardBack
  );
  const activeTheme = TABLE_THEMES[effectiveTableTheme];
  const activeDeckDef = getDeckDefinition(publicActiveDeckType);
  const hasCardDeckContext =
    mode === 'cards' || mode === 'golf' || mode === 'euchre' || mode === 'truco';
  const recommendedSurfaceForTable = getDeckDefaultSurfaceId(effectiveDeckForTable);
  const effectiveDeckLabel = getDeckDefinition(effectiveDeckForTable).label;
  const handleMatchDeckSurface = useCallback(() => {
    const targetSurface = getDeckDefaultSurfaceId(effectiveDeckForTable);
    setPrefs((p) => ({ ...p, tableTheme: targetSurface, matchDeckTheme: false }));
  }, [effectiveDeckForTable]);
  const activeModeSummary =
    mode === 'cards'
      ? `Card Table · ${activeDeckDef.fullLabel}`
      : mode === 'golf'
        ? `9-Card Golf · ${getDeckDefinition(effectiveDeckForTable).fullLabel}`
        : mode === 'euchre'
          ? `Euchre · ${getDeckDefinition(effectiveDeckForTable).label} 24`
          : mode === 'truco'
            ? `Truco · ${getDeckDefinition(effectiveDeckForTable).label} 40`
            : mode === 'dominoes'
              ? activeDominoMode === 'mexican-train'
                ? 'Mexican Train · Dominoes'
                : 'Domino Table'
              : activeDiceMode === 'yacht'
                ? 'Yacht · Dice Table'
                : 'Dice Table';
  const activeModeShort =
    mode === 'cards'
      ? 'Cards'
      : mode === 'golf'
        ? '9-Card Golf'
        : mode === 'euchre'
          ? 'Euchre'
          : mode === 'truco'
            ? 'Truco'
            : mode === 'dominoes'
              ? activeDominoMode === 'mexican-train'
                ? 'Mexican Train'
                : 'Dominoes'
              : activeDiceMode === 'yacht'
                ? 'Yacht'
                : 'Dice';

  useEffect(() => {
    soundEngine.setSurface(activeTheme.material);
  }, [activeTheme.material]);

  // Persist last active live table metadata (game, felt, Deck & Back pairing) for Foyer one-tap Resume
  useEffect(() => {
    if (route !== 'table') return;
    saveResumeMeta({
      mode,
      tableTheme: prefs.tableTheme,
      matchDeckTheme: prefs.matchDeckTheme,
      deckType: effectiveDeckForTable,
      cardBack: resolvePublicCardBackId(prefs.cardBack),
      matchDeckCardBack: prefs.matchDeckCardBack,
      dominoSubMode: activeDominoMode,
      diceSubMode: activeDiceMode,
      updatedAt: Date.now(),
    });
  }, [
    route,
    mode,
    prefs.tableTheme,
    prefs.matchDeckTheme,
    prefs.cardBack,
    prefs.matchDeckCardBack,
    effectiveDeckForTable,
    activeDominoMode,
    activeDiceMode,
  ]);

  // Compute Foyer one-tap resume snapshot directly from saved metadata + Section-9-coordinated mid-hand sessions
  const [foyerResumeSnapshot, setFoyerResumeSnapshot] = useState<ResumeTableSnapshot | null>(null);
  useEffect(() => {
    if (route !== 'foyer') return;
    let storedLastRoom: string | null = null;
    try {
      storedLastRoom = window.localStorage.getItem(LAST_ROOM_KEY);
    } catch {
      storedLastRoom = null;
    }
    const meta = loadResumeMeta();
    const dominoSub = meta?.dominoSubMode;
    const classicDominoSession =
      dominoSub === 'draw' || dominoSub === 'block' || dominoSub === 'all-fives'
        ? loadClassicDominoSession(dominoSub)
        : null;

    setFoyerResumeSnapshot(
      buildResumeTableSnapshot({
        lastRoom: storedLastRoom,
        meta,
        fallbackTableTheme: prefs.tableTheme,
        fallbackMatchDeckTheme: prefs.matchDeckTheme,
        fallbackDeckType: publicActiveDeckType,
        fallbackCardBack: resolvePublicCardBackId(prefs.cardBack),
        fallbackMatchDeckCardBack: prefs.matchDeckCardBack,
        euchreSession: loadEuchreSession(),
        trucoSession: loadTrucoSession(),
        golfSession: loadGolfSession(),
        cardSession: loadCardSession(),
        mexicanTrainSession: loadMexicanTrainSession(),
        classicDominoSession,
        dominoSession: loadDominoSession(),
        diceSession: loadDiceSession(),
      })
    );
  }, [
    route,
    prefs.tableTheme,
    prefs.matchDeckTheme,
    prefs.cardBack,
    prefs.matchDeckCardBack,
    publicActiveDeckType,
  ]);

  // Sync mobile browser chrome tint & document title to the active room (Smoked Velvet default on launch/Foyer)
  useEffect(() => {
    const color =
      route === 'gallery'
        ? '#0D0B09'
        : route === 'foyer' || route === 'privacy'
          ? '#111418'
          : activeTheme.pageBg;
    let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'theme-color';
      document.head.appendChild(meta);
    }
    meta.content = color;
    document.title =
      route === 'privacy'
        ? 'Privacy Policy — Riffleroller'
        : route === 'gallery'
          ? 'The Woodblock Gallery — Riffleroller'
          : 'Riffleroller';
  }, [route, activeTheme.pageBg]);

  // Quietly warm all 4 deck backs during browser idle when online so deck switches feel instant
  useEffect(() => {
    const backs = [CARD_BACK_FILIGREE, SPANISH_CARD_BACK, TAROT_CARD_BACK, EUCHRE_CARD_BACK];
    const warm = () => {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
      for (const src of backs) {
        const img = new Image();
        img.decoding = 'async';
        img.src = src;
      }
    };
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof w.requestIdleCallback === 'function') {
      const id = w.requestIdleCallback(warm, { timeout: 2000 });
      return () => w.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(warm, 900);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    saveHistoryEntries(history);
  }, [history]);

  return (
    <div
      className="relative min-h-screen text-[#F5F1E6] transition-colors duration-300"
      style={{
        backgroundColor:
          route === 'gallery'
            ? '#0D0B09'
            : route === 'foyer' || route === 'privacy'
              ? '#081510'
              : activeTheme.pageBg,
      }}
    >
      {/* Persistent lamplit parlor smoke & shimmering gilt dust motes across every room */}
      <FoyerAtmosphere room={route === 'privacy' ? 'foyer' : route} />
      {/* GPU-composited raking parlor light & metallic foil sheen that shifts as you scroll */}
      <ParlorAmbientLight room={route === 'privacy' ? 'foyer' : route} />

      {route === 'foyer' && (
        <ParlorFoyer
          skipFoyerOnReturn={skipFoyerOnReturn}
          onToggleSkipFoyer={toggleSkipFoyer}
          onEnterRoom={handleEnterFromFoyer}
          resumeSnapshot={foyerResumeSnapshot}
          onResumeTable={handleResumeFromFoyer}
          onOpenTodayBroadside={openTodayBroadside}
          onOpenControls={() => setControlsOpen(true)}
          parlorIdentity={parlorIdentity}
          onOpenAccount={() => {
            setLiveModalTab('account');
            setLiveModalOpen(true);
          }}
          onOpenPrivacy={navigateToPrivacy}
          controlsOpen={controlsOpen || liveModalOpen || dailyBroadsideOpen}
          controllerName={controllerName}
          gamepadFrameRef={gamepadFrameRef}
          registerGamepadActions={registerGamepadActions}
        />
      )}
      {route === 'gallery' && (
        <ErrorBoundary variant="panel" label="Gallery" resetKey={route}>
          <Suspense fallback={<GalleryLoadingFallback />}>
            <ArtworkGallery
              parlorIdentity={parlorIdentity}
              onOpenAccount={() => {
                setLiveModalTab('account');
                setLiveModalOpen(true);
              }}
              onOpenPrivacy={navigateToPrivacy}
              onChapbookChange={setChapbookCount}
              onBackToTable={() => navigateToTable()}
              onInspectDeck={handleInspectDeckFromGallery}
              onPlayDeck={handlePlayDeckFromGallery}
              onReturnToFoyer={navigateToFoyer}
              focusBroadsideSignal={broadsideRequestId}
            />
          </Suspense>
        </ErrorBoundary>
      )}
      {route === 'privacy' && (
        <ErrorBoundary variant="panel" label="Privacy Policy" resetKey={route}>
          <Suspense fallback={<GalleryLoadingFallback />}>
            <PrivacyPolicy
              onBack={() => navigateToTable()}
              onReturnToFoyer={navigateToFoyer}
            />
          </Suspense>
        </ErrorBoundary>
      )}
      <CardBackPreferenceProvider
        cardBack={prefs.cardBack}
        matchDeckCardBack={prefs.matchDeckCardBack}
      >
      <EmbossedBrailleProvider enabled={prefs.embossedBraille}>
      <div className={route !== 'table' ? 'hidden' : ''}>
      {/* Luxury Switchable Parlor Tabletop Backdrop (Macro photo + Native-DPI 4K/Retina micro-texture) */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        {!feltError && !activeTheme.isLightSurface && (
          <img
            src={TABLE_FELT_TEXTURE}
            alt=""
            aria-hidden="true"
            decoding="async"
            fetchPriority="high"
            referrerPolicy="no-referrer"
            onError={() => setFeltError(true)}
            className={`h-full w-full scale-[1.02] object-cover blur-[0.8px] transition-opacity duration-300 ${activeTheme.feltOpacityClass}`}
          />
        )}
        <SurfaceTexture theme={effectiveTableTheme} variant="backdrop" />
        <div
          className="absolute inset-0"
          style={{ background: activeTheme.vignetteBg }}
        />
      </div>

      {/* WCAG 2.4.1 Skip Navigation Link */}
      <a
        href="#tabletop"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-[#C89B54] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-[#111915] focus:shadow-lg"
      >
        Skip to tabletop
      </a>

      {/* Quiet Editorial Top Bar: sticky headroom hides on scroll down and reveals on scroll up */}
      <header
        data-testid="site-header"
        data-nav-visible={navVisible ? 'true' : 'false'}
        onFocus={() => {
          headroomRef.current = createNavHeadroomState(window.scrollY);
          setNavVisible(true);
        }}
        className={`rr-top-header sticky top-0 z-40 border-b border-[#C89B54]/20 backdrop-blur-md transition-[transform,background-color,padding-top] duration-200 ease-out motion-reduce:transition-none ${
          navVisible ? '' : '-translate-y-full pointer-events-none'
        }`}
        style={{ backgroundColor: activeTheme.headerBg }}
      >
        <div className="mx-auto grid max-w-[1560px] grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 py-2.5 sm:px-6 xl:px-8">
          <a
            href="#/foyer"
            onClick={(e) => {
              e.preventDefault();
              navigateToFoyer();
            }}
            className="justify-self-start inline-flex items-center shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54]"
            aria-label="Riffleroller — return to foyer"
          >
            <RifflerollerWordmark variant="table" />
          </a>

          {/* Center-Top Hidden Desk Drawer Pull */}
          <button
            type="button"
            data-testid="menu-drawer-trigger"
            onClick={() => {
              setHistoryOpen(false);
              setControlsOpen(false);
              setMenuOpen((open) => !open);
            }}
            aria-expanded={menuOpen}
            aria-controls="parlor-menu-drawer"
            aria-label={menuOpen ? 'Close parlor drawer' : 'Open parlor drawer'}
            className={`justify-self-center rr-btn-secondary min-h-[40px] px-3.5 sm:px-4 py-1.5 text-xs sm:text-sm shrink-0 ${
              menuOpen ? '!border-[#D4AB60] !bg-[#C89B54]/22 !text-[#FAF7F0]' : ''
            }`}
          >
            {menuOpen ? (
              <X className="h-4 w-4 text-[#E6C580]" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4 text-[#E6C580]" aria-hidden="true" />
            )}
            <span>Menu</span>
            <ChevronDown
              className={`hidden sm:inline h-3.5 w-3.5 text-[#C89B54] transition-transform duration-200 ${
                menuOpen ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          {/* Quiet Top-Right Active Table & Surface Readout */}
          <div className="justify-self-end flex items-center justify-end min-w-0">
            <span className="md:hidden text-xs font-medium tracking-[0.03em] text-[#DED6C6] truncate">
              {activeModeShort}
            </span>
            <span className="hidden md:inline text-[11px] font-medium tracking-[0.03em] text-[#DFD7C6] truncate">
              {activeModeSummary} · {activeTheme.label}
            </span>
          </div>
        </div>
      </header>

      {/* Main Tabletop Workspace — visited tables lazy-load once and stay mounted so switching views preserves state */}
      <TableContextMenuProvider
        tableTheme={effectiveTableTheme}
        recommendedTableTheme={hasCardDeckContext ? recommendedSurfaceForTable : undefined}
        activeDeckLabel={hasCardDeckContext ? effectiveDeckLabel : undefined}
        onSelectTableTheme={(theme) =>
          setPrefs((p) => ({ ...p, tableTheme: theme, matchDeckTheme: false }))
        }
        onMatchDeckSurface={hasCardDeckContext ? handleMatchDeckSurface : undefined}
      >
      <main id="tabletop" tabIndex={-1} className="relative z-20 mx-auto max-w-[1560px] px-3 py-3 sm:px-6 sm:py-4 xl:px-8 focus:outline-none">
        {visitedTables.cards && (
          <div className={mode === 'cards' ? '' : 'hidden'} aria-hidden={route !== 'table' || mode !== 'cards'}>
            <ErrorBoundary variant="panel" label="Card Table" resetKey={mode}>
              <Suspense fallback={<TableLoadingFallback label="Card Table" />}>
                <CardTable
                  isActive={route === 'table' && mode === 'cards'}
                  parlorUid={parlorIdentity?.uid ?? null}
                  tableTheme={effectiveTableTheme}
                  tarotReversals={prefs.tarotReversals}
                  gamepadFrameRef={gamepadFrameRef}
                  controllerName={controllerName}
                  initialTableMode={examineRequest ? 'examine' : 'shuffle'}
                  initialDeckType={examineRequest?.deckType}
                  examineSignal={examineRequest?.nonce}
                  deckSwitchRequest={deckSwitchRequest}
                  activeCardBack={effectiveCardBack}
                  deckBackOpen={deckBackOpen}
                  onOpenDeckBackSwitcher={handleOpenDeckBackSwitcher}
                  onTableModeChange={setCardTableMode}
                  onDeckTypeChange={setActiveDeckType}
                  onOpenGolf={() => navigateToTable('golf')}
                  onOpenEuchre={() => navigateToTable('euchre')}
                  onOpenTruco={() => navigateToTable('truco')}
                  onOpenControls={() => {
                    setHistoryOpen(false);
                    setMenuOpen(false);
                    setControlsOpen(true);
                  }}
                  onLogEvent={handleLogEvent}
                  registerParlorDrawers={registerParlorDrawers}
                  onNotesCountChange={setNotesCount}
                  onChapbookCountChange={setChapbookCount}
                  registerGamepadActions={registerGamepadActions}
                />
              </Suspense>
            </ErrorBoundary>
          </div>
        )}
        {visitedTables.golf && (
          <div className={mode === 'golf' ? '' : 'hidden'} aria-hidden={route !== 'table' || mode !== 'golf'}>
            <ErrorBoundary variant="panel" label="9-Card Golf" resetKey={mode}>
              <Suspense fallback={<TableLoadingFallback label="9-Card Golf" />}>
                <GolfTable
                  isActive={route === 'table' && mode === 'golf'}
                  tableTheme={effectiveTableTheme}
                  cardEdition={effectiveDeckForTable as any}
                  activeCardBack={effectiveCardBack}
                  confirmToPlay={prefs.confirmToPlay}
                  deckBackOpen={deckBackOpen}
                  onOpenDeckBackSwitcher={handleOpenDeckBackSwitcher}
                  resetDealSignal={golfResetNonce}
                  onHandInProgressChange={setActiveHandInProgress}
                  parlorIdentity={parlorIdentity}
                  liveRoomCode={liveGolfRoomCode}
                  liveRoom={liveGolfRoom}
                  livePrivatePlayer={liveGolfPrivatePlayer}
                  livePrivateShoe={liveGolfPrivateShoe}
                  liveSyncError={liveGolfRoomError}
                  onOpenLiveLobby={() => setLiveGolfModalOpen(true)}
                  onLeaveLiveRoom={() => {
                    void handleLeaveLiveGolfRoom();
                  }}
                  onSubmitLiveAction={handleSubmitLiveGolfAction}
                  onStartLiveRoom={handleStartLiveGolfRoom}
                  onOpenFreeShuffle={() => navigateToTable('cards')}
                  onLogEvent={handleLogEvent}
                  registerGamepadActions={registerGamepadActions}
                />
              </Suspense>
            </ErrorBoundary>
          </div>
        )}
        {visitedTables.euchre && (
          <div className={mode === 'euchre' ? '' : 'hidden'} aria-hidden={route !== 'table' || mode !== 'euchre'}>
            <ErrorBoundary variant="panel" label="Euchre" resetKey={mode}>
              <Suspense fallback={<TableLoadingFallback label="Euchre" />}>
                <EuchreTable
                  isActive={route === 'table' && mode === 'euchre'}
                  tableTheme={effectiveTableTheme}
                  cardEdition={resolveEuchreCardEdition(effectiveDeckForTable)}
                  activeCardBack={effectiveCardBack}
                  confirmToPlay={prefs.confirmToPlay}
                  deckBackOpen={deckBackOpen}
                  onOpenDeckBackSwitcher={handleOpenDeckBackSwitcher}
                  resetDealSignal={euchreResetNonce}
                  onHandInProgressChange={setActiveHandInProgress}
                  parlorIdentity={parlorIdentity}
                  liveRoomCode={liveRoomCode}
                  liveRoom={liveRoom}
                  liveSeatDocs={liveSeatDocs}
                  liveSyncError={liveRoomError}
                  onRetryLiveSync={() => setLiveRoomReconnectNonce((n) => n + 1)}
                  onOpenLiveLobby={() => {
                    setLiveModalTab('table');
                    setLiveModalOpen(true);
                  }}
                  onLeaveLiveRoom={() => {
                    void handleLeaveLiveRoom();
                  }}
                  onLogEvent={handleLogEvent}
                  registerGamepadActions={registerGamepadActions}
                />
              </Suspense>
            </ErrorBoundary>
          </div>
        )}
        {visitedTables.truco && (
          <div className={mode === 'truco' ? '' : 'hidden'} aria-hidden={route !== 'table' || mode !== 'truco'}>
            <ErrorBoundary variant="panel" label="Truco" resetKey={mode}>
              <Suspense fallback={<TableLoadingFallback label="Truco" />}>
                <TrucoTable
                  isActive={route === 'table' && mode === 'truco'}
                  tableTheme={effectiveTableTheme}
                  cardEdition={effectiveDeckForTable === 'tarija' ? 'tarija' : 'spanish'}
                  activeCardBack={effectiveCardBack}
                  confirmToPlay={prefs.confirmToPlay}
                  deckBackOpen={deckBackOpen}
                  onOpenDeckBackSwitcher={handleOpenDeckBackSwitcher}
                  resetDealSignal={trucoResetNonce}
                  onHandInProgressChange={setActiveHandInProgress}
                  parlorIdentity={parlorIdentity}
                  liveRoomCode={liveTrucoRoomCode}
                  liveRoom={liveTrucoRoom}
                  liveSeatDocs={liveTrucoSeatDocs}
                  liveSyncError={liveTrucoRoomError}
                  onOpenLiveLobby={() => setLiveTrucoModalOpen(true)}
                  onLeaveLiveRoom={() => {
                    void handleLeaveLiveTrucoRoom();
                  }}
                  onOpenSpanishDeck={() => navigateToTable('cards')}
                  onLogEvent={handleLogEvent}
                  registerGamepadActions={registerGamepadActions}
                />
              </Suspense>
            </ErrorBoundary>
          </div>
        )}
        {visitedTables.dominoes && (
          <div className={mode === 'dominoes' ? '' : 'hidden'} aria-hidden={route !== 'table' || mode !== 'dominoes'}>
            <ErrorBoundary variant="panel" label="Domino Table" resetKey={mode}>
              <Suspense fallback={<TableLoadingFallback label="Domino Table" />}>
                <DominoTable
                  isActive={route === 'table' && mode === 'dominoes'}
                  tableTheme={effectiveTableTheme}
                  parlorIdentity={parlorIdentity}
                  liveDominoRoomCode={liveDominoRoomCode}
                  liveDominoRoom={liveDominoRoom}
                  liveDominoSeatDocs={liveDominoSeatDocs}
                  liveDominoBoneyard={liveDominoBoneyard}
                  liveDominoSyncError={liveDominoRoomError}
                  requestedScoringMode={dominoModeRequest}
                  onScoringModeChange={setActiveDominoMode}
                  onRetryLiveDominoSync={() => setLiveDominoReconnectNonce((n) => n + 1)}
                  onOpenLiveDominoLobby={() => setLiveDominoModalOpen(true)}
                  onLeaveLiveDominoRoom={() => {
                    void handleLeaveLiveDominoRoom();
                  }}
                  onLogEvent={handleLogEvent}
                  registerGamepadActions={registerGamepadActions}
                />
              </Suspense>
            </ErrorBoundary>
          </div>
        )}
        {visitedTables.dice && (
          <div className={mode === 'dice' ? '' : 'hidden'} aria-hidden={route !== 'table' || mode !== 'dice'}>
            <ErrorBoundary variant="panel" label="Dice Tray" resetKey={mode}>
              <Suspense fallback={<TableLoadingFallback label="Dice Tray" />}>
                <DiceTray
                  isActive={route === 'table' && mode === 'dice'}
                  tableTheme={effectiveTableTheme}
                  activeDeckType={publicActiveDeckType}
                  syncedMaterialPreset={diceMaterial}
                  onMaterialPresetChange={setDiceMaterial}
                  requestedTrayMode={diceModeRequest}
                  onTrayModeChange={setActiveDiceMode}
                  gamepadFrameRef={gamepadFrameRef}
                  controllerName={controllerName}
                  onOpenControls={() => {
                    setHistoryOpen(false);
                    setMenuOpen(false);
                    setControlsOpen(true);
                  }}
                  onLogEvent={handleLogEvent}
                  registerGamepadActions={registerGamepadActions}
                />
              </Suspense>
            </ErrorBoundary>
          </div>
        )}
      </main>
      </TableContextMenuProvider>

      {/* Quiet Accessible Footer with Keyboard Guide & Pressmark */}
      <footer className="relative z-10 mx-auto max-w-[1560px] border-t border-[#FAF7F0]/10 px-3 py-4 sm:px-6 xl:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#DCE6E0]">
          <span>
            {mode === 'dominoes'
              ? 'Keyboard: ← / → select bone · Enter play · Q / E rotate · F flip · U stand · Space topple or draw · R reset'
              : mode === 'dice'
                ? 'Keyboard: Hold Space or Enter shake & cast · 1–5 hold (Yacht) · Tab + Enter hold die · R reroll · ↑ / ↓ cup energy'
                : mode === 'golf'
                  ? 'Keyboard: S draw stock · D take discard · 1–9 or Arrows + Enter grid slot · X discard · P pass · L scorecard · N next hole'
                  : 'Keyboard: ← / → part · Q / E (J / L) thumbs · S / ↓ both · Shift fine · Space bridge · Enter draw · F flip · R reset'}
          </span>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setHistoryOpen(false);
                setMenuOpen(false);
                setControlsOpen(true);
              }}
              className="rr-link text-xs font-medium whitespace-nowrap"
            >
              Controller &amp; Accessibility Guide
            </button>
            <span aria-hidden="true" className="text-[#C89B54]/40">·</span>
            <FooterImprint onOpenPrivacy={navigateToPrivacy} />
          </div>
        </div>
      </footer>

      {/* Overlays */}
      <ParlorMenuDrawer
        open={menuOpen}
        mode={mode}
        activeDominoMode={activeDominoMode}
        activeDiceMode={activeDiceMode}
        activeModeMeta={activeModeSummary}
        activeSurfaceLabel={activeTheme.label}
        historyCount={history.length}
        notesCount={notesCount}
        chapbookCount={chapbookCount}
        controllerName={controllerName}
        tableTheme={effectiveTableTheme}
        matchDeckTheme={prefs.matchDeckTheme}
        cardBack={effectiveCardBack}
        matchDeckCardBack={prefs.matchDeckCardBack}
        soundEnabled={prefs.soundEnabled}
        soundVolume={prefs.soundVolume}
        hapticsEnabled={prefs.hapticsEnabled}
        hapticIntensity={prefs.hapticIntensity}
        embossedBraille={prefs.embossedBraille}
        tarotReversals={prefs.tarotReversals}
        reducedMotion={prefs.reducedMotion}
        confirmToPlay={prefs.confirmToPlay}
        contrastMode={prefs.contrastMode}
        isTarotActive={mode === 'cards' && isTarotDeck(activeDeckType)}
        onSelectTable={handleSelectMenuTable}
        onSelectGame={handleSelectMenuGame}
        onOpenFoyer={navigateToFoyer}
        onOpenGallery={navigateToGallery}
        onOpenTodayBroadside={openTodayBroadside}
        onOpenHistory={() => {
          setMenuOpen(false);
          setControlsOpen(false);
          setHistoryOpen(true);
        }}
        onOpenNotes={() => {
          setMenuOpen(false);
          setHistoryOpen(false);
          setControlsOpen(false);
          parlorDrawersRef.current.openNotes();
        }}
        onOpenChapbook={() => {
          setMenuOpen(false);
          setHistoryOpen(false);
          setControlsOpen(false);
          parlorDrawersRef.current.openChapbook();
        }}
        onOpenControls={() => {
          setMenuOpen(false);
          setHistoryOpen(false);
          setControlsOpen(true);
        }}
        parlorIdentity={parlorIdentity}
        onOpenAccount={() => {
          setMenuOpen(false);
          setHistoryOpen(false);
          setControlsOpen(false);
          setLiveModalTab('account');
          setLiveModalOpen(true);
        }}
        onOpenPrivacy={navigateToPrivacy}
        onSelectTableTheme={(theme) =>
          setPrefs((p) => ({ ...p, tableTheme: theme, matchDeckTheme: false }))
        }
        recommendedTableTheme={hasCardDeckContext ? recommendedSurfaceForTable : undefined}
        activeDeckLabel={hasCardDeckContext ? effectiveDeckLabel : undefined}
        onMatchDeckSurface={hasCardDeckContext ? handleMatchDeckSurface : undefined}
        onToggleMatchDeckTheme={() =>
          setPrefs((p) => ({
            ...p,
            matchDeckTheme: !p.matchDeckTheme,
            tableTheme: p.matchDeckTheme ? effectiveTableTheme : p.tableTheme,
          }))
        }
        onOpenDeckBackSwitcher={handleOpenDeckBackSwitcher}
        onSelectCardBack={(back) =>
          setPrefs((p) => ({
            ...p,
            ...resolveManualBackSelectionState(back, effectiveDeckForTable),
          }))
        }
        onToggleMatchDeckCardBack={() =>
          setPrefs((p) => ({
            ...p,
            matchDeckCardBack: !p.matchDeckCardBack,
            cardBack: p.matchDeckCardBack ? effectiveCardBack : p.cardBack,
          }))
        }
        onToggleSound={() => setPrefs((p) => ({ ...p, soundEnabled: !p.soundEnabled }))}
        onSoundVolumeChange={(v) => setPrefs((p) => ({ ...p, soundVolume: v }))}
        onToggleHaptics={() => setPrefs((p) => ({ ...p, hapticsEnabled: !p.hapticsEnabled }))}
        onHapticIntensityChange={(v) => setPrefs((p) => ({ ...p, hapticIntensity: v }))}
        onToggleEmbossedBraille={() =>
          setPrefs((p) => ({ ...p, embossedBraille: !p.embossedBraille }))
        }
        onToggleTarotReversals={() => setPrefs((p) => ({ ...p, tarotReversals: !p.tarotReversals }))}
        onToggleReducedMotion={() =>
          setPrefs((p) => ({ ...p, reducedMotion: !p.reducedMotion }))
        }
        onToggleConfirmToPlay={() =>
          setPrefs((p) => ({ ...p, confirmToPlay: !p.confirmToPlay }))
        }
        onToggleContrastMode={() =>
          setPrefs((p) => ({
            ...p,
            contrastMode: p.contrastMode === 'high' ? 'standard' : 'high',
          }))
        }
        onClose={() => setMenuOpen(false)}
      />

      <DeckBackSwitcherDrawer
        open={deckBackOpen}
        initialTab={deckBackInitialTab}
        tableContext={
          (mode === 'euchre'
            ? 'euchre'
            : mode === 'truco'
              ? 'truco'
              : mode === 'golf'
                ? 'golf'
                : cardTableMode === 'examine'
                  ? 'freestyle'
                  : 'cards') as TableDeckContext
        }
        activeDeckType={effectiveDeckForTable}
        cardBack={effectiveCardBack}
        matchDeckCardBack={prefs.matchDeckCardBack}
        tableTheme={effectiveTableTheme}
        handInProgress={mode === 'cards' ? false : activeHandInProgress}
        isLiveLocked={
          (mode === 'euchre' && Boolean(liveRoomCode)) ||
          (mode === 'truco' && Boolean(liveTrucoRoomCode)) ||
          (mode === 'golf' && Boolean(liveGolfRoomCode))
        }
        onSelectDeck={handleSelectDeckFromSwitcher}
        onSelectCardBack={(back) =>
          setPrefs((p) => ({
            ...p,
            ...resolveManualBackSelectionState(back, effectiveDeckForTable),
          }))
        }
        onToggleMatchDeckCardBack={() =>
          setPrefs((p) => ({
            ...p,
            matchDeckCardBack: !p.matchDeckCardBack,
            cardBack: p.matchDeckCardBack ? effectiveCardBack : p.cardBack,
          }))
        }
        onClose={() => setDeckBackOpen(false)}
      />

      <HistoryDrawer
        open={historyOpen}
        entries={history}
        onClose={() => setHistoryOpen(false)}
        onClear={() => setHistory([])}
      />
      </div>
      </EmbossedBrailleProvider>
      </CardBackPreferenceProvider>

      {liveModalOpen && (
        <ErrorBoundary
          variant="modal"
          label={liveModalTab === 'account' ? 'Account' : 'Live Euchre'}
          resetKey={`${liveModalOpen}-${liveModalTab}`}
          onDismiss={() => setLiveModalOpen(false)}
        >
          <Suspense fallback={null}>
            <LiveEuchreModal
              open={liveModalOpen}
              initialTab={liveModalTab}
              identity={parlorIdentity}
              activeRoom={liveRoom}
              initialInviteCode={pendingInviteCode}
              defaultStickTheDealer={true}
              skipFoyerOnReturn={skipFoyerOnReturn}
              onToggleSkipFoyer={toggleSkipFoyer}
              onEnterRoom={handleEnterLiveRoom}
              onLeaveRoom={() => {
                saveActiveRoomCode(ACTIVE_EUCHRE_ROOM_KEY, null);
                setLiveRoomCode(null);
                setLiveRoom(null);
                setLiveSeatDocs({});
                if (window.location.hash.startsWith('#/euchre/')) {
                  window.location.hash = '#/euchre';
                }
              }}
              onClearInviteCode={() => setPendingInviteCode(null)}
              onClose={() => setLiveModalOpen(false)}
            />
          </Suspense>
        </ErrorBoundary>
      )}

      {liveTrucoModalOpen && (
        <ErrorBoundary
          variant="modal"
          label="Live Truco"
          resetKey={liveTrucoModalOpen}
          onDismiss={() => setLiveTrucoModalOpen(false)}
        >
          <Suspense fallback={null}>
            <LiveTrucoModal
              open={liveTrucoModalOpen}
              identity={parlorIdentity}
              activeRoom={liveTrucoRoom}
              initialInviteCode={pendingTrucoInviteCode}
              onEnterRoom={handleEnterLiveTrucoRoom}
              onLeaveRoom={() => {
                saveActiveRoomCode(ACTIVE_TRUCO_ROOM_KEY, null);
                setLiveTrucoRoomCode(null);
                setLiveTrucoRoom(null);
                setLiveTrucoSeatDocs({});
                if (window.location.hash.startsWith('#/truco/')) {
                  window.location.hash = '#/truco';
                }
              }}
              onClearInviteCode={() => setPendingTrucoInviteCode(null)}
              onClose={() => setLiveTrucoModalOpen(false)}
            />
          </Suspense>
        </ErrorBoundary>
      )}

      {liveGolfModalOpen && (
        <ErrorBoundary
          variant="modal"
          label="Live Golf"
          resetKey={liveGolfModalOpen}
          onDismiss={() => setLiveGolfModalOpen(false)}
        >
          <Suspense fallback={null}>
            <LiveGolfModal
              open={liveGolfModalOpen}
              identity={parlorIdentity}
              activeRoom={liveGolfRoom}
              initialInviteCode={pendingGolfInviteCode}
              onEnterRoom={handleEnterLiveGolfRoom}
              onLeaveRoom={() => {
                saveActiveRoomCode(ACTIVE_GOLF_ROOM_KEY, null);
                setLiveGolfRoomCode(null);
                setLiveGolfRoom(null);
                setLiveGolfPrivatePlayer(null);
                setLiveGolfPrivateShoe(null);
                setLiveGolfPendingActions([]);
                if (window.location.hash.startsWith('#/golf/')) {
                  window.location.hash = '#/golf';
                }
              }}
              onClearInviteCode={() => setPendingGolfInviteCode(null)}
              onClose={() => setLiveGolfModalOpen(false)}
            />
          </Suspense>
        </ErrorBoundary>
      )}

      {liveDominoModalOpen && (
        <ErrorBoundary
          variant="modal"
          label="Live Dominoes"
          resetKey={liveDominoModalOpen}
          onDismiss={() => setLiveDominoModalOpen(false)}
        >
          <Suspense fallback={null}>
            <LiveDominoModal
              open={liveDominoModalOpen}
              authReady={parlorAuthReady}
              identity={parlorIdentity}
              activeRoom={liveDominoRoom}
              initialInviteCode={pendingDominoInviteCode}
              defaultSetId="double-12"
              onEnterRoom={handleEnterLiveDominoRoom}
              onLeaveRoom={() => {
                saveActiveRoomCode(ACTIVE_DOMINO_ROOM_KEY, null);
                setLiveDominoRoomCode(null);
                setLiveDominoRoom(null);
                setLiveDominoSeatDocs({});
                setLiveDominoBoneyard([]);
                if (window.location.hash.startsWith('#/dominoes/')) {
                  window.location.hash = '#/dominoes';
                }
              }}
              onOpenAccount={() => {
                setLiveModalTab('account');
                setLiveModalOpen(true);
              }}
              onClearInviteCode={() => setPendingDominoInviteCode(null)}
              onClose={() => setLiveDominoModalOpen(false)}
            />
          </Suspense>
        </ErrorBoundary>
      )}

      <ControlsGuideModal
        open={controlsOpen}
        controllerName={controllerName}
        controllers={controllers}
        hasReceivedInput={hasReceivedInput}
        onSelectController={selectController}
        onClose={() => setControlsOpen(false)}
      />

      {dailyBroadsideOpen && (
        <ErrorBoundary
          variant="modal"
          label="Daily Broadside"
          resetKey={dailyBroadsideOpen}
          onDismiss={() => setDailyBroadsideOpen(false)}
        >
          <Suspense fallback={null}>
            <StandaloneDailyBroadside
              open={dailyBroadsideOpen}
              parlorUid={parlorIdentity?.uid ?? null}
              tableTheme={effectiveTableTheme}
              onChapbookChange={setChapbookCount}
              onOpenArchive={() => {
                setDailyBroadsideOpen(false);
                navigateToGallery();
              }}
              onClose={() => {
                setDailyBroadsideOpen(false);
                if (window.location.hash === '#/broadside') {
                  window.location.hash = route === 'table' ? `#/${mode}` : '#/foyer';
                }
              }}
            />
          </Suspense>
        </ErrorBoundary>
      )}
    </div>
  );
}
