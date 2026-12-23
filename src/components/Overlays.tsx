import React, { useRef } from 'react';
import {
  BookOpen,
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
  Smartphone,
  Spade,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { TABLE_THEME_LIST, type TableThemeId } from '../engine/tableThemes';
import type { ConnectedControllerInfo } from '../hooks/useGamepadInput';
import { useDialogFocus } from '../hooks/useDialogFocus';
import { FooterAlmanacDateline } from './FooterAlmanacDateline';

export interface HistoryEntry {
  id: string;
  timestamp: string;
  category: 'Card Draw' | 'Deck Shuffle' | 'Dice Roll' | 'Euchre' | 'Dominoes';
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
        className="flex h-full w-full max-w-md flex-col border-l border-[#C89B54]/28 bg-[#0B0B0D]/66 text-[#F5F1E6] shadow-[0_24px_64px_rgba(0,0,0,0.72)] backdrop-blur-2xl focus:outline-none"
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
                  <p className="mt-1 text-sm font-semibold text-[#FAF7F0]">{entry.summary}</p>
                  <p className="mt-0.5 text-xs text-[#C6D2CC]">{entry.detail}</p>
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
        className="w-full max-w-2xl rounded-2xl border border-[#C89B54]/30 bg-[#0B0B0D]/68 p-6 text-[#F5F1E6] shadow-[0_24px_64px_rgba(0,0,0,0.72)] backdrop-blur-2xl focus:outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#FAF7F0]/10 pb-4">
          <div>
            <h2 id="controls-guide-heading" className="font-display optical-align text-xl font-semibold text-[#FAF7F0]">
              Tactile Controls &amp; Haptics
            </h2>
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

interface ParlorMenuDrawerProps {
  open: boolean;
  mode: 'cards' | 'euchre' | 'dominoes' | 'dice';
  activeModeMeta?: string;
  activeSurfaceLabel?: string;
  historyCount: number;
  notesCount: number;
  chapbookCount: number;
  controllerName: string | null;
  tableTheme: TableThemeId;
  matchDeckTheme: boolean;
  soundEnabled: boolean;
  soundVolume: number;
  hapticsEnabled: boolean;
  hapticIntensity: number;
  tarotReversals: boolean;
  onSelectMode: (mode: 'cards' | 'euchre' | 'dominoes' | 'dice') => void;
  onOpenFoyer: () => void;
  onOpenGallery: () => void;
  onOpenTodayBroadside?: () => void;
  onOpenHistory: () => void;
  onOpenNotes: () => void;
  onOpenChapbook: () => void;
  onOpenControls: () => void;
  onSelectTableTheme: (theme: TableThemeId) => void;
  onToggleMatchDeckTheme: () => void;
  onToggleSound: () => void;
  onSoundVolumeChange: (v: number) => void;
  onToggleHaptics: () => void;
  onHapticIntensityChange: (v: number) => void;
  onToggleTarotReversals: () => void;
  onClose: () => void;
}

export const ParlorMenuDrawer: React.FC<ParlorMenuDrawerProps> = ({
  open,
  mode,
  activeModeMeta,
  activeSurfaceLabel,
  historyCount,
  notesCount,
  chapbookCount,
  controllerName,
  tableTheme,
  matchDeckTheme,
  soundEnabled,
  soundVolume,
  hapticsEnabled,
  hapticIntensity,
  tarotReversals,
  onSelectMode,
  onOpenFoyer,
  onOpenGallery,
  onOpenTodayBroadside,
  onOpenHistory,
  onOpenNotes,
  onOpenChapbook,
  onOpenControls,
  onSelectTableTheme,
  onToggleMatchDeckTheme,
  onToggleSound,
  onSoundVolumeChange,
  onToggleHaptics,
  onHapticIntensityChange,
  onToggleTarotReversals,
  onClose,
}) => {
  const drawerRef = useRef<HTMLDivElement | null>(null);
  useDialogFocus(open, drawerRef, onClose, true);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/48 px-2.5 sm:px-6 backdrop-blur-[5px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="parlor-menu-heading"
      onClick={onClose}
    >
      <div
        id="parlor-menu-drawer"
        ref={drawerRef}
        tabIndex={-1}
        className="parlor-desk-drawer relative flex max-h-[90dvh] w-full max-w-[960px] flex-col overflow-hidden rounded-b-2xl border-x border-b border-[#C89B54]/42 bg-[#081510]/94 text-[#F5F1E6] shadow-[0_28px_76px_rgba(0,0,0,0.84),inset_0_1px_0_rgba(255,232,188,0.18)] backdrop-blur-2xl focus:outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Beveled Walnut & Brass Drawer Lip */}
        <div
          aria-hidden="true"
          className="h-[5px] w-full shrink-0"
          style={{
            background:
              'linear-gradient(90deg, #2D170B 0%, #5A351C 18%, #C89B54 50%, #5A351C 82%, #2D170B 100%)',
          }}
        />

        {/* Drawer Header Bar */}
        <div className="flex items-center justify-between gap-4 border-b border-[#FAF7F0]/10 px-5 py-3.5 sm:px-7">
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
              <h2
                id="parlor-menu-heading"
                className="font-display optical-align text-lg sm:text-xl font-semibold text-[#FAF7F0]"
              >
                Parlor Drawer
              </h2>
              {(activeModeMeta || activeSurfaceLabel) && (
                <span className="text-xs text-[#C8B998] truncate">
                  {[activeModeMeta, activeSurfaceLabel].filter(Boolean).join(' · ')}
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

        {/* Fitted Three-Compartment Desk Drawer Interior */}
        <div className="scrollbar-quiet overscroll-contain flex-1 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:gap-7">
            {/* Compartment I: Rooms & Tables */}
            <nav aria-label="Rooms and tables" className="space-y-1.5 md:col-span-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#A89E8B] pb-1">
                Rooms &amp; Tables
              </p>

              <button
                type="button"
                aria-current={mode === 'cards' ? 'page' : undefined}
                onClick={() => {
                  onSelectMode('cards');
                  onClose();
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                  mode === 'cards'
                    ? 'bg-[#C89B54]/18 text-[#FAF7F0] border border-[#C89B54]/45'
                    : 'text-[#E2DFD9] border border-transparent hover:bg-[#FAF7F0]/8 hover:text-[#FAF7F0]'
                }`}
              >
                <span className="inline-flex items-center gap-3">
                  <Layers className="h-4 w-4 text-[#C89B54] shrink-0" aria-hidden="true" />
                  Card Table
                </span>
                {mode === 'cards' && (
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#E6C580]">
                    Active
                  </span>
                )}
              </button>

              <button
                type="button"
                aria-current={mode === 'euchre' ? 'page' : undefined}
                onClick={() => {
                  onSelectMode('euchre');
                  onClose();
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                  mode === 'euchre'
                    ? 'bg-[#C89B54]/18 text-[#FAF7F0] border border-[#C89B54]/45'
                    : 'text-[#E2DFD9] border border-transparent hover:bg-[#FAF7F0]/8 hover:text-[#FAF7F0]'
                }`}
              >
                <span className="inline-flex items-center gap-3">
                  <Spade className="h-4 w-4 text-[#C89B54] shrink-0" aria-hidden="true" />
                  Euchre Table
                </span>
                {mode === 'euchre' && (
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#E6C580]">
                    Active
                  </span>
                )}
              </button>

              <button
                type="button"
                aria-current={mode === 'dominoes' ? 'page' : undefined}
                onClick={() => {
                  onSelectMode('dominoes');
                  onClose();
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                  mode === 'dominoes'
                    ? 'bg-[#C89B54]/18 text-[#FAF7F0] border border-[#C89B54]/45'
                    : 'text-[#E2DFD9] border border-transparent hover:bg-[#FAF7F0]/8 hover:text-[#FAF7F0]'
                }`}
              >
                <span className="inline-flex items-center gap-3">
                  <LayoutGrid className="h-4 w-4 text-[#C89B54] shrink-0" aria-hidden="true" />
                  Domino Table
                </span>
                {mode === 'dominoes' && (
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#E6C580]">
                    Active
                  </span>
                )}
              </button>

              <button
                type="button"
                aria-current={mode === 'dice' ? 'page' : undefined}
                onClick={() => {
                  onSelectMode('dice');
                  onClose();
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                  mode === 'dice'
                    ? 'bg-[#C89B54]/18 text-[#FAF7F0] border border-[#C89B54]/45'
                    : 'text-[#E2DFD9] border border-transparent hover:bg-[#FAF7F0]/8 hover:text-[#FAF7F0]'
                }`}
              >
                <span className="inline-flex items-center gap-3">
                  <Dices className="h-4 w-4 text-[#C89B54] shrink-0" aria-hidden="true" />
                  Dice Tray
                </span>
                {mode === 'dice' && (
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#E6C580]">
                    Active
                  </span>
                )}
              </button>

              <div className="my-2 border-t border-[#FAF7F0]/10 pt-2 space-y-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenGallery();
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-left text-sm font-medium text-[#E2DFD9] border border-transparent hover:bg-[#FAF7F0]/8 hover:text-[#FAF7F0] transition-colors"
                >
                  <span className="inline-flex items-center gap-3">
                    <BookOpen className="h-4 w-4 text-[#C89B54] shrink-0" aria-hidden="true" />
                    Gallery Hall
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenFoyer();
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-left text-sm font-medium text-[#E2DFD9] border border-transparent hover:bg-[#FAF7F0]/8 hover:text-[#FAF7F0] transition-colors"
                >
                  <span className="inline-flex items-center gap-3">
                    <Compass className="h-4 w-4 text-[#C89B54] shrink-0" aria-hidden="true" />
                    Parlor Foyer
                  </span>
                </button>
              </div>
            </nav>

            {/* Compartment II: Ledger, Archive & Almanac */}
            <div className="space-y-4 border-t border-[#FAF7F0]/10 pt-5 md:col-span-4 md:border-l md:border-t-0 md:pl-6 md:pt-0">
              <div className="space-y-1.5">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#A89E8B] pb-1">
                  Ledger &amp; Controls
                </p>
                <button
                  type="button"
                  onClick={onOpenHistory}
                  className="flex w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-left text-sm font-medium text-[#E2DFD9] hover:bg-[#FAF7F0]/8 hover:text-[#FAF7F0] transition-colors"
                >
                  <span className="inline-flex items-center gap-3">
                    <History className="h-4 w-4 text-[#C89B54] shrink-0" aria-hidden="true" />
                    Table Log
                  </span>
                  {historyCount > 0 && (
                    <span className="font-mono text-xs text-[#B6B6BC] tabular-nums">
                      {historyCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={onOpenNotes}
                  data-testid="menu-notes-btn"
                  className="flex w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-left text-sm font-medium text-[#E2DFD9] hover:bg-[#FAF7F0]/8 hover:text-[#FAF7F0] transition-colors"
                >
                  <span className="inline-flex items-center gap-3">
                    <PenLine className="h-4 w-4 text-[#C89B54] shrink-0" aria-hidden="true" />
                    Ledger Notes
                  </span>
                  {notesCount > 0 && (
                    <span className="font-mono text-xs text-[#B6B6BC] tabular-nums">
                      {notesCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={onOpenChapbook}
                  data-testid="menu-chapbook-btn"
                  className="flex w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-left text-sm font-medium text-[#E2DFD9] hover:bg-[#FAF7F0]/8 hover:text-[#FAF7F0] transition-colors"
                >
                  <span className="inline-flex items-center gap-3">
                    <ScrollText className="h-4 w-4 text-[#C89B54] shrink-0" aria-hidden="true" />
                    Chapbook
                  </span>
                  {chapbookCount > 0 && (
                    <span className="font-mono text-xs text-[#B6B6BC] tabular-nums">
                      {chapbookCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={onOpenControls}
                  className="flex w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-left text-sm font-medium text-[#E2DFD9] hover:bg-[#FAF7F0]/8 hover:text-[#FAF7F0] transition-colors"
                >
                  <span className="inline-flex items-center gap-3">
                    <Gamepad2 className="h-4 w-4 text-[#C89B54] shrink-0" aria-hidden="true" />
                    Input &amp; Controller Guide
                  </span>
                  {controllerName && (
                    <span className="max-w-[110px] truncate text-xs text-[#E6C580]">
                      {controllerName}
                    </span>
                  )}
                </button>
              </div>

              {onOpenTodayBroadside && (
                <div className="border-t border-[#FAF7F0]/10 pt-3.5 space-y-1.5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#A89E8B]">
                    Today&apos;s Almanac
                  </p>
                  <FooterAlmanacDateline
                    onOpenTodayBroadside={() => {
                      onClose();
                      onOpenTodayBroadside();
                    }}
                    className="!justify-start text-left"
                  />
                </div>
              )}
            </div>

            {/* Compartment III: Table Surface, Audio & Haptics */}
            <div className="space-y-4 border-t border-[#FAF7F0]/10 pt-5 md:col-span-4 md:border-l md:border-t-0 md:pl-6 md:pt-0">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#A89E8B]">
                Table &amp; Audio
              </p>

              {/* Switchable Table Surface Finish (3×2 grid) */}
              <div className="space-y-2.5">
                <p className="text-xs font-medium text-[#D8D3C5]">Table Surface</p>
                <div
                  className="grid grid-cols-3 gap-1.5"
                  role="radiogroup"
                  aria-label="Choose table surface finish"
                >
                  {TABLE_THEME_LIST.map((option) => {
                    const active = option.id === tableTheme;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        aria-label={option.label}
                        title={`${option.label} — ${option.subtitle}`}
                        onClick={() => onSelectTableTheme(option.id)}
                        className={`flex flex-col items-center gap-1 rounded-lg border px-2 py-2 text-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54] ${
                          active
                            ? 'border-[#C89B54] bg-[#C89B54]/18 text-[#FAF7F0]'
                            : 'border-[#FAF7F0]/12 bg-[#FAF7F0]/[0.05] text-[#DDDAD4] hover:border-[#FAF7F0]/25 hover:text-[#FAF7F0]'
                        }`}
                      >
                        <span
                          className="h-4 w-4 rounded-full border border-[#FAF7F0]/45 shadow-inner"
                          style={{ backgroundColor: option.swatchHex }}
                          aria-hidden="true"
                        />
                        <span className="text-[11px] font-semibold leading-tight">
                          {option.shortName}
                        </span>
                        <span className="text-[10px] leading-none text-[#B6B6BC]">
                          {option.materialLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#D8D3C5]">Match surface to deck</p>
                    <p className="text-[11px] text-[#B6B6BC]">
                      Auto-pair each deck with its default table
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={matchDeckTheme}
                    onClick={onToggleMatchDeckTheme}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54] ${
                      matchDeckTheme
                        ? 'border-[#C89B54] bg-[#C89B54]/80'
                        : 'border-[#FAF7F0]/20 bg-[#FAF7F0]/10'
                    }`}
                  >
                    <span className="sr-only">Match surface to deck</span>
                    <span
                      aria-hidden="true"
                      className={`inline-block h-4 w-4 rounded-full bg-[#FAF7F0] shadow transition-transform ${
                        matchDeckTheme ? 'translate-x-5' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label htmlFor="sound-volume-slider" className="text-xs font-medium text-[#D8D3C5]">
                    Tabletop Sound
                  </label>
                  <button
                    type="button"
                    onClick={onToggleSound}
                    aria-pressed={soundEnabled}
                    className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium bg-[#FAF7F0]/10 text-[#FAF7F0] hover:bg-[#FAF7F0]/15 transition-colors"
                  >
                    {soundEnabled ? (
                      <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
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
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label htmlFor="haptic-intensity-slider" className="text-xs font-medium text-[#D8D3C5]">
                    Controller &amp; Touch Haptics
                  </label>
                  <button
                    type="button"
                    onClick={onToggleHaptics}
                    aria-pressed={hapticsEnabled}
                    className="rounded-md px-2.5 py-1 text-xs font-medium bg-[#FAF7F0]/10 text-[#FAF7F0] hover:bg-[#FAF7F0]/15 transition-colors"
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
              </div>

              <div className="flex items-center justify-between border-t border-[#FAF7F0]/10 pt-3">
                <div>
                  <p className="text-xs font-medium text-[#D8D3C5]">Tarot Reversals</p>
                  <p className="text-[11px] text-[#B6B6BC]">Allow inverted cards during shuffles</p>
                </div>
                <button
                  type="button"
                  onClick={onToggleTarotReversals}
                  aria-pressed={tarotReversals}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    tarotReversals
                      ? 'bg-[#C89B54] text-[#111113]'
                      : 'bg-[#FAF7F0]/10 text-[#D8D3C5] hover:bg-[#FAF7F0]/15'
                  }`}
                >
                  {tarotReversals ? 'Enabled' : 'Upright Only'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Carved Bottom Brass Drawer Pull Lip */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Slide parlor drawer shut"
          className="group flex w-full shrink-0 flex-col items-center justify-center gap-1 border-t border-[#C89B54]/24 bg-[#140B06]/85 py-2.5 text-[11px] tracking-[0.12em] uppercase text-[#C9B996] hover:bg-[#1E1008]/90 hover:text-[#F4D898] transition-colors"
        >
          <span
            aria-hidden="true"
            className="h-1 w-14 rounded-full bg-gradient-to-r from-[#8E6321] via-[#E8C57B] to-[#8E6321] shadow-[0_1px_2px_rgba(0,0,0,0.65)] transition-all group-hover:w-20"
          />
          <span className="inline-flex items-center gap-1 font-mono text-[10px]">
            <ChevronUp className="h-3 w-3" aria-hidden="true" />
            Slide Shut
          </span>
        </button>
      </div>
    </div>
  );
};
