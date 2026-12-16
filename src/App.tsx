import { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { CardTable } from './components/CardTable';
import { DiceTray } from './components/DiceTray';
import {
  AudioSettingsPopover,
  ControlsGuideModal,
  HistoryDrawer,
  type HistoryEntry,
} from './components/Overlays';
import { soundEngine } from './engine/soundEngine';
import { hapticsEngine } from './engine/hapticsEngine';
import { TABLE_THEMES, type TableThemeId } from './engine/tableThemes';
import { SurfaceTexture } from './components/SurfaceTexture';
import { useGamepadInput, type GamepadAnalogFrame } from './hooks/useGamepadInput';
import tableFeltTexture from './assets/images/table_baize_felt_1797437003642.jpg';

const TABLE_FELT_TEXTURE = tableFeltTexture;

type TableMode = 'cards' | 'dice';

interface Preferences {
  soundEnabled: boolean;
  soundVolume: number;
  hapticsEnabled: boolean;
  hapticIntensity: number;
  tarotReversals: boolean;
  tableTheme: TableThemeId;
}

const DEFAULT_PREFS: Preferences = {
  soundEnabled: true,
  soundVolume: 0.75,
  hapticsEnabled: true,
  hapticIntensity: 0.85,
  tarotReversals: true,
  tableTheme: 'emerald',
};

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
    const validTheme: TableThemeId =
      rec.tableTheme === 'midnight' || rec.tableTheme === 'leather' ? rec.tableTheme : 'emerald';
    return {
      soundEnabled: typeof rec.soundEnabled === 'boolean' ? rec.soundEnabled : DEFAULT_PREFS.soundEnabled,
      soundVolume: clampUnit(rec.soundVolume, DEFAULT_PREFS.soundVolume, 0, 1),
      hapticsEnabled: typeof rec.hapticsEnabled === 'boolean' ? rec.hapticsEnabled : DEFAULT_PREFS.hapticsEnabled,
      hapticIntensity: clampUnit(rec.hapticIntensity, DEFAULT_PREFS.hapticIntensity, 0.1, 1),
      tarotReversals: typeof rec.tarotReversals === 'boolean' ? rec.tarotReversals : DEFAULT_PREFS.tarotReversals,
      tableTheme: validTheme,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export default function App() {
  const [mode, setMode] = useState<TableMode>('cards');
  const [prefs, setPrefs] = useState<Preferences>(loadPreferences);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [controlsOpen, setControlsOpen] = useState(false);
  const [audioOpen, setAudioOpen] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [feltError, setFeltError] = useState(false);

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
      onPrevTab: () => setMode('cards'),
      onNextTab: () => setMode('dice'),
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

  const activeTheme = TABLE_THEMES[prefs.tableTheme];

  return (
    <div
      className="relative min-h-screen text-[#F5F1E6] transition-colors duration-300"
      style={{ backgroundColor: activeTheme.pageBg }}
    >
      {/* Luxury Switchable Parlor Tabletop Backdrop (Macro photo + Native-DPI 4K/Retina micro-texture) */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        {!feltError && (
          <img
            src={TABLE_FELT_TEXTURE}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setFeltError(true)}
            className={`h-full w-full scale-[1.02] object-cover blur-[0.8px] transition-all duration-500 ${activeTheme.feltOpacityClass}`}
          />
        )}
        <SurfaceTexture theme={prefs.tableTheme} variant="backdrop" />
        <div
          className="absolute inset-0 transition-all duration-500"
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

      {/* Strict 3-Zone Top Bar Contract */}
      <header
        className="sticky top-0 z-40 border-b border-[#C89B54]/20 backdrop-blur-md transition-colors duration-300"
        style={{ backgroundColor: activeTheme.headerBg }}
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 sm:gap-8 px-3 sm:px-6">
          {/* Zone 1: Single-element brand wordmark */}
          <a
            href="#tabletop"
            onClick={(e) => {
              e.preventDefault();
              setMode('cards');
              setHistoryOpen(false);
              setControlsOpen(false);
              setAudioOpen(false);
            }}
            className="font-display wordmark-display text-base sm:text-xl font-semibold text-[#FAF7F0] whitespace-nowrap shrink-0 py-2"
          >
            Riffleroller
          </a>

          {/* Zone 2: 4 concise single-line navigation links */}
          <nav aria-label="Primary" className="flex items-center gap-1 sm:gap-7 text-xs sm:text-sm font-medium">
            <button
              type="button"
              onClick={() => {
                setMode('cards');
                setHistoryOpen(false);
                setControlsOpen(false);
                setAudioOpen(false);
              }}
              aria-current={mode === 'cards' ? 'page' : undefined}
              className={`cursor-pointer min-h-[40px] px-2 sm:px-0.5 inline-flex items-center transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                mode === 'cards'
                  ? 'border-[#C89B54] text-[#FAF7F0]'
                  : 'border-transparent text-[#B5C4BD] hover:text-[#FAF7F0]'
              }`}
            >
              <span className="sm:hidden">Cards</span>
              <span className="hidden sm:inline">Card Table</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('dice');
                setHistoryOpen(false);
                setControlsOpen(false);
                setAudioOpen(false);
              }}
              aria-current={mode === 'dice' ? 'page' : undefined}
              className={`cursor-pointer min-h-[40px] px-2 sm:px-0.5 inline-flex items-center transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                mode === 'dice'
                  ? 'border-[#C89B54] text-[#FAF7F0]'
                  : 'border-transparent text-[#B5C4BD] hover:text-[#FAF7F0]'
              }`}
            >
              <span className="sm:hidden">Dice</span>
              <span className="hidden sm:inline">Dice Tray</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setControlsOpen(false);
                setAudioOpen(false);
                setHistoryOpen((open) => !open);
              }}
              aria-expanded={historyOpen}
              className={`cursor-pointer min-h-[40px] px-2 sm:px-0.5 inline-flex items-center border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                historyOpen
                  ? 'border-[#C89B54] text-[#FAF7F0]'
                  : 'border-transparent text-[#B5C4BD] hover:text-[#FAF7F0]'
              }`}
            >
              <span className="sm:hidden">Log</span>
              <span className="hidden sm:inline">Table Log</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setHistoryOpen(false);
                setAudioOpen(false);
                setControlsOpen((open) => !open);
              }}
              aria-expanded={controlsOpen}
              className={`hidden sm:inline-flex cursor-pointer min-h-[40px] px-0.5 items-center border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                controlsOpen
                  ? 'border-[#C89B54] text-[#FAF7F0]'
                  : 'border-transparent text-[#B5C4BD] hover:text-[#FAF7F0]'
              }`}
            >
              Input Guide
            </button>
          </nav>

          {/* Zone 3: 1 primary header control */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => {
                setHistoryOpen(false);
                setControlsOpen(false);
                setAudioOpen((o) => !o);
              }}
              aria-expanded={audioOpen}
              aria-label="Open table surface, audio, and haptics settings"
              className={`cursor-pointer inline-flex items-center justify-center gap-2 rounded-lg border px-2.5 sm:px-3.5 py-2 text-xs font-medium text-[#FAF7F0] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54] ${
                audioOpen
                  ? 'border-[#C89B54] bg-[#C89B54]/20'
                  : 'border-[#C89B54]/35 bg-[#FAF7F0]/8 hover:bg-[#FAF7F0]/14'
              }`}
            >
              {prefs.soundEnabled ? (
                <Volume2 className="h-4 w-4 sm:h-3.5 sm:w-3.5 text-[#C89B54]" aria-hidden="true" />
              ) : (
                <VolumeX className="h-4 w-4 sm:h-3.5 sm:w-3.5 text-[#9CB0A6]" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">Table &amp; Audio</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Tabletop Workspace */}
      <main id="tabletop" tabIndex={-1} className="relative z-10 mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 focus:outline-none">
        {mode === 'cards' ? (
          <CardTable
            tableTheme={prefs.tableTheme}
            tarotReversals={prefs.tarotReversals}
            gamepadFrameRef={gamepadFrameRef}
            controllerName={controllerName}
            onOpenControls={() => {
              setHistoryOpen(false);
              setAudioOpen(false);
              setControlsOpen(true);
            }}
            onLogEvent={handleLogEvent}
            registerGamepadActions={registerGamepadActions}
          />
        ) : (
          <DiceTray
            tableTheme={prefs.tableTheme}
            gamepadFrameRef={gamepadFrameRef}
            controllerName={controllerName}
            onOpenControls={() => {
              setHistoryOpen(false);
              setAudioOpen(false);
              setControlsOpen(true);
            }}
            onLogEvent={handleLogEvent}
            registerGamepadActions={registerGamepadActions}
          />
        )}
      </main>

      {/* Quiet Accessible Footer with Mobile Input Guide link */}
      <footer className="relative z-10 mx-auto max-w-6xl border-t border-[#FAF7F0]/10 px-4 py-5 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#B8C7BF]">
          <span>Keyboard: ← / → part deck · Q / E leaf left &amp; right · ↓ pace · Space bridge · Enter draw or roll</span>
          <button
            type="button"
            onClick={() => {
              setHistoryOpen(false);
              setAudioOpen(false);
              setControlsOpen(true);
            }}
            className="text-[#E2B86B] hover:text-[#F0CC88] underline-offset-4 hover:underline whitespace-nowrap"
          >
            Controller &amp; Accessibility Guide
          </button>
        </div>
      </footer>

      {/* Overlays */}
      <HistoryDrawer
        open={historyOpen}
        entries={history}
        onClose={() => setHistoryOpen(false)}
        onClear={() => setHistory([])}
      />

      <ControlsGuideModal
        open={controlsOpen}
        controllerName={controllerName}
        controllers={controllers}
        hasReceivedInput={hasReceivedInput}
        onSelectController={selectController}
        onClose={() => setControlsOpen(false)}
      />

      <AudioSettingsPopover
        open={audioOpen}
        tableTheme={prefs.tableTheme}
        soundEnabled={prefs.soundEnabled}
        soundVolume={prefs.soundVolume}
        hapticsEnabled={prefs.hapticsEnabled}
        hapticIntensity={prefs.hapticIntensity}
        tarotReversals={prefs.tarotReversals}
        onSelectTableTheme={(theme) => setPrefs((p) => ({ ...p, tableTheme: theme }))}
        onToggleSound={() => setPrefs((p) => ({ ...p, soundEnabled: !p.soundEnabled }))}
        onSoundVolumeChange={(v) => setPrefs((p) => ({ ...p, soundVolume: v }))}
        onToggleHaptics={() => setPrefs((p) => ({ ...p, hapticsEnabled: !p.hapticsEnabled }))}
        onHapticIntensityChange={(v) => setPrefs((p) => ({ ...p, hapticIntensity: v }))}
        onToggleTarotReversals={() => setPrefs((p) => ({ ...p, tarotReversals: !p.tarotReversals }))}
        onClose={() => setAudioOpen(false)}
      />
    </div>
  );
}
