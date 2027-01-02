import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronUp,
  Compass,
  Dices,
  Gamepad2,
  History,
  Keyboard,
  Layers,
  LayoutGrid,
  MousePointerClick,
  PenLine,
  ScrollText,
  Shield,
  Smartphone,
  Spade,
  Trash2,
  UserCheck,
  Volume2,
  VolumeX,
  WifiOff,
  X,
} from 'lucide-react';
import type { ParlorUserIdentity } from '../engine/parlorAuth';
import {
  CARD_BACKS,
  resolvePublicCardBackId,
  type CardBackId,
} from '../engine/cardBacks';
import { TABLE_THEMES, TABLE_THEME_LIST, type TableThemeId } from '../engine/tableThemes';
import type { ConnectedControllerInfo } from '../hooks/useGamepadInput';
import { useDialogFocus } from '../hooks/useDialogFocus';
import { soundEngine } from '../engine/soundEngine';
import { useOfflineParlor } from '../engine/offlineParlor';
import { getCardBackThumbSrc, getCardBackThumbScaleClass } from './cardBackAssets';
import { getCardBackPlateSpec } from '../engine/cardFormat';
import { SurfaceTexture } from './SurfaceTexture';
import { RRMonogramMark } from './RRMonogramMark';
import { getCompactAlmanacParts } from './FooterAlmanacDateline';
import { BidiName } from './BidiName';
import { DeckFullLabel } from './DeckTitle';
import { OfflineParlorPanel } from './OfflineParlorPanel';
import { InstallParlorAction } from './InstallParlorAction';
import {
  formatSoundCalibrationLabel,
  type ContrastMode,
} from '../engine/travelErgonomics';
import { isOsReducedMotionPreferred } from '../hooks/usePrefersReducedMotion';
import tableFeltTexture from '../assets/images/table_baize_felt_1797437003642.webp';

const DRAWER_WALNUT_GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='512' height='128' viewBox='0 0 512 128'%3E%3Cfilter id='wd' x='0' y='0' width='1' height='1'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.012 0.15' numOctaves='4' seed='11' stitchTiles='stitch'/%3E%3CfeColorMatrix type='matrix' values='0.58 0 0 0 0.18  0.34 0 0 0 0.09  0.16 0 0 0 0.04  0 0 0 1 0'/%3E%3C/filter%3E%3Crect width='512' height='128' filter='url(%23wd)'/%3E%3C/svg%3E")`;

export interface HistoryEntry {
  id: string;
  timestamp: string;
  category: 'Card Draw' | 'Deck Shuffle' | 'Dice Roll' | 'Euchre' | 'Truco' | 'Golf' | 'Dominoes';
  summary: string;
  detail: string;
}

interface HistoryDrawerProps {
  open: boolean;
  entries: HistoryEntry[];
  onClose: () => void;
  onClear: () => void;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({ open, entries, onClose, onClear }) => {
  const panelRef = useRef<HTMLDivElement | null>(null);
  useDialogFocus(open, panelRef, onClose, true);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[5px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="table-log-heading"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        className="flex h-full w-full max-w-md flex-col border-l border-[#C89B54]/35 bg-[#0E0E11]/[0.96] text-[#F5F1E6] shadow-[0_24px_64px_rgba(0,0,0,0.82)] focus:outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#FAF7F0]/10 px-6 py-4">
          <div>
            <h2 id="table-log-heading" className="font-display optical-align text-lg font-semibold text-[#FAF7F0]">
              Table Log
            </h2>
            <p className="text-xs text-[#B9C8C0] tabular-nums">
              {entries.length} {entries.length === 1 ? 'event' : 'events'} recorded
            </p>
          </div>
          <div className="flex items-center gap-2">
            {entries.length > 0 && (
              <button
                type="button"
                onClick={onClear}
                className="rr-btn-ghost px-3 py-1.5 text-xs shrink-0"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close table log"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-[#C9C3B4] hover:bg-[#FAF7F0]/10 hover:text-[#FAF7F0] transition-colors"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="scrollbar-quiet flex-1 overflow-y-auto px-6 py-4">
          {entries.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-16 text-center">
              <p className="font-display text-base text-[#E5DEC9]">No draws or rolls yet.</p>
              <p className="mt-1.5 max-w-xs text-sm text-[#B9C8C0]">
                Riffle a deck, draw cards, or cast your dice pool and every outcome will appear here.
              </p>
            </div>
          ) : (
            <ol className="divide-y divide-[#FAF7F0]/10">
              {entries.map((entry) => (
                <li key={entry.id} className="py-3.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#B9C8C0]">
                    <span>{entry.category}</span>
                    <span className="font-mono tabular-nums">{entry.timestamp}</span>
                  </div>
                  <p dir="auto" className="parlor-display-name mt-1 text-sm font-semibold text-[#FAF7F0]">
                    {entry.summary}
                  </p>
                  <p dir="auto" className="parlor-display-name mt-0.5 text-xs text-[#C6D2CC]">
                    {entry.detail}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </div>
  );
};

interface ControlsModalProps {
  open: boolean;
  controllerName: string | null;
  controllers: ConnectedControllerInfo[];
  hasReceivedInput: boolean;
  onSelectController: (index: number | null) => void;
  onClose: () => void;
}

export const ControlsGuideModal: React.FC<ControlsModalProps> = ({
  open,
  controllerName,
  controllers,
  hasReceivedInput,
  onSelectController,
  onClose,
}) => {
  const modalRef = useRef<HTMLDivElement | null>(null);
  useDialogFocus(open, modalRef, onClose, true);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/42 p-4 backdrop-blur-[5px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="controls-guide-heading"
      onClick={onClose}
    >
      <div
        ref={modalRef}
        tabIndex={-1}
        className="w-full max-w-2xl rounded-2xl border border-[#C89B54]/38 bg-[#0E0E11]/[0.96] p-6 text-[#F5F1E6] shadow-[0_24px_64px_rgba(0,0,0,0.82)] focus:outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#FAF7F0]/10 pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 id="controls-guide-heading" className="font-display optical-align text-xl font-semibold text-[#FAF7F0]">
                Tactile Controls &amp; Haptics
              </h2>
              <span className="rounded-full border border-[#C89B54]/40 bg-[#C89B54]/12 px-2.5 py-0.5 font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#E6C580]">
                Built for touch, keyboard, or controller
              </span>
            </div>
            <p className="mt-1 text-sm text-[#B9C8C0]">
              Every shuffle, cut, and dice shake responds continuously to keyboard, pointer, touch, and game controllers.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close input guide"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#C9C3B4] hover:bg-[#FAF7F0]/10 hover:text-[#FAF7F0] transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#E8D5AE]">
              <Gamepad2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Dual-Thumb Controller + Haptics</span>
            </div>
            <p className="text-xs leading-relaxed text-[#C6D0CB]">
              Pull <strong>Left Stick / Pad (left/down or L2)</strong> and <strong>Right Stick / Trackpad (right/down or R2)</strong> independently: each side&apos;s travel drops cards 1-to-1 from its hand with left/right haptic ticks. Move both evenly for a <strong>100% Faro weave</strong>, or let one hand lead to drop natural clumps. Face buttons: <strong>A</strong> draw/bridge/roll · <strong>B</strong> flip/cancel · <strong>X</strong> riffle/add d6 · <strong>Y</strong> reset · <strong>LB/RB</strong> switch table.
            </p>
            <p className="text-xs text-[#E6C580]">
              {controllerName
                ? hasReceivedInput
                  ? `Connected & responding: ${controllerName}`
                  : `Connected: ${controllerName} — press A or move a stick/pad to test.`
                : 'Connect any Xbox, PlayStation, Steam Controller / Steam Deck, Stadia, or USB/Bluetooth gamepad and press a button to wake it.'}
            </p>
            {!controllerName && (
              <p className="text-[11px] leading-relaxed text-[#B9C8C0]">
                Steam Controller note: when Steam runs in Desktop Mode, switch its layout to <strong>Gamepad</strong> (or launch your browser via Steam) so sticks, trackpads, and L2/R2 triggers report as a controller.
              </p>
            )}
            {controllers.length > 1 && (
              <div className="pt-1 space-y-1">
                <p className="text-[11px] font-medium text-[#D8D3C5]">Switch active controller slot:</p>
                <div className="flex flex-wrap gap-1.5">
                  {controllers.map((pad) => (
                    <button
                      key={pad.index}
                      type="button"
                      aria-pressed={pad.active}
                      onClick={() => onSelectController(pad.index)}
                      className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                        pad.active
                          ? 'border-[#C89B54] bg-[#C89B54] text-[#111915] font-semibold'
                          : 'border-[#FAF7F0]/15 bg-[#FAF7F0]/8 text-[#D8E2DD] hover:border-[#C89B54]/60'
                      }`}
                    >
                      #{pad.index + 1} {pad.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {controllerName && !hasReceivedInput && controllers.some((c) => c.active && c.isSteam) && (
              <p className="text-[11px] leading-relaxed text-[#B9C8C0]">
                Using a Steam Controller with Steam open? Steam&apos;s default Desktop Configuration sends mouse and keyboard input instead of gamepad axes—switch the Desktop Layout to <strong>Gamepad</strong> or launch your browser from Steam to enable analog trackpads, triggers, and haptics.
              </p>
            )}
            {controllerName && !hasReceivedInput && controllers.some((c) => c.active && !c.isSteam && (c.isStadia || !c.isStandardMapping)) && (
              <p className="text-[11px] leading-relaxed text-[#B9C8C0]">
                Using a Stadia controller over Windows Bluetooth? Windows can hold a Bluetooth controller connected with frozen buttons after sleep—re-pairing it in Bluetooth settings or plugging in via USB-C restores inputs immediately.
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#E8D5AE]">
              <Keyboard className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Keyboard (Smooth Dual Thumbs)</span>
            </div>
            <p className="text-xs leading-relaxed text-[#C6D0CB]">
              Use <strong>A / D (← / →)</strong> to adjust split balance, <strong>W / ↑</strong> to ease halves back together, then hold <strong>Q / E</strong> (or <strong>J / L</strong>) for independent thumbs—or <strong>S / ↓</strong> to drop both evenly in lockstep. Hold <strong>Shift</strong> for slow single-card precision, tap to drop 1 leaf, <strong>Space</strong> to bridge, <strong>Esc</strong> to square up, <strong>Enter</strong> to draw/roll, <strong>F</strong> to flip all, and <strong>R</strong> to reset.
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#E8D5AE]">
              <MousePointerClick className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Mouse Glide-and-Lean</span>
            </div>
            <p className="text-xs leading-relaxed text-[#C6D0CB]">
              Drag <strong>straight down</strong> on the deck to glide both thumbs evenly into a 1:1 Faro interleave; <strong>lean left or right</strong> as you drag to advance either hand faster and create organic clumps. Drag rapidly across the dice tray to rattle the cup before releasing.
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#E8D5AE]">
              <Smartphone className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Dual-Thumb Touch &amp; Vibration</span>
            </div>
            <p className="text-xs leading-relaxed text-[#C6D0CB]">
              Place <strong>two thumbs</strong> on the left and right halves of the deck and slide each thumb independently to control how many cards drop from each hand, with haptic vibration on every leaf.
            </p>
          </div>
        </div>

        <div className="mt-6 flex justify-end border-t border-[#FAF7F0]/10 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rr-btn-primary px-4 py-2 text-xs"
          >
            Back to Table
          </button>
        </div>
      </div>
    </div>
  );
};

export type ParlorMenuTableId = 'cards' | 'dominoes' | 'dice';
export type ParlorMenuGameId = 'golf' | 'euchre' | 'truco' | 'mexican-train' | 'yacht';

interface ParlorMenuDrawerProps {
  open: boolean;
  mode: 'cards' | 'golf' | 'euchre' | 'truco' | 'dominoes' | 'dice';
  activeDominoMode?: 'freeform' | 'draw' | 'block' | 'all-fives' | 'mexican-train';
  activeDiceMode?: 'free-roll' | 'yacht';
  activeModeMeta?: string;
  activeSurfaceLabel?: string;
  historyCount: number;
  notesCount: number;
  chapbookCount: number;
  controllerName: string | null;
  tableTheme: TableThemeId;
  matchDeckTheme: boolean;
  cardBack: CardBackId;
  matchDeckCardBack: boolean;
  soundEnabled: boolean;
  soundVolume: number;
  hapticsEnabled: boolean;
  hapticIntensity: number;
  embossedBraille: boolean;
  tarotReversals: boolean;
  reducedMotion: boolean;
  confirmToPlay: boolean;
  contrastMode: ContrastMode;
  isTarotActive?: boolean;
  onSelectTable: (table: ParlorMenuTableId) => void;
  onSelectGame: (game: ParlorMenuGameId) => void;
  onOpenFoyer: () => void;
  onOpenGallery: () => void;
  onOpenTodayBroadside?: () => void;
  onOpenHistory: () => void;
  onOpenNotes: () => void;
  onOpenChapbook: () => void;
  onOpenControls: () => void;
  parlorIdentity?: ParlorUserIdentity | null;
  onOpenAccount?: () => void;
  onOpenPrivacy?: () => void;
  onSelectTableTheme: (theme: TableThemeId) => void;
  recommendedTableTheme?: TableThemeId;
  activeDeckLabel?: string;
  onMatchDeckSurface?: () => void;
  onToggleMatchDeckTheme: () => void;
  onOpenDeckBackSwitcher?: (tab?: 'decks' | 'backs') => void;
  onSelectCardBack?: (back: CardBackId) => void;
  onToggleMatchDeckCardBack: () => void;
  onToggleSound: () => void;
  onSoundVolumeChange: (v: number) => void;
  onToggleHaptics: () => void;
  onHapticIntensityChange: (v: number) => void;
  onToggleEmbossedBraille: () => void;
  onToggleTarotReversals: () => void;
  onToggleReducedMotion: () => void;
  onToggleConfirmToPlay: () => void;
  onToggleContrastMode: () => void;
  onClose: () => void;
}

export const ParlorMenuDrawer: React.FC<ParlorMenuDrawerProps> = ({
  open,
  mode,
  activeDominoMode = 'freeform',
  activeDiceMode = 'free-roll',
  activeModeMeta,
  activeSurfaceLabel,
  historyCount,
  notesCount,
  chapbookCount,
  controllerName,
  tableTheme,
  matchDeckTheme,
  cardBack,
  matchDeckCardBack,
  soundEnabled,
  soundVolume,
  hapticsEnabled,
  hapticIntensity,
  embossedBraille,
  tarotReversals,
  reducedMotion,
  confirmToPlay,
  contrastMode,
  isTarotActive = false,
  onSelectTable,
  onSelectGame,
  onOpenFoyer,
  onOpenGallery,
  onOpenTodayBroadside,
  onOpenHistory,
  onOpenNotes,
  onOpenChapbook,
  onOpenControls,
  parlorIdentity,
  onOpenAccount,
  onOpenPrivacy,
  onSelectTableTheme,
  recommendedTableTheme,
  activeDeckLabel,
  onMatchDeckSurface,
  onToggleMatchDeckTheme,
  onOpenDeckBackSwitcher,
  onToggleMatchDeckCardBack,
  onToggleSound,
  onSoundVolumeChange,
  onToggleHaptics,
  onHapticIntensityChange,
  onToggleEmbossedBraille,
  onToggleTarotReversals,
  onToggleReducedMotion,
  onToggleConfirmToPlay,
  onToggleContrastMode,
  onClose,
}) => {
  const drawerRef = useRef<HTMLDivElement | null>(null);
  const [rendered, setRendered] = useState(open);
  const [isClosing, setIsClosing] = useState(false);
  const [hasEntered, setHasEntered] = useState(false);
  const [dragOffsetY, setDragOffsetY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [commitDragExit, setCommitDragExit] = useState(false);
  const wasOpenRef = useRef(open);
  const suppressNextClickRef = useRef(false);
  const dragSessionRef = useRef<{
    pointerId: number;
    startY: number;
    lastY: number;
    lastTime: number;
    currentOffsetY: number;
    velocityY: number;
    moved: boolean;
  } | null>(null);

  useEffect(() => {
    if (open) {
      setRendered(true);
      setIsClosing(false);
      setHasEntered(false);
      setDragOffsetY(0);
      setIsDragging(false);
      setCommitDragExit(false);
      if (!wasOpenRef.current) {
        soundEngine.playDrawerSlide(true);
      }
      wasOpenRef.current = true;
      return;
    }

    if (wasOpenRef.current) {
      soundEngine.playDrawerSlide(false);
      wasOpenRef.current = false;
    }

    if (!rendered) return;
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setRendered(false);
      setIsClosing(false);
      setCommitDragExit(false);
      setDragOffsetY(0);
      return;
    }

    setIsClosing(true);
    const timer = window.setTimeout(() => {
      setRendered(false);
      setIsClosing(false);
      setCommitDragExit(false);
      setDragOffsetY(0);
    }, 215);
    return () => window.clearTimeout(timer);
  }, [open, rendered]);

  const [hoveredSurfaceId, setHoveredSurfaceId] = useState<TableThemeId | null>(null);
  useDialogFocus(open && rendered && !isClosing, drawerRef, onClose, true);

  const { isOnline } = useOfflineParlor();

  if (!rendered) return null;

  const drawerTheme = TABLE_THEMES[tableTheme];
  const activeSurfaceOption = TABLE_THEMES[hoveredSurfaceId ?? tableTheme] ?? drawerTheme;
  const recommendedSurfaceOption = recommendedTableTheme ? TABLE_THEMES[recommendedTableTheme] : null;
  const isSurfaceMatched = Boolean(recommendedTableTheme && tableTheme === recommendedTableTheme);
  const almanac = getCompactAlmanacParts(new Date());

  const handlePullPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (isClosing || commitDragExit) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const targetEl = e.target as HTMLElement | null;
    if (
      targetEl &&
      e.currentTarget !== targetEl &&
      targetEl.closest('button, a, input, select, label')
    ) {
      return;
    }
    const now = performance.now();
    dragSessionRef.current = {
      pointerId: e.pointerId,
      startY: e.clientY,
      lastY: e.clientY,
      lastTime: now,
      currentOffsetY: 0,
      velocityY: 0,
      moved: false,
    };
    suppressNextClickRef.current = false;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture errors on synthetic/unsupported pointers
    }
  };

  const handlePullPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const session = dragSessionRef.current;
    if (!session || session.pointerId !== e.pointerId) return;

    const dyTotal = e.clientY - session.startY;
    if (!session.moved && Math.abs(dyTotal) > 6) {
      session.moved = true;
      suppressNextClickRef.current = true;
      setHasEntered(true);
      setIsDragging(true);
    }
    if (!session.moved) return;

    const now = performance.now();
    const dt = Math.max(1, now - session.lastTime);
    const instantV = (e.clientY - session.lastY) / dt;
    session.velocityY = session.velocityY * 0.45 + instantV * 0.55;
    session.lastY = e.clientY;
    session.lastTime = now;

    // 1:1 upward travel to slide shut; subtle oak-stop resistance if pulled further down
    const nextOffset = dyTotal <= 0 ? dyTotal : Math.min(14, dyTotal * 0.16);
    session.currentOffsetY = nextOffset;
    setDragOffsetY(nextOffset);
  };

  const finishPullDrag = (e: React.PointerEvent<HTMLElement>, canceled = false) => {
    const session = dragSessionRef.current;
    if (!session || session.pointerId !== e.pointerId) return;
    dragSessionRef.current = null;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release errors
    }

    if (!session.moved) {
      setIsDragging(false);
      return;
    }

    // Clear click-suppression after the immediate pointerup->click turn so later keyboard activation still works
    window.setTimeout(() => {
      suppressNextClickRef.current = false;
    }, 0);

    const drawerHeight = drawerRef.current?.getBoundingClientRect().height ?? 480;
    const latestOffsetY = session.currentOffsetY;
    const distanceRatio = -latestOffsetY / Math.max(1, drawerHeight);
    const shouldShut =
      !canceled &&
      (latestOffsetY <= -84 ||
        distanceRatio >= 0.2 ||
        (session.velocityY < -0.36 && latestOffsetY < -16));

    setIsDragging(false);

    if (shouldShut) {
      setCommitDragExit(true);
      setDragOffsetY(-Math.max(drawerHeight + 28, 320));
      onClose();
    } else {
      setDragOffsetY(0);
    }
  };

  const drawerHeightForScrim = drawerRef.current?.getBoundingClientRect().height ?? 480;
  const dragProgress = Math.max(0, Math.min(1, -dragOffsetY / Math.max(220, drawerHeightForScrim * 0.8)));

  const drawerTransformStyle: React.CSSProperties | undefined = commitDragExit
    ? {
        transform: `translate3d(0, ${dragOffsetY}px, 0)`,
        transition: 'transform 185ms cubic-bezier(0.32, 0, 0.2, 1)',
      }
    : isDragging
      ? {
          transform: `translate3d(0, ${dragOffsetY}px, 0)`,
          transition: 'none',
        }
      : hasEntered && !isClosing
        ? {
            transform: `translate3d(0, ${dragOffsetY}px, 0)`,
            transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
          }
        : undefined;

  const drawerAnimClass = commitDragExit
    ? ''
    : isClosing
      ? 'parlor-desk-drawer-exit'
      : !hasEntered
        ? 'parlor-desk-drawer-enter'
        : '';

  return (
    <div
      className={`fixed inset-0 z-50 flex items-start justify-center bg-black/52 px-2.5 sm:px-6 backdrop-blur-[5px] ${
        isClosing ? 'parlor-drawer-scrim-exit pointer-events-none' : 'parlor-drawer-scrim-enter'
      }`}
      style={
        isDragging || commitDragExit
          ? { opacity: Math.max(0, 1 - dragProgress * 0.85) }
          : undefined
      }
      role="dialog"
      aria-modal="true"
      aria-labelledby="parlor-menu-heading"
      onClick={onClose}
    >
      {/* Walnut & Brass Outer Cabinet Drawer Shell */}
      <div
        id="parlor-menu-drawer"
        ref={drawerRef}
        tabIndex={-1}
        style={drawerTransformStyle}
        onAnimationEnd={(e) => {
          if (e.target === e.currentTarget && open && !isClosing) {
            setHasEntered(true);
          }
        }}
        className={`walnut-rail relative flex max-h-[90dvh] w-full max-w-[980px] flex-col overflow-hidden rounded-t-none rounded-b-[22px] px-[10px] pb-[10px] sm:px-[14px] sm:pb-[12px] text-[#F5F1E6] focus:outline-none ${drawerAnimClass}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Walnut Horizontal Cathedral Grain Overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 mix-blend-soft-light opacity-85"
          style={{
            backgroundImage: DRAWER_WALNUT_GRAIN,
            backgroundRepeat: 'repeat',
            backgroundSize: '512px 128px',
          }}
        />
        {/* Sculpted Brass Apron Upper Rim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[3px]"
          style={{
            background:
              'linear-gradient(90deg, #4B2B14 0%, #C89B54 22%, #F1D392 50%, #C89B54 78%, #4B2B14 100%)',
          }}
        />

        {/* Inlaid Routered Shadow Groove + Metallic Brass Inner Bezel */}
        <div className="relative z-10 mt-[3px] flex min-h-0 flex-1 flex-col rounded-b-[15px] bg-[#120804] p-[1.5px] shadow-[0_1px_0_rgba(255,222,170,0.16),inset_0_2px_4px_rgba(0,0,0,0.85)]">
          <div
            className="flex min-h-0 flex-1 flex-col rounded-b-[14px] p-[1.25px]"
            style={{
              background:
                'linear-gradient(150deg, #E8C77F 0%, #8E6425 32%, #D4AC5F 54%, #6D4B1A 78%, #DFBA6E 100%)',
            }}
          >
            {/* Recessed Felt / Velvet / Leather Lined Drawer Interior */}
            <div
              className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-b-[13px] shadow-[inset_0_10px_28px_rgba(0,0,0,0.68),inset_0_1px_0_rgba(255,244,218,0.08)]"
              style={{ backgroundColor: drawerTheme.pageBg }}
            >
              {/* Table-Matched Wool Baize / Surface Weave Layer (kept dark-lined on light tabletop surfaces for crisp drawer legibility) */}
              {!drawerTheme.isLightSurface && (
                <img
                  src={tableFeltTexture}
                  alt=""
                  aria-hidden="true"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className={`pointer-events-none absolute inset-0 h-full w-full object-cover scale-[1.03] transition-opacity duration-300 ${drawerTheme.feltOpacityClass}`}
                />
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-88"
                style={{
                  background: drawerTheme.isLightSurface
                    ? drawerTheme.vignetteBg
                    : drawerTheme.arenaBg,
                }}
              />
              {!drawerTheme.isLightSurface && <SurfaceTexture theme={tableTheme} variant="arena" />}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_55%_at_50%_0%,rgba(255,240,204,0.1),rgba(0,0,0,0.34)_100%)]"
              />

              {/* Drawer Header Bar (also draggable upward to slide shut) */}
              <div
                onPointerDown={handlePullPointerDown}
                onPointerMove={handlePullPointerMove}
                onPointerUp={(e) => finishPullDrag(e, false)}
                onPointerCancel={(e) => finishPullDrag(e, true)}
                onDragStart={(e) => e.preventDefault()}
                className="relative z-10 flex touch-none select-none cursor-grab active:cursor-grabbing items-center justify-between gap-4 border-b border-[#C89B54]/22 bg-[#080B09]/35 px-4 py-2.5 sm:px-6"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <RRMonogramMark
                    variant="foil"
                    surface="dark"
                    className="h-7 w-7 shrink-0"
                  />
                  <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 min-w-0">
                    <h2
                      id="parlor-menu-heading"
                      className="font-display optical-align text-lg sm:text-xl font-semibold text-[#FAF7F0]"
                    >
                      Parlor Drawer
                    </h2>
                    {(activeModeMeta || activeSurfaceLabel) && (
                      <span className="text-xs text-[#D6C39A] truncate">
                        {[activeModeMeta, activeSurfaceLabel].filter(Boolean).join(' · ')}
                      </span>
                    )}
                    {!isOnline && (
                      <span
                        data-testid="drawer-offline-indicator"
                        className="inline-flex items-center gap-1 rounded border border-[#D89A58]/50 bg-[#5C3614]/45 px-1.5 py-0.5 font-mono text-[10px] tracking-[0.06em] text-[#F7D7A8]"
                      >
                        <WifiOff className="h-3 w-3" aria-hidden="true" />
                        Offline
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close parlor drawer"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#C9C3B4] hover:bg-[#FAF7F0]/10 hover:text-[#FAF7F0] transition-colors"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Fitted Desk Drawer Interior: Almanac Strip, Tables Across Top, then Balanced Games/Tools/Settings Columns */}
              <div className="scrollbar-quiet overscroll-contain relative z-10 min-h-0 overflow-y-auto px-4 py-3.5 sm:px-6 sm:py-4">
                {/* Slim Full-Width Today's Almanac — Etched Brass Masthead */}
                {onOpenTodayBroadside && (
                  <div className="mb-3.5">
                    <button
                      type="button"
                      data-testid="drawer-almanac-btn"
                      title={`Open Today’s Broadside (${almanac.fullLine})`}
                      onClick={() => {
                        onClose();
                        onOpenTodayBroadside();
                      }}
                      className="group/pocket flex w-full flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-sm border-y border-[#D8B46C]/32 bg-transparent px-1 py-2 text-left transition-colors hover:border-[#E6C580]/58 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2B96D]"
                    >
                      <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[11px] tracking-[0.04em] text-[#FAF2DF]">
                        <span
                          className="inline-flex h-2 w-2 shrink-0 rounded-full bg-[#E6C580] shadow-[0_0_8px_rgba(230,197,128,0.85)]"
                          aria-hidden="true"
                        />
                        <span className="text-[10px] uppercase tracking-[0.16em] text-[#D8B46C]">
                          Today&apos;s Almanac
                        </span>
                        <span aria-hidden="true" className="text-[#C89B54]/60">·</span>
                        <span className="font-almanac-latin font-medium text-[#FAF5E8]">{almanac.gregorian}</span>
                        {almanac.hebrew && (
                          <>
                            <span aria-hidden="true" className="text-[#C89B54]/60">·</span>
                            {almanac.hebrewIsNative ? (
                              <bdi
                                dir="rtl"
                                lang="he"
                                className="font-hebrew whitespace-nowrap"
                              >
                                {almanac.hebrew}
                              </bdi>
                            ) : (
                              <span>{almanac.hebrew}</span>
                            )}
                          </>
                        )}
                        {almanac.chinese && (
                          <>
                            <span aria-hidden="true" className="text-[#C89B54]/60">·</span>
                            {almanac.chineseIsNative ? (
                              <span
                                lang="zh-Hant"
                                className="font-cjk whitespace-nowrap"
                              >
                                {almanac.chinese}
                              </span>
                            ) : (
                              <span>{almanac.chinese}</span>
                            )}
                          </>
                        )}
                      </span>
                      <span className="shrink-0 font-mono text-[11px] font-medium text-[#E6C580] decoration-[#E6C580]/75 underline-offset-4 transition-all duration-150 group-hover/pocket:translate-x-0.5 group-hover/pocket:text-[#F5DBA0] group-hover/pocket:underline group-focus-visible/pocket:text-[#F5DBA0] group-focus-visible/pocket:underline">
                        Read Broadside →
                      </span>
                    </button>
                  </div>
                )}

                {/* Top Band: Three Primary Parlor Tables (mirroring the Foyer I / II / III cadence) */}
                <nav
                  aria-label="Parlor tables"
                  data-testid="menu-tables-band"
                  className="mb-3.5 border-b border-[#C89B54]/20 pb-3.5"
                >
                  <div className="mb-2 flex items-baseline justify-between gap-2">
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#A89E8B]">
                      Tables
                    </p>
                    <span className="hidden sm:inline text-[11px] text-[#A89E8B]">
                      Open tabletops &amp; sandboxes
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-2.5">
                    {(
                      [
                        {
                          id: 'cards' as const,
                          numeral: 'I',
                          title: 'Card Table',
                          subtitle: 'Free shuffle & Tarot spreads',
                          testId: 'menu-table-cards',
                          active: mode === 'cards',
                          icon: Layers,
                        },
                        {
                          id: 'dominoes' as const,
                          numeral: 'II',
                          title: 'Domino Table',
                          subtitle: 'Boneyard, chains & cascades',
                          testId: 'menu-table-dominoes',
                          active: mode === 'dominoes' && activeDominoMode !== 'mexican-train',
                          icon: LayoutGrid,
                        },
                        {
                          id: 'dice' as const,
                          numeral: 'III',
                          title: 'Dice Table',
                          subtitle: 'Polyhedral sandbox & cup',
                          testId: 'menu-table-dice',
                          active: mode === 'dice' && activeDiceMode !== 'yacht',
                          icon: Dices,
                        },
                      ] as const
                    ).map((tableItem) => {
                      const Icon = tableItem.icon;
                      return (
                        <button
                          key={tableItem.id}
                          type="button"
                          data-testid={tableItem.testId}
                          aria-current={tableItem.active ? 'page' : undefined}
                          onClick={() => {
                            onSelectTable(tableItem.id);
                            onClose();
                          }}
                          className={`group flex flex-col items-start rounded-[7px] border px-3 py-2 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2B96D] ${
                            tableItem.active
                              ? 'border-[#D9B166]/72 bg-[#C89B54]/14 text-[#FAF7F0] shadow-[inset_0_2px_7px_rgba(0,0,0,0.42),inset_0_0_0_1px_rgba(230,197,128,0.22),inset_0_1px_0_rgba(250,226,170,0.34)]'
                              : 'border-[#E6D6B0]/14 bg-[#0A0806]/38 text-[#E8E2D4] shadow-[inset_0_2px_6px_rgba(0,0,0,0.48),inset_0_1px_0_rgba(255,235,190,0.06),0_1px_0_rgba(255,235,190,0.05)] hover:border-[#D9B166]/65 hover:bg-[#0D0A07]/50 hover:text-[#FAF7F0] hover:shadow-[inset_0_2px_6px_rgba(0,0,0,0.42),inset_0_0_0_1px_rgba(230,197,128,0.16),inset_0_1px_0_rgba(248,224,168,0.28)] focus-visible:border-[#D9B166]/70 focus-visible:shadow-[inset_0_2px_6px_rgba(0,0,0,0.42),inset_0_0_0_1px_rgba(230,197,128,0.18),inset_0_1px_0_rgba(248,224,168,0.28)]'
                          }`}
                        >
                          <div className="flex w-full items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-2">
                              <span className="font-mono text-[10px] tracking-[0.18em] text-[#C89B54]">
                                {tableItem.numeral}
                              </span>
                              <Icon
                                className={`h-3.5 w-3.5 shrink-0 transition-colors ${
                                  tableItem.active
                                    ? 'text-[#E6C580]'
                                    : 'text-[#C89B54]/80 group-hover:text-[#E6C580]'
                                }`}
                                aria-hidden="true"
                              />
                            </span>
                            {tableItem.active && (
                              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#E6C580]">
                                Active
                              </span>
                            )}
                          </div>
                          <span className="mt-1 font-display text-[15px] font-semibold leading-tight text-[#FAF7F0]">
                            {tableItem.title}
                          </span>
                          <span className="mt-0.5 text-[11px] leading-snug text-[#BDB4A1]">
                            {tableItem.subtitle}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </nav>

                {/* Balanced Three-Column Lower Band (2 cols + stacked settings on tablet, 3 top-aligned cols on wide desktop) */}
                <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,0.98fr)_minmax(0,1.54fr)] lg:gap-5">
                  {/* Column 1: Games & Rooms */}
                  <div className="min-w-0 space-y-2.5 sm:border-r sm:border-[#FAF7F0]/10 sm:pr-5">
                    <nav aria-label="Parlor games" className="space-y-0.5">
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#A89E8B] pb-1">
                        Games
                      </p>

                      {(
                        [
                          {
                            id: 'golf' as const,
                            label: '9-Card Golf',
                            tableTag: 'Cards',
                            testId: 'menu-golf-btn',
                            active: mode === 'golf',
                            icon: LayoutGrid,
                          },
                          {
                            id: 'euchre' as const,
                            label: 'Euchre',
                            tableTag: 'Cards',
                            testId: 'menu-game-euchre',
                            active: mode === 'euchre',
                            icon: Spade,
                          },
                          {
                            id: 'truco' as const,
                            label: 'Truco',
                            tableTag: 'Cards',
                            testId: 'menu-game-truco',
                            active: mode === 'truco',
                            icon: Layers,
                          },
                          {
                            id: 'mexican-train' as const,
                            label: 'Mexican Train',
                            tableTag: 'Dominoes',
                            testId: 'menu-game-mexican-train',
                            active: mode === 'dominoes' && activeDominoMode === 'mexican-train',
                            icon: LayoutGrid,
                          },
                          {
                            id: 'yacht' as const,
                            label: 'Yacht',
                            tableTag: 'Dice',
                            testId: 'menu-game-yacht',
                            active: mode === 'dice' && activeDiceMode === 'yacht',
                            icon: Dices,
                          },
                        ] as const
                      ).map((gameItem) => {
                        const Icon = gameItem.icon;
                        return (
                          <button
                            key={gameItem.id}
                            type="button"
                            data-testid={gameItem.testId}
                            aria-current={gameItem.active ? 'page' : undefined}
                            onClick={() => {
                              onSelectGame(gameItem.id);
                              onClose();
                            }}
                            className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-1.5 text-left text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54] ${
                              gameItem.active
                                ? 'bg-[#C89B54]/18 text-[#FAF7F0] border border-[#C89B54]/45'
                                : 'text-[#E2DFD9] border border-transparent hover:bg-[#FAF7F0]/8 hover:text-[#FAF7F0]'
                            }`}
                          >
                            <span className="inline-flex min-w-0 items-center gap-2.5 truncate">
                              <Icon className="h-4 w-4 text-[#C89B54] shrink-0" aria-hidden="true" />
                              <span className="truncate">{gameItem.label}</span>
                            </span>
                            {gameItem.active ? (
                              <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.12em] text-[#E6C580]">
                                Active
                              </span>
                            ) : (
                              <span className="shrink-0 text-[11px] text-[#A89E8B]">
                                {gameItem.tableTag}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </nav>

                    <nav aria-label="Parlor rooms" className="border-t border-[#FAF7F0]/10 pt-2.5 space-y-0.5">
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#A89E8B] pb-1">
                        Rooms
                      </p>

                      <button
                        type="button"
                        data-testid="menu-room-foyer"
                        onClick={() => {
                          onClose();
                          onOpenFoyer();
                        }}
                        className="flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-left text-sm font-medium text-[#E2DFD9] border border-transparent hover:bg-[#FAF7F0]/8 hover:text-[#FAF7F0] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54]"
                      >
                        <span className="inline-flex items-center gap-2.5">
                          <Compass className="h-4 w-4 text-[#C89B54] shrink-0" aria-hidden="true" />
                          Parlor Foyer
                        </span>
                      </button>

                      <button
                        type="button"
                        data-testid="menu-room-gallery"
                        onClick={() => {
                          onClose();
                          onOpenGallery();
                        }}
                        className="flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-left text-sm font-medium text-[#E2DFD9] border border-transparent hover:bg-[#FAF7F0]/8 hover:text-[#FAF7F0] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54]"
                      >
                        <span className="inline-flex items-center gap-2.5">
                          <BookOpen className="h-4 w-4 text-[#C89B54] shrink-0" aria-hidden="true" />
                          Gallery Hall
                        </span>
                      </button>
                    </nav>
                  </div>

                  {/* Column 2: Tools */}
                  <div className="min-w-0 space-y-0.5 border-t border-[#FAF7F0]/10 pt-3.5 sm:border-t-0 sm:pt-0">
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#A89E8B] pb-1">
                      Tools
                    </p>
                    <button
                      type="button"
                      onClick={onOpenHistory}
                      className="flex w-full items-center justify-between gap-2 rounded-lg border border-transparent px-3 py-1.5 text-left text-sm font-medium text-[#E2DFD9] hover:bg-[#FAF7F0]/8 hover:text-[#FAF7F0] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54]"
                    >
                      <span className="inline-flex min-w-0 items-center gap-2.5">
                        <History className="h-4 w-4 text-[#C89B54] shrink-0" aria-hidden="true" />
                        <span className="truncate">Table Log</span>
                      </span>
                      {historyCount > 0 && (
                        <span className="shrink-0 font-mono text-xs text-[#B6B6BC] tabular-nums">
                          {historyCount}
                        </span>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={onOpenNotes}
                      data-testid="menu-notes-btn"
                      className="flex w-full items-center justify-between gap-2 rounded-lg border border-transparent px-3 py-1.5 text-left text-sm font-medium text-[#E2DFD9] hover:bg-[#FAF7F0]/8 hover:text-[#FAF7F0] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54]"
                    >
                      <span className="inline-flex min-w-0 items-center gap-2.5">
                        <PenLine className="h-4 w-4 text-[#C89B54] shrink-0" aria-hidden="true" />
                        <span className="truncate">Ledger Notes</span>
                      </span>
                      {notesCount > 0 && (
                        <span className="shrink-0 font-mono text-xs text-[#B6B6BC] tabular-nums">
                          {notesCount}
                        </span>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={onOpenChapbook}
                      data-testid="menu-chapbook-btn"
                      className="flex w-full items-center justify-between gap-2 rounded-lg border border-transparent px-3 py-1.5 text-left text-sm font-medium text-[#E2DFD9] hover:bg-[#FAF7F0]/8 hover:text-[#FAF7F0] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54]"
                    >
                      <span className="inline-flex min-w-0 items-center gap-2.5">
                        <ScrollText className="h-4 w-4 text-[#C89B54] shrink-0" aria-hidden="true" />
                        <span className="truncate">Chapbook</span>
                      </span>
                      {chapbookCount > 0 && (
                        <span className="shrink-0 font-mono text-xs text-[#B6B6BC] tabular-nums">
                          {chapbookCount}
                        </span>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={onOpenControls}
                      className="flex w-full items-center justify-between gap-2 rounded-lg border border-transparent px-3 py-1.5 text-left text-sm font-medium text-[#E2DFD9] hover:bg-[#FAF7F0]/8 hover:text-[#FAF7F0] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54]"
                    >
                      <span className="inline-flex min-w-0 items-center gap-2.5">
                        <Gamepad2 className="h-4 w-4 text-[#C89B54] shrink-0" aria-hidden="true" />
                        <span className="truncate">Input &amp; Controller Guide</span>
                      </span>
                      {controllerName && (
                        <span className="max-w-[92px] shrink-0 truncate text-xs text-[#E6C580]">
                          {controllerName}
                        </span>
                      )}
                    </button>

                    {onOpenAccount && (
                      <button
                        type="button"
                        data-testid="drawer-account-btn"
                        onClick={() => {
                          onClose();
                          onOpenAccount();
                        }}
                        className="flex w-full items-center justify-between gap-2 rounded-lg border border-transparent px-3 py-1.5 text-left text-sm font-medium text-[#E2DFD9] hover:bg-[#FAF7F0]/8 hover:text-[#FAF7F0] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54]"
                      >
                        <span className="inline-flex min-w-0 items-center gap-2.5">
                          <UserCheck className="h-4 w-4 text-[#C89B54] shrink-0" aria-hidden="true" />
                          <span className="truncate">{parlorIdentity ? 'Parlor Account' : 'Sign In & Sync'}</span>
                        </span>
                        {parlorIdentity ? (
                          <BidiName
                            name={parlorIdentity.displayName}
                            className="max-w-[92px] shrink-0 truncate text-xs text-[#E6C580]"
                          />
                        ) : (
                          <span className="shrink-0 text-[11px] text-[#A89E8B]">Optional</span>
                        )}
                      </button>
                    )}

                    <button
                      type="button"
                      data-testid="drawer-privacy-btn"
                      onClick={() => {
                        onClose();
                        if (onOpenPrivacy) {
                          onOpenPrivacy();
                        } else {
                          window.location.hash = '#/privacy';
                        }
                      }}
                      className="flex w-full items-center justify-between gap-2 rounded-lg border border-transparent px-3 py-1.5 text-left text-sm font-medium text-[#E2DFD9] hover:bg-[#FAF7F0]/8 hover:text-[#FAF7F0] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54]"
                    >
                      <span className="inline-flex min-w-0 items-center gap-2.5">
                        <Shield className="h-4 w-4 text-[#C89B54] shrink-0" aria-hidden="true" />
                        <span className="truncate">Privacy Policy</span>
                      </span>
                      <span className="shrink-0 text-[11px] text-[#A89E8B]">Safeguards</span>
                    </button>
                  </div>

                  {/* Column 3: Table Surface, Card Back, Audio & Haptics */}
                  <div className="min-w-0 space-y-2.5 border-t border-[#FAF7F0]/10 pt-3.5 sm:col-span-2 lg:col-span-1 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#A89E8B]">
                      Table &amp; Audio
                    </p>

                    {/* Switchable Table Surface Finish (8 optically ordered swatches in one balanced row) */}
                    <div className="space-y-2">
                      <div className="space-y-2 rounded-xl border border-[#C89B54]/22 bg-[#0D0A07]/48 px-3 py-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.14em] text-[#CFA962]">
                            Table Surface
                          </span>
                          {recommendedTableTheme && (
                            isSurfaceMatched ? (
                              <span
                                data-testid="drawer-match-deck-status"
                                title={
                                  activeDeckLabel && recommendedSurfaceOption
                                    ? `Matched to ${activeDeckLabel} (${recommendedSurfaceOption.label})`
                                    : 'Surface matches active deck default'
                                }
                                className="shrink-0 font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#8A806F]"
                              >
                                Matched
                              </span>
                            ) : (
                              onMatchDeckSurface && (
                                <button
                                  type="button"
                                  data-testid="drawer-match-deck-btn"
                                  title={
                                    activeDeckLabel && recommendedSurfaceOption
                                      ? `Reset surface to ${activeDeckLabel} default (${recommendedSurfaceOption.label})`
                                      : 'Reset surface to active deck default'
                                  }
                                  onClick={onMatchDeckSurface}
                                  className="shrink-0 rounded-sm px-1 -mr-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#E6C580] underline decoration-[#C89B54]/50 underline-offset-[3px] transition-colors hover:text-[#FAF5E8] hover:decoration-[#E6C580] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54]"
                                >
                                  Match Deck
                                </button>
                              )
                            )
                          )}
                        </div>
                        <div className="flex items-baseline justify-between gap-2">
                          <span
                            data-testid="drawer-table-surface-label"
                            className="truncate font-display text-[12.5px] italic text-[#EDE3CE]"
                          >
                            {activeSurfaceOption.label}
                          </span>
                          <span className="shrink-0 font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#9E9381]">
                            {hoveredSurfaceId && hoveredSurfaceId === recommendedTableTheme
                              ? 'Deck Match'
                              : activeSurfaceOption.materialLabel}
                          </span>
                        </div>
                      <div
                        className="grid grid-cols-8 place-items-center gap-1.5"
                        role="radiogroup"
                        aria-label="Choose table surface finish"
                      >
                        {TABLE_THEME_LIST.map((option) => {
                          const active = option.id === tableTheme;
                          const isRecommended = option.id === recommendedTableTheme;
                          return (
                            <div key={option.id} className="flex flex-col items-center">
                              <button
                                type="button"
                                role="radio"
                                aria-checked={active}
                                aria-label={isRecommended ? `${option.label} (deck default)` : option.label}
                                title={`${option.label} (${option.materialLabel})${isRecommended ? ' · Deck Match' : ''} — ${option.subtitle}`}
                                onMouseEnter={() => setHoveredSurfaceId(option.id)}
                                onMouseLeave={() => setHoveredSurfaceId(null)}
                                onFocus={() => setHoveredSurfaceId(option.id)}
                                onBlur={() => setHoveredSurfaceId(null)}
                                onClick={() => onSelectTableTheme(option.id)}
                                style={{ backgroundColor: option.swatchHex }}
                                className={`relative flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-full border transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C580] focus-visible:ring-offset-1 focus-visible:ring-offset-[#120E0A] ${
                                  active
                                    ? 'scale-110 border-[#F2D38B] ring-2 ring-[#C89B54]/75 shadow-[0_0_10px_rgba(200,155,84,0.45)]'
                                    : option.isLightSurface
                                      ? 'border-[#2A1F14]/40 hover:scale-110 hover:border-[#E6C580]'
                                      : 'border-[#FAF5E8]/32 hover:scale-110 hover:border-[#E6C580]'
                                }`}
                              >
                                {active && (
                                  <Check
                                    className={`h-3 w-3 ${
                                      option.isLightSurface
                                        ? 'text-[#1E160E] drop-shadow-[0_1px_1px_rgba(255,255,255,0.45)]'
                                        : 'text-[#FAF5E8] drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]'
                                    }`}
                                    aria-hidden="true"
                                  />
                                )}
                              </button>
                              <span className="mt-1 flex h-1.5 items-center justify-center" aria-hidden="true">
                                {isRecommended && (
                                  <span
                                    data-testid="drawer-swatch-recommended-dot"
                                    className="h-1 w-1 rounded-full bg-[#D8B268] shadow-[0_0_4px_rgba(216,178,104,0.7)]"
                                  />
                                )}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                      {/* Compact preference toggles tucked under Table Surface */}
                      <div className="space-y-1.5 pt-0.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-[#D8D3C5] leading-tight">
                              Match surface to deck
                            </p>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={matchDeckTheme}
                            title="Auto-pair each deck with its default table"
                            onClick={onToggleMatchDeckTheme}
                            className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54] ${
                              matchDeckTheme
                                ? 'border-[#C89B54] bg-[#C89B54]/80'
                                : 'border-[#FAF7F0]/20 bg-[#FAF7F0]/10'
                            }`}
                          >
                            <span className="sr-only">Match surface to deck</span>
                            <span
                              aria-hidden="true"
                              className={`inline-block h-3.5 w-3.5 rounded-full bg-[#FAF7F0] shadow transition-transform ${
                                matchDeckTheme ? 'translate-x-4' : 'translate-x-0.5'
                              }`}
                            />
                          </button>
                        </div>

                        {isTarotActive && (
                          <div className="flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-xs font-medium text-[#D8D3C5] leading-tight">
                                Tarot Reversals
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={onToggleTarotReversals}
                              aria-pressed={tarotReversals}
                              title="Allow inverted cards during Tarot shuffles"
                              className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54] ${
                                tarotReversals
                                  ? 'bg-[#C89B54] text-[#111113]'
                                  : 'bg-[#FAF7F0]/10 text-[#D8D3C5] hover:bg-[#FAF7F0]/15'
                              }`}
                            >
                              {tarotReversals ? 'Enabled' : 'Upright Only'}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Card Back Finish — relocated into the unified Deck & Back switcher */}
                    <div className="space-y-2 border-t border-[#FAF7F0]/10 pt-2.5">
                      <div className="flex items-center justify-between gap-2.5">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            className="relative flex aspect-[5/7] w-6 shrink-0 items-center justify-center overflow-hidden rounded-[3px] border border-[#EDE4CF]/80 p-[0.5px] shadow-sm"
                            style={{ backgroundColor: getCardBackPlateSpec(resolvePublicCardBackId(cardBack)).groundColor }}
                            aria-hidden="true"
                          >
                            <img
                              src={getCardBackThumbSrc(resolvePublicCardBackId(cardBack))}
                              alt=""
                              loading="lazy"
                              decoding="async"
                              referrerPolicy="no-referrer"
                              className={`max-h-full max-w-full ${getCardBackThumbScaleClass(resolvePublicCardBackId(cardBack))} object-contain select-none pointer-events-none`}
                            />
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-[#D8D3C5] leading-tight">
                              Deck &amp; Back
                            </p>
                            <p className="truncate text-[11px] text-[#B6B6BC]">
                              {CARD_BACKS[resolvePublicCardBackId(cardBack)].label} ·{' '}
                              <DeckFullLabel
                                deck={CARD_BACKS[resolvePublicCardBackId(cardBack)].deckOrigin}
                                tier={CARD_BACKS[resolvePublicCardBackId(cardBack)].tier}
                              />
                            </p>
                          </div>
                        </div>
                        {onOpenDeckBackSwitcher && (
                          <button
                            type="button"
                            data-testid="menu-open-deck-back-btn"
                            onClick={() => {
                              onClose();
                              onOpenDeckBackSwitcher('backs');
                            }}
                            className="shrink-0 rounded-lg border border-[#C89B54]/40 bg-[#C89B54]/14 px-2.5 py-1 text-[11px] font-medium text-[#F4D898] hover:border-[#D4AB60] hover:bg-[#C89B54]/24 hover:text-[#FAF7F0] transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54]"
                          >
                            Change…
                          </button>
                        )}
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <p className="text-xs font-medium text-[#D8D3C5] leading-tight">
                          Match back to deck
                        </p>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={matchDeckCardBack}
                          data-testid="match-card-back-switch"
                          title="Use each deck's native back (personal view)"
                          onClick={onToggleMatchDeckCardBack}
                          className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54] ${
                            matchDeckCardBack
                              ? 'border-[#C89B54] bg-[#C89B54]/80'
                              : 'border-[#FAF7F0]/20 bg-[#FAF7F0]/10'
                          }`}
                        >
                          <span className="sr-only">Match back to deck</span>
                          <span
                            aria-hidden="true"
                            className={`inline-block h-3.5 w-3.5 rounded-full bg-[#FAF7F0] shadow transition-transform motion-reduce:transition-none ${
                              matchDeckCardBack ? 'translate-x-4' : 'translate-x-0.5'
                            }`}
                          />
                        </button>
                      </div>
                    </div>

                    {/* Global Mute / Sound Calibration & Controller Haptics */}
                    <div className="grid grid-cols-1 gap-2.5 border-t border-[#FAF7F0]/10 pt-2.5 min-[420px]:grid-cols-2">
                      <div className="min-w-0 space-y-1.5">
                        <div className="flex items-center justify-between gap-1.5">
                          <label
                            htmlFor="sound-volume-slider"
                            className="truncate text-xs font-medium text-[#D8D3C5]"
                          >
                            Parlor Audio
                          </label>
                          <button
                            type="button"
                            data-testid="toggle-global-sound"
                            onClick={onToggleSound}
                            aria-pressed={soundEnabled}
                            title={formatSoundCalibrationLabel(soundEnabled, soundVolume)}
                            className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54] ${
                              soundEnabled
                                ? 'border-[#C89B54]/60 bg-[#C89B54]/20 text-[#F7E3B4]'
                                : 'border-[#FAF7F0]/14 bg-[#FAF7F0]/8 text-[#D8D3C5] hover:bg-[#FAF7F0]/14'
                            }`}
                          >
                            {soundEnabled ? (
                              <Volume2 className="h-3 w-3" aria-hidden="true" />
                            ) : (
                              <VolumeX className="h-3 w-3" aria-hidden="true" />
                            )}
                            {soundEnabled ? 'On' : 'Muted'}
                          </button>
                        </div>
                        <input
                          id="sound-volume-slider"
                          type="range"
                          min={0}
                          max={100}
                          value={Math.round(soundVolume * 100)}
                          onChange={(e) => onSoundVolumeChange(Number(e.target.value) / 100)}
                          disabled={!soundEnabled}
                          className="tactile-slider w-full disabled:opacity-40"
                        />
                        <p className="truncate font-mono text-[9.5px] text-[#9E988C]">
                          {soundEnabled
                            ? `Riffle foley & ambient · ${Math.round(soundVolume * 100)}%`
                            : 'Muted for public transit'}
                        </p>
                      </div>

                      <div className="min-w-0 space-y-1.5">
                        <div className="flex items-center justify-between gap-1.5">
                          <label
                            htmlFor="haptic-intensity-slider"
                            className="truncate text-xs font-medium text-[#D8D3C5]"
                          >
                            Haptics
                          </label>
                          <button
                            type="button"
                            onClick={onToggleHaptics}
                            aria-pressed={hapticsEnabled}
                            className="shrink-0 rounded-md border border-[#FAF7F0]/14 px-2 py-0.5 text-[11px] font-medium bg-[#FAF7F0]/8 text-[#FAF7F0] hover:bg-[#FAF7F0]/15 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54]"
                          >
                            {hapticsEnabled ? 'On' : 'Off'}
                          </button>
                        </div>
                        <input
                          id="haptic-intensity-slider"
                          type="range"
                          min={10}
                          max={100}
                          value={Math.round(hapticIntensity * 100)}
                          onChange={(e) => onHapticIntensityChange(Number(e.target.value) / 100)}
                          disabled={!hapticsEnabled}
                          className="tactile-slider w-full disabled:opacity-40"
                        />
                        <p className="truncate font-mono text-[9.5px] text-[#9E988C]">
                          {hapticsEnabled ? `Tactile pulse · ${Math.round(hapticIntensity * 100)}%` : 'Vibration off'}
                        </p>
                      </div>
                    </div>

                    {/* Travel & Cabin Ergonomics: Contrast, Reduced Motion, Confirm to Play, Embossed Braille */}
                    <div className="mt-2.5 space-y-2 border-t border-[#FAF7F0]/10 pt-2.5">
                      <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#A89E8B]">
                        Travel &amp; Cabin Ergonomics
                      </p>

                      {/* Cabin High-Contrast Register */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-xs font-medium text-[#D8D3C5] leading-tight">
                            Cabin Contrast
                          </p>
                          <p className="truncate text-[10px] text-[#9E988C] leading-tight">
                            Crisper trim in dim light
                          </p>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={contrastMode === 'high'}
                          data-testid="toggle-contrast-mode"
                          onClick={onToggleContrastMode}
                          className={`shrink-0 rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54] ${
                            contrastMode === 'high'
                              ? 'border-[#E6C580]/75 bg-[#C89B54]/24 text-[#FAF0D7]'
                              : 'border-[#FAF7F0]/16 bg-[#FAF7F0]/8 text-[#D8D3C5] hover:bg-[#FAF7F0]/14'
                          }`}
                        >
                          {contrastMode === 'high' ? 'High' : 'Standard'}
                        </button>
                      </div>

                      {/* Reduced Motion / Battery Saver */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-xs font-medium text-[#D8D3C5] leading-tight">
                            Reduced Motion
                          </p>
                          <p className="truncate text-[10px] text-[#9E988C] leading-tight">
                            {isOsReducedMotionPreferred() && !reducedMotion
                              ? 'OS reduced motion active'
                              : 'Snappier deals · lower battery draw'}
                          </p>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={reducedMotion}
                          data-testid="toggle-reduced-motion"
                          onClick={onToggleReducedMotion}
                          className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54] ${
                            reducedMotion
                              ? 'border-[#C89B54] bg-[#C89B54]/80'
                              : 'border-[#FAF7F0]/20 bg-[#FAF7F0]/10'
                          }`}
                        >
                          <span className="sr-only">Reduced Motion</span>
                          <span
                            aria-hidden="true"
                            className={`inline-block h-3.5 w-3.5 rounded-full bg-[#FAF7F0] shadow transition-transform ${
                              reducedMotion ? 'translate-x-4' : 'translate-x-0.5'
                            }`}
                          />
                        </button>
                      </div>

                      {/* Double-Tap / Confirm to Play Tap-Safety Guard */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-xs font-medium text-[#D8D3C5] leading-tight">
                            Confirm to Play
                          </p>
                          <p className="truncate text-[10px] text-[#9E988C] leading-tight">
                            Double-tap cards to avoid brushes
                          </p>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={confirmToPlay}
                          data-testid="toggle-confirm-to-play"
                          onClick={onToggleConfirmToPlay}
                          className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54] ${
                            confirmToPlay
                              ? 'border-[#C89B54] bg-[#C89B54]/80'
                              : 'border-[#FAF7F0]/20 bg-[#FAF7F0]/10'
                          }`}
                        >
                          <span className="sr-only">Confirm to Play</span>
                          <span
                            aria-hidden="true"
                            className={`inline-block h-3.5 w-3.5 rounded-full bg-[#FAF7F0] shadow transition-transform ${
                              confirmToPlay ? 'translate-x-4' : 'translate-x-0.5'
                            }`}
                          />
                        </button>
                      </div>

                      {/* Optional Blind-Embossed Visual Braille Card Margin Toggle */}
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-medium text-[#D8D3C5]">
                          Embossed Braille
                        </span>
                        <button
                          type="button"
                          data-testid="toggle-embossed-braille"
                          onClick={onToggleEmbossedBraille}
                          aria-pressed={embossedBraille}
                          className="shrink-0 rounded-md border border-[#FAF7F0]/14 px-2 py-0.5 text-[11px] font-medium bg-[#FAF7F0]/8 text-[#FAF7F0] hover:bg-[#FAF7F0]/15 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54]"
                        >
                          {embossedBraille ? 'On' : 'Off'}
                        </button>
                      </div>
                    </div>

                    <InstallParlorAction />
                    <OfflineParlorPanel />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

      {/* Carved Bottom Walnut Apron & Machined Brass Drawer Pull Handle (tap or swipe up to slide shut) */}
      <button
        type="button"
        onPointerDown={handlePullPointerDown}
        onPointerMove={handlePullPointerMove}
        onPointerUp={(e) => finishPullDrag(e, false)}
        onPointerCancel={(e) => finishPullDrag(e, true)}
        onDragStart={(e) => e.preventDefault()}
        onClick={() => {
          if (suppressNextClickRef.current) {
            suppressNextClickRef.current = false;
            return;
          }
          onClose();
        }}
        aria-label="Slide parlor drawer shut"
        className="group relative z-10 mt-1 flex w-full shrink-0 touch-none select-none flex-col items-center justify-center gap-1.5 rounded-b-[14px] py-2 text-[#D9C79E] cursor-grab active:cursor-grabbing active:translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72]"
      >
        {/* Escutcheon Mounts + Machined Brushed Brass Pull Bar */}
        <span
          aria-hidden="true"
          className="relative flex h-2.5 w-32 sm:w-40 items-center justify-between px-1.5"
        >
          <span className="h-2 w-2 rounded-full border border-[#4B310C] bg-[radial-gradient(circle_at_35%_30%,#FFF4CD,#C89B54_60%,#634011)] shadow-sm" />
          <span
            className="h-[6px] flex-1 mx-1 rounded-full border border-[#4B310C]/80 transition-all duration-200 group-hover:brightness-110"
            style={{
              background:
                'linear-gradient(180deg, #F6E2A8 0%, #CFA04E 48%, #855B1B 100%)',
              boxShadow:
                '0 2px 5px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,248,224,0.6)',
            }}
          />
          <span className="h-2 w-2 rounded-full border border-[#4B310C] bg-[radial-gradient(circle_at_35%_30%,#FFF4CD,#C89B54_60%,#634011)] shadow-sm" />
        </span>
        <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#C9B791] transition-colors group-hover:text-[#F6DFA2]">
          <ChevronUp className="h-3 w-3 transition-transform duration-150 group-hover:-translate-y-0.5" aria-hidden="true" />
          Slide Shut
        </span>
      </button>
    </div>
  </div>
  );
};
