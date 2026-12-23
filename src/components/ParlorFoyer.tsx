import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { RifflerollerWordmark } from './RifflerollerWordmark';
import {
  CardTableEmblem,
  DiceTableEmblem,
  DominoTableEmblem,
  GalleryHallEmblem,
} from './FoyerSpaceEmblems';
import tableFeltTexture from '../assets/images/table_baize_felt_1797437003642.webp';
import { soundEngine } from '../engine/soundEngine';
import { FooterAlmanacDateline, FooterImprint } from './FooterAlmanacDateline';
import type { ParlorUserIdentity } from '../engine/parlorAuth';
import type { GamepadAnalogFrame } from '../hooks/useGamepadInput';

export type FoyerDestination = 'gallery' | 'cards' | 'dominoes' | 'dice';

interface ParlorFoyerProps {
  skipFoyerOnReturn: boolean;
  onToggleSkipFoyer: () => void;
  onEnterRoom: (room: FoyerDestination) => void;
  onOpenTodayBroadside: () => void;
  onOpenControls: () => void;
  parlorIdentity?: ParlorUserIdentity | null;
  onOpenAccount?: () => void;
  onOpenPrivacy?: () => void;
  controlsOpen: boolean;
  controllerName?: string | null;
  gamepadFrameRef?: React.MutableRefObject<GamepadAnalogFrame>;
  registerGamepadActions?: (actions: {
    primary: () => void;
    secondary: () => void;
    tertiary: () => void;
    reset: () => void;
    dpadLeft?: () => void;
    dpadRight?: () => void;
    dpadDown?: () => void;
  }) => void;
}

/**
 * Quiet dark-baize plate frame holding an iconographic copperplate/woodblock emblem.
 */
const RoomEmblemFrame: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg bg-[#081510]/95 ring-1 ring-inset ring-[#C89B54]/20 transition-all duration-300 group-hover:ring-[#E6C580]/52 group-focus-visible:ring-[#E6C580]/58 group-data-[selected=true]:ring-[#E6C580]/58">
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 opacity-70 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 group-data-[selected=true]:opacity-100"
      style={{
        background:
          'radial-gradient(ellipse 76% 72% at 50% 46%, rgba(218, 174, 98, 0.19) 0%, rgba(15, 42, 31, 0.28) 54%, rgba(6, 15, 11, 0) 100%)',
      }}
    />
    <div className="relative h-full w-full">{children}</div>
  </div>
);

const DOORWAYS: Array<{
  id: FoyerDestination;
  numeral: string;
  title: string;
  subtitle: string;
  description: string;
  actionLabel: string;
  shortcut: string;
  renderEmblem: () => React.ReactNode;
}> = [
  {
    id: 'gallery',
    numeral: 'I',
    title: 'Gallery Hall',
    subtitle: 'Woodblock Plates & Lore',
    description:
      'Examine 210 woodblock plates, four bespoke decks, court lore, and the parlor ledger.',
    actionLabel: 'Enter Hall',
    shortcut: '1',
    renderEmblem: () => <GalleryHallEmblem />,
  },
  {
    id: 'cards',
    numeral: 'II',
    title: 'Card Table',
    subtitle: 'Riffle, Cut & Deal',
    description:
      'Riffle-shuffle four historic editions leaf by leaf, cut by hand, and press broadsides.',
    actionLabel: 'Take a Seat',
    shortcut: '2',
    renderEmblem: () => <CardTableEmblem />,
  },
  {
    id: 'dominoes',
    numeral: 'III',
    title: 'Domino Table',
    subtitle: 'Bone, Ivory & Topple',
    description:
      'Shuffle the boneyard face-down, align tiles with subtle magnetic snap, or build toppling trails.',
    actionLabel: 'Arrange Bones',
    shortcut: '3',
    renderEmblem: () => <DominoTableEmblem />,
  },
  {
    id: 'dice',
    numeral: 'IV',
    title: 'Dice Table',
    subtitle: 'Polyhedra & Baize',
    description:
      'Shake and cast ivory, brass, and obsidian dice from d2 to d100 on wool baize.',
    actionLabel: 'Cast the Dice',
    shortcut: '4',
    renderEmblem: () => <DiceTableEmblem />,
  },
];

export const ParlorFoyer: React.FC<ParlorFoyerProps> = ({
  skipFoyerOnReturn,
  onToggleSkipFoyer,
  onEnterRoom,
  onOpenTodayBroadside,
  onOpenControls,
  parlorIdentity = null,
  onOpenAccount,
  onOpenPrivacy,
  controlsOpen,
  controllerName = null,
  gamepadFrameRef,
  registerGamepadActions,
}) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const selectedIndexRef = useRef<number | null>(null);
  selectedIndexRef.current = selectedIndex;
  const cardRefs = useRef<Array<HTMLButtonElement | null>>([null, null, null, null]);

  const playEntranceCue = useCallback((room: FoyerDestination) => {
    if (room === 'dice') {
      soundEngine.playDieHold(false, 0);
    } else if (room === 'dominoes') {
      soundEngine.playDominoClack(0, 0.72, 'bone');
    } else {
      soundEngine.playCardFlip(0);
    }
  }, []);

  const handleChoose = useCallback(
    (room: FoyerDestination) => {
      playEntranceCue(room);
      onEnterRoom(room);
    },
    [onEnterRoom, playEntranceCue]
  );

  const stepSelection = useCallback((delta: -1 | 1, moveFocus: boolean) => {
    setSelectedIndex((prev) => {
      const next =
        prev === null
          ? delta > 0
            ? 0
            : DOORWAYS.length - 1
          : (prev + delta + DOORWAYS.length) % DOORWAYS.length;
      if (moveFocus) {
        window.requestAnimationFrame(() => {
          cardRefs.current[next]?.focus({ preventScroll: true });
        });
      }
      return next;
    });
  }, []);

  // Auto-highlight the first doorway when a controller is connected so A/Cross works immediately
  useEffect(() => {
    if (controllerName && selectedIndexRef.current === null) {
      setSelectedIndex(0);
    }
  }, [controllerName]);

  // Quick keyboard entry: 1 / 2 / 3 to enter directly, Left / Right arrows to step doorways
  useEffect(() => {
    if (controlsOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      if (e.key === '1') {
        e.preventDefault();
        handleChoose('gallery');
      } else if (e.key === '2') {
        e.preventDefault();
        handleChoose('cards');
      } else if (e.key === '3') {
        e.preventDefault();
        handleChoose('dominoes');
      } else if (e.key === '4') {
        e.preventDefault();
        handleChoose('dice');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepSelection(1, true);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepSelection(-1, true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [controlsOpen, handleChoose, stepSelection]);

  // Register gamepad actions (D-pad / LB / RB to choose doorway, A / Cross to enter)
  useEffect(() => {
    if (!registerGamepadActions) return;
    if (controlsOpen) {
      registerGamepadActions({
        primary: () => {},
        secondary: () => {},
        tertiary: () => {},
        reset: () => {},
      });
      return;
    }

    registerGamepadActions({
      primary: () => {
        const idx = selectedIndexRef.current ?? 0;
        handleChoose(DOORWAYS[idx].id);
      },
      secondary: () => {},
      tertiary: () => {},
      reset: () => {},
      dpadLeft: () => stepSelection(-1, false),
      dpadRight: () => stepSelection(1, false),
    });

    return () => {
      registerGamepadActions({
        primary: () => {},
        secondary: () => {},
        tertiary: () => {},
        reset: () => {},
      });
    };
  }, [controlsOpen, handleChoose, registerGamepadActions, stepSelection]);

  // Poll left analog stick flicks only while a controller is connected on the Foyer
  useEffect(() => {
    if (!controllerName || !gamepadFrameRef || controlsOpen) return;
    let rafId = 0;
    let stickArmed = true;

    const tick = () => {
      rafId = window.requestAnimationFrame(tick);
      if (document.hidden) return;
      const axis = gamepadFrameRef.current.cutAxis;
      if (Math.abs(axis) < 0.28) {
        stickArmed = true;
      } else if (stickArmed && axis > 0.58) {
        stickArmed = false;
        stepSelection(1, false);
      } else if (stickArmed && axis < -0.58) {
        stickArmed = false;
        stepSelection(-1, false);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [controllerName, controlsOpen, gamepadFrameRef, stepSelection]);

  return (
    <div
      data-testid="parlor-foyer"
      className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-[#081510] text-[#F5F1E6]"
    >
      {/* Quiet macro baize texture & directional parlor lamplight */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <img
          src={tableFeltTexture}
          alt=""
          aria-hidden="true"
          decoding="async"
          fetchPriority="high"
          referrerPolicy="no-referrer"
          className="h-full w-full scale-[1.03] object-cover opacity-[0.22] blur-[1px]"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 72% 52% at 50% 18%, rgba(200, 155, 84, 0.11) 0%, rgba(11, 34, 26, 0.72) 56%, rgba(6, 14, 11, 0.96) 100%)',
          }}
        />
        {/* Delicate Leonardo folio corner registration ticks */}
        <div className="hidden sm:block absolute left-6 top-6 h-4 w-4 border-l border-t border-[#C89B54]/30" />
        <div className="hidden sm:block absolute right-6 top-6 h-4 w-4 border-r border-t border-[#C89B54]/30" />
        <div className="hidden sm:block absolute left-6 bottom-6 h-4 w-4 border-l border-b border-[#C89B54]/30" />
        <div className="hidden sm:block absolute right-6 bottom-6 h-4 w-4 border-r border-b border-[#C89B54]/30" />
      </div>

      {/* Main Centered Vestibule */}
      <main className="relative z-10 mx-auto flex w-full max-w-[1280px] flex-1 flex-col items-center justify-center px-5 py-10 sm:px-8 sm:py-12">
        {/* Grand Wordmark + Monogram Lockup */}
        <header className="flex flex-col items-center text-center">
          <div className="mb-1 sm:mb-2">
            <RifflerollerWordmark variant="foyer" />
          </div>

          <h1 className="sr-only">Riffleroller — The art of chance.</h1>

          <p className="mt-4 font-display italic text-lg sm:text-[1.35rem] tracking-[0.01em] text-[#E6C580]">
            The art of chance.
          </p>
        </header>

        {/* Four Co-Equal Doorway Plates */}
        <nav
          aria-label="Choose a room in the parlor"
          className="mt-9 sm:mt-11 grid w-full grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-4"
        >
          {DOORWAYS.map((room, idx) => {
            const isSelected = selectedIndex === idx;
            return (
              <button
                key={room.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                type="button"
                data-testid={`foyer-enter-${room.id}`}
                data-selected={isSelected ? 'true' : undefined}
                onMouseEnter={() => setSelectedIndex(null)}
                onClick={() => handleChoose(room.id)}
                className="foyer-doorway group relative flex flex-col rounded-xl border border-[#C89B54]/24 bg-[#0A1813]/82 p-4 sm:p-5 text-left shadow-[0_14px_34px_rgba(0,0,0,0.42)] transition-[transform,border-color,background-color,box-shadow] duration-200 ease-out hover:-translate-y-1 hover:border-[#D9B46A]/65 hover:bg-[#0D1E18]/90 hover:shadow-[4px_18px_40px_rgba(0,0,0,0.58)] focus-visible:-translate-y-1 focus-visible:border-[#E6BE72] focus-visible:bg-[#0D1E18]/90 data-[selected=true]:-translate-y-1 data-[selected=true]:border-[#E6BE72]/80 data-[selected=true]:bg-[#0D1E18]/92 data-[selected=true]:shadow-[4px_18px_40px_rgba(0,0,0,0.6)]"
              >
                {/* Minimal Engraved Space Emblem */}
                <RoomEmblemFrame>{room.renderEmblem()}</RoomEmblemFrame>

                {/* Room Index & Title */}
                <div className="mt-4 flex items-baseline justify-between gap-3">
                  <div className="flex items-baseline gap-2.5 min-w-0">
                    <span className="font-display italic text-sm text-[#CFA962]/85 shrink-0">
                      {room.numeral}.
                    </span>
                    <h2 className="font-display text-xl sm:text-[1.4rem] font-medium text-[#FAF5E8] transition-colors duration-150 group-hover:text-[#FFFBF0] group-data-[selected=true]:text-[#FFFBF0]">
                      {room.title}
                    </h2>
                  </div>
                  <span
                    aria-hidden="true"
                    className="hidden sm:inline font-mono text-[10px] tracking-[0.12em] text-[#9A9486] tabular-nums transition-colors duration-150 group-hover:text-[#D9B46A] group-data-[selected=true]:text-[#E6C580]"
                  >
                    {room.shortcut}
                  </span>
                </div>

                <p className="mt-0.5 text-[11px] tracking-[0.04em] text-[#B8A988]">
                  {room.subtitle}
                </p>

                <p className="mt-2.5 flex-1 text-xs sm:text-[13px] leading-relaxed text-[#C8C3B8]">
                  {room.description}
                </p>

                {/* Quiet hairline action footer */}
                <div className="mt-4 flex items-center justify-between border-t border-[#FAF7F0]/10 pt-3 text-xs font-medium text-[#E6C580]">
                  <span className="transition-colors duration-150 group-hover:text-[#FAF0D7] group-data-[selected=true]:text-[#FAF0D7]">
                    {room.actionLabel}
                  </span>
                  <ArrowRight
                    className="h-3.5 w-3.5 text-[#C89B54] transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#F4D898] group-data-[selected=true]:translate-x-1 group-data-[selected=true]:text-[#F4D898]"
                    aria-hidden="true"
                  />
                </div>
              </button>
            );
          })}
        </nav>

        <p className="mt-7 sm:mt-8 text-center text-sm leading-relaxed text-[#C9C0B0]">
          A tactile parlor for cards, dominoes, dice, and the gallery behind them. Built for touch, keyboard, or controller—choose where to begin.
        </p>
      </main>

      {/* Whisper-Quiet Bottom Colophon Strip */}
      <footer className="relative z-10 mx-auto w-full max-w-[1280px] px-5 pb-5 pt-2 sm:px-8 sm:pb-6">
        <div className="flex flex-col items-center gap-y-2.5 border-t border-[#FAF7F0]/10 pt-4 text-xs text-[#AEA89B] xl:flex-row xl:justify-between xl:gap-x-5">
          <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-2.5 select-none hover:text-[#E8DFCB] transition-colors">
            <input
              type="checkbox"
              checked={skipFoyerOnReturn}
              onChange={onToggleSkipFoyer}
              className="h-3.5 w-3.5 rounded border border-[#C89B54]/50 bg-[#07140F] accent-[#C89B54]"
            />
            <span>Open directly to my last room next time</span>
          </label>

          <FooterAlmanacDateline onOpenTodayBroadside={onOpenTodayBroadside} />

          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            {controllerName && (
              <>
                <span className="hidden sm:inline font-mono text-[11px] tracking-[0.04em] text-[#D8BC84]">
                  Stick / D-pad · A to enter
                </span>
                <span aria-hidden="true" className="hidden sm:inline text-[#C89B54]/40">·</span>
              </>
            )}
            {onOpenAccount && (
              <>
                <button
                  type="button"
                  onClick={onOpenAccount}
                  data-testid="foyer-account-btn"
                  className="rr-link-subtle text-xs whitespace-nowrap"
                >
                  {parlorIdentity ? `Account · ${parlorIdentity.displayName}` : 'Sign In'}
                </button>
                <span aria-hidden="true" className="text-[#C89B54]/40">·</span>
              </>
            )}
            <button
              type="button"
              onClick={onOpenControls}
              className="rr-link-subtle text-xs whitespace-nowrap"
            >
              Controls &amp; Haptics
            </button>
            <span aria-hidden="true" className="text-[#C89B54]/40">·</span>
            <FooterImprint onOpenPrivacy={onOpenPrivacy} />
          </div>
        </div>
      </footer>
    </div>
  );
};
