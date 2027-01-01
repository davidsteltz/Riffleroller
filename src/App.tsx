import React, { useState } from 'react';
import { Sparkles, Play, BookOpen, Palette, Layers, RefreshCw, Eye, Shield, Award } from 'lucide-react';

interface Card {
  id: string;
  name: string;
  rank: string;
  suit: string;
  color: 'red' | 'black' | 'gold' | 'emerald';
  edition: string;
}

const SAMPLE_DECKS = [
  { id: 'cotton-line', name: 'Cotton & Line', subtitle: 'Signature Woodblock & Copperplate', theme: 'emerald' },
  { id: 'ben-day', name: 'Ben-Day Litho', subtitle: '19th Century Chromolithograph', theme: 'crimson' },
  { id: 'tarot', name: 'Tarot Major & Minor', subtitle: 'Esoteric Woodcut Plate', theme: 'gold' },
  { id: 'tarija', name: 'Tarija Baraja', subtitle: '48-Card Iberian Broadblade', theme: 'amber' },
];

const SAMPLE_CARDS: Card[] = [
  { id: 'c1', name: 'Ace of Spades', rank: 'A', suit: 'Spades', color: 'black', edition: 'Cotton & Line' },
  { id: 'c2', name: 'King of Hearts', rank: 'K', suit: 'Hearts', color: 'red', edition: 'Cotton & Line' },
  { id: 'c3', name: 'Queen of Clubs', rank: 'Q', suit: 'Clubs', color: 'emerald', edition: 'Cotton & Line' },
  { id: 'c4', name: 'Jack of Diamonds', rank: 'J', suit: 'Diamonds', color: 'gold', edition: 'Cotton & Line' },
  { id: 'c5', name: 'The Magician I', rank: 'I', suit: 'Major', color: 'gold', edition: 'Tarot 78' },
  { id: 'c6', name: 'The High Priestess II', rank: 'II', suit: 'Major', color: 'emerald', edition: 'Tarot 78' },
];

export default function App() {
  const [activeDeck, setActiveDeck] = useState(SAMPLE_DECKS[0]);
  const [tableTheme, setTableTheme] = useState<'emerald' | 'crimson' | 'indigo' | 'midnight'>('emerald');
  const [inspectedCard, setInspectedCard] = useState<Card | null>(null);
  const [isPeekActive, setIsPeekActive] = useState(false);
  const [gameScore, setGameScore] = useState(1420);

  const themeClasses = {
    emerald: 'bg-[#0D2E22] border-[#1C4E3D] text-[#E8DCC4]',
    crimson: 'bg-[#361218] border-[#5E222C] text-[#F2E0D5]',
    indigo: 'bg-[#151C33] border-[#2A3559] text-[#E0E7FF]',
    midnight: 'bg-[#111418] border-[#262D35] text-[#EAE6DF]',
  }[tableTheme];

  return (
    <div className="min-h-full flex flex-col bg-[#0A100E] text-[#F4F1EA]">
      {/* Top Navigation Bar */}
      <header className="flex items-center justify-between border-b border-[#22352B] bg-[#0E1713]/90 px-6 py-4 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#C89B54]/50 bg-[#16241D] text-[#E8C882] shadow-md font-display font-bold text-lg">
            R&R
          </div>
          <div>
            <h1 className="font-display font-bold tracking-wider text-[#F7F2E8] text-lg">Riffle & Roller</h1>
            <p className="text-xs text-[#9DAA9E]">Antique Parlor Card & Domino Table</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 rounded-xl border border-[#22352B] bg-[#14201A] px-3.5 py-1.5 text-xs">
            <Award className="h-4 w-4 text-[#D8B268]" />
            <span className="text-[#A5B3A7]">Parlor Score:</span>
            <span className="font-display font-bold text-[#F2D59B]">{gameScore}</span>
          </div>
          <button
            onClick={() => setTableTheme(tableTheme === 'emerald' ? 'crimson' : tableTheme === 'crimson' ? 'indigo' : 'emerald')}
            className="flex items-center gap-2 rounded-xl border border-[#283D32] bg-[#16241D] px-3.5 py-2 text-xs font-medium text-[#E5D9C5] hover:border-[#C89B54] hover:bg-[#1E3027] transition-all cursor-pointer"
          >
            <Palette className="h-3.5 w-3.5 text-[#D8B268]" />
            <span className="capitalize">{tableTheme} Felt</span>
          </button>
        </div>
      </header>

      {/* Main Table Arena */}
      <main className="flex-1 flex flex-col items-center justify-center p-6 sm:p-10 relative overflow-hidden">
        {/* Subtle background ambient radial lighting */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(26,64,48,0.25)_0%,transparent_70%)] pointer-events-none" />

        <div className={`relative w-full max-w-5xl rounded-3xl border ${themeClasses} p-8 shadow-[0_32px_80px_rgba(0,0,0,0.7)] backdrop-blur-xl transition-all duration-300`}>
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-8 border-b border-white/10 pb-6">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#C89B54]/40 bg-[#14221A] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#E8C882] mb-2">
                <Sparkles className="h-3 w-3" /> Active Edition: {activeDeck.name}
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-wide text-[#FAF6ED]">
                {activeDeck.subtitle}
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {SAMPLE_DECKS.map((deck) => (
                <button
                  key={deck.id}
                  onClick={() => setActiveDeck(deck)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-medium transition-all cursor-pointer border ${
                    activeDeck.id === deck.id
                      ? 'border-[#C89B54] bg-[#223B2F] text-[#F9F3E4] shadow-md'
                      : 'border-white/10 bg-black/20 text-[#A8B5AB] hover:border-white/20 hover:text-[#EAE3D2]'
                  }`}
                >
                  {deck.name}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Card Fan Spread */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 py-6">
            {SAMPLE_CARDS.map((card, idx) => (
              <div
                key={card.id}
                onPointerDown={(e) => {
                  e.stopPropagation();
                }}
                onContextMenu={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setInspectedCard(card);
                }}
                onMouseEnter={() => setIsPeekActive(true)}
                onMouseLeave={() => setIsPeekActive(false)}
                onClick={() => setInspectedCard(card)}
                className="group relative h-64 sm:h-72 rounded-2xl border border-[#C9B794]/60 bg-[#F6EFE0] p-4 text-[#1E1913] shadow-[0_12px_28px_rgba(0,0,0,0.45)] transition-all duration-300 hover:-translate-y-3 hover:scale-[1.03] hover:border-[#E6BE72] hover:shadow-[0_22px_45px_rgba(0,0,0,0.65)] cursor-pointer flex flex-col justify-between"
              >
                <div className="flex justify-between items-start">
                  <span className="font-display font-bold text-lg">{card.rank}</span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[#EAE0CD] text-[#5C4522]">{card.suit}</span>
                </div>

                <div className="my-auto text-center">
                  <div className="font-display font-bold text-sm tracking-wide text-[#332616]">{card.name}</div>
                  <div className="text-[11px] text-[#7A633F] mt-1">{card.edition}</div>
                </div>

                <div className="flex justify-between items-end border-t border-[#D9CDB6]/60 pt-2 text-[10px] text-[#7A633F]">
                  <span>Hold to peek</span>
                  <span className="font-bold">◆</span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-white/10 text-xs text-[#A8B5AB]">
            <p>💡 Tip: Long-press or right-click any card to inspect without triggering context menus or dragging interference.</p>
            <div className="flex items-center gap-2">
              <span className="inline-block h-2 w-2 rounded-full bg-[#52D18C] animate-pulse" />
              <span>Full Offline Parlor Synchronized</span>
            </div>
          </div>
        </div>
      </main>

      {/* Card Inspection Modal / Quick Inspect Loupe Overlay */}
      {inspectedCard && (
        <div
          onClick={() => setInspectedCard(null)}
          onContextMenu={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fadeIn"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm rounded-3xl border border-[#D8B671]/60 bg-[#141C18] p-6 text-[#F4F1EA] shadow-[0_30px_90px_rgba(0,0,0,0.85)]"
          >
            <div className="flex justify-between items-center mb-4 border-b border-white/10 pb-3">
              <h3 className="font-display font-bold text-lg text-[#F9F3E4]">Card Dossier</h3>
              <button
                onClick={() => setInspectedCard(null)}
                className="h-8 w-8 rounded-lg bg-white/10 flex items-center justify-center text-sm font-bold hover:bg-white/20 transition-colors"
              >
                ✕
              </button>
            </div>

            <div className="h-72 rounded-2xl border border-[#C9B794]/80 bg-[#F6EFE0] p-6 text-[#1E1913] flex flex-col justify-between mb-4 shadow-inner">
              <div className="flex justify-between items-start font-display font-bold text-2xl">
                <span>{inspectedCard.rank}</span>
                <span>{inspectedCard.suit}</span>
              </div>
              <div className="text-center">
                <h4 className="font-display font-bold text-xl">{inspectedCard.name}</h4>
                <p className="text-xs text-[#7A633F] mt-1">{inspectedCard.edition} Edition</p>
              </div>
              <div className="text-center text-xs font-medium text-[#5C4522]">
                Verified Copperplate Lithograph Specimen
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setGameScore((s) => s + 50);
                  setInspectedCard(null);
                }}
                className="flex-1 rounded-xl bg-[#C89B54] py-3 text-xs font-bold text-[#111815] hover:bg-[#E6BE72] transition-colors shadow-lg cursor-pointer"
              >
                Record Parlor Win (+50)
              </button>
              <button
                onClick={() => setInspectedCard(null)}
                className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-xs font-medium text-[#E5D9C5] hover:bg-white/10 transition-colors cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
