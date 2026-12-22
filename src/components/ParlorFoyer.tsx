import React, { useEffect, useId } from 'react';
import { ArrowRight } from 'lucide-react';
import { RifflerollerWordmark } from './RifflerollerWordmark';
import { RRCipherGlyph, RRMonogramMark } from './RRMonogramMark';
import {
  CARD_BACK_FILIGREE,
  SPANISH_CARD_BACK,
  TAROT_CARD_BACK,
} from './CardVisual';
import aceSpadesArt from '../assets/images/ace_spades_eye_rr_1797925057235.webp';
import kingSpadesArt from '../assets/images/king_spades_woodcut_1797877304744.webp';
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
 * Miniature specimen fan for the Gallery Hall doorway:
 * Astral Indigo back, King of Spades woodcut, and the iconic Ace of Spades frontispiece.
 */
const GalleryPlatePreview: React.FC = () => (
  <div className="relative flex h-40 w-full items-center justify-center overflow-hidden rounded-lg bg-[#090806]/90 ring-1 ring-inset ring-[#C89B54]/14">
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
      style={{
        background:
          'radial-gradient(ellipse 75% 70% at 50% 42%, rgba(200, 155, 84, 0.14) 0%, rgba(9, 8, 6, 0.0) 72%)',
      }}
    />

    {/* Left card: Astral Indigo Tarot Back */}
    <div className="relative flex items-center justify-center">
      <div className="relative -mr-6 h-[112px] w-[78px] -rotate-[11deg] translate-y-2 overflow-hidden rounded-[6px] border border-[#C89B54]/38 bg-[#121D35] shadow-[0_12px_24px_rgba(0,0,0,0.65)] transition-transform duration-300 ease-out group-hover:-translate-x-2 group-hover:-rotate-[15deg]">
        <img
          src={TAROT_CARD_BACK}
          alt=""
          aria-hidden="true"
          decoding="async"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <RRMonogramMark variant="card-deboss" backingColor="#132140" className="h-[34px] w-[34px]" />
        </div>
      </div>

      {/* Center focal plate: Ace of Spades */}
      <div className="relative z-10 h-[122px] w-[86px] -translate-y-0.5 overflow-hidden rounded-[6px] border border-[#D8B978]/52 bg-[#F4ECD8] shadow-[0_18px_32px_rgba(0,0,0,0.75)] transition-transform duration-300 ease-out group-hover:-translate-y-2">
        <img
          src={aceSpadesArt}
          alt=""
          aria-hidden="true"
          decoding="async"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />
      </div>

      {/* Right card: Woodblock Court King of Spades */}
      <div className="relative -ml-6 h-[112px] w-[78px] rotate-[11deg] translate-y-2 overflow-hidden rounded-[6px] border border-[#C89B54]/38 bg-[#F4ECD8] shadow-[0_12px_24px_rgba(0,0,0,0.65)] transition-transform duration-300 ease-out group-hover:translate-x-2 group-hover:rotate-[15deg]">
        <img
          src={kingSpadesArt}
          alt=""
          aria-hidden="true"
          decoding="async"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-top"
        />
      </div>
    </div>
  </div>
);

/**
 * Miniature opposing riffle packets for the Card Table doorway:
 * Emerald Filigree and Granada Crimson card backs with recessed letterpress RR seals.
 */
const CardTablePreview: React.FC = () => (
  <div className="relative flex h-40 w-full items-center justify-center overflow-hidden rounded-lg bg-[#081C15]/95 ring-1 ring-inset ring-[#C89B54]/16">
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
      style={{
        background:
          'radial-gradient(ellipse 75% 70% at 50% 45%, rgba(28, 102, 74, 0.28) 0%, rgba(7, 24, 18, 0) 74%)',
      }}
    />

    {/* Faint compass alignment axis behind the split packets */}
    <svg
      viewBox="0 0 240 120"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
    >
      <circle cx="120" cy="60" r="46" fill="none" stroke="#C89B54" strokeWidth="0.6" strokeDasharray="2 4" />
      <line x1="120" y1="8" x2="120" y2="112" stroke="#C89B54" strokeWidth="0.5" strokeOpacity="0.45" />
    </svg>

    <div className="relative flex items-center justify-center gap-3.5">
      {/* Left packet: Emerald Filigree */}
      <div className="relative h-[116px] w-[82px] -rotate-[8deg] overflow-hidden rounded-[6px] border border-[#D4AF6A]/45 bg-[#0D2B20] shadow-[-6px_14px_26px_rgba(0,0,0,0.68)] transition-transform duration-300 ease-out group-hover:translate-x-1.5 group-hover:-rotate-[4deg]">
        <img
          src={CARD_BACK_FILIGREE}
          alt=""
          aria-hidden="true"
          decoding="async"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <RRMonogramMark variant="card-deboss" backingColor="#0E261D" className="h-[38px] w-[38px]" />
        </div>
      </div>

      {/* Right packet: Granada Crimson */}
      <div className="relative h-[116px] w-[82px] rotate-[8deg] overflow-hidden rounded-[6px] border border-[#D4AF6A]/45 bg-[#3D1016] shadow-[6px_14px_26px_rgba(0,0,0,0.68)] transition-transform duration-300 ease-out group-hover:-translate-x-1.5 group-hover:rotate-[4deg]">
        <img
          src={SPANISH_CARD_BACK}
          alt=""
          aria-hidden="true"
          decoding="async"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <RRMonogramMark variant="card-deboss" backingColor="#46131A" className="h-[38px] w-[38px]" />
        </div>
      </div>
    </div>
  </div>
);

/**
 * Architectural vector triptych of Riffleroller's three signature dice materials:
 * cream ivory d6 (bearing the exact RR ace pip), brushed brass d20, and obsidian-gold d12.
 */
const DiceTablePreview: React.FC = () => {
  const uid = useId().replace(/:/g, '');
  const brassGrad = `foyer-brass-${uid}`;
  const ivoryGrad = `foyer-ivory-${uid}`;
  const obsidianGrad = `foyer-obs-${uid}`;

  return (
    <div className="relative flex h-40 w-full items-center justify-center overflow-hidden rounded-lg bg-[#081A14]/95 ring-1 ring-inset ring-[#C89B54]/16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 70% at 50% 48%, rgba(200, 155, 84, 0.16) 0%, rgba(7, 22, 17, 0) 72%)',
        }}
      />

      <svg
        viewBox="0 0 240 132"
        aria-hidden="true"
        className="relative h-[126px] w-auto overflow-visible"
      >
        <defs>
          <linearGradient id={brassGrad} x1="12%" y1="8%" x2="88%" y2="92%">
            <stop offset="0%" stopColor="#FBE5A9" />
            <stop offset="42%" stopColor="#C99846" />
            <stop offset="82%" stopColor="#865E20" />
            <stop offset="100%" stopColor="#5C3D10" />
          </linearGradient>
          <linearGradient id={ivoryGrad} x1="10%" y1="8%" x2="90%" y2="92%">
            <stop offset="0%" stopColor="#FFFDF8" />
            <stop offset="52%" stopColor="#F4EBD7" />
            <stop offset="100%" stopColor="#CBB893" />
          </linearGradient>
          <linearGradient id={obsidianGrad} x1="12%" y1="10%" x2="88%" y2="92%">
            <stop offset="0%" stopColor="#464C57" />
            <stop offset="48%" stopColor="#1F2329" />
            <stop offset="100%" stopColor="#090B0E" />
          </linearGradient>
        </defs>

        {/* Subtle brass cast ring on baize */}
        <circle cx="120" cy="68" r="50" fill="none" stroke="#C89B54" strokeOpacity="0.22" strokeWidth="0.8" />
        <circle cx="120" cy="68" r="42" fill="none" stroke="#C89B54" strokeOpacity="0.14" strokeWidth="0.6" strokeDasharray="2 3" />

        {/* Left: Cream Ivory d6 with exact RR Ace Pip */}
        <g
          className="transition-transform duration-300 ease-out origin-[56px_74px] group-hover:-translate-x-1.5 group-hover:-rotate-6"
          transform="translate(22, 42) rotate(-10 30 30)"
        >
          <ellipse cx="32" cy="62" rx="22" ry="5" fill="rgba(0,0,0,0.48)" />
          <rect
            x="4"
            y="4"
            width="52"
            height="52"
            rx="10"
            fill={`url(#${ivoryGrad})`}
            stroke="#BDA983"
            strokeWidth="1.2"
          />
          <rect
            x="8"
            y="8"
            width="44"
            height="44"
            rx="7"
            fill="none"
            stroke="rgba(255,255,255,0.55)"
            strokeWidth="0.8"
          />
          <RRCipherGlyph x={16.5} y={14.5} width={27} height={30} fill="#9A1D24" showShadow />
        </g>

        {/* Right: Obsidian & Gold d12 */}
        <g
          className="transition-transform duration-300 ease-out origin-[184px_74px] group-hover:translate-x-1.5 group-hover:rotate-6"
          transform="translate(154, 40) rotate(9 31 31)"
        >
          <ellipse cx="31" cy="64" rx="24" ry="5.5" fill="rgba(0,0,0,0.52)" />
          <polygon
            points="31,3 56,16 61,44 43,61 19,61 1,44 6,16"
            fill={`url(#${obsidianGrad})`}
            stroke="#D9AE62"
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
          <polygon
            points="31,15 47,26 41,45 21,45 15,26"
            fill="none"
            stroke="#D9AE62"
            strokeOpacity="0.45"
            strokeWidth="0.85"
          />
          <line x1="31" y1="3" x2="31" y2="15" stroke="#D9AE62" strokeOpacity="0.32" strokeWidth="0.7" />
          <line x1="56" y1="16" x2="47" y2="26" stroke="#D9AE62" strokeOpacity="0.32" strokeWidth="0.7" />
          <line x1="6" y1="16" x2="15" y2="26" stroke="#D9AE62" strokeOpacity="0.32" strokeWidth="0.7" />
          <line x1="43" y1="61" x2="41" y2="45" stroke="#D9AE62" strokeOpacity="0.32" strokeWidth="0.7" />
          <line x1="19" y1="61" x2="21" y2="45" stroke="#D9AE62" strokeOpacity="0.32" strokeWidth="0.7" />
          <text
            x="31"
            y="36.5"
            textAnchor="middle"
            fill="#F4DCA3"
            fontFamily="JetBrains Mono, monospace"
            fontWeight="700"
            fontSize="14"
          >
            12
          </text>
        </g>

        {/* Center Focal Die: Brushed-Brass d20 */}
        <g
          className="transition-transform duration-300 ease-out origin-[120px_64px] group-hover:-translate-y-1.5"
          transform="translate(82, 22)"
        >
          <ellipse cx="38" cy="84" rx="28" ry="6.5" fill="rgba(0,0,0,0.58)" />
          <polygon
            points="38,4 71,23 71,61 38,80 5,61 5,23"
            fill={`url(#${brassGrad})`}
            stroke="#F4D58B"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <polygon
            points="38,16 61,55 15,55"
            fill="rgba(255,244,210,0.16)"
            stroke="#FFF0C2"
            strokeOpacity="0.58"
            strokeWidth="0.95"
            strokeLinejoin="round"
          />
          <line x1="38" y1="4" x2="38" y2="16" stroke="#FFF0C2" strokeOpacity="0.45" strokeWidth="0.8" />
          <line x1="71" y1="23" x2="38" y2="16" stroke="#5C3D10" strokeOpacity="0.4" strokeWidth="0.8" />
          <line x1="5" y1="23" x2="38" y2="16" stroke="#FFF0C2" strokeOpacity="0.45" strokeWidth="0.8" />
          <line x1="71" y1="61" x2="61" y2="55" stroke="#5C3D10" strokeOpacity="0.45" strokeWidth="0.8" />
          <line x1="5" y1="61" x2="15" y2="55" stroke="#5C3D10" strokeOpacity="0.45" strokeWidth="0.8" />
          <line x1="38" y1="80" x2="61" y2="55" stroke="#5C3D10" strokeOpacity="0.45" strokeWidth="0.8" />
          <line x1="38" y1="80" x2="15" y2="55" stroke="#5C3D10" strokeOpacity="0.45" strokeWidth="0.8" />
          <text
            x="38"
            y="47"
            textAnchor="middle"
            fill="#1A1207"
            fontFamily="JetBrains Mono, monospace"
            fontWeight="700"
            fontSize="16"
          >
            20
          </text>
        </g>
      </svg>
    </div>
  );
};

const DOORWAYS: Array<{
  id: FoyerDestination;
  numeral: string;
  title: string;
  subtitle: string;
  description: string;
  actionLabel: string;
  shortcut: string;
  renderPreview: () => React.ReactNode;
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
    renderPreview: () => <GalleryPlatePreview />,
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
    renderPreview: () => <CardTablePreview />,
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
    renderPreview: () => <DiceTablePreview />,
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

          <p className="mt-3 max-w-xl text-sm sm:text-[15px] leading-relaxed text-[#D2CCC0]">
            A quiet tabletop parlor for woodblock playing cards, polyhedral dice, and the archive behind them. Built for two thumbs, touch, keyboard, or controller—choose where you would like to begin.
          </p>
        </header>

        {/* Quiet hairline rule separating title folio from the three rooms */}
        <div className="my-7 sm:my-9 flex w-full max-w-xs items-center gap-3" aria-hidden="true">
          <div className="h-px flex-1 bg-gradient-to-r from-transparent to-[#C89B54]/38" />
          <div className="h-1.5 w-1.5 rotate-45 bg-[#C89B54]/65" />
          <div className="h-px flex-1 bg-gradient-to-l from-transparent to-[#C89B54]/38" />
        </div>

        {/* Three Co-Equal Doorway Plates */}
        <nav
          aria-label="Choose a room in the parlor"
          className="grid w-full grid-cols-1 gap-4 sm:gap-5 md:grid-cols-3"
        >
          {DOORWAYS.map((room) => (
            <button
              key={room.id}
              type="button"
              data-testid={`foyer-enter-${room.id}`}
              onClick={() => handleChoose(room.id)}
              className="group relative flex flex-col rounded-xl border border-[#C89B54]/24 bg-[#0A1813]/82 p-4 sm:p-5 text-left shadow-[0_14px_34px_rgba(0,0,0,0.42)] transition-[transform,border-color,background-color,box-shadow] duration-200 ease-out hover:-translate-y-1 hover:border-[#D9B46A]/62 hover:bg-[#0D1E18]/90 hover:shadow-[4px_18px_40px_rgba(0,0,0,0.58)] focus-visible:-translate-y-1 focus-visible:border-[#E6BE72]"
            >
              {/* Tactile Plate Preview */}
              {room.renderPreview()}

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
