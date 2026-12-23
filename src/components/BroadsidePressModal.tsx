import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Bookmark,
  BookmarkCheck,
  Check,
  Copy,
  Dices,
  Printer,
  Trash2,
  X,
} from 'lucide-react';
import {
  createDeck,
  createJokerCard,
  type DeckType,
  type PlayingCard,
} from '../engine/decks';
import {
  WITNESS_TONES,
  formatBroadsidePlainText,
  generateBroadsideVignette,
  loadChapbook,
  removeChapbookEntry,
  saveChapbookEntry,
  type BroadsideVignette,
  type SavedChapbookEntry,
  type WitnessToneId,
} from '../engine/vignettePress';
import {
  PARLOR_CHAPBOOK_SYNC_EVENT,
  syncChapbookToCloud,
} from '../engine/parlorSync';
import { CardFacePlate } from './CardVisual';
import { RRMonogramMark } from './RRMonogramMark';
import { AlmanacWatermark } from './AlmanacWatermark';
import { useDialogFocus } from '../hooks/useDialogFocus';

const ALL_DECK_TYPES: readonly DeckType[] = ['standard', 'euchre', 'spanish', 'tarot'];

function buildFullEditionLookup(): Map<string, PlayingCard> {
  const map = new Map<string, PlayingCard>();
  for (const dt of ALL_DECK_TYPES) {
    for (const c of createDeck(dt)) {
      map.set(c.id, c);
    }
    for (let j = 0; j < 4; j += 1) {
      const joker = createJokerCard(dt, j);
      map.set(joker.id, joker);
    }
  }
  return map;
}

interface BroadsidePressModalProps {
  open: boolean;
  parlorUid?: string | null;
  /** Ordered face-up cards supplying the current vignette */
  cards: PlayingCard[];
  /** Lookup for reopening saved Chapbook entries across editions */
  cardsById?: Map<string, PlayingCard>;
  source?: 'table' | 'daily';
  spreadContext?: { name: string; labels: string[] };
  dateKey?: string;
  initialToneId?: WitnessToneId;
  initialView?: 'proof' | 'chapbook';
  onChapbookChange?: (count: number) => void;
  onInspectCard?: (card: PlayingCard) => void;
  onOpenArchive?: () => void;
  onClose: () => void;
}

const TinyPlate: React.FC<{ card: PlayingCard; reversed?: boolean; scale?: number }> = ({
  card,
  reversed = false,
  scale = 0.48,
}) => {
  const w = Math.round(176 * scale);
  const h = Math.round(248 * scale);
  return (
    <div
      style={{ width: `${w}px`, height: `${h}px` }}
      className="relative shrink-0 overflow-hidden rounded-[6px] shadow-[0_6px_16px_rgba(24,16,8,0.28)] ring-1 ring-[#2B1F12]/20"
    >
      <div
        style={{
          width: '176px',
          height: '248px',
          transform: `scale(${scale})${reversed ? ' rotate(180deg)' : ''}`,
          transformOrigin: reversed ? 'center center' : 'top left',
          position: 'absolute',
          left: reversed ? `${(w - 176) / 2}px` : 0,
          top: reversed ? `${(h - 248) / 2}px` : 0,
        }}
        className="pointer-events-none select-none"
      >
        <CardFacePlate card={{ ...card, reversed: false }} className="h-full w-full" />
      </div>
    </div>
  );
};

export const BroadsidePressModal: React.FC<BroadsidePressModalProps> = ({
  open,
  parlorUid,
  cards,
  cardsById,
  source = 'table',
  spreadContext,
  dateKey,
  initialToneId,
  initialView = 'proof',
  onChapbookChange,
  onInspectCard,
  onOpenArchive,
  onClose,
}) => {
  const [view, setView] = useState<'proof' | 'chapbook'>(initialView);
  const [toneId, setToneId] = useState<WitnessToneId | undefined>(initialToneId);
  const [rollingDie, setRollingDie] = useState(false);
  const [copied, setCopied] = useState(false);
  const [chapbook, setChapbook] = useState<SavedChapbookEntry[]>([]);
  const [reopenedEntry, setReopenedEntry] = useState<{
    cards: PlayingCard[];
    toneId: WitnessToneId;
    source: 'table' | 'daily';
  } | null>(null);
  const fullLookupRef = useRef<Map<string, PlayingCard> | null>(null);

  useEffect(() => {
    if (!open) return;
    setView(initialView === 'chapbook' || cards.length === 0 ? 'chapbook' : 'proof');
    setReopenedEntry(null);
    setToneId(initialToneId);
    const loaded = loadChapbook();
    setChapbook(loaded);
    onChapbookChange?.(loaded.length);
  }, [open, initialToneId, initialView, cards.length, onChapbookChange]);

  useEffect(() => {
    const handleSync = () => {
      const loaded = loadChapbook();
      setChapbook(loaded);
      onChapbookChange?.(loaded.length);
    };
    window.addEventListener(PARLOR_CHAPBOOK_SYNC_EVENT, handleSync);
    return () => window.removeEventListener(PARLOR_CHAPBOOK_SYNC_EVENT, handleSync);
  }, [onChapbookChange]);

  const modalRef = useRef<HTMLDivElement | null>(null);
  const dieRollTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  useDialogFocus(open, modalRef, onClose, true);

  useEffect(() => {
    if (!open) {
      if (dieRollTimerRef.current !== null) {
        window.clearInterval(dieRollTimerRef.current);
        dieRollTimerRef.current = null;
      }
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = null;
      }
      setRollingDie(false);
      setCopied(false);
    }
    return () => {
      if (dieRollTimerRef.current !== null) {
        window.clearInterval(dieRollTimerRef.current);
        dieRollTimerRef.current = null;
      }
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = null;
      }
    };
  }, [open]);

  const activeCards = reopenedEntry?.cards ?? cards;
  const activeToneId = reopenedEntry?.toneId ?? toneId;
  const activeSource = reopenedEntry?.source ?? source;
  const activeSpreadContext = reopenedEntry || activeSource !== 'table' ? undefined : spreadContext;

  const vignette: BroadsideVignette | null = useMemo(() => {
    if (!open || activeCards.length === 0) return null;
    return generateBroadsideVignette(activeCards, {
      toneId: activeToneId,
      source: activeSource,
      dateKey: activeSource === 'daily' ? dateKey : undefined,
    });
  }, [open, activeCards, activeToneId, activeSource, dateKey]);

  const isSaved = useMemo(() => {
    if (!vignette) return false;
    return chapbook.some((e) => e.id === vignette.id);
  }, [chapbook, vignette]);

  if (!open) return null;
  if (!vignette && view !== 'chapbook') return null;

  const handleCastToneDie = () => {
    if (rollingDie) return;
    if (dieRollTimerRef.current !== null) {
      window.clearInterval(dieRollTimerRef.current);
      dieRollTimerRef.current = null;
    }
    setRollingDie(true);
    let ticks = 0;
    dieRollTimerRef.current = window.setInterval(() => {
      ticks += 1;
      const pick = WITNESS_TONES[Math.floor(Math.random() * WITNESS_TONES.length)];
      if (reopenedEntry) {
        setReopenedEntry((prev) => (prev ? { ...prev, toneId: pick.id } : null));
      } else {
        setToneId(pick.id);
      }
      if (ticks >= 7) {
        if (dieRollTimerRef.current !== null) {
          window.clearInterval(dieRollTimerRef.current);
          dieRollTimerRef.current = null;
        }
        setRollingDie(false);
      }
    }, 65);
  };

  const handleSelectTone = (id: WitnessToneId) => {
    if (reopenedEntry) {
      setReopenedEntry((prev) => (prev ? { ...prev, toneId: id } : null));
    } else {
      setToneId(id);
    }
  };

  const handleToggleSave = () => {
    if (!vignette) return;
    const next = isSaved
      ? removeChapbookEntry(vignette.id)
      : saveChapbookEntry(vignette);
    setChapbook(next);
    onChapbookChange?.(next.length);
    if (parlorUid) {
      void syncChapbookToCloud(parlorUid, next).catch((err) =>
        console.warn('Unable to sync chapbook:', err)
      );
    }
  };

  const handleCopy = async () => {
    if (!vignette) return;
    try {
      await navigator.clipboard.writeText(formatBroadsidePlainText(vignette));
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        copyTimerRef.current = null;
        setCopied(false);
      }, 1800);
    } catch {
      // clipboard unavailable in restricted frames
    }
  };

  const handleReopenSaved = (entry: SavedChapbookEntry) => {
    const restored: PlayingCard[] = [];
    for (const cid of entry.cardIds) {
      let found = cardsById?.get(cid);
      if (!found) {
        if (!fullLookupRef.current) {
          fullLookupRef.current = buildFullEditionLookup();
        }
        found = fullLookupRef.current.get(cid);
      }
      if (found) {
        restored.push({
          ...found,
          reversed: entry.reversedIds.includes(cid),
        });
      }
    }
    if (restored.length > 0) {
      setReopenedEntry({
        cards: restored,
        toneId: entry.toneId,
        source: 'table',
      });
      setView('proof');
    }
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={vignette ? `Broadside Proof: ${vignette.title}` : 'Your Printed Chapbook'}
      data-testid="broadside-press-modal"
      className="fixed inset-0 z-[120] flex items-center justify-center bg-[#090705]/82 p-3 sm:p-6 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={modalRef}
        tabIndex={-1}
        className="relative flex max-h-[92vh] w-full max-w-[780px] flex-col overflow-hidden rounded-2xl border border-[#C89B54]/45 bg-[#16120E] shadow-[0_32px_90px_rgba(0,0,0,0.8)] focus:outline-none"
      >
        {/* Top Dark-Parlor Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C89B54]/25 bg-[#14100C] px-4 py-3 sm:px-6 print:hidden">
          <div className="flex items-center gap-5">
            {vignette && (
              <button
                type="button"
                onClick={() => setView('proof')}
                data-active={view === 'proof' ? 'true' : 'false'}
                className="rr-nav-link"
              >
                Broadside Proof
              </button>
            )}
            <button
              type="button"
              onClick={() => setView('chapbook')}
              data-testid="chapbook-tab-btn"
              data-active={view === 'chapbook' ? 'true' : 'false'}
              className="rr-nav-link"
            >
              Chapbook ({chapbook.length})
            </button>
            {onOpenArchive && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenArchive();
                }}
                className="hidden sm:inline-flex rr-nav-link text-[#C8B894] hover:text-[#FAF7F0]"
              >
                Gallery Hall →
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {view === 'proof' && vignette && (
              <>
                <button
                  type="button"
                  onClick={handleToggleSave}
                  data-testid="bind-chapbook-btn"
                  className={
                    isSaved
                      ? 'rr-btn-secondary !border-[#D4AB60]/70 !bg-[#C89B54]/20 !text-[#F4D99B] px-2.5 py-1.5 text-xs'
                      : 'rr-btn-ghost px-2.5 py-1.5 text-xs'
                  }
                >
                  {isSaved ? (
                    <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span className="hidden sm:inline">{isSaved ? 'Bound' : 'Bind'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  title="Copy broadside text"
                  className="rr-btn-ghost px-2.5 py-1.5 text-xs"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-[#7DC79E]" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  title="Print broadside proof"
                  className="hidden sm:inline-flex rr-btn-ghost p-1.5"
                >
                  <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Broadside Press"
              className="ml-1 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#FAF5E8]/14 text-[#C8BEAD] hover:border-[#C89B54]/55 hover:text-[#FAF5E8] transition-colors"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="scrollbar-quiet min-h-0 flex-1 overflow-y-auto bg-[#16120E] px-3 py-4 sm:px-6 sm:py-6">
          {view === 'chapbook' ? (
            <div className="space-y-4">
              <div>
                <h2 className="font-display text-xl text-[#F5EFE2]">Your Printed Chapbook</h2>
                <p className="mt-1 text-xs text-[#B3AA9B]">
                  {parlorUid
                    ? 'Broadsides bound from this parlor table, synced with your Parlor Account.'
                    : 'Broadsides bound from this parlor table, stored privately on this device.'}
                </p>
              </div>
              {chapbook.length === 0 ? (
                <div className="rounded-xl border border-[#FAF5E8]/10 bg-[#1B1612] px-6 py-10 text-center text-sm text-[#A89E8E]">
                  No broadsides bound yet. Open any dealt hand and select <span className="text-[#E8C882]">Bind</span> to keep its proof here.
                </div>
              ) : (
                <div className="divide-y divide-[#FAF5E8]/10 border-t border-b border-[#FAF5E8]/12">
                  {chapbook.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-start justify-between gap-4 py-4"
                    >
                      <button
                        type="button"
                        onClick={() => handleReopenSaved(entry)}
                        className="group min-w-0 flex-1 text-left"
                      >
                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                          <span className="font-mono text-[10px] tracking-[0.14em] text-[#CFA962]">
                            {entry.serial}
                          </span>
                          <span className="font-display text-base font-medium text-[#F5EFE2] group-hover:text-[#F0D18D] transition-colors">
                            {entry.title}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-[#A89E8E]">{entry.subtitle}</p>
                        <p className="mt-1.5 line-clamp-2 font-display italic text-[13px] text-[#CFC6B6]">
                          {entry.excerpt}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const next = removeChapbookEntry(entry.id);
                          setChapbook(next);
                          onChapbookChange?.(next.length);
                          if (parlorUid) {
                            void syncChapbookToCloud(parlorUid, next).catch((err) =>
                              console.warn('Unable to sync chapbook:', err)
                            );
                          }
                        }}
                        aria-label={`Remove ${entry.title} from Chapbook`}
                        className="shrink-0 rounded-md p-1.5 text-[#9B9182] hover:bg-[#FAF5E8]/[0.06] hover:text-[#E09B93]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : vignette ? (
            /* Cream Cotton-Rag Letterpress Broadside Proof */
            <article
              style={{
                background: 'radial-gradient(circle at 50% 35%, #F8F3E7 0%, #F2EBDA 68%, #E9DFC8 100%)',
              }}
              className="relative isolate w-full rounded-xl border border-[#C89B54]/55 px-5 py-6 sm:px-9 sm:py-8 text-[#1E1711] shadow-[0_18px_40px_rgba(0,0,0,0.45)]"
            >
              <AlmanacWatermark variant="sheet" dateKey={vignette.dateKey} />
              {/* Inner hairline double rule */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-[9px] rounded-[7px] border border-[#8A682D]/35"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-[13px] rounded-[5px] border border-[#8A682D]/18"
              />

              <div className="relative space-y-6">
                {/* Broadside Masthead */}
                <header className="text-center border-b border-[#8A682D]/30 pb-5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#7A5B24]">
                    {vignette.source === 'daily' ? "Today’s Broadside" : 'Table Proof'}
                    {activeSpreadContext ? ` · ${activeSpreadContext.name}` : ''} · {vignette.serial} · {vignette.tone.label} Register
                  </p>
                  {vignette.almanacDates && (
                    <p
                      data-testid="broadside-almanac-dateline"
                      className="mt-1.5 flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 font-mono text-[10.5px] tracking-[0.1em] text-[#6A5026]"
                    >
                      <span title="Gregorian calendar">{vignette.almanacDates.gregorian}</span>
                      {vignette.almanacDates.hebrew && (
                        <>
                          <span aria-hidden="true" className="text-[#8A682D]/60">·</span>
                          <span title="Hebrew lunisolar calendar">{vignette.almanacDates.hebrew}</span>
                        </>
                      )}
                      {vignette.almanacDates.chinese && (
                        <>
                          <span aria-hidden="true" className="text-[#8A682D]/60">·</span>
                          <span title="Traditional Chinese lunisolar calendar">{vignette.almanacDates.chinese}</span>
                        </>
                      )}
                    </p>
                  )}
                  <h2 className="mt-2 font-display text-2xl sm:text-4xl font-semibold tracking-[-0.01em] text-[#1A130D]">
                    {vignette.title}
                  </h2>
                  <p className="mt-1.5 text-xs tracking-[0.04em] text-[#5B4936]">
                    {vignette.subtitle}
                  </p>
                  <p className="mx-auto mt-3 max-w-lg font-display italic text-sm text-[#4A3B2B]">
                    “{vignette.epigraph}”
                  </p>

                  {/* Compact Witness Tone Cast Strip */}
                  <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5 print:hidden">
                    <button
                      type="button"
                      onClick={handleCastToneDie}
                      data-testid="cast-tone-die-btn"
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#8A682D]/50 bg-[#1E1711] px-2.5 py-1 text-[11px] font-medium text-[#F2D99B] hover:bg-[#2C2118] transition-colors"
                    >
                      <Dices className={`h-3.5 w-3.5 ${rollingDie ? 'animate-spin' : ''}`} aria-hidden="true" />
                      <span>Cast d6 Tone ({vignette.tone.dieFace})</span>
                    </button>
                    {WITNESS_TONES.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => handleSelectTone(t.id)}
                        className={`rounded-md px-2 py-1 text-[10.5px] font-medium transition-colors ${
                          vignette.tone.id === t.id
                            ? 'bg-[#8A682D]/18 text-[#4E3710] underline underline-offset-4'
                            : 'text-[#6B5843] hover:text-[#1A130D]'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </header>

                {/* Dealt Plate Strip */}
                <div className="flex flex-wrap items-center justify-center gap-3 py-1">
                  {vignette.beats.map((b) => {
                    const slotRole = activeSpreadContext?.labels[b.index] || b.role;
                    return (
                      <button
                        key={`${b.cardId}-${b.index}`}
                        type="button"
                        onClick={() => onInspectCard?.(b.card)}
                        title={`Inspect ${b.heading}`}
                        className="group flex flex-col items-center gap-1.5 text-center transition-transform hover:-translate-y-0.5"
                      >
                        <TinyPlate card={b.card} reversed={b.isReversed} scale={0.44} />
                        <span className="max-w-[92px] truncate font-mono text-[9px] uppercase tracking-[0.14em] text-[#6B5228]">
                          {b.roman} · {slotRole}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Narrative Beats */}
                <div className="space-y-4 border-t border-[#8A682D]/25 pt-5">
                  {vignette.beats.map((b) => {
                    const slotRole = activeSpreadContext?.labels[b.index] || b.role;
                    return (
                    <div key={`${b.cardId}-beat-${b.index}`} className="grid grid-cols-1 gap-1 sm:grid-cols-[118px_1fr] sm:gap-4">
                      <div className="pt-0.5">
                        <span className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#7A5B24]">
                          {b.roman}. {slotRole}
                        </span>
                        <span className="block text-[10px] text-[#6E5C48]">{b.rankLabel}</span>
                      </div>
                      <div>
                        <h3 className="font-display text-[15px] font-semibold text-[#1A130D]">
                          {b.heading}
                          {b.isReversed && (
                            <span className="ml-2 font-mono text-[9.5px] font-normal uppercase tracking-[0.12em] text-[#7E2B2A]">
                              Reversed
                            </span>
                          )}
                        </h3>
                        <p className="mt-1 font-display text-[15px] leading-[1.6] text-[#2B2219]">
                          {b.prose}
                        </p>
                      </div>
                    </div>
                    );
                  })}
                </div>

                {/* Woven Ledger Ties */}
                {vignette.tieHighlights.length > 0 && (
                  <div className="rounded-lg border border-[#8A682D]/35 bg-[#EDE4CF]/80 px-4 py-3.5 space-y-2.5">
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#7A5B24]">
                      Ledger Ties Woven Into This Spread
                    </p>
                    {vignette.tieHighlights.map((t) => (
                      <div key={t.id} className="space-y-0.5">
                        <div className="flex flex-wrap items-baseline gap-x-2">
                          <span className="font-display text-[14.5px] font-semibold text-[#1A130D]">
                            {t.title}
                          </span>
                          <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#7A5B24]">
                            {t.categoryLabel}
                          </span>
                          <span className="text-[11px] text-[#5B4936]">
                            — {t.nameA} & {t.nameB}
                          </span>
                        </div>
                        <p className="font-display italic text-[13.5px] leading-relaxed text-[#382C20]">
                          {t.scene}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Joker Intrusion Marginalia */}
                {vignette.jokerNotes.length > 0 && (
                  <div className="border-l-2 border-[#7E2B2A]/60 pl-3.5 space-y-1">
                    {vignette.jokerNotes.map((jn) => (
                      <p key={jn.id} className="font-display italic text-[13.5px] text-[#4C211E]">
                        <span className="font-semibold not-italic">{jn.title}:</span> {jn.line}
                      </p>
                    ))}
                  </div>
                )}

                {/* Broadside Coda & Circular RR Colophon */}
                <footer className="border-t border-[#8A682D]/30 pt-4 text-center space-y-3">
                  <p className="mx-auto max-w-xl font-display italic text-[14px] leading-relaxed text-[#3F3124]">
                    {vignette.coda}
                  </p>
                  <div className="flex items-center justify-center gap-2.5 pt-1">
                    <span aria-hidden="true" className="h-px w-10 bg-[#8A682D]/35" />
                    <RRMonogramMark
                      variant="seal"
                      surface="paper"
                      backingColor="#1A130D"
                      className="h-7 w-7 shrink-0"
                    />
                    <span aria-hidden="true" className="h-px w-10 bg-[#8A682D]/35" />
                  </div>
                  <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-[#684C1C]">
                    Riffleroller™ · The Woodblock Gallery
                  </p>
                </footer>
              </div>
            </article>
          ) : null}
        </div>
      </div>
    </div>,
    document.body
  );
};
