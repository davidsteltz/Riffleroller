import React, { useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import { RifflerollerWordmark } from './RifflerollerWordmark';
import {
  CardTableEmblem,
  DiceTableEmblem,
  GalleryHallEmblem,
} from './FoyerSpaceEmblems';
import { FoyerAtmosphere } from './FoyerAtmosphere';
import tableFeltTexture from '../assets/images/table_baize_felt_1797437003642.webp';
import { soundEngine } from '../engine/soundEngine';

export type FoyerDestination = 'gallery' | 'cards' | 'dice';

interface ParlorFoyerProps {
  skipFoyerOnReturn: boolean;
  onToggleSkipFoyer: () => void;
  onEnterRoom: (room: FoyerDestination) => void;
  onOpenControls: () => void;
  controlsOpen: boolean;
}

/**
 * Quiet dark-baize plate frame holding an iconographic copperplate/woodblock emblem.
 */
const RoomEmblemFrame: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg bg-[#081510]/95 ring-1 ring-inset ring-[#C89B54]/18 transition-colors duration-200 group-hover:ring-[#D9B46A]/38">
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 transition-opacity duration-300 opacity-80 group-hover:opacity-100"
      style={{
        background:
          'radial-gradient(ellipse 72% 68% at 50% 46%, rgba(200, 155, 84, 0.11) 0%, rgba(11, 32, 24, 0.25) 54%, rgba(6, 15, 11, 0) 100%)',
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
    subtitle: 'The Woodblock Archive',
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
    id: 'dice',
    numeral: 'III',
    title: 'Dice Table',
    subtitle: 'Polyhedra & Baize',
    description:
      'Shake and cast ivory, brass, and obsidian dice from d2 to d100 on wool baize.',
    actionLabel: 'Cast the Dice',
    shortcut: '3',
    renderEmblem: () => <DiceTableEmblem />,
  },
];

export const ParlorFoyer: React.FC<ParlorFoyerProps> = ({
  skipFoyerOnReturn,
  onToggleSkipFoyer,
  onEnterRoom,
  onOpenControls,
  controlsOpen,
}) => {
  const playEntranceCue = (room: FoyerDestination) => {
    if (room === 'dice') {
      soundEngine.playDieHold(false, 0);
    } else {
      soundEngine.playCardFlip(0);
    }
  };

  // Quick keyboard entry: press 1, 2, or 3 from the Foyer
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
        playEntranceCue('gallery');
        onEnterRoom('gallery');
      } else if (e.key === '2') {
        e.preventDefault();
        playEntranceCue('cards');
        onEnterRoom('cards');
      } else if (e.key === '3') {
        e.preventDefault();
        playEntranceCue('dice');
        onEnterRoom('dice');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [controlsOpen, onEnterRoom]);

  const handleChoose = (room: FoyerDestination) => {
    playEntranceCue(room);
    onEnterRoom(room);
  };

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

      {/* Subtle drifting parlor smoke & occasional shimmering dust motes */}
      <FoyerAtmosphere />

      {/* Main Centered Vestibule */}
      <main className="relative z-10 mx-auto flex w-full max-w-[1160px] flex-1 flex-col items-center justify-center px-5 py-10 sm:px-8 sm:py-12">
        {/* Grand Wordmark + Monogram Lockup */}
        <header className="flex flex-col items-center text-center">
          <div className="mb-1 sm:mb-2">
            <RifflerollerWordmark variant="foyer" />
          </div>

          <h1 className="sr-only">Riffleroller — The art of chance.</h1>

          <p className="mt-4 font-display italic text-lg sm:text-[1.35rem] tracking-[0.01em] text-[#E6C580]">
            The art of chance.
          </p>

          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#C9C0B0]">
            A quiet tabletop parlor for woodblock playing cards, polyhedral dice, and the archive behind them. Built for two thumbs, touch, keyboard, or controller—choose where you would like to begin.
          </p>
        </header>

        {/* Three Co-Equal Doorway Plates */}
        <nav
          aria-label="Choose a room in the parlor"
          className="mt-9 sm:mt-11 grid w-full grid-cols-1 gap-4 sm:gap-5 md:grid-cols-3"
        >
          {DOORWAYS.map((room) => (
            <button
              key={room.id}
              type="button"
              data-testid={`foyer-enter-${room.id}`}
              onClick={() => handleChoose(room.id)}
              className="group relative flex flex-col rounded-xl border border-[#C89B54]/24 bg-[#0A1813]/82 p-4 sm:p-5 text-left shadow-[0_14px_34px_rgba(0,0,0,0.42)] transition-[transform,border-color,background-color,box-shadow] duration-200 ease-out hover:-translate-y-1 hover:border-[#D9B46A]/62 hover:bg-[#0D1E18]/90 hover:shadow-[4px_18px_40px_rgba(0,0,0,0.58)] focus-visible:-translate-y-1 focus-visible:border-[#E6BE72]"
            >
              {/* Minimal Engraved Space Emblem */}
              <RoomEmblemFrame>{room.renderEmblem()}</RoomEmblemFrame>

              {/* Room Index & Title */}
              <div className="mt-4 flex items-baseline justify-between gap-3">
                <div className="flex items-baseline gap-2.5 min-w-0">
                  <span className="font-display italic text-sm text-[#CFA962]/85 shrink-0">
                    {room.numeral}.
                  </span>
                  <h2 className="font-display text-xl sm:text-[1.4rem] font-medium text-[#FAF5E8] transition-colors duration-150 group-hover:text-[#FFFBF0]">
                    {room.title}
                  </h2>
                </div>
                <span
                  aria-hidden="true"
                  className="hidden sm:inline font-mono text-[10px] tracking-[0.12em] text-[#9A9486] tabular-nums"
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
                <span className="transition-colors duration-150 group-hover:text-[#FAF0D7]">
                  {room.actionLabel}
                </span>
                <ArrowRight
                  className="h-3.5 w-3.5 text-[#C89B54] transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#F4D898]"
                  aria-hidden="true"
                />
              </div>
            </button>
          ))}
        </nav>
      </main>

      {/* Whisper-Quiet Bottom Colophon Strip */}
      <footer className="relative z-10 mx-auto w-full max-w-[1160px] px-5 pb-5 pt-2 sm:px-8 sm:pb-6">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-[#FAF7F0]/10 pt-4 text-xs text-[#AEA89B]">
          <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-2.5 select-none hover:text-[#E8DFCB] transition-colors">
            <input
              type="checkbox"
              checked={skipFoyerOnReturn}
              onChange={onToggleSkipFoyer}
              className="h-3.5 w-3.5 rounded border border-[#C89B54]/50 bg-[#07140F] accent-[#C89B54]"
            />
            <span>Open directly to my last room next time</span>
          </label>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onOpenControls}
              className="rr-link-subtle text-xs whitespace-nowrap"
            >
              Controls &amp; Haptics
            </button>
            <span aria-hidden="true" className="text-[#C89B54]/40">·</span>
            <span className="font-mono text-[11px] tracking-[0.06em] text-[#9E9789]">
              riffleroller.art
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};
