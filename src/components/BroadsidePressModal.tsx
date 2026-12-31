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
  DECK_DEFINITIONS,
  createDeck,
  createJokerCard,
  type PlayingCard,
} from '../engine/decks';
import { getCardFormat } from '../engine/cardFormat';
import {
  WITNESS_TONES,
  formatBroadsidePlainText,
  generateBroadsideVignette,
  generateStandaloneDailyBroadside,
  getWeekdayEtymology,
  loadChapbook,
  parseDateKey,
  removeChapbookEntry,
  saveChapbookEntry,
  type BroadsideVignette,
  type SavedChapbookEntry,
  type WitnessToneId,
} from '../engine/vignettePress';
import { AlmanacDatesDisplay } from './FooterAlmanacDateline';
import {
  PARLOR_CHAPBOOK_SYNC_EVENT,
  syncChapbookToCloud,
} from '../engine/parlorSync';
import { TABLE_THEMES, type TableThemeId } from '../engine/tableThemes';
import { CardFacePlate } from './CardVisual';
import { RRMonogramMark } from './RRMonogramMark';
import { AlmanacWatermark } from './AlmanacWatermark';
import { SurfaceTexture } from './SurfaceTexture';
import { BrassLozengeSeparator } from './BrassLozengeSeparator';
import { useDialogFocus } from '../hooks/useDialogFocus';
import tableFeltTexture from '../assets/images/table_baize_felt_1797437003642.webp';

const PRESS_WALNUT_GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='512' height='128' viewBox='0 0 512 128'%3E%3Cfilter id='wp' x='0' y='0' width='1' height='1'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.012 0.15' numOctaves='4' seed='17' stitchTiles='stitch'/%3E%3CfeColorMatrix type='matrix' values='0.58 0 0 0 0.18  0.34 0 0 0 0.09  0.16 0 0 0 0.04  0 0 0 1 0'/%3E%3C/filter%3E%3Crect width='512' height='128' filter='url(%23wp)'/%3E%3C/svg%3E")`;

function buildFullEditionLookup(): Map<string, PlayingCard> {
  const map = new Map<string, PlayingCard>();
  for (const def of DECK_DEFINITIONS) {
    for (const c of createDeck(def.id, 2)) {
      map.set(c.id, c);
    }
    for (let j = 1; j <= 2; j += 1) {
      const joker = createJokerCard(def.id, j);
      map.set(joker.id, joker);
    }
  }
  return map;
}

interface BroadsidePressModalProps {
  open: boolean;
  parlorUid?: string | null;
  tableTheme?: TableThemeId;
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
  const fmt = getCardFormat(card.deckType);
  const w = Math.round(fmt.baseWidth * scale);
  const h = Math.round(fmt.baseHeight * scale);
  return (
    <div
      style={{ width: `${w}px`, height: `${h}px` }}
      className="relative shrink-0 overflow-hidden rounded-[6px] shadow-[0_6px_16px_rgba(24,16,8,0.28)] ring-1 ring-[#2B1F12]/20"
    >
      <div
        style={{
          width: `${fmt.baseWidth}px`,
          height: `${fmt.baseHeight}px`,
          position: 'absolute',
          left: '50%',
          top: '50%',
          transform: `translate(-50%, -50%) scale(${scale})${reversed ? ' rotate(180deg)' : ''}`,
          transformOrigin: 'center center',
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
  tableTheme = 'leather',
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
  const pressTheme = TABLE_THEMES[tableTheme] ?? TABLE_THEMES.leather;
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
  const [retryCount, setRetryCount] = useState(0);
  const fullLookupRef = useRef<Map<string, PlayingCard> | null>(null);

  useEffect(() => {
    if (!open) return;
    const shouldDefaultToChapbook =
      initialView === 'chapbook' || (source !== 'daily' && cards.length === 0 && initialView !== 'proof');
    setView(shouldDefaultToChapbook ? 'chapbook' : 'proof');
    setReopenedEntry(null);
    setToneId(initialToneId);
    const loaded = loadChapbook();
    setChapbook(loaded);
    onChapbookChange?.(loaded.length);
  }, [open, initialToneId, initialView, source, cards.length, onChapbookChange]);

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
  const weekdayPopoverRef = useRef<HTMLDivElement | null>(null);
  const weekdayCloseTimerRef = useRef<number | null>(null);
  const dieRollTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const [weekdayHoverOpen, setWeekdayHoverOpen] = useState(false);
  const [weekdayFocusOpen, setWeekdayFocusOpen] = useState(false);
  const [weekdayPinnedOpen, setWeekdayPinnedOpen] = useState(false);
  const weekdayPopoverOpen = weekdayHoverOpen || weekdayFocusOpen || weekdayPinnedOpen;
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
      if (weekdayCloseTimerRef.current !== null) {
        window.clearTimeout(weekdayCloseTimerRef.current);
        weekdayCloseTimerRef.current = null;
      }
      setRollingDie(false);
      setCopied(false);
      setWeekdayHoverOpen(false);
      setWeekdayFocusOpen(false);
      setWeekdayPinnedOpen(false);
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
      if (weekdayCloseTimerRef.current !== null) {
        window.clearTimeout(weekdayCloseTimerRef.current);
        weekdayCloseTimerRef.current = null;
      }
    };
  }, [open]);

  useEffect(() => {
    if (!open || !weekdayPopoverOpen) return;
    const closeAll = () => {
      if (weekdayCloseTimerRef.current !== null) {
        window.clearTimeout(weekdayCloseTimerRef.current);
        weekdayCloseTimerRef.current = null;
      }
      setWeekdayHoverOpen(false);
      setWeekdayFocusOpen(false);
      setWeekdayPinnedOpen(false);
    };
    const handlePointerDown = (e: PointerEvent) => {
      if (
        weekdayPopoverRef.current &&
        !weekdayPopoverRef.current.contains(e.target as Node)
      ) {
        closeAll();
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closeAll();
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [open, weekdayPopoverOpen]);

  const dailyFallback = useMemo(() => {
    if (!open || reopenedEntry || source !== 'daily' || cards.length > 0) {
      return { data: null, error: null as string | null };
    }
    try {
      const targetDate = (dateKey ? parseDateKey(dateKey) : null) ?? new Date();
      return { data: generateStandaloneDailyBroadside(targetDate), error: null as string | null };
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Unable to compose daily broadside proof.',
      };
    }
  }, [open, reopenedEntry, source, cards.length, dateKey, retryCount]);

  const activeCards = reopenedEntry?.cards ?? (cards.length > 0 ? cards : dailyFallback.data?.cards ?? []);
  const activeToneId = reopenedEntry?.toneId ?? toneId ?? dailyFallback.data?.vignette.tone.id;
  const activeSource = reopenedEntry?.source ?? source;
  const activeDateKey = dateKey ?? dailyFallback.data?.vignette.dateKey;
  const activeSpreadContext = reopenedEntry || activeSource !== 'table' ? undefined : spreadContext;

  const { vignette, proofError } = useMemo((): {
    vignette: BroadsideVignette | null;
    proofError: string | null;
  } => {
    if (!open) return { vignette: null, proofError: null };
    if (dailyFallback.error) {
      return { vignette: null, proofError: dailyFallback.error };
    }
    if (activeCards.length === 0) {
      return {
        vignette: null,
        proofError:
          activeSource === 'daily'
            ? 'No plates resolved for today’s broadside edition.'
            : 'Deal at least one face-up card on the baize to press a table proof.',
      };
    }
    try {
      const generated = generateBroadsideVignette(activeCards, {
        toneId: activeToneId,
        source: activeSource,
        dateKey: activeSource === 'daily' ? activeDateKey : undefined,
      });
      return { vignette: generated, proofError: null };
    } catch (err) {
      return {
        vignette: null,
        proofError: err instanceof Error ? err.message : 'Unable to press broadside proof.',
      };
    }
  }, [open, activeCards, activeToneId, activeSource, activeDateKey, dailyFallback.error]);

  const weekdayEtymology = useMemo(
    () =>
      vignette?.source === 'daily'
        ? getWeekdayEtymology(vignette.almanacDates?.weekday)
        : undefined,
    [vignette]
  );

  const isSaved = useMemo(() => {
    if (!vignette) return false;
    return chapbook.some((e) => e.id === vignette.id);
  }, [chapbook, vignette]);

  if (!open) return null;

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
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/58 p-2.5 sm:p-6 backdrop-blur-[5px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Handcrafted Walnut & Inlaid Brass Press Cabinet Shell */}
      <div
        ref={modalRef}
        tabIndex={-1}
        className="walnut-rail relative flex max-h-[92vh] w-full max-w-[810px] flex-col overflow-hidden rounded-[22px] p-[9px] sm:p-[12px] shadow-[0_36px_96px_rgba(0,0,0,0.82)] focus:outline-none print:max-h-none print:rounded-none print:bg-transparent print:p-0 print:shadow-none"
      >
        {/* Walnut Horizontal Cathedral Grain Overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[22px] mix-blend-soft-light opacity-85 print:hidden"
          style={{
            backgroundImage: PRESS_WALNUT_GRAIN,
            backgroundRepeat: 'repeat',
            backgroundSize: '512px 128px',
          }}
        />
        {/* Sculpted Rounded Crown Highlight & Overhead Parlor-Lamp Sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[3px] rounded-[19px] border border-[#F5D4A0]/18 shadow-[inset_0_1px_2px_rgba(255,232,190,0.22),inset_0_-2px_3px_rgba(0,0,0,0.55)] print:hidden"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[16px] bg-[radial-gradient(ellipse_55%_100%_at_50%_0%,rgba(255,232,190,0.28),transparent_75%)] print:hidden"
        />

        {/* Inlaid Routered Shadow Groove + Metallic Brass Inner Bezel */}
        <div className="relative z-10 flex min-h-0 flex-1 flex-col rounded-[15px] bg-[#120804] p-[1.5px] shadow-[0_1px_0_rgba(255,222,170,0.16),inset_0_2px_4px_rgba(0,0,0,0.85)] print:bg-transparent print:p-0 print:shadow-none">
          <div
            className="flex min-h-0 flex-1 flex-col rounded-[14px] p-[1.25px] print:p-0"
            style={{
              background:
                'linear-gradient(150deg, #E8C77F 0%, #8E6425 32%, #D4AC5F 54%, #6D4B1A 78%, #DFBA6E 100%)',
            }}
          >
            {/* Recessed Table-Matched Baize / Velvet / Leather Press Bed */}
            <div
              className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-[13px] shadow-[inset_0_10px_28px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,244,218,0.08)] print:overflow-visible print:rounded-none print:bg-transparent print:shadow-none"
              style={{ backgroundColor: pressTheme.pageBg }}
            >
              {/* Table-Matched Wool Baize / Surface Weave Layer */}
              <img
                src={tableFeltTexture}
                alt=""
                aria-hidden="true"
                decoding="async"
                referrerPolicy="no-referrer"
                className={`pointer-events-none absolute inset-0 h-full w-full object-cover scale-[1.03] transition-opacity duration-300 print:hidden ${pressTheme.feltOpacityClass}`}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-88 print:hidden"
                style={{ background: pressTheme.arenaBg }}
              />
              <SurfaceTexture theme={tableTheme} variant="arena" />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_55%_at_50%_0%,rgba(255,240,204,0.10),rgba(0,0,0,0.34)_100%)] print:hidden"
              />

              {/* Top Dark-Parlor Toolbar */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b border-[#C89B54]/24 bg-[#080B09]/40 px-4 py-3 sm:px-6 backdrop-blur-sm print:hidden">
                <div className="flex items-center gap-2.5 sm:gap-3.5">
                  {(vignette || source === 'daily' || initialView === 'proof') && (
                    <>
                      <button
                        type="button"
                        onClick={() => setView('proof')}
                        data-testid="broadside-proof-tab-btn"
                        data-active={view === 'proof' ? 'true' : 'false'}
                        className="rr-nav-link whitespace-nowrap shrink-0"
                      >
                        Broadside Proof
                      </button>
                      <BrassLozengeSeparator size={4} />
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => setView('chapbook')}
                    data-testid="chapbook-tab-btn"
                    data-active={view === 'chapbook' ? 'true' : 'false'}
                    className="rr-nav-link whitespace-nowrap shrink-0 tabular-nums"
                  >
                    Chapbook ({chapbook.length})
                  </button>
                  {onOpenArchive && (
                    <>
                      <BrassLozengeSeparator size={4} className="hidden sm:inline-flex" />
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenArchive();
                        }}
                        className="hidden sm:inline-flex rr-nav-link whitespace-nowrap shrink-0 text-[#D6C39A] hover:text-[#FAF7F0]"
                      >
                        Gallery Hall →
                      </button>
                    </>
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
                            ? 'rr-btn-secondary !border-[#D4AB60]/70 !bg-[#C89B54]/20 !text-[#F4D99B] px-2.5 py-1.5 text-xs whitespace-nowrap shrink-0'
                            : 'rr-btn-ghost px-2.5 py-1.5 text-xs whitespace-nowrap shrink-0'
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
                        className="rr-btn-ghost px-2.5 py-1.5 text-xs whitespace-nowrap shrink-0"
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
                        className="hidden sm:inline-flex rr-btn-ghost p-1.5 shrink-0"
                      >
                        <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close Broadside Press"
                    className="ml-1 inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#C9C3B4] hover:bg-[#FAF7F0]/10 hover:text-[#FAF7F0] transition-colors"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Scrollable Content Seated on Recessed Baize */}
              <div className="scrollbar-quiet overscroll-contain relative z-10 min-h-0 flex-1 overflow-y-auto px-3 py-4 sm:px-6 sm:py-6 print:overflow-visible print:p-0">
                {view === 'chapbook' ? (
                  /* Cotton-Rag Bound Chapbook Contents Leaf matching Broadside Proof stock */
                  <article
                    style={{
                      background:
                        'radial-gradient(circle at 50% 30%, #F8F3E7 0%, #F2EBDA 68%, #E9DFC8 100%)',
                    }}
                    className="relative isolate w-full rounded-xl border border-[#C89B54]/55 px-5 py-6 sm:px-9 sm:py-8 text-[#1E1711] shadow-[0_18px_40px_rgba(0,0,0,0.45)]"
                  >
                    {/* Inner hairline double rule */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-[9px] rounded-[7px] border border-[#8A682D]/35"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-[13px] rounded-[5px] border border-[#8A682D]/18"
                    />

                    <div className="relative space-y-5">
                      <header className="border-b border-[#8A682D]/30 pb-5 text-center">
                        <div className="flex items-center justify-center gap-3 pb-2">
                          <span aria-hidden="true" className="h-px w-10 bg-[#8A682D]/35" />
                          <RRMonogramMark
                            variant="wax-seal"
                            surface="paper"
                            className="h-10 w-10 sm:h-12 sm:w-12 shrink-0 drop-shadow-[0_4px_12px_rgba(50,30,12,0.4)]"
                          />
                          <span aria-hidden="true" className="h-px w-10 bg-[#8A682D]/35" />
                        </div>
                        <p className="font-mono text-[10px] tracking-[0.2em] text-[#7A5B24] tabular-nums">
                          Bound Parlor Folio · {chapbook.length}{' '}
                          {chapbook.length === 1 ? 'Proof' : 'Proofs'}
                        </p>
                        <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-[#1A130D]">
                          Your Printed Chapbook
                        </h2>
                        <p className="mt-1 text-xs text-[#5B4936]">
                          {parlorUid
                            ? 'Broadsides bound from this parlor table, synced with your Parlor Account.'
                            : 'Broadsides bound from this parlor table, stored privately on this device.'}
                        </p>
                      </header>

                      {chapbook.length === 0 ? (
                        <div className="px-4 py-8 text-center flex flex-col items-center">
                          <p className="font-display italic text-base text-[#3F3124]">
                            No broadsides bound yet.
                          </p>
                          <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#5B4936]">
                            Open any dealt hand, press its broadside proof, and select{' '}
                            <span className="font-semibold text-[#6A4C18]">Bind</span> to sew a
                            permanent copy into your Chapbook.
                          </p>
                        </div>
                      ) : (
                        <div className="divide-y divide-[#8A682D]/25">
                          {chapbook.map((entry) => (
                            <div
                              key={entry.id}
                              className="flex items-start justify-between gap-4 py-4 first:pt-1 last:pb-1"
                            >
                              <button
                                type="button"
                                onClick={() => handleReopenSaved(entry)}
                                className="group min-w-0 flex-1 text-left"
                              >
                                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                                  <span className="font-mono text-[10px] tracking-[0.14em] text-[#7A5B24] tabular-nums">
                                    {entry.serial}
                                  </span>
                                  <span aria-hidden="true" className="text-[#8A682D]/45">·</span>
                                  <span className="font-display text-base sm:text-[17px] font-semibold text-[#1A130D] group-hover:text-[#7A561A] transition-colors">
                                    {entry.title}
                                  </span>
                                </div>
                                <p className="mt-0.5 text-[11.5px] text-[#5B4936]">
                                  {entry.subtitle}
                                </p>
                                <p className="mt-1.5 line-clamp-2 font-display italic text-[13.5px] leading-relaxed text-[#382C20]">
                                  “{entry.excerpt}”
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
                                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-[#7B674E] hover:bg-[#7E2B2A]/10 hover:text-[#7E2B2A] transition-colors"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </article>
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
                <header className="text-center border-b border-[#8A682D]/30 pb-6">
                  {vignette.source === 'daily' && vignette.almanacDates?.weekday && (
                    <div
                      ref={weekdayPopoverRef}
                      className="relative mx-auto mb-2 flex w-fit max-w-full justify-center px-7 sm:px-14"
                      onMouseEnter={() => {
                        if (weekdayCloseTimerRef.current !== null) {
                          window.clearTimeout(weekdayCloseTimerRef.current);
                          weekdayCloseTimerRef.current = null;
                        }
                        if (weekdayEtymology) setWeekdayHoverOpen(true);
                      }}
                      onMouseLeave={() => {
                        if (weekdayCloseTimerRef.current !== null) {
                          window.clearTimeout(weekdayCloseTimerRef.current);
                        }
                        weekdayCloseTimerRef.current = window.setTimeout(() => {
                          weekdayCloseTimerRef.current = null;
                          setWeekdayHoverOpen(false);
                        }, 120);
                      }}
                    >
                      {weekdayEtymology ? (
                        <button
                          type="button"
                          data-testid="broadside-weekday"
                          aria-expanded={weekdayPopoverOpen}
                          aria-controls="broadside-weekday-etymology-popover"
                          onFocus={() => setWeekdayFocusOpen(true)}
                          onBlur={(e) => {
                            if (
                              !weekdayPopoverRef.current?.contains(
                                e.relatedTarget as Node | null
                              )
                            ) {
                              setWeekdayFocusOpen(false);
                            }
                          }}
                          onClick={() => {
                            if (weekdayPinnedOpen) {
                              setWeekdayPinnedOpen(false);
                              setWeekdayHoverOpen(false);
                              setWeekdayFocusOpen(false);
                            } else {
                              setWeekdayPinnedOpen(true);
                            }
                          }}
                          className="cursor-help rounded-sm border-b border-dotted border-[#8A682D]/45 pb-0.5 font-display text-[13px] sm:text-[17px] md:text-[19px] font-normal uppercase tracking-[0.26em] sm:tracking-[0.42em] md:tracking-[0.46em] text-[#7A5B24] transition-colors hover:border-[#8A682D]/80 hover:text-[#5B4115] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8A682D]/60 whitespace-nowrap"
                        >
                          <span className="inline-block pl-[0.26em] sm:pl-[0.42em] md:pl-[0.46em]">
                            {vignette.almanacDates.weekday}
                          </span>
                        </button>
                      ) : (
                        <p
                          data-testid="broadside-weekday"
                          className="font-display text-[13px] sm:text-[17px] md:text-[19px] font-normal uppercase tracking-[0.26em] sm:tracking-[0.42em] md:tracking-[0.46em] text-[#7A5B24] whitespace-nowrap"
                        >
                          <span className="inline-block pl-[0.26em] sm:pl-[0.42em] md:pl-[0.46em]">
                            {vignette.almanacDates.weekday}
                          </span>
                        </p>
                      )}

                      {weekdayEtymology && weekdayPopoverOpen && (
                        <div
                          id="broadside-weekday-etymology-popover"
                          role="region"
                          aria-label={`${weekdayEtymology.weekday} almanac etymology`}
                          data-testid="broadside-weekday-popover"
                          className="absolute left-1/2 top-full z-30 mt-2 w-max max-w-[min(86vw,390px)] -translate-x-1/2 rounded-lg border border-[#8A682D]/55 bg-[#F7F0E0] px-3.5 py-2.5 text-left text-[#1E1711] shadow-[0_12px_28px_rgba(26,19,13,0.22)] ring-1 ring-[#8A682D]/15 print:hidden"
                        >
                          <p className="text-[11px] leading-snug text-[#2B2219]">
                            <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#7A5B24]">
                              Root:
                            </span>{' '}
                            <span className="font-display italic font-medium text-[#1A130D]">
                              {weekdayEtymology.oldEnglish}
                            </span>{' '}
                            <span className="text-[#5B4936]">· {weekdayEtymology.gloss}</span>
                          </p>
                          <p className="mt-1 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 text-[11px] leading-snug text-[#2B2219]">
                            <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#7A5B24]">
                              Kindred:
                            </span>
                            <span className="whitespace-nowrap">
                              <span className="font-display">{weekdayEtymology.french.term}</span>{' '}
                              <span className="text-[#5B4936]">({weekdayEtymology.french.gloss})</span>
                            </span>
                            <span aria-hidden="true" className="text-[#8A682D]/55">·</span>
                            <span className="whitespace-nowrap">
                              <span lang="ja" className="font-cjk">{weekdayEtymology.japanese.term}</span>{' '}
                              <span className="text-[#5B4936]">({weekdayEtymology.japanese.gloss})</span>
                            </span>
                            <span aria-hidden="true" className="text-[#8A682D]/55">·</span>
                            <span className="inline-flex items-baseline gap-1 whitespace-nowrap">
                              <bdi dir="rtl" lang="he" className="font-hebrew">
                                {weekdayEtymology.hebrew.term}
                              </bdi>
                              <span className="text-[#5B4936]">({weekdayEtymology.hebrew.gloss})</span>
                            </span>
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#7A5B24]">
                    {vignette.source === 'daily' ? "Today’s Broadside" : 'Table Proof'}
                    {activeSpreadContext ? ` · ${activeSpreadContext.name}` : ''} · {vignette.serial} · {vignette.tone.label} Register
                  </p>
                  {vignette.almanacDates && (
                    <p
                      data-testid="broadside-almanac-dateline"
                      className="mt-1.5 flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 font-mono text-[10.5px] tracking-[0.1em] text-[#6A5026]"
                    >
                      <AlmanacDatesDisplay dates={vignette.almanacDates} />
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
                <div
                  data-testid="broadside-plate-strip"
                  className={
                    vignette.beats.length === 3
                      ? 'grid w-full grid-cols-3 items-start gap-2 sm:gap-6'
                      : vignette.beats.length === 2
                      ? 'mx-auto grid w-full max-w-md grid-cols-2 items-start gap-4 sm:gap-8'
                      : vignette.beats.length === 4
                      ? 'grid w-full grid-cols-2 items-start gap-4 sm:grid-cols-4 sm:gap-5'
                      : 'flex flex-wrap items-start justify-center gap-4 sm:gap-6'
                  }
                >
                  {vignette.beats.map((b) => {
                    const slotRole = activeSpreadContext?.labels[b.index] || b.role;
                    return (
                      <button
                        key={`${b.cardId}-${b.index}`}
                        type="button"
                        onClick={() => onInspectCard?.(b.card)}
                        title={`Inspect ${b.heading}`}
                        className="group flex w-full min-w-0 flex-col items-center gap-2 text-center transition-transform hover:-translate-y-0.5"
                      >
                        <TinyPlate card={b.card} reversed={b.isReversed} scale={0.44} />
                        <span className="whitespace-nowrap font-mono text-[8.5px] sm:text-[9.5px] uppercase tracking-[0.06em] sm:tracking-[0.12em] text-[#6B5228]">
                          {b.roman} · {slotRole}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Narrative Beats */}
                <div className="space-y-5 border-t border-[#8A682D]/25 pt-6">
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
                  <div
                    data-testid="broadside-ledger-ties"
                    className="rounded-lg border border-[#8A682D]/35 bg-[#EDE4CF]/80 px-4 py-4 sm:px-0"
                  >
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[117px_1fr] sm:gap-4">
                      <div className="sm:pl-4 pt-0.5">
                        <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#7A5B24]">
                          Ledger Ties
                        </p>
                        <span className="block text-[10px] text-[#6E5C48]">Woven in Spread</span>
                      </div>
                      <div className="space-y-3 sm:pr-5">
                        {vignette.tieHighlights.map((t) => (
                          <div key={t.id} className="space-y-1">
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
                    </div>
                  </div>
                )}

                {/* Joker Intrusion Marginalia */}
                {vignette.jokerNotes.length > 0 && (
                  <div className="grid grid-cols-1 gap-1 sm:grid-cols-[118px_1fr] sm:gap-4">
                    <div className="pt-0.5">
                      <span className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#7E2B2A]">
                        Marginalia
                      </span>
                      <span className="block text-[10px] text-[#6E5C48]">Intrusion</span>
                    </div>
                    <div className="border-l-2 border-[#7E2B2A]/60 pl-3.5 space-y-1">
                      {vignette.jokerNotes.map((jn) => (
                        <p key={jn.id} className="font-display italic text-[13.5px] text-[#4C211E]">
                          <span className="font-semibold not-italic">{jn.title}:</span> {jn.line}
                        </p>
                      ))}
                    </div>
                  </div>
                )}

                {/* Broadside Coda & Circular RR Colophon */}
                <footer className="border-t border-[#8A682D]/30 pt-6 text-center space-y-4">
                  <p
                    data-testid="broadside-coda"
                    className="mx-auto max-w-xl font-display italic text-[14px] leading-relaxed text-[#3F3124]"
                  >
                    {vignette.coda}
                  </p>
                  <div className="flex items-center justify-center gap-3">
                    <span aria-hidden="true" className="h-px w-10 bg-[#8A682D]/35" />
                    <RRMonogramMark
                      variant="wax-seal"
                      surface="paper"
                      className="h-9 w-9 sm:h-11 sm:w-11 shrink-0 drop-shadow-[0_4px_10px_rgba(50,30,12,0.38)]"
                    />
                    <span aria-hidden="true" className="h-px w-10 bg-[#8A682D]/35" />
                  </div>
                  <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-[#684C1C]">
                    Riffleroller™ · The Woodblock Gallery
                  </p>
                  {vignette.source === 'daily' && weekdayEtymology && (
                    <p
                      data-testid="broadside-weekday-colophon"
                      className="mx-auto flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 text-[10.5px] tracking-[0.04em] text-[#6E5430]/85"
                    >
                      <span className="font-display whitespace-nowrap">{weekdayEtymology.weekday}</span>
                      <span aria-hidden="true" className="text-[#8A682D]/50">·</span>
                      <span className="font-display italic whitespace-nowrap">{weekdayEtymology.gloss}</span>
                      <span aria-hidden="true" className="text-[#8A682D]/50">·</span>
                      <span className="font-display whitespace-nowrap">{weekdayEtymology.french.term}</span>
                      <span aria-hidden="true" className="text-[#8A682D]/50">·</span>
                      <span lang="ja" className="font-cjk whitespace-nowrap">{weekdayEtymology.japanese.term}</span>
                      <span aria-hidden="true" className="text-[#8A682D]/50">·</span>
                      <bdi dir="rtl" lang="he" className="font-hebrew whitespace-nowrap">
                        {weekdayEtymology.hebrew.term}
                      </bdi>
                    </p>
                  )}
                </footer>
              </div>
            </article>
              ) : (
                <article
                  data-testid="broadside-proof-fallback"
                  style={{
                    background:
                      'radial-gradient(circle at 50% 35%, #F8F3E7 0%, #F2EBDA 68%, #E9DFC8 100%)',
                  }}
                  className="relative isolate w-full rounded-xl border border-[#C89B54]/55 px-6 py-10 text-center text-[#1E1711] shadow-[0_18px_40px_rgba(0,0,0,0.45)]"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-[9px] rounded-[7px] border border-[#8A682D]/35"
                  />
                  <div className="relative mx-auto flex max-w-md flex-col items-center space-y-3">
                    <RRMonogramMark
                      variant="wax-seal"
                      surface="paper"
                      className="h-11 w-11 shrink-0"
                    />
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7A5B24]">
                      Broadside Proof Unavailable
                    </p>
                    <p className="font-display text-lg font-semibold text-[#1A130D]">
                      {proofError ?? 'Unable to typeset this proof.'}
                    </p>
                    <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
                      {activeSource === 'daily' && (
                        <button
                          type="button"
                          onClick={() => setRetryCount((c) => c + 1)}
                          className="rounded-lg bg-[#1A130D] px-4 py-2 text-xs font-medium text-[#F4D99B] hover:bg-[#2A1F15] transition-colors"
                        >
                          Retry Daily Proof
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setView('chapbook')}
                        className="rounded-lg border border-[#8A682D]/45 px-4 py-2 text-xs font-medium text-[#5B4936] hover:bg-[#8A682D]/10 transition-colors"
                      >
                        Open Chapbook ({chapbook.length})
                      </button>
                    </div>
                  </div>
                </article>
              )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
