import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, ChevronDown, Eye, Layers, RotateCcw } from 'lucide-react';
import {
  DECK_DEFINITIONS,
  createDeck,
  getDeckDefinition,
  isStageIDeck,
  type DeckType,
  type PlayingCard,
} from '../engine/decks';
import { getCardFormat } from '../engine/cardFormat';
import {
  CARD_RELATIONSHIPS,
  MARKED_HANDS,
  RELATIONSHIP_CATEGORIES,
  RELATIONSHIP_CATEGORY_LABELS,
  getCardDisplayName,
  getRelationshipsByFilter,
  type CardRelationship,
  type RelationshipCategory,
} from '../data/relationships';
import { CardBackArt, CardFacePlate } from './CardVisual';
import { DeckFullLabel } from './DeckTitle';
import { LedgerConstellation } from './LedgerConstellation';
import { BrassLozengeSeparator, useLineEndSeparatorVisibility } from './BrassLozengeSeparator';

interface ParlorLedgerSectionProps {
  cardsById: Map<string, PlayingCard>;
  onInspectCardId: (cardId: string) => void;
}

const DECK_TIE_COUNTS: Record<string, number> = {};
for (const rel of CARD_RELATIONSHIPS) {
  DECK_TIE_COUNTS[rel.deckType] = (DECK_TIE_COUNTS[rel.deckType] ?? 0) + 1;
}
const TOTAL_LEDGER_TIES = CARD_RELATIONSHIPS.length;

export interface FormatGroupOption {
  format: 'all' | 'euchre' | 'spanish' | 'standard' | 'tarot';
  title: string;
  countLabel: string;
  decks: Array<{ id: DeckType; label: string; subtitle: string; count: number }>;
}

const LEDGER_DECK_DEFINITIONS = DECK_DEFINITIONS.filter((d) => !isStageIDeck(d.id));
const LEDGER_EUCHRE_DECKS = LEDGER_DECK_DEFINITIONS.filter((d) => d.cardCount === 24);
const LEDGER_BARAJA_DECKS = LEDGER_DECK_DEFINITIONS.filter((d) => d.cardCount === 48);
const LEDGER_STANDARD_DECKS = LEDGER_DECK_DEFINITIONS.filter((d) => d.cardCount === 52);
const LEDGER_TAROT_DECKS = LEDGER_DECK_DEFINITIONS.filter((d) => d.cardCount === 78);

const FORMAT_SECTIONS: ReadonlyArray<FormatGroupOption> = [
  {
    format: 'all',
    title: 'All Editions',
    countLabel: `${TOTAL_LEDGER_TIES} ties`,
    decks: LEDGER_DECK_DEFINITIONS.map((d) => ({
      id: d.id,
      label: d.label,
      subtitle: d.contextSubtitle,
      count: DECK_TIE_COUNTS[d.id] ?? 0,
    })),
  },
  {
    format: 'euchre',
    title: 'Euchre 24',
    countLabel: `${LEDGER_EUCHRE_DECKS.length} editions`,
    decks: LEDGER_EUCHRE_DECKS.map((d) => ({
      id: d.id,
      label: d.label,
      subtitle: d.contextSubtitle,
      count: DECK_TIE_COUNTS[d.id] ?? 0,
    })),
  },
  {
    format: 'spanish',
    title: 'Baraja 48',
    countLabel: `${LEDGER_BARAJA_DECKS.length} editions`,
    decks: LEDGER_BARAJA_DECKS.map((d) => ({
      id: d.id,
      label: d.label,
      subtitle: d.contextSubtitle,
      count: DECK_TIE_COUNTS[d.id] ?? 0,
    })),
  },
  {
    format: 'standard',
    title: 'Standard 52',
    countLabel: `${LEDGER_STANDARD_DECKS.length} editions`,
    decks: LEDGER_STANDARD_DECKS.map((d) => ({
      id: d.id,
      label: d.label,
      subtitle: d.contextSubtitle,
      count: DECK_TIE_COUNTS[d.id] ?? 0,
    })),
  },
  {
    format: 'tarot',
    title: 'Tarot 78',
    countLabel: `${LEDGER_TAROT_DECKS.length} editions`,
    decks: LEDGER_TAROT_DECKS.map((d) => ({
      id: d.id,
      label: d.label,
      subtitle: d.contextSubtitle,
      count: DECK_TIE_COUNTS[d.id] ?? 0,
    })),
  },
];

const MiniCardPlate: React.FC<{
  card: PlayingCard;
  faceUp?: boolean;
  scale?: number;
}> = ({ card, faceUp = true, scale = 0.82 }) => {
  const fmt = getCardFormat(card.deckType);
  const width = Math.round(fmt.baseWidth * scale);
  const height = Math.round(fmt.baseHeight * scale);
  return (
    <div
      style={{ width: `${width}px`, height: `${height}px` }}
      className="relative shrink-0 overflow-hidden rounded-[10px] shadow-[0_14px_30px_rgba(0,0,0,0.58)]"
    >
      <div
        style={{
          width: `${fmt.baseWidth}px`,
          height: `${fmt.baseHeight}px`,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
        }}
        className="relative pointer-events-none select-none"
      >
        {faceUp ? (
          <CardFacePlate card={card} className="h-full w-full" />
        ) : (
          <CardBackArt deckType={card.deckType} alt="Face-down card" className="h-full w-full" />
        )}
      </div>
    </div>
  );
};

function getDisplayName(cardId: string, card?: PlayingCard, disambiguate = false): string {
  return getCardDisplayName(cardId, card, { disambiguate });
}

export const ParlorLedgerSection: React.FC<ParlorLedgerSectionProps> = ({
  cardsById,
  onInspectCardId,
}) => {
  const [deckFilter, setDeckFilter] = useState<DeckType | 'all'>('euchre');
  const [formatFilter, setFormatFilter] = useState<'all' | 'euchre' | 'spanish' | 'standard' | 'tarot'>('all');
  const [categoryFilter, setCategoryFilter] = useState<RelationshipCategory | 'all'>('all');
  const [selectedTieId, setSelectedTieId] = useState<string>('euc-black-bowers');
  const [ledgerView, setLedgerView] = useState<'index' | 'constellation'>('index');

  // Complete cards lookup map so cards from in-development editions are never missing
  const completeCardsById = useMemo(() => {
    const map = new Map<string, PlayingCard>(cardsById);
    for (const def of DECK_DEFINITIONS) {
      const deckCards = createDeck(def.id, 2);
      for (const card of deckCards) {
        if (!map.has(card.id)) {
          map.set(card.id, card);
        }
      }
    }
    return map;
  }, [cardsById]);

  // Console warning check for Stage II+ decks with 0 ledger ties
  useEffect(() => {
    for (const def of LEDGER_DECK_DEFINITIONS) {
      const count = DECK_TIE_COUNTS[def.id] ?? 0;
      if (count === 0) {
        console.warn(`[Parlor Ledger] Live deck "${def.id}" (${def.label}) has 0 Ledger ties.`);
      }
    }
  }, []);

  // Marked Hands state
  const [activeHandId, setActiveHandId] = useState<string>(MARKED_HANDS[0].id);
  const [revealedCount, setRevealedCount] = useState<number>(1);
  const [focusedBeatIdx, setFocusedBeatIdx] = useState<number>(0);
  const markedHandsNavRef = useRef<HTMLDivElement>(null);
  useLineEndSeparatorVisibility(markedHandsNavRef, activeHandId);

  const filteredRelationships = useMemo(
    () => getRelationshipsByFilter(deckFilter, categoryFilter),
    [deckFilter, categoryFilter]
  );

  useEffect(() => {
    if (
      filteredRelationships.length > 0 &&
      !filteredRelationships.some((r) => r.id === selectedTieId)
    ) {
      setSelectedTieId(filteredRelationships[0].id);
    }
  }, [filteredRelationships, selectedTieId]);

  const activeRelationship: CardRelationship | undefined =
    filteredRelationships.find((r) => r.id === selectedTieId) ?? filteredRelationships[0];

  const activeHand = useMemo(
    () => MARKED_HANDS.find((h) => h.id === activeHandId) ?? MARKED_HANDS[0],
    [activeHandId]
  );

  const handleSelectHand = (handId: string) => {
    setActiveHandId(handId);
    setRevealedCount(1);
    setFocusedBeatIdx(0);
  };

  const handleRevealNext = () => {
    if (revealedCount < activeHand.beats.length) {
      const nextCount = revealedCount + 1;
      setRevealedCount(nextCount);
      setFocusedBeatIdx(nextCount - 1);
    }
  };

  const handleClickHandCard = (idx: number) => {
    if (idx < revealedCount) {
      setFocusedBeatIdx(idx);
    } else {
      setRevealedCount(idx + 1);
      setFocusedBeatIdx(idx);
    }
  };

  const cardA = activeRelationship ? completeCardsById.get(activeRelationship.cards[0]) : undefined;
  const cardB = activeRelationship ? completeCardsById.get(activeRelationship.cards[1]) : undefined;
  const focusedBeat = activeHand.beats[Math.min(focusedBeatIdx, Math.max(0, revealedCount - 1))];
  const focusedBeatCard = focusedBeat ? completeCardsById.get(focusedBeat.cardId) : undefined;

  const activeDef = deckFilter !== 'all' ? getDeckDefinition(deckFilter) : null;

  return (
    <div className="mt-10 space-y-16" data-testid="parlor-ledger-section">
      {/* PART A: THE PARLOR LEDGER */}
      <div className="space-y-5">
        <div className="flex flex-col gap-4 border-b border-[#FAF5E8]/12 pb-5 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h3 className="font-display text-xl font-medium text-[#EFE6D2]">
              The Parlor Ledger
            </h3>
            <p className="mt-1 max-w-2xl text-xs sm:text-sm text-[#B9B0A0] leading-relaxed">
              Cross-referenced debts, vows, rivals, and concealed instruments shared between court plates. Select any entry to examine both figures side by side.
            </p>
            <div className="mt-2.5 flex items-center gap-2 text-[11px] text-[#A69C89]">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#C89B54]" />
              <span>
                {deckFilter === 'all'
                  ? `All Editions · ${TOTAL_LEDGER_TIES} ties across all ${LEDGER_DECK_DEFINITIONS.length} editions`
                  : `${activeDef?.label} (${activeDef?.contextSubtitle}) · ${DECK_TIE_COUNTS[deckFilter] ?? 0} ties recorded`}
              </span>
            </div>
          </div>

          {/* Dynamic Edition Switcher Controls */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            {/* All Editions Button */}
            <button
              type="button"
              role="tab"
              aria-selected={deckFilter === 'all'}
              onClick={() => setDeckFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium tracking-[0.04em] uppercase transition-all whitespace-nowrap shrink-0 border flex items-center justify-between sm:justify-start gap-2 ${
                deckFilter === 'all'
                  ? 'bg-[#C89B54]/25 border-[#D4AB60] text-[#F3D89A] shadow-[0_0_12px_rgba(200,155,84,0.18)]'
                  : 'bg-[#181410] border-[#FAF5E8]/12 text-[#A9A091] hover:text-[#F5EFE2] hover:border-[#FAF5E8]/25'
              }`}
            >
              <span>All Editions</span>
              <span className="font-mono text-[10px] opacity-80 rounded bg-[#FAF5E8]/10 px-1.5 py-0.5">
                {TOTAL_LEDGER_TIES}
              </span>
            </button>

            {/* Compact Responsive Dropdown / Select */}
            <div className="relative">
              <select
                aria-label="Filter ledger by deck edition"
                value={deckFilter}
                onChange={(e) => setDeckFilter(e.target.value as DeckType | 'all')}
                className="appearance-none w-full sm:w-[260px] bg-[#181410] border border-[#FAF5E8]/18 text-[#EFE6D2] hover:border-[#C89B54]/60 focus:border-[#D4AB60] rounded-lg px-3.5 py-1.5 pr-8 text-xs font-medium tracking-[0.02em] transition-colors focus:outline-none focus:ring-1 focus:ring-[#D4AB60]"
              >
                <option value="all">All Editions ({TOTAL_LEDGER_TIES} ties)</option>
                {FORMAT_SECTIONS.filter((s) => s.format !== 'all').map((section) => (
                  <optgroup key={section.format} label={`${section.title} (${section.decks.length} decks)`}>
                    {section.decks.map((deck) => (
                      <option key={deck.id} value={deck.id}>
                        {deck.label} ({deck.subtitle}) — {deck.count} ties
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#C89B54]/80" />
            </div>
          </div>
        </div>

        {/* Hairline Edition Strip: Silhouette Format Filter & Scrollable Chips */}
        <div className="space-y-2 pt-0.5 pb-1">
          {/* Format Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5 text-[11px]">
            <span className="text-[#877E6F] font-mono text-[10px] uppercase tracking-wider mr-1 shrink-0">
              Silhouette:
            </span>
            {FORMAT_SECTIONS.map((sec) => {
              const isSecActive = formatFilter === sec.format;
              return (
                <button
                  key={sec.format}
                  type="button"
                  onClick={() => {
                    setFormatFilter(sec.format);
                    if (sec.format !== 'all' && deckFilter !== 'all') {
                      const matching = sec.decks.find((d) => d.id === deckFilter);
                      if (!matching && sec.decks.length > 0) {
                        setDeckFilter(sec.decks[0].id);
                      }
                    }
                  }}
                  className={`px-2.5 py-0.5 rounded-full transition-colors whitespace-nowrap shrink-0 text-[10.5px] ${
                    isSecActive
                      ? 'bg-[#FAF5E8]/14 text-[#F3D89A] font-medium'
                      : 'text-[#968D7D] hover:text-[#EDE5D6]'
                  }`}
                >
                  {sec.title} ({sec.countLabel})
                </button>
              );
            })}
          </div>

          {/* Scrollable hairline chips for the active format */}
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-1 border-t border-[#FAF5E8]/08">
            {(formatFilter === 'all'
              ? LEDGER_DECK_DEFINITIONS
              : LEDGER_DECK_DEFINITIONS.filter((d) => {
                  if (formatFilter === 'euchre') return d.cardCount === 24;
                  if (formatFilter === 'spanish') return d.cardCount === 48;
                  if (formatFilter === 'standard') return d.cardCount === 52;
                  if (formatFilter === 'tarot') return d.cardCount === 78;
                  return true;
                })
            ).map((def) => {
              const isSelected = deckFilter === def.id;
              const count = DECK_TIE_COUNTS[def.id] ?? 0;
              return (
                <button
                  key={def.id}
                  type="button"
                  onClick={() => setDeckFilter(def.id)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-all whitespace-nowrap shrink-0 border flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-[#C89B54]/20 border-[#D4AB60]/70 text-[#F5DFAD]'
                      : 'bg-[#15120F]/80 border-[#FAF5E8]/08 text-[#A89F90] hover:text-[#F0EBE1] hover:border-[#FAF5E8]/20'
                  }`}
                >
                  <span>{def.label}</span>
                  <span className={`font-mono text-[9.5px] tabular-nums opacity-75 ${count === 0 ? 'text-red-400' : ''}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Category Filter Bar (unboxed editorial strip) */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div
            role="group"
            aria-label="Filter ledger by tie category"
            className="flex flex-wrap items-center gap-x-3 gap-y-1.5"
          >
            <button
              type="button"
              aria-pressed={categoryFilter === 'all'}
              onClick={() => setCategoryFilter('all')}
              className={`px-2 py-1 rounded-md transition-colors whitespace-nowrap shrink-0 ${
                categoryFilter === 'all'
                  ? 'bg-[#C89B54]/20 text-[#F3D89A] font-medium'
                  : 'text-[#B9B0A0] hover:text-[#F5EFE2]'
              }`}
            >
              All Ties
            </button>
            {RELATIONSHIP_CATEGORIES.map((cat) => {
              const active = categoryFilter === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategoryFilter(cat.id)}
                  className={`px-2 py-1 rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#C89B54]/20 text-[#F3D89A] font-medium'
                      : 'text-[#B9B0A0] hover:text-[#F5EFE2]'
                  }`}
                >
                  {cat.pluralLabel}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-[11px] text-[#9F9584] tabular-nums">
              {filteredRelationships.length} {filteredRelationships.length === 1 ? 'entry' : 'entries'}
            </span>
            <div
              role="group"
              aria-label="Ledger display mode"
              className="rr-seg bg-[#120F0C] text-[10.5px]"
            >
              <button
                type="button"
                aria-pressed={ledgerView === 'index'}
                data-active={ledgerView === 'index' ? 'true' : 'false'}
                onClick={() => setLedgerView('index')}
                className="rr-seg-item px-2.5 py-1 font-medium"
              >
                Index
              </button>
              <button
                type="button"
                data-testid="ledger-constellation-toggle"
                aria-pressed={ledgerView === 'constellation'}
                data-active={ledgerView === 'constellation' ? 'true' : 'false'}
                onClick={() => setLedgerView('constellation')}
                className="rr-seg-item px-2.5 py-1 font-medium"
              >
                Constellation
              </button>
            </div>
          </div>
        </div>

        {/* Two-Column Watchmaker Ledger (or Interactive Constellation Map + Stage) */}
        {filteredRelationships.length === 0 ? (
          <div className="rounded-xl border border-[#FAF5E8]/10 bg-[#14110E] p-8 text-center text-sm text-[#B9B0A0]">
            No recorded ties match this filter combination.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {ledgerView === 'constellation' ? (
              <div className="lg:col-span-12">
                <LedgerConstellation
                  relationships={filteredRelationships}
                  cardsById={completeCardsById}
                  selectedTieId={activeRelationship?.id}
                  onSelectTie={(id) => setSelectedTieId(id)}
                  isAllEditions={deckFilter === 'all'}
                  deckFilter={deckFilter}
                  onSelectDeck={(d) => setDeckFilter(d)}
                />
              </div>
            ) : (
            /* Ledger Index List */
            <div className="scrollbar-quiet lg:col-span-5 max-h-[540px] overflow-y-auto pr-1 divide-y divide-[#FAF5E8]/10 border-t border-b border-[#FAF5E8]/12">
              {filteredRelationships.map((rel) => {
                const isSelected = activeRelationship?.id === rel.id;
                const aCard = completeCardsById.get(rel.cards[0]);
                const bCard = completeCardsById.get(rel.cards[1]);
                const nameA = getDisplayName(rel.cards[0], aCard, deckFilter === 'all');
                const nameB = getDisplayName(rel.cards[1], bCard, deckFilter === 'all');
                return (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => setSelectedTieId(rel.id)}
                    aria-current={isSelected ? 'true' : undefined}
                    data-testid={`ledger-entry-${rel.id}`}
                    className={`w-full text-left px-3.5 py-3.5 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D4AB60] ${
                      isSelected
                        ? 'bg-[#C89B54]/12'
                        : 'hover:bg-[#FAF5E8]/[0.04]'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <span
                        className={`font-display text-[15px] font-medium ${
                          isSelected ? 'text-[#F5DFAD]' : 'text-[#EFE6D2]'
                        }`}
                      >
                        {rel.title}
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#CFA962] shrink-0">
                        {RELATIONSHIP_CATEGORY_LABELS[rel.category]}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#B9B0A0]">
                      {nameA}
                      <span aria-hidden="true" className="mx-1.5 text-[#C89B54]/60">
                        ·
                      </span>
                      {nameB}
                      {deckFilter === 'all' && (
                        <>
                          <span aria-hidden="true" className="mx-1.5 text-[#FAF5E8]/25">
                            ·
                          </span>
                          <span className="text-[#8E8575]">
                            <DeckFullLabel deck={rel.deckType} />
                          </span>
                        </>
                      )}
                    </p>
                  </button>
                );
              })}
            </div>
            )}

            {/* Paired Plate Stage */}
            {activeRelationship && cardA && cardB && (
              <div
                data-testid="ledger-active-pairing"
                className={`${ledgerView === 'constellation' ? 'lg:col-span-12' : 'lg:col-span-7'} flex flex-col justify-between rounded-2xl border border-[#C89B54]/24 bg-[#13100C] p-5 sm:p-7`}
              >
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#FAF5E8]/10 pb-3.5">
                    <div>
                      <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#CFA962]">
                        <DeckFullLabel deck={activeRelationship.deckType} />
                        <span aria-hidden="true" className="mx-1.5 text-[#C89B54]/50">
                          ·
                        </span>
                        {RELATIONSHIP_CATEGORY_LABELS[activeRelationship.category]}
                      </p>
                      <h4 className="mt-1 font-display text-2xl font-semibold text-[#FAF5E8]">
                        {activeRelationship.title}
                      </h4>
                    </div>
                  </div>

                  {/* Side-by-Side Plates + Brass Connector */}
                  <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-[1fr_auto_1fr] sm:items-start">
                    {/* Left Figure */}
                    <div className="flex flex-col items-center text-center">
                      <button
                        type="button"
                        onClick={() => onInspectCardId(cardA.id)}
                        aria-label={`Inspect ${getDisplayName(cardA.id, cardA)} plate`}
                        className="group rounded-[11px] transition-transform duration-200 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72]"
                      >
                        <MiniCardPlate card={cardA} scale={0.86} />
                      </button>
                      <p className="mt-3 font-display text-base font-semibold text-[#F5EFE2]">
                        {getDisplayName(cardA.id, cardA)}
                      </p>
                      <p className="font-mono text-[10.5px] text-[#9F9584]">
                        {cardA.name}
                      </p>
                      <p className="mt-2 max-w-[210px] text-xs leading-relaxed text-[#D4CBB9]">
                        {activeRelationship.fromLabel}
                      </p>
                      <button
                        type="button"
                        onClick={() => onInspectCardId(cardA.id)}
                        className="rr-link mt-2.5 text-[11px] font-medium"
                      >
                        <span>Inspect Plate</span>
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>

                    {/* Watchmaker Brass Connector */}
                    <div
                      aria-hidden="true"
                      className="flex sm:flex-col items-center justify-center gap-2 sm:pt-24 text-[#C89B54]/70"
                    >
                      <span className="h-[1px] w-10 sm:h-10 sm:w-[1px] bg-[#C89B54]/35" />
                      <span className="font-mono text-xs text-[#D4AB60]">◆</span>
                      <span className="h-[1px] w-10 sm:h-10 sm:w-[1px] bg-[#C89B54]/35" />
                    </div>

                    {/* Right Figure */}
                    <div className="flex flex-col items-center text-center">
                      <button
                        type="button"
                        onClick={() => onInspectCardId(cardB.id)}
                        aria-label={`Inspect ${getDisplayName(cardB.id, cardB)} plate`}
                        className="group rounded-[11px] transition-transform duration-200 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72]"
                      >
                        <MiniCardPlate card={cardB} scale={0.86} />
                      </button>
                      <p className="mt-3 font-display text-base font-semibold text-[#F5EFE2]">
                        {getDisplayName(cardB.id, cardB)}
                      </p>
                      <p className="font-mono text-[10.5px] text-[#9F9584]">
                        {cardB.name}
                      </p>
                      <p className="mt-2 max-w-[210px] text-xs leading-relaxed text-[#D4CBB9]">
                        {activeRelationship.toLabel}
                      </p>
                      <button
                        type="button"
                        onClick={() => onInspectCardId(cardB.id)}
                        className="rr-link mt-2.5 text-[11px] font-medium"
                      >
                        <span>Inspect Plate</span>
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Shared Micro-Scene Pull Quote (hairline top/bottom rules, zero thick left bars) */}
                <blockquote className="mt-7 border-t border-b border-[#C89B54]/22 py-4 text-center font-display italic text-[16px] sm:text-[17px] leading-relaxed text-[#F2E5C6]">
                  “{activeRelationship.scene}”
                </blockquote>
              </div>
            )}
          </div>
        )}
      </div>

      {/* PART B: CURATED MARKED HANDS */}
      <div className="border-t border-[#FAF5E8]/12 pt-12 space-y-6" data-testid="marked-hands-section">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#CFA962]">
              Curated Sequences
            </p>
            <h3 className="mt-1 font-display text-xl font-medium text-[#EFE6D2]">
              Marked Hands
            </h3>
            <p className="mt-1 max-w-2xl text-xs sm:text-sm text-[#B9B0A0] leading-relaxed">
              Turn each plate in sequence to read a restrained four- or five-card parlor scene. Click any face-down back or step beat by beat.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleRevealNext}
              disabled={revealedCount >= activeHand.beats.length}
              data-testid="marked-hand-next-btn"
              className="rr-btn-primary min-h-[38px] px-3.5 py-1.5 text-xs shrink-0"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {revealedCount >= activeHand.beats.length
                  ? 'All Beats Revealed'
                  : `Flip Card ${revealedCount + 1} of ${activeHand.beats.length}`}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setRevealedCount(activeHand.beats.length);
                setFocusedBeatIdx(activeHand.beats.length - 1);
              }}
              disabled={revealedCount >= activeHand.beats.length}
              className="rr-btn-secondary min-h-[38px] px-3 py-1.5 text-xs shrink-0"
            >
              Reveal All
            </button>
            <button
              type="button"
              onClick={() => {
                setRevealedCount(0);
                setFocusedBeatIdx(0);
              }}
              disabled={revealedCount === 0}
              className="rr-btn-ghost min-h-[38px] px-3 py-1.5 text-xs shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Hand Selector Strip */}
        <div
          ref={markedHandsNavRef}
          className="flex flex-wrap items-center gap-x-3 sm:gap-x-3.5 gap-y-2 border-b border-[#FAF5E8]/10 pb-3"
        >
          {MARKED_HANDS.map((hand, idx) => {
            const active = hand.id === activeHand.id;
            return (
              <span
                key={hand.id}
                role="none"
                data-lozenge-slot="true"
                className="inline-flex items-center gap-x-3 sm:gap-x-3.5"
              >
                <button
                  type="button"
                  onClick={() => handleSelectHand(hand.id)}
                  aria-pressed={active}
                  data-testid={`marked-hand-tab-${hand.id}`}
                  className={`relative pb-1.5 text-left transition-colors ${
                    active ? 'text-[#F0D18D]' : 'text-[#A9A091] hover:text-[#FAF5E8]'
                  }`}
                >
                  <span className="font-display text-sm font-medium">{hand.title}</span>
                  <span className="ml-2 font-mono text-[10px] uppercase tracking-[0.1em] text-[#8E8575]">
                    <DeckFullLabel deck={hand.deckType} />
                  </span>
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#D4AB60]"
                    />
                  )}
                </button>
                {idx < MARKED_HANDS.length - 1 && (
                  <BrassLozengeSeparator className="pb-1.5" size={4} />
                )}
              </span>
            );
          })}
        </div>

        {/* Active Marked Hand Stage */}
        <div className="rounded-2xl border border-[#C89B54]/22 bg-[#13100C] p-5 sm:p-7">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p className="font-mono text-[10.5px] uppercase tracking-[0.15em] text-[#CFA962]">
                {activeHand.subtitle}
              </p>
              <h4 className="mt-1 font-display text-2xl font-semibold text-[#FAF5E8]">
                {activeHand.title}
              </h4>
            </div>
            <p className="font-display italic text-sm text-[#D8BC84] max-w-md">
              “{activeHand.epigraph}”
            </p>
          </div>

          {/* Row of Flipping Plates */}
          <div className="mt-7 flex flex-wrap items-start justify-center gap-4 sm:gap-5">
            {activeHand.beats.map((beat, idx) => {
              const card = cardsById.get(beat.cardId);
              if (!card) return null;
              const isFaceUp = idx < revealedCount;
              const isFocused = isFaceUp && idx === focusedBeatIdx;
              const label = getDisplayName(beat.cardId, card);
              return (
                <div key={beat.cardId} className="flex flex-col items-center">
                  <button
                    type="button"
                    onClick={() => handleClickHandCard(idx)}
                    aria-label={
                      isFaceUp
                        ? `Read beat ${idx + 1}: ${label}`
                        : `Flip card ${idx + 1} face up`
                    }
                    data-testid={`marked-hand-card-${idx}`}
                    data-face-up={isFaceUp ? 'true' : 'false'}
                    className={`group rounded-[11px] p-0.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72] ${
                      isFocused
                        ? 'ring-2 ring-[#D4AB60] -translate-y-1.5'
                        : 'hover:-translate-y-1'
                    }`}
                  >
                    <MiniCardPlate card={card} faceUp={isFaceUp} scale={0.76} />
                  </button>
                  <span className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#9F9584] tabular-nums">
                    {isFaceUp ? label : `Card ${idx + 1} · Turn`}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Focused Chapter Beat Reading */}
          <div className="mt-7 border-t border-[#FAF5E8]/12 pt-5">
            {revealedCount === 0 ? (
              <p className="text-center text-sm text-[#B9B0A0]">
                Select the first face-down plate—or click <span className="text-[#F0D18D]">Flip Card 1</span>—to open the hand.
              </p>
            ) : focusedBeat && focusedBeatCard ? (
              <div className="mx-auto max-w-2xl text-center">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#CFA962]">
                  {focusedBeat.heading}
                </p>
                <p
                  data-testid="marked-hand-beat-text"
                  className="mt-2.5 font-display italic text-[17px] sm:text-[18px] leading-relaxed text-[#F5EAD0]"
                >
                  “{focusedBeat.beat}”
                </p>
                <div className="mt-3 flex items-center justify-center gap-3 text-xs text-[#A9A091]">
                  <span>{focusedBeatCard.name}</span>
                  <span aria-hidden="true" className="text-[#C89B54]/50">·</span>
                  <button
                    type="button"
                    onClick={() => onInspectCardId(focusedBeatCard.id)}
                    className="rr-link text-xs font-medium"
                  >
                    <span>Inspect Plate &amp; Ties</span>
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};
