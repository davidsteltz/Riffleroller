import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { CardTable } from './components/CardTable';
import { DiceTray } from './components/DiceTray';
import { DominoTable } from './components/DominoTable';
import { EuchreTable } from './components/EuchreTable';
import {
  CARD_BACK_FILIGREE,
  EUCHRE_CARD_BACK,
  SPANISH_CARD_BACK,
  TAROT_CARD_BACK,
} from './components/CardVisual';
import {
  ControlsGuideModal,
  HistoryDrawer,
  ParlorMenuDrawer,
  type HistoryEntry,
} from './components/Overlays';
import { soundEngine } from './engine/soundEngine';
import { hapticsEngine } from './engine/hapticsEngine';
import { loadHistoryEntries, saveHistoryEntries } from './engine/sessionStorage';
import type { DeckType } from './engine/decks';
import {
  TABLE_THEMES,
  isValidTableThemeId,
  resolveTableThemeForDeck,
  type TableThemeId,
} from './engine/tableThemes';
import { SurfaceTexture } from './components/SurfaceTexture';
import { RifflerollerWordmark } from './components/RifflerollerWordmark';
import { ParlorFoyer, type FoyerDestination } from './components/ParlorFoyer';
import { FoyerAtmosphere } from './components/FoyerAtmosphere';
import { FooterAlmanacDateline, FooterImprint } from './components/FooterAlmanacDateline';
import { createNavHeadroomState, stepNavHeadroom } from './engine/navHeadroom';
import { useGamepadInput, type GamepadAnalogFrame } from './hooks/useGamepadInput';
import tableFeltTexture from './assets/images/table_baize_felt_1797437003642.webp';

const TABLE_FELT_TEXTURE = tableFeltTexture;

const ArtworkGallery = lazy(() =>
  import('./components/ArtworkGallery').then((m) => ({ default: m.ArtworkGallery }))
);

function GalleryLoadingFallback() {
  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center bg-[#0D0B09] px-6 text-center text-[#E8DFCB]"
      role="status"
      aria-live="polite"
    >
      <p className="font-display italic text-2xl text-[#F4D898]">Riffleroller</p>
      <div className="my-3 h-px w-20 bg-[#C89B54]/40" aria-hidden="true" />
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#B9B0A0]">
        Opening The Woodblock Archive…
      </p>
    </div>
  );
}

type TableMode = 'cards' | 'euchre' | 'dominoes' | 'dice';

interface Preferences {
  soundEnabled: boolean;
  soundVolume: number;
  hapticsEnabled: boolean;
  hapticIntensity: number;
  tarotReversals: boolean;
  tableTheme: TableThemeId;
  matchDeckTheme: boolean;
}

const DEFAULT_PREFS: Preferences = {
  soundEnabled: true,
  soundVolume: 0.75,
  hapticsEnabled: true,
  hapticIntensity: 0.85,
  tarotReversals: true,
  tableTheme: 'emerald',
  matchDeckTheme: true,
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
    if (!raw || raw.length > 2048) return DEFAULT_PREFS;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return DEFAULT_PREFS;
    }
    const rec = parsed as Record<string, unknown>;
    const validTheme: TableThemeId = isValidTableThemeId(rec.tableTheme) ? rec.tableTheme : 'emerald';
    return {
      soundEnabled: typeof rec.soundEnabled === 'boolean' ? rec.soundEnabled : DEFAULT_PREFS.soundEnabled,
      soundVolume: clampUnit(rec.soundVolume, DEFAULT_PREFS.soundVolume, 0, 1),
      hapticsEnabled: typeof rec.hapticsEnabled === 'boolean' ? rec.hapticsEnabled : DEFAULT_PREFS.hapticsEnabled,
      hapticIntensity: clampUnit(rec.hapticIntensity, DEFAULT_PREFS.hapticIntensity, 0.1, 1),
      tarotReversals: typeof rec.tarotReversals === 'boolean' ? rec.tarotReversals : DEFAULT_PREFS.tarotReversals,
      tableTheme: validTheme,
      matchDeckTheme: typeof rec.matchDeckTheme === 'boolean' ? rec.matchDeckTheme : DEFAULT_PREFS.matchDeckTheme,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

const SKIP_FOYER_KEY = 'riffleroller-skip-foyer';
const LAST_ROOM_KEY = 'riffleroller-last-room';

type AppRoute = 'foyer' | 'table' | 'gallery';

function readSkipFoyerPref(): boolean {
  try {
    return window.localStorage.getItem(SKIP_FOYER_KEY) === '1';
  } catch {
    return false;
  }
}

function readLastRoom(): FoyerDestination | 'euchre' {
  try {
    const saved = window.localStorage.getItem(LAST_ROOM_KEY);
    if (
      saved === 'gallery' ||
      saved === 'cards' ||
      saved === 'euchre' ||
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

function resolveInitialLocation(): { route: AppRoute; mode: TableMode; focusBroadside: boolean } {
  if (typeof window === 'undefined') {
    return { route: 'foyer', mode: 'cards', focusBroadside: false };
  }
  const hash = window.location.hash;
  if (hash === '#/broadside') return { route: 'gallery', mode: 'cards', focusBroadside: true };
  if (hash === '#/gallery') return { route: 'gallery', mode: 'cards', focusBroadside: false };
  if (hash === '#/cards') return { route: 'table', mode: 'cards', focusBroadside: false };
  if (hash === '#/euchre') return { route: 'table', mode: 'euchre', focusBroadside: false };
  if (hash === '#/dominoes') return { route: 'table', mode: 'dominoes', focusBroadside: false };
  if (hash === '#/dice') return { route: 'table', mode: 'dice', focusBroadside: false };
  if (hash === '#/foyer') return { route: 'foyer', mode: 'cards', focusBroadside: false };

  if (readSkipFoyerPref()) {
    const last = readLastRoom();
    if (last === 'gallery') return { route: 'gallery', mode: 'cards', focusBroadside: false };
    return { route: 'table', mode: last, focusBroadside: false };
  }
  return { route: 'foyer', mode: 'cards', focusBroadside: false };
}

export default function App() {
  const initialLocation = resolveInitialLocation();
  const [route, setRoute] = useState<AppRoute>(initialLocation.route);
  const [mode, setMode] = useState<TableMode>(initialLocation.mode);
  const [broadsideRequestId, setBroadsideRequestId] = useState<number>(
    initialLocation.focusBroadside ? 1 : 0
  );
  const [skipFoyerOnReturn, setSkipFoyerOnReturn] = useState<boolean>(readSkipFoyerPref);
  const [activeDeckType, setActiveDeckType] = useState<DeckType>('standard');
  const [prefs, setPrefs] = useState<Preferences>(loadPreferences);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [controlsOpen, setControlsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [navVisible, setNavVisible] = useState(true);
  const [history, setHistory] = useState<HistoryEntry[]>(() => loadHistoryEntries());
  const [notesCount, setNotesCount] = useState<number>(() =>
    readStoredArrayCount('riffleroller-ledger-notes-v1')
  );
  const [chapbookCount, setChapbookCount] = useState<number>(() =>
    readStoredArrayCount('riffleroller_chapbook_v1')
  );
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

  const rememberRoom = useCallback((room: FoyerDestination | 'euchre') => {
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

  const navigateToFoyer = useCallback(() => {
    if (window.location.hash !== '#/foyer') {
      window.location.hash = '#/foyer';
    }
    setMenuOpen(false);
    setHistoryOpen(false);
    setControlsOpen(false);
    setRoute('foyer');
    setNavVisible(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const navigateToGallery = useCallback(() => {
    if (window.location.hash !== '#/gallery') {
      window.location.hash = '#/gallery';
    }
    rememberRoom('gallery');
    setMenuOpen(false);
    setHistoryOpen(false);
    setControlsOpen(false);
    setBroadsideRequestId(0);
    setRoute('gallery');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [rememberRoom]);

  const navigateToDailyBroadside = useCallback(() => {
    if (window.location.hash !== '#/broadside') {
      window.location.hash = '#/broadside';
    }
    rememberRoom('gallery');
    setMenuOpen(false);
    setHistoryOpen(false);
    setControlsOpen(false);
    setRoute('gallery');
    setBroadsideRequestId((n) => n + 1);
  }, [rememberRoom]);

  const navigateToTable = useCallback(
    (targetMode?: TableMode) => {
      const resolvedMode = targetMode ?? mode;
      const targetHash =
        resolvedMode === 'dice'
          ? '#/dice'
          : resolvedMode === 'dominoes'
            ? '#/dominoes'
            : resolvedMode === 'euchre'
              ? '#/euchre'
              : '#/cards';
      if (window.location.hash !== targetHash) {
        window.location.hash = targetHash;
      }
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
    [mode, rememberRoom]
  );

  const handleEnterFromFoyer = useCallback(
    (room: FoyerDestination) => {
      if (room === 'gallery') {
        navigateToGallery();
      } else {
        navigateToTable(room);
      }
    },
    [navigateToGallery, navigateToTable]
  );

  useEffect(() => {
    const syncRoute = () => {
      const hash = window.location.hash;
      if (hash === '#/broadside') {
        setMenuOpen(false);
        setHistoryOpen(false);
        setControlsOpen(false);
        setRoute('gallery');
        setBroadsideRequestId((n) => n + 1);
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
      } else if (hash === '#/euchre') {
        setMode('euchre');
        setRoute('table');
        setNavVisible(true);
      } else if (hash === '#/cards') {
        setMode('cards');
        setRoute('table');
        setNavVisible(true);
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
      route === 'gallery'
        ? 'The Woodblock Archive — Riffleroller'
        : route === 'table' && mode === 'euchre'
          ? 'Euchre Parlor Table — Riffleroller'
          : route === 'table' && mode === 'dominoes'
            ? 'Domino Table — Riffleroller'
            : 'Riffleroller — The art of chance.';
  }, [mode, route]);

  const headroomRef = useRef(createNavHeadroomState(0));
  const navPinned = menuOpen || historyOpen || controlsOpen;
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

  // Sync audio & haptics engine preferences and persist in localStorage
  useEffect(() => {
    soundEngine.configure(prefs.soundEnabled, prefs.soundVolume);
    hapticsEngine.configure(prefs.hapticsEnabled, prefs.hapticIntensity);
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
          const order: TableMode[] = ['cards', 'euchre', 'dominoes', 'dice'];
          const idx = order.indexOf(modeRef.current);
          navigateToTable(order[(idx - 1 + order.length) % order.length]);
        } else if (routeRef.current === 'foyer') {
          activeGamepadActionsRef.current.dpadLeft?.();
        }
      },
      onNextTab: () => {
        if (routeRef.current === 'table') {
          const order: TableMode[] = ['cards', 'euchre', 'dominoes', 'dice'];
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

  const effectiveTableTheme = resolveTableThemeForDeck(
    mode === 'euchre' ? 'euchre' : activeDeckType,
    prefs.tableTheme,
    prefs.matchDeckTheme
  );
  const activeTheme = TABLE_THEMES[effectiveTableTheme];

  useEffect(() => {
    soundEngine.setSurface(activeTheme.material);
  }, [activeTheme.material]);

  // Sync mobile browser chrome tint to the active room (Foyer, Archive obsidian, or table surface)
  useEffect(() => {
    const color =
      route === 'gallery'
        ? '#0D0B09'
        : route === 'foyer'
          ? '#081510'
          : activeTheme.pageBg;
    let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'theme-color';
      document.head.appendChild(meta);
    }
    meta.content = color;
  }, [route, activeTheme.pageBg]);

  // Quietly warm all 4 deck backs during browser idle so deck switches feel instant
  useEffect(() => {
    const backs = [CARD_BACK_FILIGREE, SPANISH_CARD_BACK, TAROT_CARD_BACK, EUCHRE_CARD_BACK];
    const warm = () => {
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
            : route === 'foyer'
              ? '#081510'
              : activeTheme.pageBg,
      }}
    >
      {/* Persistent lamplit parlor smoke & shimmering gilt dust motes across every room */}
      <FoyerAtmosphere room={route} />

      {route === 'foyer' && (
        <ParlorFoyer
          skipFoyerOnReturn={skipFoyerOnReturn}
          onToggleSkipFoyer={toggleSkipFoyer}
          onEnterRoom={handleEnterFromFoyer}
          onOpenTodayBroadside={navigateToDailyBroadside}
          onOpenControls={() => setControlsOpen(true)}
          controlsOpen={controlsOpen}
          controllerName={controllerName}
          gamepadFrameRef={gamepadFrameRef}
          registerGamepadActions={registerGamepadActions}
        />
      )}
      {route === 'gallery' && (
        <Suspense fallback={<GalleryLoadingFallback />}>
          <ArtworkGallery
            onBackToTable={() => navigateToTable()}
            onReturnToFoyer={navigateToFoyer}
            focusBroadsideSignal={broadsideRequestId}
          />
        </Suspense>
      )}
      <div className={route !== 'table' ? 'hidden' : ''}>
      {/* Luxury Switchable Parlor Tabletop Backdrop (Macro photo + Native-DPI 4K/Retina micro-texture) */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        {!feltError && (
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
        <div className="mx-auto flex max-w-[1380px] items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
          <a
            href="#/foyer"
            onClick={(e) => {
              e.preventDefault();
              navigateToFoyer();
            }}
            className="inline-flex items-center shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54]"
            aria-label="Riffleroller — return to foyer"
          >
            <RifflerollerWordmark variant="table" />
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7"
          >
            <button
              type="button"
              onClick={() => navigateToTable('cards')}
              aria-current={mode === 'cards' ? 'page' : undefined}
              data-active={mode === 'cards' ? 'true' : 'false'}
              className="rr-nav-link"
            >
              Cards
            </button>
            <button
              type="button"
              onClick={() => navigateToTable('euchre')}
              aria-current={mode === 'euchre' ? 'page' : undefined}
              data-active={mode === 'euchre' ? 'true' : 'false'}
              className="rr-nav-link"
            >
              Euchre
            </button>
            <button
              type="button"
              onClick={() => navigateToTable('dominoes')}
              aria-current={mode === 'dominoes' ? 'page' : undefined}
              data-active={mode === 'dominoes' ? 'true' : 'false'}
              className="rr-nav-link"
            >
              Dominoes
            </button>
            <button
              type="button"
              onClick={() => navigateToTable('dice')}
              aria-current={mode === 'dice' ? 'page' : undefined}
              data-active={mode === 'dice' ? 'true' : 'false'}
              className="rr-nav-link"
            >
              Dice
            </button>
            <a
              href="#/gallery"
              onClick={(e) => {
                e.preventDefault();
                navigateToGallery();
              }}
              data-testid="nav-gallery-link"
              className="rr-nav-link"
            >
              Gallery
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigateToTable(mode === 'dominoes' ? 'cards' : 'dominoes')}
              className="md:hidden rr-link text-xs font-medium tracking-[0.04em] whitespace-nowrap shrink-0"
            >
              {mode === 'dominoes' ? 'Cards' : 'Dominoes'}
            </button>
            <a
              href="#/gallery"
              onClick={(e) => {
                e.preventDefault();
                navigateToGallery();
              }}
              className="md:hidden rr-link text-xs font-medium tracking-[0.04em] whitespace-nowrap shrink-0"
            >
              Gallery
            </a>

            <button
              type="button"
              onClick={() => {
                setHistoryOpen(false);
                setControlsOpen(false);
                setMenuOpen((open) => !open);
              }}
              aria-expanded={menuOpen}
              aria-controls="parlor-menu-drawer"
              aria-label={menuOpen ? 'Close navigation and table settings menu' : 'Open navigation and table settings menu'}
              className={`rr-btn-secondary min-h-[40px] min-w-[40px] px-3 sm:px-3.5 py-1.5 text-xs sm:text-sm shrink-0 ${
                menuOpen ? '!border-[#D4AB60] !bg-[#C89B54]/20 !text-[#FAF7F0]' : ''
              }`}
            >
              {menuOpen ? (
                <X className="h-4 w-4 text-[#E6C580]" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4 text-[#E6C580]" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">Menu</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Tabletop Workspace — all tables stay mounted so switching views preserves state */}
      <main id="tabletop" tabIndex={-1} className="relative z-10 mx-auto max-w-[1380px] px-3 py-3 sm:px-6 sm:py-4 focus:outline-none">
        <div className={mode === 'cards' ? '' : 'hidden'} aria-hidden={route !== 'table' || mode !== 'cards'}>
          <CardTable
            isActive={route === 'table' && mode === 'cards'}
            tableTheme={effectiveTableTheme}
            tarotReversals={prefs.tarotReversals}
            gamepadFrameRef={gamepadFrameRef}
            controllerName={controllerName}
            onDeckTypeChange={setActiveDeckType}
            onOpenEuchre={() => navigateToTable('euchre')}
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
        </div>
        <div className={mode === 'euchre' ? '' : 'hidden'} aria-hidden={route !== 'table' || mode !== 'euchre'}>
          <EuchreTable
            isActive={route === 'table' && mode === 'euchre'}
            tableTheme={effectiveTableTheme}
            onLogEvent={handleLogEvent}
            registerGamepadActions={registerGamepadActions}
          />
        </div>
        <div className={mode === 'dominoes' ? '' : 'hidden'} aria-hidden={route !== 'table' || mode !== 'dominoes'}>
          <DominoTable
            isActive={route === 'table' && mode === 'dominoes'}
            tableTheme={effectiveTableTheme}
            onLogEvent={handleLogEvent}
            registerGamepadActions={registerGamepadActions}
          />
        </div>
        <div className={mode === 'dice' ? '' : 'hidden'} aria-hidden={route !== 'table' || mode !== 'dice'}>
          <DiceTray
            isActive={route === 'table' && mode === 'dice'}
            tableTheme={effectiveTableTheme}
            activeDeckType={activeDeckType}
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
        </div>
      </main>

      {/* Quiet Accessible Footer with Mobile Input Guide link & Almanac Dateline */}
      <footer className="relative z-10 mx-auto max-w-[1380px] border-t border-[#FAF7F0]/10 px-3 py-4 sm:px-6">
        <div className="flex flex-col gap-2.5">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#DCE6E0]">
            <span>Keyboard: ← / → part · Q / E (J / L) thumbs · S / ↓ both · Shift fine · Space bridge · Enter draw or roll · F flip · R reset</span>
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
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#FAF7F0]/[0.07] pt-2.5">
            <FooterAlmanacDateline
              onOpenTodayBroadside={navigateToDailyBroadside}
              className="justify-start"
            />
            <FooterImprint />
          </div>
        </div>
      </footer>

      {/* Overlays */}
      <ParlorMenuDrawer
        open={menuOpen}
        mode={mode}
        historyCount={history.length}
        notesCount={notesCount}
        chapbookCount={chapbookCount}
        controllerName={controllerName}
        tableTheme={effectiveTableTheme}
        matchDeckTheme={prefs.matchDeckTheme}
        soundEnabled={prefs.soundEnabled}
        soundVolume={prefs.soundVolume}
        hapticsEnabled={prefs.hapticsEnabled}
        hapticIntensity={prefs.hapticIntensity}
        tarotReversals={prefs.tarotReversals}
        onSelectMode={(nextMode) => navigateToTable(nextMode)}
        onOpenFoyer={navigateToFoyer}
        onOpenGallery={navigateToGallery}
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
        onSelectTableTheme={(theme) =>
          setPrefs((p) => ({ ...p, tableTheme: theme, matchDeckTheme: false }))
        }
        onToggleMatchDeckTheme={() =>
          setPrefs((p) => ({
            ...p,
            matchDeckTheme: !p.matchDeckTheme,
            tableTheme: p.matchDeckTheme ? effectiveTableTheme : p.tableTheme,
          }))
        }
        onToggleSound={() => setPrefs((p) => ({ ...p, soundEnabled: !p.soundEnabled }))}
        onSoundVolumeChange={(v) => setPrefs((p) => ({ ...p, soundVolume: v }))}
        onToggleHaptics={() => setPrefs((p) => ({ ...p, hapticsEnabled: !p.hapticsEnabled }))}
        onHapticIntensityChange={(v) => setPrefs((p) => ({ ...p, hapticIntensity: v }))}
        onToggleTarotReversals={() => setPrefs((p) => ({ ...p, tarotReversals: !p.tarotReversals }))}
        onClose={() => setMenuOpen(false)}
      />

      <HistoryDrawer
        open={historyOpen}
        entries={history}
        onClose={() => setHistoryOpen(false)}
        onClear={() => setHistory([])}
      />
      </div>

      <ControlsGuideModal
        open={controlsOpen}
        controllerName={controllerName}
        controllers={controllers}
        hasReceivedInput={hasReceivedInput}
        onSelectController={selectController}
        onClose={() => setControlsOpen(false)}
      />
    </div>
  );
}
