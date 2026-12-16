import React, { useEffect, useRef } from 'react';
import { Gamepad2, Keyboard, MousePointerClick, Smartphone, Trash2, Volume2, VolumeX, X } from 'lucide-react';
import { TABLE_THEME_LIST, type TableThemeId } from '../engine/tableThemes';
import type { ConnectedControllerInfo } from '../hooks/useGamepadInput';

function useDialogFocus(open: boolean, containerRef: React.RefObject<HTMLDivElement | null>, onClose: () => void, trapFocus = true) {
  useEffect(() => {
    if (!open) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const container = containerRef.current;

    const getFocusable = () => {
      if (!container) return [] as HTMLElement[];
      return Array.from(
        container.querySelectorAll<HTMLElement>(
          'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'
        )
      );
    };

    const focusables = getFocusable();
    (focusables[0] ?? container)?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (trapFocus && e.key === 'Tab') {
        const list = getFocusable();
        if (list.length === 0) return;
        const first = list[0];
        const last = list[list.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      previousFocus?.focus();
    };
  }, [open, containerRef, onClose, trapFocus]);
}

export interface HistoryEntry {
  id: string;
  timestamp: string;
  category: 'Card Draw' | 'Deck Shuffle' | 'Dice Roll';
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
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="table-log-heading"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        className="flex h-full w-full max-w-md flex-col border-l border-[#C89B54]/25 bg-[#121C18] text-[#F5F1E6] shadow-2xl focus:outline-none"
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
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-[#D6CFC0] hover:bg-[#FAF7F0]/10 hover:text-[#FAF7F0] transition-colors whitespace-nowrap shrink-0"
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

        <div className="flex-1 overflow-y-auto px-6 py-4">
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="controls-guide-heading"
      onClick={onClose}
    >
      <div
        ref={modalRef}
        tabIndex={-1}
        className="w-full max-w-2xl rounded-2xl border border-[#C89B54]/30 bg-[#121D19] p-6 text-[#F5F1E6] shadow-2xl focus:outline-none"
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
              Pull <strong>Left Stick (left/down or L2)</strong> and <strong>Right Stick (right/down or R2)</strong> independently: each stick&apos;s travel drops cards 1-to-1 from its hand with left/right rumble ticks. Move both sticks evenly for a <strong>100% Faro weave</strong>, or let one hand lead to drop natural clumps. Face buttons: <strong>A</strong> draw/bridge/roll · <strong>B</strong> flip/cancel · <strong>X</strong> riffle/add d6 · <strong>Y</strong> reset · <strong>LB/RB</strong> switch table.
            </p>
            <p className="text-xs text-[#E6C580]">
              {controllerName
                ? hasReceivedInput
                  ? `Connected & responding: ${controllerName}`
                  : `Connected: ${controllerName} — press A or move a stick to test.`
                : 'Connect any Xbox, PlayStation, Stadia, or USB/Bluetooth gamepad and press a button to wake it.'}
            </p>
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
            {controllerName && !hasReceivedInput && controllers.some((c) => c.active && (c.isStadia || !c.isStandardMapping)) && (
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
              Use <strong>A / D (← / →)</strong> to adjust split balance, then hold <strong>Q</strong> (Left thumb) and <strong>E</strong> (Right thumb) independently—or hold both together for a perfect Faro weave. Hold <strong>Shift</strong> for slow single-card precision, tap <strong>Q / E</strong> to drop 1 leaf, <strong>Space</strong> to bridge, and <strong>Esc</strong> to square up.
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
            className="rounded-lg bg-[#C89B54] px-4 py-2 text-xs font-semibold text-[#131916] hover:bg-[#D7AC67] transition-colors whitespace-nowrap"
          >
            Back to Table
          </button>
        </div>
      </div>
    </div>
  );
};

interface AudioSettingsPopoverProps {
  open: boolean;
  tableTheme: TableThemeId;
  soundEnabled: boolean;
  soundVolume: number;
  hapticsEnabled: boolean;
  hapticIntensity: number;
  tarotReversals: boolean;
  onSelectTableTheme: (theme: TableThemeId) => void;
  onToggleSound: () => void;
  onSoundVolumeChange: (v: number) => void;
  onToggleHaptics: () => void;
  onHapticIntensityChange: (v: number) => void;
  onToggleTarotReversals: () => void;
  onClose: () => void;
}

export const AudioSettingsPopover: React.FC<AudioSettingsPopoverProps> = ({
  open,
  tableTheme,
  soundEnabled,
  soundVolume,
  hapticsEnabled,
  hapticIntensity,
  tarotReversals,
  onSelectTableTheme,
  onToggleSound,
  onSoundVolumeChange,
  onToggleHaptics,
  onHapticIntensityChange,
  onToggleTarotReversals,
  onClose,
}) => {
  const popoverRef = useRef<HTMLDivElement | null>(null);
  useDialogFocus(open, popoverRef, onClose, false);

  if (!open) return null;

  return (
    <>
      <div
        className="fixed inset-0 top-16 z-30"
        aria-hidden="true"
        onClick={onClose}
      />
      <div
        ref={popoverRef}
        tabIndex={-1}
        role="dialog"
        aria-labelledby="table-audio-heading"
        className="fixed right-4 top-[4.5rem] z-50 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-[#C89B54]/30 bg-[#121C19]/98 p-5 text-[#F5F1E6] shadow-2xl backdrop-blur-md focus:outline-none sm:right-6"
      >
        <div className="flex items-center justify-between pb-3 border-b border-[#FAF7F0]/10">
          <h2 id="table-audio-heading" className="font-display optical-align text-base font-semibold text-[#FAF7F0]">
            Table &amp; Audio
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close table and audio settings"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#B5C2BC] hover:bg-[#FAF7F0]/10"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {/* Switchable Table Surface Finish */}
          <div className="space-y-2 border-b border-[#FAF7F0]/10 pb-4">
            <p className="text-xs font-medium text-[#D8D3C5]">Table Surface</p>
            <div className="grid grid-cols-3 gap-1.5" role="radiogroup" aria-label="Choose table surface finish">
              {TABLE_THEME_LIST.map((option) => {
                const active = option.id === tableTheme;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onSelectTableTheme(option.id)}
                    className={`flex flex-col items-center gap-1.5 rounded-lg border px-2 py-2 text-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54] ${
                      active
                        ? 'border-[#C89B54] bg-[#C89B54]/15 text-[#FAF7F0]'
                        : 'border-[#FAF7F0]/12 bg-[#FAF7F0]/5 text-[#BFC9C4] hover:border-[#FAF7F0]/25 hover:text-[#FAF7F0]'
                    }`}
                  >
                    <span
                      className="h-4 w-4 rounded-full border border-[#FAF7F0]/40 shadow-inner"
                      style={{ backgroundColor: option.swatchHex }}
                      aria-hidden="true"
                    />
                    <span className="text-[11px] font-medium leading-tight">
                      {option.label.split(' ')[0]}
                    </span>
                  </button>
                );
              })}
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
                {soundEnabled ? <Volume2 className="h-3.5 w-3.5" aria-hidden="true" /> : <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />}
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
              <p className="text-[11px] text-[#B9C8C0]">Allow inverted cards during shuffles</p>
            </div>
            <button
              type="button"
              onClick={onToggleTarotReversals}
              aria-pressed={tarotReversals}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                tarotReversals
                  ? 'bg-[#C89B54] text-[#141A17]'
                  : 'bg-[#FAF7F0]/10 text-[#D8D3C5] hover:bg-[#FAF7F0]/15'
              }`}
            >
              {tarotReversals ? 'Enabled' : 'Upright Only'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
