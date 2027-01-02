import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  RotateCw,
  X,
} from 'lucide-react';
import { createDeck, type PlayingCard } from '../engine/decks';
import { getCardFormat, isTarot78Format } from '../engine/cardFormat';
import { getCardLore, DECK_LORE_META } from '../data/lore';
import {
  RELATIONSHIP_CATEGORY_LABELS,
  getRelationshipsForCard,
} from '../data/relationships';
import { getTarotCardReading } from '../engine/tarotMeanings';
import {
  computeGalleryLightboxFrame,
  resolveGalleryLightboxViewportClass,
} from '../engine/galleryInspection';
import { CardBackArt, CardFacePlate } from './CardVisual';
import { LoupePanZoomStage } from './LoupePanZoomStage';
import { DeckFullLabel } from './DeckTitle';
import { useDialogFocus } from '../hooks/useDialogFocus';
import { useSwipeDownToClose } from '../hooks/useSwipeDownToClose';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

export interface TablePlatePeekModalProps {
  card: PlayingCard | null;
  canonicalDeck?: PlayingCard[];
  faceUpCards?: PlayingCard[];
  faceUpCardIds?: Set<string>;
  onSelectCard?: (card: PlayingCard) => void;
  onClose: () => void;
}

export const TablePlatePeekModal: React.FC<TablePlatePeekModalProps> = ({
  card,
  canonicalDeck,
  faceUpCards = [],
  faceUpCardIds,
  onSelectCard,
  onClose,
}) => {
  const [inspectCard, setInspectCard] = useState<PlayingCard | null>(card);
  const [flipped, setFlipped] = useState(false);
  const [rotated180, setRotated180] = useState(false);
  const [expandedTieId, setExpandedTieId] = useState<string | null>(null);
  const [viewport, setViewport] = useState<{ width: number; height: number }>(() =>
    typeof window !== 'undefined'
      ? { width: window.innerWidth, height: window.innerHeight }
      : { width: 1280, height: 800 }
  );

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const zoomRef = useRef<number>(1.0);
  const handleZoomChange = useCallback((nextZoom: number) => {
    zoomRef.current = nextZoom;
  }, []);

  const reducedMotion = usePrefersReducedMotion();
  const isOpen = Boolean(card && inspectCard);

  useDialogFocus(isOpen, dialogRef, onClose, true);
  useSwipeDownToClose({
    isOpen,
    dialogRef,
    scrollContainerRef,
    backdropRef,
    zoomRef,
    reducedMotion,
    onClose,
  });

  useEffect(() => {
    setInspectCard(card);
    setFlipped(false);
    setRotated180(false);
    setExpandedTieId(null);
  }, [card]);

  const currentFaceUpIndex = useMemo(() => {
    if (!inspectCard || faceUpCards.length === 0) return -1;
    return faceUpCards.findIndex((c) => c.id === inspectCard.id);
  }, [inspectCard, faceUpCards]);

  const canStepFaceUp = faceUpCards.length > 1 && currentFaceUpIndex >= 0;

  const stepFaceUpCard = useCallback(
    (delta: -1 | 1) => {
      if (!canStepFaceUp) return;
      const nextIdx = (currentFaceUpIndex + delta + faceUpCards.length) % faceUpCards.length;
      const nextCard = faceUpCards[nextIdx];
      setInspectCard(nextCard);
      setFlipped(false);
      setRotated180(false);
      setExpandedTieId(null);
      onSelectCard?.(nextCard);
    },
    [canStepFaceUp, currentFaceUpIndex, faceUpCards, onSelectCard]
  );

  // Keyboard navigation shortcuts & viewport tracking (zoom shortcuts are handled by LoupePanZoomStage)
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      const isInput =
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement;
      if (isInput) return;

      if (e.key === ' ' || e.key === 'f' || e.key === 'F') {
        if (!(e.target instanceof HTMLButtonElement)) {
          e.preventDefault();
          setFlipped((v) => !v);
        }
      } else if (e.key === 'r' || e.key === 'R') {
        if (!(e.target instanceof HTMLButtonElement)) {
          e.preventDefault();
          setRotated180((v) => !v);
        }
      } else if (e.key === 'ArrowLeft' && canStepFaceUp) {
        e.preventDefault();
        stepFaceUpCard(-1);
      } else if (e.key === 'ArrowRight' && canStepFaceUp) {
        e.preventDefault();
        stepFaceUpCard(1);
      }
    };

    const syncViewport = () => {
      setViewport((prev) =>
        prev.width === window.innerWidth && prev.height === window.innerHeight
          ? prev
          : { width: window.innerWidth, height: window.innerHeight }
      );
    };
    syncViewport();

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', syncViewport);
    window.addEventListener('orientationchange', syncViewport);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', syncViewport);
      window.removeEventListener('orientationchange', syncViewport);
    };
  }, [isOpen, canStepFaceUp, stepFaceUpCard]);

  const resolvedDeck = useMemo(() => {
    if (canonicalDeck && canonicalDeck.length > 0) return canonicalDeck;
    if (inspectCard) return createDeck(inspectCard.deckType);
    return [];
  }, [canonicalDeck, inspectCard]);

  const resolvedFaceUpCardIds = useMemo(() => {
    if (faceUpCardIds) return faceUpCardIds;
    return new Set(faceUpCards.map((c) => c.id));
  }, [faceUpCardIds, faceUpCards]);

  const deckCardMap = useMemo(() => {
    const map = new Map<string, PlayingCard>();
    for (const c of resolvedDeck) {
      map.set(c.id, c);
    }
    return map;
  }, [resolvedDeck]);

  if (!card || !inspectCard) return null;

  const lore = getCardLore(inspectCard.id);
  const ties = getRelationshipsForCard(inspectCard.id);
  const tarotReading = getTarotCardReading(inspectCard);
  const cycleMeta = inspectCard.isJoker
    ? DECK_LORE_META.jokers
    : DECK_LORE_META[inspectCard.deckType];
  const isJumped = inspectCard.id !== card.id;
  const isTarot = isTarot78Format(inspectCard.deckType);
  const fmt = getCardFormat(inspectCard.deckType);
  const viewportClassName = resolveGalleryLightboxViewportClass({
    isBack: false,
    isTarot78: isTarot,
  });
  const inspectFrame = computeGalleryLightboxFrame({
    viewportWidth: viewport.width,
    viewportHeight: viewport.height,
    isBack: false,
    isTarot78: isTarot,
  });

  const prevFaceUpCard = canStepFaceUp
    ? faceUpCards[(currentFaceUpIndex - 1 + faceUpCards.length) % faceUpCards.length]
    : null;
  const nextFaceUpCard = canStepFaceUp
    ? faceUpCards[(currentFaceUpIndex + 1) % faceUpCards.length]
    : null;

  const renderSlideCard = (slideCard: PlayingCard) => {
    const slideIsTarot = isTarot78Format(slideCard.deckType);
    const slideFmt = getCardFormat(slideCard.deckType);
    const slideFrame = computeGalleryLightboxFrame({
      viewportWidth: viewport.width,
      viewportHeight: viewport.height,
      isBack: false,
      isTarot78: slideIsTarot,
    });
    return (
      <div
        style={{ width: slideFrame.width, height: slideFrame.height }}
        className="relative overflow-hidden rounded-[12px] pointer-events-none select-none"
      >
        <div
          style={{
            width: slideFmt.baseWidth,
            height: slideFmt.baseHeight,
            transform: `scale(${slideFrame.scale})`,
          }}
          className="relative origin-top-left pointer-events-none select-none"
        >
          <CardFacePlate card={slideCard} className="h-full w-full" />
        </div>
      </div>
    );
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="table-peek-title"
      data-testid="table-plate-peek-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-1.5 sm:p-4"
      onClick={onClose}
    >
      <div
        ref={backdropRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[#060504]/86 backdrop-blur-md"
      />
      <div
        ref={dialogRef}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 flex max-h-[94dvh] w-full max-w-[1240px] flex-col overflow-hidden rounded-2xl border border-[#C89B54]/42 bg-[#0E0C09]/[0.96] shadow-[0_32px_80px_rgba(0,0,0,0.88)] focus:outline-none will-change-transform"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close plate peek"
          data-testid="table-peek-close-btn"
          className="absolute right-2.5 top-2 z-30 flex h-10 w-10 items-center justify-center rounded-lg bg-[#0E0C09]/85 text-[#C9C0B0] backdrop-blur-sm hover:bg-[#FAF5E8]/12 hover:text-[#FAF5E8] transition-colors sm:right-3.5 sm:top-3.5"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <div
          ref={scrollContainerRef}
          className="scrollbar-quiet flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto overflow-x-hidden px-2.5 pt-12 pb-5 sm:px-6 sm:pt-12 sm:pb-6 md:flex-row md:items-start md:gap-8 md:p-6 lg:gap-10 lg:p-7"
        >
        {/* Magnified Card Column (Solid, Opaque Cardstock Plate) */}
        <div className="flex flex-col items-center justify-center shrink-0 md:sticky md:top-0">
          <LoupePanZoomStage
            resetKey={inspectCard.id}
            isOpen={isOpen}
            rotated180={rotated180}
            reducedMotion={reducedMotion}
            viewportClassName={viewportClassName}
            viewportStyle={{ width: inspectFrame.width, height: inspectFrame.height }}
            roundedClassName="rounded-[12px]"
            onSwipePrev={canStepFaceUp ? () => stepFaceUpCard(-1) : undefined}
            onSwipeNext={canStepFaceUp ? () => stepFaceUpCard(1) : undefined}
            onZoomChange={handleZoomChange}
            prevSlide={prevFaceUpCard ? renderSlideCard(prevFaceUpCard) : undefined}
            nextSlide={nextFaceUpCard ? renderSlideCard(nextFaceUpCard) : undefined}
          >
            <div
              style={{
                width: fmt.baseWidth,
                height: fmt.baseHeight,
                transform: `scale(${inspectFrame.scale})`,
              }}
              className="relative origin-top-left pointer-events-none select-none"
            >
              {flipped ? (
                <CardBackArt deckType={inspectCard.deckType} alt="Face-down card" className="h-full w-full" />
              ) : (
                <CardFacePlate card={inspectCard} className="h-full w-full" />
              )}
            </div>
          </LoupePanZoomStage>

          {/* Quick-Inspect Action Controls */}
          <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2">
            {canStepFaceUp && (
              <button
                type="button"
                onClick={() => stepFaceUpCard(-1)}
                aria-label="Previous face-up card"
                className="rr-btn-ghost flex h-9 w-9 items-center justify-center p-0"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              data-testid="loupe-flip-btn"
              onClick={() => setFlipped((f) => !f)}
              className="rr-btn-secondary min-h-[36px] px-3.5 py-1.5 text-xs"
              title="Flip between front face and card back (F)"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
              <span>{flipped ? 'Show Front' : 'Flip Back'}</span>
            </button>
            <button
              type="button"
              data-testid="loupe-rotate-btn"
              aria-pressed={rotated180}
              onClick={() => setRotated180((r) => !r)}
              className={`rr-btn-secondary min-h-[36px] px-3.5 py-1.5 text-xs ${
                rotated180 ? '!border-[#D4AB60] !bg-[#C89B54]/22 !text-[#FAF7F0]' : ''
              }`}
              title="Rotate plate 180° (R)"
            >
              <RotateCw className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
              <span>Rotate 180°</span>
            </button>
            {canStepFaceUp && (
              <button
                type="button"
                onClick={() => stepFaceUpCard(1)}
                aria-label="Next face-up card"
                className="rr-btn-ghost flex h-9 w-9 items-center justify-center p-0"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
          {canStepFaceUp && (
            <p className="mt-2 font-mono text-[10px] text-[#9F9584] tabular-nums">
              {currentFaceUpIndex + 1} / {faceUpCards.length} on table
            </p>
          )}
        </div>

        {/* Dossier Details Column */}
        <div className="flex-1 min-w-0 pr-1 md:pr-10">
          {isJumped && (
            <button
              type="button"
              onClick={() => {
                setInspectCard(card);
                setFlipped(false);
                setRotated180(false);
                setExpandedTieId(null);
              }}
              className="rr-link mb-3 text-xs font-medium"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to {getCardLore(card.id)?.character ?? card.name}</span>
            </button>
          )}

          <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#CFA962]">
            <DeckFullLabel deck={inspectCard.deckType} />
            <span aria-hidden="true" className="mx-1.5 text-[#C89B54]/50">·</span>
            {cycleMeta.cycleTitle}
          </p>

          <h2
            id="table-peek-title"
            className="mt-1.5 font-display text-2xl sm:text-[28px] font-semibold text-[#FAF5E8]"
          >
            {lore?.character ? lore.character : inspectCard.name}
          </h2>
          {lore?.character && (
            <p className="mt-0.5 text-xs text-[#B9B0A0]">
              {inspectCard.name}
              {tarotReading?.orientation === 'Reversed' ? ' · Reversed' : ''}
            </p>
          )}

          {lore?.lore && (
            <blockquote className="mt-4 border-t border-b border-[#C89B54]/24 py-3 font-display italic text-[16px] leading-relaxed text-[#F2E5C6]">
              “{lore.lore}”
            </blockquote>
          )}

          {tarotReading && (
            <p className="mt-3 text-xs leading-relaxed text-[#D4CBB9]">
              <span className="font-mono uppercase tracking-[0.12em] text-[#CFA962] mr-2">
                {tarotReading.orientation} · {tarotReading.tag}
              </span>
              {tarotReading.meaning}
            </p>
          )}

          {ties.length > 0 && (
            <div className="mt-5 border-t border-[#FAF5E8]/12 pt-4" data-testid="table-peek-ties">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#CFA962]">
                  Ledger Ties
                </h3>
                <span className="font-mono text-[10.5px] text-[#9F9584] tabular-nums">
                  {ties.length} {ties.length === 1 ? 'entry' : 'entries'}
                </span>
              </div>

              <ul className="mt-2.5 divide-y divide-[#FAF5E8]/10 border-t border-b border-[#FAF5E8]/10">
                {ties.map((tie) => {
                  const counterpartCard = deckCardMap.get(tie.counterpartId);
                  const counterpartLore = getCardLore(tie.counterpartId);
                  const counterpartName =
                    counterpartLore?.character ?? counterpartCard?.name ?? tie.counterpartId;
                  const onTableNow = resolvedFaceUpCardIds.has(tie.counterpartId);
                  const isExpanded = expandedTieId === tie.relationship.id;
                  return (
                    <li key={tie.relationship.id} className="py-2.5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-xs text-[#E7DEC8]">
                            {counterpartCard ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setInspectCard(counterpartCard);
                                  setFlipped(false);
                                  setRotated180(false);
                                  setExpandedTieId(null);
                                }}
                                className="rr-link font-display text-[14px] font-semibold !text-[#F5DFAD] hover:!text-[#FFF0CC]"
                              >
                                {counterpartName}
                              </button>
                            ) : (
                              <span className="font-display text-[14px] font-semibold text-[#F5DFAD]">
                                {counterpartName}
                              </span>
                            )}
                            <span aria-hidden="true" className="mx-1.5 text-[#C89B54]/60">·</span>
                            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#CFA962]">
                              {RELATIONSHIP_CATEGORY_LABELS[tie.relationship.category]}
                            </span>
                            {onTableNow && (
                              <>
                                <span aria-hidden="true" className="mx-1.5 text-[#C89B54]/60">·</span>
                                <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#9ED4A7]">
                                  On the baize
                                </span>
                              </>
                            )}
                          </p>
                          <p className="mt-0.5 text-xs leading-relaxed text-[#C9C0B0]">
                            {tie.stanceLabel}
                          </p>
                        </div>

                        <div className="flex items-center gap-3 shrink-0 pt-0.5">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedTieId((prev) =>
                                prev === tie.relationship.id ? null : tie.relationship.id
                              )
                            }
                            aria-expanded={isExpanded}
                            className="rr-link-subtle text-[11px] font-medium whitespace-nowrap"
                          >
                            {isExpanded ? 'Hide' : 'Scene'}
                          </button>
                          {counterpartCard && (
                            <button
                              type="button"
                              onClick={() => {
                                setInspectCard(counterpartCard);
                                setFlipped(false);
                                setRotated180(false);
                                setExpandedTieId(null);
                              }}
                              aria-label={`Peek ${counterpartName}`}
                              className="rr-link text-[11px] font-medium whitespace-nowrap"
                            >
                              <span>Peek</span>
                              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </div>

                      {isExpanded && (
                        <p className="mt-2 border-t border-[#FAF5E8]/8 pt-2 font-display italic text-[13.5px] leading-relaxed text-[#E9DBBA]">
                          “{tie.relationship.scene}”
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          <p className="mt-5 font-mono text-[10px] text-[#8E8575]">
            Your active table spread stays untouched behind this plate · {canStepFaceUp ? '← / → step · ' : ''}Double-click or +/- zoom (up to 500%) · Space/F flip · R rotate 180° · 0 reset · Esc close
          </p>
        </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
