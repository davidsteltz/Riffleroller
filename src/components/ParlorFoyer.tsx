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
import { BidiName } from './BidiName';
import { getDeckDefinition } from '../engine/decks';
import { COLLECTION_STATS } from '../engine/collectionStats';
import type { ResumeTableSnapshot } from '../engine/resumeTableModel';

export type FoyerDestination = 'gallery' | 'cards' | 'dominoes' | 'dice';

interface SubLink {
  id: string;
  label: string;
}

interface TableDoorway {
  id: FoyerDestination;
  numeral: string;
  title: string;
  subtitle: string;
  shortDescription: string;
  fullDescription: string;
  actionLabel: string;
  shortcut: string;
  subLinks?: SubLink[];
  renderEmblem: () => React.ReactNode;
}

interface ParlorFoyerProps {
  skipFoyerOnReturn?: boolean;
  onToggleSkipFoyer?: () => void;
  onEnterRoom: (room: FoyerDestination, subMode?: string) => void;
  resumeSnapshot?: ResumeTableSnapshot | null;
  onResumeTable?: (snapshot: ResumeTableSnapshot) => void;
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
  <div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg bg-[#081510]/95 ring-1 ring-inset ring-[#C89B54]/20 transition-all duration-300 group-hover:ring-[#E6C580]/52 group-focus-visible:ring-[#E6C580]/58 group-focus-within:ring-[#E6C580]/58 group-data-[selected=true]:ring-[#E6C580]/58">
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 opacity-70 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 group-focus-within:opacity-100 group-data-[selected=true]:opacity-100"
      style={{
        background:
          'radial-gradient(ellipse 76% 72% at 50% 46%, rgba(218, 174, 98, 0.19) 0%, rgba(15, 42, 31, 0.28) 54%, rgba(6, 15, 11, 0) 100%)',
      }}
    />
    <div className="relative h-full w-full">{children}</div>
  </div>
);

/**
 * The three primary playable parlor tables.
 */
const TABLE_DOORWAYS: TableDoorway[] = [
  {
    id: 'cards',
    numeral: 'I',
    title: 'Card Table',
    subtitle: 'Tarot, Golf, Euchre & Truco',
    shortDescription: `${COLLECTION_STATS.playableDecks} playable decks (${COLLECTION_STATS.playingDecks} playing · ${COLLECTION_STATS.tarotDecks} Tarot) for Tarot, Golf, Euchre, and Truco.`,
    fullDescription: `Shuffle ${COLLECTION_STATS.playableDecks} playable decks including ${getDeckDefinition('tarot').label} (${getDeckDefinition('tarot').originName}), ${getDeckDefinition('thoth').label} (${getDeckDefinition('thoth').originName}), and ${getDeckDefinition('venetia').label} (${getDeckDefinition('venetia').originName}) Tarot 78 spreads, or play solo and live 9-Card Golf, Euchre, and Truco on green baize.`,
    actionLabel: 'Take a Seat',
    shortcut: '1',
    subLinks: [
      { id: 'tarot', label: `${getDeckDefinition('tarot').label} Tarot` },
      { id: 'thoth', label: `${getDeckDefinition('thoth').label} Tarot` },
      { id: 'venetia', label: `${getDeckDefinition('venetia').label} Tarot` },
      { id: 'golf', label: '9-Card Golf' },
      { id: 'euchre', label: 'Euchre' },
      { id: 'truco', label: 'Truco' },
      { id: 'cards', label: 'Free Shuffle' },
    ],
    renderEmblem: () => <CardTableEmblem />,
  },
  {
    id: 'dominoes',
    numeral: 'II',
    title: 'Domino Table',
    subtitle: 'Mexican Train & Sandbox',
    shortDescription: 'Mexican Train, boneyard shuffles, or toppling trails.',
    fullDescription: 'Play solo or live Mexican Train, shuffle the boneyard, or build toppling trails on baize.',
    actionLabel: 'Arrange Bones',
    shortcut: '2',
    subLinks: [
      { id: 'mexican-train', label: 'Mexican Train' },
      { id: 'sandbox', label: 'Sandbox' },
    ],
    renderEmblem: () => <DominoTableEmblem />,
  },
  {
    id: 'dice',
    numeral: 'III',
    title: 'Dice Table',
    subtitle: 'Polyhedra & Baize',
    shortDescription: 'Ivory, brass, and obsidian polyhedra cast across wool felt.',
    fullDescription: 'Shake and cast ivory, brass, and obsidian dice from d2 to d100 on wool baize.',
    actionLabel: 'Cast the Dice',
    shortcut: '3',
    subLinks: [
      { id: 'polyhedra', label: 'Polyhedra' },
      { id: 'tray', label: 'Felt Tray' },
    ],
    renderEmblem: () => <DiceTableEmblem />,
  },
];

/**
 * The archive behind the parlor, rendered as a serene companion bar directly beneath the playable tables.
 */
const GALLERY_DOORWAY = {
  id: 'gallery' as FoyerDestination,
  numeral: 'IV',
  title: 'Gallery Hall',
  subtitle: 'Woodblock Plates & Lore',
  shortDescription: `${COLLECTION_STATS.playableDecks} playable decks (${COLLECTION_STATS.playingDecks} playing · ${COLLECTION_STATS.tarotDecks} Tarot), ${COLLECTION_STATS.uniqueFaces} card faces, ${COLLECTION_STATS.selectableBacks} card backs, and court lore.`,
  fullDescription: `Examine ${COLLECTION_STATS.playableDecks} playable decks (${COLLECTION_STATS.uniqueFaces} card faces across ${COLLECTION_STATS.bespokeFrontPlates} bespoke woodblock fronts and ${COLLECTION_STATS.minorPipFaces} pip plates, plus ${COLLECTION_STATS.selectableBacks} card backs), court lore, and the parlor ledger.`,
  actionLabel: 'Enter Hall',
  shortcut: '4',
  renderEmblem: () => <GalleryHallEmblem />,
};

const ALL_DESTINATIONS: FoyerDestination[] = ['cards', 'dominoes', 'dice', 'gallery'];

export const ParlorFoyer: React.FC<ParlorFoyerProps> = ({
  onEnterRoom,
  resumeSnapshot = null,
  onResumeTable,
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
    (room: FoyerDestination, subMode?: string) => {
      playEntranceCue(room);
      onEnterRoom(room, subMode);
    },
    [onEnterRoom, playEntranceCue]
  );

  const handleResume = useCallback(() => {
    if (!resumeSnapshot) return;
    playEntranceCue(resumeSnapshot.foyerRoom);
    if (onResumeTable) {
      onResumeTable(resumeSnapshot);
    } else {
      onEnterRoom(resumeSnapshot.foyerRoom, resumeSnapshot.subMode);
    }
  }, [onEnterRoom, onResumeTable, playEntranceCue, resumeSnapshot]);

  const stepSelection = useCallback((delta: -1 | 1, moveFocus: boolean) => {
    setSelectedIndex((prev) => {
      const total = 4;
      const next =
        prev === null
          ? delta > 0
            ? 0
            : total - 1
          : (prev + delta + total) % total;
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

  // Keyboard navigation: 1-4 shortcuts, arrows, Enter/Space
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
        handleChoose('cards');
      } else if (e.key === '2') {
        e.preventDefault();
        handleChoose('dominoes');
      } else if (e.key === '3') {
        e.preventDefault();
        handleChoose('dice');
      } else if (e.key === '4') {
        e.preventDefault();
        handleChoose('gallery');
      } else if ((e.key === 'r' || e.key === 'R') && resumeSnapshot) {
        e.preventDefault();
        handleResume();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepSelection(1, true);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepSelection(-1, true);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => {
          // If in top 3 table cards, drop down to gallery bar (index 3)
          const next = prev === null || prev < 3 ? 3 : 0;
          cardRefs.current[next]?.focus({ preventScroll: true });
          return next;
        });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => {
          // If in gallery bar, move up to middle card (index 1)
          const next = prev === 3 ? 1 : 0;
          cardRefs.current[next]?.focus({ preventScroll: true });
          return next;
        });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [controlsOpen, handleChoose, handleResume, resumeSnapshot, stepSelection]);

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
        handleChoose(ALL_DESTINATIONS[idx]);
      },
      secondary: () => {},
      tertiary: () => {},
      reset: () => {},
      dpadLeft: () => stepSelection(-1, false),
      dpadRight: () => stepSelection(1, false),
      dpadDown: () => {
        setSelectedIndex((prev) => (prev === null || prev < 3 ? 3 : 0));
      },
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
          {...({
            src: tableFeltTexture,
            alt: "",
            "aria-hidden": "true",
            decoding: "async",
            fetchPriority: "high",
            referrerPolicy: "no-referrer",
            className: "h-full w-full scale-[1.03] object-cover opacity-[0.22] blur-[1px]",
          } as any)}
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
      <main className="relative z-10 mx-auto flex w-full max-w-[1240px] flex-1 flex-col items-center justify-center px-4 py-8 sm:px-8 sm:py-10">
        {/* Grand Wordmark + Monogram Combo */}
        <header className="flex flex-col items-center text-center">
          <div className="mb-1 sm:mb-2">
            <RifflerollerWordmark variant="foyer" />
          </div>

          <h1 className="sr-only">Riffleroller — The art of chance.</h1>

          <p className="mt-3 font-display italic text-lg sm:text-[1.35rem] tracking-[0.01em] text-[#E6C580]">
            The art of chance.
          </p>
        </header>

        {/* One-Tap Returning-Shuffler "Resume [Game] · Hand X" Hairline Shortcut */}
        {resumeSnapshot && (
          <div className="mt-6 w-full max-w-[640px]">
            <button
              type="button"
              data-testid="foyer-resume-table-btn"
              onClick={handleResume}
              className="group flex w-full min-h-[54px] items-center justify-between gap-3.5 rounded-xl border border-[#C89B54]/35 bg-[#0C1915]/88 px-4 py-2.5 text-left shadow-[0_10px_28px_rgba(0,0,0,0.42)] transition-[transform,border-color,background-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:border-[#E6C580]/75 hover:bg-[#11221C]/95 hover:shadow-[0_14px_34px_rgba(0,0,0,0.56)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72]"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0 rounded-full border border-[#FAF7F0]/45 shadow-inner"
                  style={{ backgroundColor: resumeSnapshot.feltSwatchHex }}
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <span className="font-sans text-sm sm:text-[14.5px] font-semibold tracking-[0.005em] text-[#FAF5E8] group-hover:text-[#FFFBF0]">
                      {resumeSnapshot.primaryLabel}
                    </span>
                    {resumeSnapshot.detailLabel && (
                      <span className="font-mono text-[11px] text-[#DEC082] tabular-nums">
                        {resumeSnapshot.detailLabel}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 truncate font-mono text-[10.5px] tracking-[0.04em] text-[#AFA591]">
                    {resumeSnapshot.pairingSummary}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2.5">
                <kbd
                  aria-label="Keyboard shortcut R"
                  className="hidden sm:inline-flex items-center justify-center font-mono text-[9px] min-w-[19px] h-[19px] px-1 rounded-[3px] border border-[#C89B54]/28 bg-[#07110E]/80 text-[#C89B54]/70 group-hover:border-[#E6C580]/75 group-hover:text-[#F4D99B] transition-colors"
                >
                  R
                </kbd>
                <ArrowRight
                  className="h-4 w-4 text-[#C89B54] transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#F4D898]"
                  aria-hidden="true"
                />
              </div>
            </button>
          </div>
        )}

        {/* Primary Play Destination: The Three Playable Tables */}
        <nav
          aria-label="Choose a playable table"
          className={`${resumeSnapshot ? 'mt-5 sm:mt-6' : 'mt-8 sm:mt-9'} grid w-full grid-cols-1 gap-4 sm:gap-5 md:grid-cols-3`}
        >
          {TABLE_DOORWAYS.map((room, idx) => {
            const isSelected = selectedIndex === idx;
            return (
              <div
                key={room.id}
                className="foyer-doorway group relative flex flex-col rounded-xl border border-[#C89B54]/22 bg-[#0A1813]/82 p-4 sm:p-5 text-left shadow-[0_12px_32px_rgba(0,0,0,0.42)] transition-[transform,translate,border-color,background-color,box-shadow] duration-200 ease-out hover:-translate-y-1 hover:border-[#D9B46A]/65 hover:bg-[#0D1E18]/92 hover:shadow-[4px_18px_40px_rgba(0,0,0,0.58)] focus-within:-translate-y-1 focus-within:border-[#E6BE72]/85 focus-within:bg-[#0D1E18]/92 focus-within:shadow-[4px_18px_40px_rgba(0,0,0,0.6)] data-[selected=true]:-translate-y-1 data-[selected=true]:border-[#E6BE72]/85 data-[selected=true]:bg-[#0D1E18]/92 data-[selected=true]:shadow-[4px_18px_40px_rgba(0,0,0,0.6)]"
                data-selected={isSelected ? 'true' : undefined}
                onMouseEnter={() => setSelectedIndex(null)}
              >
                {/* Main Card Tap Target */}
                <button
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  type="button"
                  data-testid={`foyer-enter-${room.id}`}
                  onClick={() => handleChoose(room.id)}
                  className="flex flex-1 flex-col w-full cursor-pointer text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-[#E6BE72] rounded-lg"
                >
                  {/* Fine-line Engraved Space Emblem Plate */}
                  <RoomEmblemFrame>{room.renderEmblem()}</RoomEmblemFrame>

                  {/* Room Index & Title with Understated Keyboard Keycap Hint */}
                  <div className="mt-4 flex items-baseline justify-between gap-3 w-full">
                    <div className="flex items-baseline gap-2.5 min-w-0">
                      <span className="font-display italic text-sm text-[#CFA962]/85 shrink-0">
                        {room.numeral}.
                      </span>
                      <h2 className="font-display text-xl sm:text-[1.38rem] font-medium text-[#FAF5E8] transition-colors duration-150 group-hover:text-[#FFFBF0] group-data-[selected=true]:text-[#FFFBF0]">
                        {room.title}
                      </h2>
                    </div>

                    {/* Understated Keyboard Keycap Hint (Faint at rest, brightens on hover/focus) */}
                    <kbd
                      aria-label={`Keyboard shortcut ${room.shortcut}`}
                      className="hidden sm:inline-flex items-center justify-center font-mono text-[9px] min-w-[19px] h-[19px] px-1 rounded-[3px] border border-[#C89B54]/25 bg-[#06110D]/75 text-[#C89B54]/60 opacity-60 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_1px_2px_rgba(0,0,0,0.5)] transition-all duration-200 group-hover:opacity-100 group-hover:border-[#E6C580]/70 group-hover:text-[#F4D99B] group-data-[selected=true]:opacity-100 group-data-[selected=true]:border-[#E6C580]/80 group-data-[selected=true]:text-[#F4D99B]"
                    >
                      {room.shortcut}
                    </kbd>
                  </div>

                  <p className="mt-0.5 text-[11px] tracking-[0.04em] text-[#B8A988]">
                    {room.subtitle}
                  </p>

                  {/* Natural-wrapping body description */}
                  <p className="mt-2.5 text-xs sm:text-[12.5px] leading-relaxed text-[#C8C3B8]">
                    {room.shortDescription}
                  </p>
                </button>

                {/* Pinned Bottom Footer Stack: Direct-Entry Mode Links & Aligned Destination CTA */}
                <div className="mt-auto pt-3 flex flex-col">
                  {room.subLinks && (
                    <div
                      aria-label={`${room.title} direct modes`}
                      className="flex flex-wrap content-start items-center gap-1.5 pt-2 border-t border-[#FAF7F0]/10 md:min-h-[54px] transition-opacity duration-200 opacity-85 group-hover:opacity-100 group-focus-within:opacity-100 group-data-[selected=true]:opacity-100"
                    >
                      <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#9A8F7A] mr-0.5 select-none">
                        Jump:
                      </span>
                      {room.subLinks.map((subLink) => (
                        <button
                          key={subLink.id}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleChoose(room.id, subLink.id);
                          }}
                          className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] text-[#D8C7A0] hover:text-[#FFF8E6] bg-[#C89B54]/10 hover:bg-[#C89B54]/25 border border-[#C89B54]/20 hover:border-[#E6C580]/50 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E6C580]"
                        >
                          {subLink.label}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Quiet Hairline Destination CTA */}
                  <button
                    type="button"
                    onClick={() => handleChoose(room.id)}
                    className="mt-3 flex w-full cursor-pointer items-center justify-between border-t border-[#FAF7F0]/10 pt-2.5 text-left text-xs font-medium text-[#E6C580] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#E6BE72] rounded"
                  >
                    <span className="transition-colors duration-150 group-hover:text-[#FAF0D7] group-data-[selected=true]:text-[#FAF0D7]">
                      {room.actionLabel}
                    </span>
                    <ArrowRight
                      className="h-3.5 w-3.5 text-[#C89B54] transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#F4D898] group-data-[selected=true]:translate-x-1 group-data-[selected=true]:text-[#F4D898]"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>
            );
          })}
        </nav>

        {/* Secondary Browse Destination: Quieter Full-Width Horizontal Gallery Companion Bar */}
        <div className="w-full mt-4 sm:mt-5">
          <button
            ref={(el) => {
              cardRefs.current[3] = el;
            }}
            type="button"
            data-testid="foyer-enter-gallery"
            data-selected={selectedIndex === 3 ? 'true' : undefined}
            onMouseEnter={() => setSelectedIndex(null)}
            onClick={() => handleChoose('gallery')}
            className="foyer-doorway group relative flex w-full flex-col sm:flex-row items-center justify-between gap-4 sm:gap-6 rounded-xl border border-[#C89B54]/20 bg-[#091510]/75 p-3.5 sm:p-4 text-left shadow-[0_8px_24px_rgba(0,0,0,0.36)] transition-[transform,translate,border-color,background-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:border-[#D9B46A]/55 hover:bg-[#0C1A14]/90 hover:shadow-[2px_12px_30px_rgba(0,0,0,0.52)] focus-visible:-translate-y-0.5 focus-visible:border-[#E6BE72] focus-visible:bg-[#0C1A14]/90 data-[selected=true]:-translate-y-0.5 data-[selected=true]:border-[#E6BE72]/80 data-[selected=true]:bg-[#0C1A14]/92"
          >
            {/* Left: Scaled-Down Engraved Vignette Plate */}
            <div className="flex items-center gap-3.5 sm:gap-4 w-full sm:w-auto">
              <div className="relative aspect-[16/9] w-20 sm:w-24 shrink-0 overflow-hidden rounded-lg bg-[#081510]/95 ring-1 ring-inset ring-[#C89B54]/20 transition-all duration-300 group-hover:ring-[#E6C580]/52 group-focus-visible:ring-[#E6C580]/58 group-data-[selected=true]:ring-[#E6C580]/58">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-70 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 group-data-[selected=true]:opacity-100"
                  style={{
                    background:
                      'radial-gradient(ellipse 76% 72% at 50% 46%, rgba(218, 174, 98, 0.19) 0%, rgba(15, 42, 31, 0.28) 54%, rgba(6, 15, 11, 0) 100%)',
                  }}
                />
                <div className="relative h-full w-full">{GALLERY_DOORWAY.renderEmblem()}</div>
              </div>

              {/* Title & Short Description */}
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2">
                  <span className="font-display italic text-sm text-[#CFA962]/85 shrink-0">
                    {GALLERY_DOORWAY.numeral}.
                  </span>
                  <h2 className="font-display text-base sm:text-lg font-medium text-[#FAF5E8] transition-colors duration-150 group-hover:text-[#FFFBF0] group-data-[selected=true]:text-[#FFFBF0]">
                    {GALLERY_DOORWAY.title}
                  </h2>
                  <span className="font-mono text-[10px] tracking-[0.08em] text-[#A69675] hidden sm:inline">
                    · The Parlor Archive
                  </span>
                </div>
                <p className="mt-0.5 text-xs leading-relaxed text-[#B8A988]">
                  {GALLERY_DOORWAY.shortDescription}
                </p>
              </div>
            </div>

            {/* Right: Keycap shortcut + CTA */}
            <div className="flex items-center justify-between sm:justify-end gap-3.5 w-full sm:w-auto shrink-0 border-t sm:border-t-0 border-[#FAF7F0]/10 pt-2.5 sm:pt-0">
              <kbd
                aria-label={`Keyboard shortcut ${GALLERY_DOORWAY.shortcut}`}
                className="hidden sm:inline-flex items-center justify-center font-mono text-[9px] min-w-[19px] h-[19px] px-1 rounded-[3px] border border-[#C89B54]/25 bg-[#06110D]/75 text-[#C89B54]/60 opacity-60 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_1px_2px_rgba(0,0,0,0.5)] transition-all duration-200 group-hover:opacity-100 group-hover:border-[#E6C580]/70 group-hover:text-[#F4D99B] group-data-[selected=true]:opacity-100 group-data-[selected=true]:border-[#E6C580]/80 group-data-[selected=true]:text-[#F4D99B]"
              >
                {GALLERY_DOORWAY.shortcut}
              </kbd>
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E6C580] group-hover:text-[#FAF0D7] transition-colors">
                <span>{GALLERY_DOORWAY.actionLabel}</span>
                <ArrowRight
                  className="h-3.5 w-3.5 text-[#C89B54] transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#F4D898] group-data-[selected=true]:translate-x-1 group-data-[selected=true]:text-[#F4D898]"
                  aria-hidden="true"
                />
              </div>
            </div>
          </button>
        </div>
      </main>

      {/* Decluttered Bottom Footer Bar */}
      <footer className="relative z-10 mx-auto w-full max-w-[1240px] px-4 pb-4 pt-2 sm:px-8 sm:pb-6">
        <div className="flex flex-col items-center gap-y-2.5 border-t border-[#FAF7F0]/10 pt-3.5 text-xs text-[#AEA89B] md:flex-row md:justify-between md:gap-x-5">
          {/* Left Slot: Quiet Table Status */}
          <div className="min-h-[26px] flex items-center justify-center md:justify-start">
            {resumeSnapshot ? (
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#9B8F7A]">
                Table saved locally · {resumeSnapshot.feltLabel}
              </span>
            ) : (
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7A7160]">
                Select a table to begin
              </span>
            )}
          </div>

          {/* Center Slot: Tri-Calendar Dateline as Quiet Atmospheric Detail */}
          <FooterAlmanacDateline onOpenTodayBroadside={onOpenTodayBroadside} />

          {/* Right Slot: Grouped Account & Controls, Visually Separated from Credit Line */}
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            {controllerName && (
              <>
                <span className="hidden lg:inline font-mono text-[10px] tracking-[0.04em] text-[#D8BC84]">
                  Stick / D-pad · A to enter
                </span>
                <span aria-hidden="true" className="hidden lg:inline text-[#C89B54]/30">·</span>
              </>
            )}

            {/* Utility Group: Account + Controls */}
            <div className="flex items-center gap-x-2.5">
              {onOpenAccount && (
                <button
                  type="button"
                  onClick={onOpenAccount}
                  data-testid="foyer-account-btn"
                  className="rr-link-subtle text-xs whitespace-nowrap"
                >
                  {parlorIdentity ? (
                    <>
                      Account · <BidiName name={parlorIdentity.displayName} />
                    </>
                  ) : (
                    'Sign In'
                  )}
                </button>
              )}
              {onOpenAccount && <span aria-hidden="true" className="text-[#C89B54]/30">·</span>}
              <button
                type="button"
                onClick={onOpenControls}
                className="rr-link-subtle text-xs whitespace-nowrap"
              >
                Controls &amp; Haptics
              </button>
            </div>

            {/* Visual Separator */}
            <span aria-hidden="true" className="hidden sm:inline text-[#C89B54]/30 select-none">|</span>

            {/* Attribution & Privacy */}
            <FooterImprint onOpenPrivacy={onOpenPrivacy} />
          </div>
        </div>
      </footer>
    </div>
  );
};
