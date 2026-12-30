import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, X } from 'lucide-react';
import type { DeckType } from '../engine/decks';
import {
  RULES_FOLIO_LOCALE_LABELS,
  getFolioPaperGround,
  resolveRulesFolioEntry,
  type RulesFolioGameId,
  type RulesFolioLocale,
} from '../engine/rulesFolio';
import {
  AdirondackSuitGlyph,
  EuchreSuitGlyph,
  FrenchSuitGlyph,
  SpanishSuitGlyph,
} from './CardVisual';
import { ThousandIslandsSuitGlyph } from './ThousandIslandsArt';
import { LooffSuitGlyph } from './LooffCardPlate';
import { WonderlandSuitGlyph } from './WonderlandArt';
import { LaTigraSuitGlyph } from './LaTigraArt';
import { TarijaSuitGlyph } from './TarijaArt';
import { MizanSuitGlyph } from './MizanCardPlate';
import { TarotSuitEmblem } from './TarotArt';
import { ThothSuitGlyph } from './ThothArt';
import { BautaSuitGlyph } from './BautaPipPlates';
import type { BautaPipSuit } from '../engine/bautaPips';

export interface RulesFolioProps {
  open: boolean;
  onClose: () => void;
  gameId: RulesFolioGameId;
  deckType: DeckType;
}

/**
 * Renders the active deck's live Layer 3 programmatic SVG suit glyph on cream cardstock.
 */
const DeckSuitPipIcon: React.FC<{
  deckType: DeckType;
  suitKey: string;
  className?: string;
}> = ({ deckType, suitKey, className = 'h-5 w-5 shrink-0' }) => {
  // Baraja 48 suits
  if (suitKey === 'Oros' || suitKey === 'Copas' || suitKey === 'Espadas' || suitKey === 'Bastos') {
    if (deckType === 'tarija') {
      return <TarijaSuitGlyph suit={suitKey} className={className} />;
    }
    if (deckType === 'mizan') {
      return <MizanSuitGlyph suit={suitKey} className={className} />;
    }
    return <SpanishSuitGlyph suit={suitKey} className={className} />;
  }

  // Tarot 78 suits
  if (
    suitKey === 'Wands' ||
    suitKey === 'Cups' ||
    suitKey === 'Swords' ||
    suitKey === 'Pentacles' ||
    suitKey === 'Disks'
  ) {
    if (deckType === 'thoth') {
      return <ThothSuitGlyph suit={suitKey === 'Pentacles' ? 'Disks' : suitKey} className={className} />;
    }
    if (deckType === 'venetia') {
      const bautaSuit = (suitKey === 'Disks' ? 'Pentacles' : suitKey) as BautaPipSuit;
      return <BautaSuitGlyph suit={bautaSuit} className={className} />;
    }
    return <TarotSuitEmblem suit={suitKey === 'Disks' ? 'Pentacles' : suitKey} className={className} />;
  }

  // French / Euchre suits (Spades, Hearts, Diamonds, Clubs)
  switch (deckType) {
    case 'euchre':
      return <EuchreSuitGlyph suit={suitKey} className={className} onDarkFelt={false} />;
    case 'adirondack':
      return <AdirondackSuitGlyph suit={suitKey} className={className} />;
    case 'thousand-islands':
      return <ThousandIslandsSuitGlyph suit={suitKey} className={className} />;
    case 'providence':
      return <LooffSuitGlyph suit={suitKey} className={className} />;
    case 'wonderland':
      return <WonderlandSuitGlyph suit={suitKey} className={className} />;
    case 'la-tigra':
      return <LaTigraSuitGlyph suit={suitKey} className={className} />;
    default:
      return <FrenchSuitGlyph suit={suitKey} className={className} />;
  }
};

/**
 * Quiet printed house-insert Rules Folio shared across every playable game and silhouette.
 * Styled on the active deck's Layer 1 cream paper stock with double-hairline inner rules,
 * L-corner brackets, espresso ink, live Layer 3 SVG suit glyphs, and native text selection.
 */
export const RulesFolio: React.FC<RulesFolioProps> = ({
  open,
  onClose,
  gameId,
  deckType,
}) => {
  const titleId = useId();
  const scoringPanelId = useId();
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const [locale, setLocale] = useState<RulesFolioLocale>('en');
  const [scoringOpen, setScoringOpen] = useState(false);

  // Reset locale & collapsed scoring disclosure cleanly when switching games
  useEffect(() => {
    setLocale('en');
    setScoringOpen(false);
  }, [gameId]);

  // Focus management & Escape dismissal
  useEffect(() => {
    if (!open) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 10);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown, true);
      if (previousFocusRef.current && document.contains(previousFocusRef.current)) {
        previousFocusRef.current.focus();
      }
    };
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') {
    return null;
  }

  const resolved = resolveRulesFolioEntry(gameId, locale, deckType);
  const { entry, availableLocales, hasMultipleLocales, resolvedLocale } = resolved;
  const paper = getFolioPaperGround(deckType);
  const hasScoringGroups = Boolean(entry.scoringGroups && entry.scoringGroups.length > 0);

  return createPortal(
    <div
      data-testid="rules-folio-backdrop"
      data-native-context-menu="true"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-[80] flex items-end justify-center bg-[#090C0B]/58 p-0 sm:items-stretch sm:justify-end sm:p-4 backdrop-blur-[1.5px] transition-opacity duration-150 motion-reduce:transition-none"
    >
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        data-testid="rules-folio-sheet"
        data-native-context-menu="true"
        data-folio-game={gameId}
        data-folio-locale={resolvedLocale}
        style={{
          backgroundColor: paper.background,
          borderColor: paper.border,
          color: paper.ink,
        }}
        className="relative flex max-h-[90dvh] w-full max-w-[468px] select-text flex-col overflow-hidden rounded-t-2xl border shadow-[0_24px_56px_rgba(8,6,4,0.5),0_4px_16px_rgba(8,6,4,0.26)] sm:max-h-[calc(100dvh-32px)] sm:rounded-xl"
      >
        {/* Subtle cotton-rag cardstock warmth & vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              'radial-gradient(ellipse at 50% 0%, rgba(255,252,244,0.55) 0%, rgba(255,252,244,0) 62%), radial-gradient(ellipse at 50% 100%, rgba(124,94,50,0.09) 0%, rgba(124,94,50,0) 65%)',
          }}
        />

        {/* Printed house-insert double-hairline inner border & L-corner brackets */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[6px] rounded-[9px] border"
          style={{ borderColor: 'rgba(150, 113, 46, 0.36)' }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[9.5px] rounded-[6px] border"
          style={{ borderColor: 'rgba(150, 113, 46, 0.22)' }}
        />
        {/* Four quiet L-corner brackets */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-[13px] top-[13px] h-2.5 w-2.5 border-l border-t"
          style={{ borderColor: 'rgba(150, 113, 46, 0.62)' }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-[13px] top-[13px] h-2.5 w-2.5 border-r border-t"
          style={{ borderColor: 'rgba(150, 113, 46, 0.62)' }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[13px] left-[13px] h-2.5 w-2.5 border-b border-l"
          style={{ borderColor: 'rgba(150, 113, 46, 0.62)' }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[13px] right-[13px] h-2.5 w-2.5 border-b border-r"
          style={{ borderColor: 'rgba(150, 113, 46, 0.62)' }}
        />

        {/* Header */}
        <header className="relative z-10 shrink-0 px-6 pb-3.5 pt-5 sm:px-7 sm:pt-6">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-sans text-[10.5px] font-semibold uppercase tracking-[0.14em]" style={{ color: paper.brass }}>
                <span>{resolvedLocale === 'es' ? 'Guía de Mesa' : 'House Guide'}</span>
                <span aria-hidden="true" className="opacity-55">·</span>
                <span data-testid="rules-folio-silhouette">{entry.silhouetteLabel}</span>
              </div>

              <h2
                id={titleId}
                className="mt-1 font-serif text-[23px] font-semibold leading-tight tracking-[-0.01em] sm:text-[25px]"
                style={{ color: paper.ink }}
              >
                {entry.title}
              </h2>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {/* Quiet inline locale toggle — rendered ONLY when active game defines >1 locale */}
              {hasMultipleLocales && (
                <div
                  role="group"
                  aria-label="Rules language"
                  data-testid="rules-folio-locale-toggle"
                  className="mr-1 inline-flex items-center gap-1 font-sans text-[11px] font-semibold tracking-[0.08em]"
                >
                  {availableLocales.map((loc, idx) => {
                    const active = loc === resolvedLocale;
                    return (
                      <React.Fragment key={loc}>
                        {idx > 0 && (
                          <span aria-hidden="true" className="select-none opacity-35" style={{ color: paper.ink }}>
                            |
                          </span>
                        )}
                        <button
                          type="button"
                          data-testid={`rules-folio-locale-${loc}`}
                          aria-pressed={active}
                          onClick={() => setLocale(loc)}
                          className={`min-h-[32px] px-1.5 py-1 transition-colors duration-150 motion-reduce:transition-none ${
                            active
                              ? 'underline decoration-[#96712E] decoration-[1.5px] underline-offset-4'
                              : 'opacity-60 hover:opacity-100'
                          }`}
                          style={{ color: active ? paper.ink : paper.mutedInk }}
                        >
                          {RULES_FOLIO_LOCALE_LABELS[loc]}
                        </button>
                      </React.Fragment>
                    );
                  })}
                </div>
              )}

              <button
                ref={closeButtonRef}
                type="button"
                data-testid="rules-folio-close"
                aria-label={resolvedLocale === 'es' ? 'Cerrar guía de reglas' : 'Close rules guide'}
                onClick={onClose}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#54412D] transition-colors duration-150 hover:bg-[#1E160E]/[0.07] hover:text-[#1E160E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#96712E] motion-reduce:transition-none"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <p
            className="mt-2 font-serif text-[14px] leading-[1.55]"
            style={{ color: paper.mutedInk }}
          >
            {entry.objective}
          </p>

          <div
            aria-hidden="true"
            className="mt-3.5 h-px w-full"
            style={{ backgroundColor: 'rgba(122, 92, 42, 0.24)' }}
          />
        </header>

        {/* Scrollable Folio Body */}
        <div className="relative z-10 flex-1 space-y-5 overflow-y-auto px-6 pb-6 pt-1 sm:px-7 sm:pb-7">
          {/* Suit & Trump Mini-Legend */}
          <section aria-label={entry.suitLegendTitle}>
            <h3
              className="font-sans text-[10.5px] font-semibold uppercase tracking-[0.14em]"
              style={{ color: paper.brass }}
            >
              {entry.suitLegendTitle}
            </h3>

            <p
              className="mt-1.5 font-sans text-[12.5px] leading-[1.5]"
              style={{ color: paper.mutedInk }}
            >
              {entry.rankSummary}
            </p>

            {entry.suitLegendLayout === 'compact-row' ? (
              <div
                data-testid="rules-folio-suits-compact"
                className="mt-2.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 rounded-md border px-3 py-2"
                style={{
                  borderColor: 'rgba(130, 98, 44, 0.2)',
                  backgroundColor: 'rgba(255, 253, 248, 0.45)',
                }}
              >
                {entry.suits.map((suit) => (
                  <div key={suit.suitKey} className="inline-flex items-center gap-1.5">
                    <DeckSuitPipIcon
                      deckType={deckType}
                      suitKey={suit.suitKey}
                      className="h-4 w-4 shrink-0"
                    />
                    <span
                      className="font-serif text-[13px] font-semibold leading-none"
                      style={{ color: paper.ink }}
                    >
                      {suit.name}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {entry.suits.map((suit) => (
                  <div
                    key={suit.suitKey}
                    className="flex items-start gap-2.5 rounded-md border px-2.5 py-2"
                    style={{
                      borderColor: 'rgba(130, 98, 44, 0.2)',
                      backgroundColor: 'rgba(255, 253, 248, 0.45)',
                    }}
                  >
                    <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center">
                      <DeckSuitPipIcon
                        deckType={deckType}
                        suitKey={suit.suitKey}
                        className="h-5 w-5"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div
                        className="font-serif text-[13px] font-semibold leading-snug"
                        style={{ color: paper.ink }}
                      >
                        {suit.name}
                      </div>
                      {suit.note && (
                        <p
                          className="mt-0.5 font-sans text-[11.5px] leading-[1.4]"
                          style={{ color: paper.mutedInk }}
                        >
                          {suit.note}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {entry.keyValues && entry.keyValues.length > 0 && (
              <dl
                className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 border-t pt-2.5"
                style={{ borderColor: 'rgba(130, 98, 44, 0.18)' }}
              >
                {entry.keyValues.map((kv) => (
                  <div key={kv.label} className="flex items-baseline justify-between gap-2 text-[12px]">
                    <dt className="font-sans" style={{ color: paper.mutedInk }}>
                      {kv.label}
                    </dt>
                    <dd
                      className="font-sans font-semibold tabular-nums"
                      style={{ color: paper.ink }}
                    >
                      {kv.value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </section>

          <div
            aria-hidden="true"
            className="h-px w-full"
            style={{ backgroundColor: 'rgba(122, 92, 42, 0.2)' }}
          />

          {/* Turn Flow & Winning Condition */}
          <section aria-label={entry.turnFlowTitle}>
            <h3
              className="font-sans text-[10.5px] font-semibold uppercase tracking-[0.14em]"
              style={{ color: paper.brass }}
            >
              {entry.turnFlowTitle}
            </h3>

            <ol className="mt-2.5 space-y-2">
              {entry.turnFlow.map((step, index) => (
                <li
                  key={index}
                  className="flex items-start gap-2.5 font-sans text-[13px] leading-[1.52]"
                  style={{ color: paper.ink }}
                >
                  <span
                    aria-hidden="true"
                    className="mt-[2px] inline-flex w-4 shrink-0 justify-end font-serif text-[12px] font-semibold tabular-nums"
                    style={{ color: paper.brass }}
                  >
                    {index + 1}.
                  </span>
                  <span className="flex-1">{step}</span>
                </li>
              ))}
            </ol>

            {/* Single crisp winning condition line */}
            <div
              className="mt-3.5 border-y py-2.5"
              style={{ borderColor: 'rgba(130, 98, 44, 0.26)' }}
            >
              <span
                className="mr-2 font-sans text-[10.5px] font-semibold uppercase tracking-[0.12em]"
                style={{ color: paper.brass }}
              >
                {entry.winConditionLabel}
              </span>
              <span
                className="font-serif text-[13.5px] leading-[1.5]"
                style={{ color: paper.ink }}
              >
                {entry.winCondition}
              </span>
            </div>
          </section>

          {/* Optional Collapsed Scoring & Edge Cases Disclosure */}
          {hasScoringGroups && (
            <section>
              <button
                type="button"
                data-testid="rules-folio-scoring-toggle"
                aria-expanded={scoringOpen}
                aria-controls={scoringPanelId}
                onClick={() => setScoringOpen((prev) => !prev)}
                className="flex w-full items-center justify-between gap-2 rounded-md border px-3 py-2 text-left transition-colors duration-150 hover:bg-[#1E160E]/[0.04] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#96712E] motion-reduce:transition-none"
                style={{
                  borderColor: 'rgba(130, 98, 44, 0.26)',
                  color: paper.ink,
                }}
              >
                <span className="font-sans text-[11.5px] font-semibold uppercase tracking-[0.1em]">
                  {entry.scoringDisclosureLabel ?? 'Scoring & Edge Cases'}
                </span>
                <ChevronDown
                  aria-hidden="true"
                  className={`h-4 w-4 shrink-0 transition-transform duration-150 motion-reduce:transition-none ${
                    scoringOpen ? 'rotate-180' : ''
                  }`}
                  style={{ color: paper.brass }}
                />
              </button>

              {scoringOpen && (
                <div
                  id={scoringPanelId}
                  data-testid="rules-folio-scoring-panel"
                  className="mt-2.5 space-y-3.5 px-1 pt-0.5"
                >
                  {entry.scoringGroups!.map((group) => (
                    <div key={group.heading}>
                      <h4
                        className="font-serif text-[13.5px] font-semibold"
                        style={{ color: paper.ink }}
                      >
                        {group.heading}
                      </h4>
                      <ul className="mt-1.5 space-y-1.5">
                        {group.items.map((item, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2 font-sans text-[12.5px] leading-[1.5]"
                            style={{ color: paper.mutedInk }}
                          >
                            <span
                              aria-hidden="true"
                              className="mt-[6px] h-1 w-1 shrink-0 rotate-45"
                              style={{ backgroundColor: paper.brass }}
                            />
                            <span className="flex-1">{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
};
