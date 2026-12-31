import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Layers, Palette, RotateCcw, X } from 'lucide-react';
import {
  CARD_BACKS,
  DECK_DEFAULT_CARD_BACKS,
  PUBLIC_CARD_BACK_LIST,
  resolvePublicCardBackId,
  type CardBackConfig,
  type CardBackId,
} from '../engine/cardBacks';
import {
  getDeckDefinition,
  isInDevelopmentDeck,
  isStageIDeck,
  type DeckType,
} from '../engine/decks';
import {
  getCompatibleDeckGroups,
  getDeckFormatCode,
  getDeckSubtitleText,
  getGroupedCardBacks,
  getTableDeckFormatLabel,
  type TableDeckContext,
} from '../engine/deckSwitchModel';
import { TABLE_THEMES, type TableThemeId } from '../engine/tableThemes';
import { getCardBackThumbScaleClass, getCardBackThumbSrc } from './cardBackAssets';
import { getCardBackPlateSpec } from '../engine/cardFormat';
import { DeckBackShortName, DeckFullLabel, DeckPersonaName } from './DeckTitle';
import { SurfaceTexture } from './SurfaceTexture';

export type DeckBackSwitcherTab = 'decks' | 'backs';

const PUBLIC_BACK_IDS = new Set<CardBackId>(PUBLIC_CARD_BACK_LIST.map((b) => b.id));

interface DeckBackHudPillProps {
  deckType: DeckType;
  cardBack: CardBackId;
  onClick: () => void;
  isOpen?: boolean;
  className?: string;
}

/**
 * Compact, single-pill HUD trigger shared by every active card game table
 * (Card Table, Freestyle, 9-Card Golf, Euchre, Truco).
 */
export const DeckBackHudPill: React.FC<DeckBackHudPillProps> = ({
  deckType,
  cardBack,
  onClick,
  isOpen = false,
  className = '',
}) => {
  const resolvedBack = resolvePublicCardBackId(cardBack);
  const backCfg = CARD_BACKS[resolvedBack];
  const formatCode = getDeckFormatCode(deckType);
  const def = getDeckDefinition(deckType);

  return (
    <button
      type="button"
      data-testid="deck-back-hud-pill"
      aria-haspopup="dialog"
      aria-expanded={isOpen}
      aria-label={`Deck and back switcher: ${def.ariaLabel} (${formatCode}), ${backCfg.label} back`}
      onClick={onClick}
      className={`inline-flex min-h-[40px] sm:min-h-[36px] max-w-full shrink-0 items-center gap-2 rounded-lg border px-2.5 py-1 font-sans text-xs font-medium shadow-xs transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54] ${
        isOpen
          ? 'border-[#C89B54]/65 bg-[#C89B54]/18 text-[#FAF7F0]'
          : 'border-[#C9D1D7]/20 bg-[#171B1D] text-[#E9E7E1] hover:border-[#C89B54]/50 hover:bg-[#1E2326] hover:text-[#FAF7F0]'
      } ${className}`.trim()}
    >
      <span
        aria-hidden="true"
        className="relative flex aspect-[5/7] w-4 shrink-0 items-center justify-center overflow-hidden rounded-[2px] border border-[#EDE4CF]/80 p-[0.5px] shadow-xs"
        style={{ backgroundColor: getCardBackPlateSpec(resolvedBack).groundColor }}
      >
        <img
          src={getCardBackThumbSrc(resolvedBack)}
          alt=""
          loading="eager"
          decoding="async"
          referrerPolicy="no-referrer"
          className={`max-h-full max-w-full ${getCardBackThumbScaleClass(resolvedBack)} object-contain pointer-events-none select-none`}
        />
      </span>
      <span className="inline-flex min-w-0 items-center gap-1 truncate">
        <DeckPersonaName deck={def} className="truncate font-semibold text-[#FAF5EA]" />
        <span aria-hidden="true" className="text-[#C89B54]/65">
          ·
        </span>
        <span className="shrink-0 font-mono text-[10px] tracking-[0.06em] text-[#E6C580]">
          {formatCode}
        </span>
      </span>
      <ChevronDown
        aria-hidden="true"
        className={`h-3.5 w-3.5 shrink-0 text-[#C89B54] transition-transform motion-reduce:transition-none ${
          isOpen ? 'rotate-180' : ''
        }`}
      />
    </button>
  );
};

interface DeckBackSwitcherDrawerProps {
  open: boolean;
  initialTab?: DeckBackSwitcherTab;
  tableContext: TableDeckContext;
  activeDeckType: DeckType;
  cardBack: CardBackId;
  matchDeckCardBack: boolean;
  tableTheme: TableThemeId;
  handInProgress?: boolean;
  isLiveLocked?: boolean;
  onSelectDeck: (deckType: DeckType, options?: { resetDeal: boolean }) => void;
  onSelectCardBack: (back: CardBackId) => void;
  onToggleMatchDeckCardBack: () => void;
  onClose: () => void;
}

const BackTile: React.FC<{
  option: CardBackConfig;
  active: boolean;
  isPreviewEdition: boolean;
  onSelect: (id: CardBackId) => void;
}> = ({ option, active, isPreviewEdition, onSelect }) => {
  const def = getDeckDefinition(option.deckOrigin);
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      data-testid={`card-back-option-${option.id}`}
      aria-label={`${option.label} ${isPreviewEdition ? 'preview ' : ''}card back (${def.ariaLabel})`}
      title={`${option.label} (${def.ariaLabel}) — ${option.subtitle}`}
      onClick={() => onSelect(option.id)}
      className={`group flex min-w-0 flex-col items-center gap-0.5 rounded-xl border px-1 py-1.5 text-center transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54] ${
        active
          ? 'border-[#D4AB60] bg-[#C89B54]/20 text-[#FAF7F0] shadow-[0_0_0_1px_rgba(212,171,96,0.35)]'
          : 'border-[#FAF7F0]/12 bg-[#FAF7F0]/[0.045] text-[#DED9CF] hover:border-[#C89B54]/45 hover:bg-[#FAF7F0]/[0.08] hover:text-[#FAF7F0]'
      }`}
    >
      <span
        aria-hidden="true"
        className="relative flex aspect-[5/7] w-8 sm:w-9 items-center justify-center overflow-hidden rounded-[3px] border border-[#EDE4CF]/80 p-[1px] shadow-md"
        style={{ backgroundColor: getCardBackPlateSpec(option.id).groundColor }}
      >
        <img
          src={getCardBackThumbSrc(option.id)}
          alt=""
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className={`max-h-full max-w-full ${getCardBackThumbScaleClass(option.id)} object-contain pointer-events-none select-none`}
        />
        {active && (
          <span className="absolute right-0.5 top-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#C89B54] text-[#111713] shadow">
            <Check className="h-2.5 w-2.5 stroke-[3]" />
          </span>
        )}
      </span>
      <span className="mt-0.5 w-full truncate text-[10.5px] font-semibold leading-tight">
        <DeckBackShortName back={option} />
      </span>
      <span className="w-full truncate text-[9px] leading-tight text-[#B5AEA0]">
        {option.label}
      </span>
    </button>
  );
};

export const DeckBackSwitcherDrawer: React.FC<DeckBackSwitcherDrawerProps> = ({
  open,
  initialTab = 'decks',
  tableContext,
  activeDeckType,
  cardBack,
  matchDeckCardBack,
  tableTheme,
  handInProgress = false,
  isLiveLocked = false,
  onSelectDeck,
  onSelectCardBack,
  onToggleMatchDeckCardBack,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<DeckBackSwitcherTab>(initialTab);
  const [pendingDeckType, setPendingDeckType] = useState<DeckType | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const decksTabRef = useRef<HTMLButtonElement | null>(null);
  const backsTabRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const deckGroups = useMemo(() => getCompatibleDeckGroups(tableContext), [tableContext]);
  const { baseBacks, alternatePlates } = useMemo(() => getGroupedCardBacks(), []);
  const resolvedBackId = resolvePublicCardBackId(cardBack);
  const activeBackCfg = CARD_BACKS[resolvedBackId];
  const drawerTheme = TABLE_THEMES[tableTheme];
  const formatLabel = getTableDeckFormatLabel(tableContext);

  useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
      setPendingDeckType(null);
      previousFocusRef.current = document.activeElement as HTMLElement | null;
      const timer = window.setTimeout(() => {
        const target = initialTab === 'backs' ? backsTabRef.current : decksTabRef.current;
        target?.focus();
      }, 20);
      return () => window.clearTimeout(timer);
    } else if (previousFocusRef.current) {
      previousFocusRef.current.focus?.();
      previousFocusRef.current = null;
    }
    return undefined;
  }, [open, initialTab]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        if (pendingDeckType) {
          setPendingDeckType(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [open, onClose, pendingDeckType]);

  if (!open) return null;

  const handleTabKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const next: DeckBackSwitcherTab = activeTab === 'decks' ? 'backs' : 'decks';
      setActiveTab(next);
      setPendingDeckType(null);
      (next === 'decks' ? decksTabRef.current : backsTabRef.current)?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActiveTab('decks');
      setPendingDeckType(null);
      decksTabRef.current?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      setActiveTab('backs');
      setPendingDeckType(null);
      backsTabRef.current?.focus();
    }
  };

  const handleDeckClick = (nextDeck: DeckType, playable: boolean) => {
    if (!playable || isLiveLocked) return;
    if (nextDeck === activeDeckType) {
      setPendingDeckType(null);
      return;
    }
    if (handInProgress && (tableContext === 'euchre' || tableContext === 'truco' || tableContext === 'golf')) {
      setPendingDeckType(nextDeck);
      return;
    }
    setPendingDeckType(null);
    onSelectDeck(nextDeck, { resetDeal: false });
  };

  const handleConfirmPendingDeck = () => {
    if (!pendingDeckType) return;
    const chosen = pendingDeckType;
    setPendingDeckType(null);
    onSelectDeck(chosen, { resetDeal: true });
  };

  const pendingDeckDef = pendingDeckType ? getDeckDefinition(pendingDeckType) : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/58 px-3 pt-12 sm:px-6 sm:pt-16 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="deck-back-switcher-heading"
      data-testid="deck-back-switcher-drawer"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="walnut-rail relative flex max-h-[82dvh] w-full max-w-[760px] flex-col overflow-hidden rounded-[20px] p-[9px] sm:p-[11px] text-[#F5F1E6] shadow-[0_26px_70px_rgba(0,0,0,0.75)] focus:outline-none"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[3px]"
          style={{
            background:
              'linear-gradient(90deg, #4B2B14 0%, #C89B54 22%, #F1D392 50%, #C89B54 78%, #4B2B14 100%)',
          }}
        />
        <div className="relative z-10 flex min-h-0 flex-1 flex-col rounded-[13px] bg-[#120804] p-[1.5px]">
          <div
            className="flex min-h-0 flex-1 flex-col rounded-[12px] p-[1.25px]"
            style={{
              background:
                'linear-gradient(150deg, #E8C77F 0%, #8E6425 32%, #D4AC5F 54%, #6D4B1A 78%, #DFBA6E 100%)',
            }}
          >
            <div
              className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-[11px] shadow-[inset_0_10px_28px_rgba(0,0,0,0.68)]"
              style={{ backgroundColor: drawerTheme.pageBg }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-90"
                style={{ background: drawerTheme.arenaBg }}
              />
              <SurfaceTexture theme={tableTheme} variant="arena" />

              {/* Header */}
              <div className="relative z-10 flex items-center justify-between gap-3 border-b border-[#C89B54]/22 bg-[#080B09]/45 px-4 py-3 sm:px-5">
                <div className="min-w-0">
                  <h2
                    id="deck-back-switcher-heading"
                    className="font-display optical-align text-lg sm:text-xl font-semibold text-[#FAF7F0]"
                  >
                    Deck &amp; Back
                  </h2>
                  <p className="mt-0.5 text-[11px] text-[#C8BEA8] truncate">
                    <DeckFullLabel deck={activeDeckType} />
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close Deck & Back switcher"
                  data-testid="deck-back-switcher-close"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#FAF7F0]/14 bg-[#FAF7F0]/[0.06] text-[#EDE6D6] hover:border-[#C89B54]/55 hover:bg-[#FAF7F0]/[0.12] hover:text-[#FAF7F0] transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Two-tab bar */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b border-[#FAF7F0]/10 bg-[#0A0E0C]/35 px-4 py-2 sm:px-5">
                <div
                  role="tablist"
                  aria-label="Deck and back sections"
                  onKeyDown={handleTabKeyDown}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#C89B54]/24 bg-black/35 p-0.5"
                >
                  <button
                    ref={decksTabRef}
                    id="deck-back-tab-decks"
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'decks'}
                    aria-controls="deck-back-panel-decks"
                    tabIndex={activeTab === 'decks' ? 0 : -1}
                    data-testid="deck-back-tab-decks"
                    onClick={() => {
                      setActiveTab('decks');
                      setPendingDeckType(null);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54] ${
                      activeTab === 'decks'
                        ? 'bg-[#C89B54]/24 text-[#FAF7F0] shadow-inner'
                        : 'text-[#CFC8B9] hover:bg-[#FAF7F0]/[0.07] hover:text-[#FAF7F0]'
                    }`}
                  >
                    <Layers className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                    <span>Decks</span>
                  </button>
                  <button
                    ref={backsTabRef}
                    id="deck-back-tab-backs"
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'backs'}
                    aria-controls="deck-back-panel-backs"
                    tabIndex={activeTab === 'backs' ? 0 : -1}
                    data-testid="deck-back-tab-backs"
                    onClick={() => {
                      setActiveTab('backs');
                      setPendingDeckType(null);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54] ${
                      activeTab === 'backs'
                        ? 'bg-[#C89B54]/24 text-[#FAF7F0] shadow-inner'
                        : 'text-[#CFC8B9] hover:bg-[#FAF7F0]/[0.07] hover:text-[#FAF7F0]'
                    }`}
                  >
                    <Palette className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                    <span>Backs &amp; Plates</span>
                  </button>
                </div>

                <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#CFA962]">
                  {activeTab === 'decks'
                    ? formatLabel
                    : `${activeBackCfg.label}${matchDeckCardBack ? ' · Matched' : ''}`}
                </span>
              </div>

              {/* Scrollable Tab Panels */}
              <div className="relative z-10 min-h-0 flex-1 overflow-y-auto px-4 py-3.5 sm:px-5 sm:py-4">
                {activeTab === 'decks' && (
                  <div
                    id="deck-back-panel-decks"
                    role="tabpanel"
                    aria-labelledby="deck-back-tab-decks"
                    className="space-y-4"
                  >
                    {isLiveLocked && (
                      <div className="rounded-lg border border-[#C89B54]/30 bg-[#C89B54]/10 px-3 py-2 text-xs text-[#EDE2C8]">
                        Leave the live table room to switch decks. You can still customize your personal card back in the Backs &amp; Plates tab.
                      </div>
                    )}

                    {/* Inline confirmation when switching decks mid-hand */}
                    {pendingDeckDef && (
                      <div
                        role="alertdialog"
                        aria-labelledby="deck-reset-confirm-title"
                        data-testid="deck-switch-confirm"
                        className="flex flex-col gap-2.5 rounded-xl border border-[#D4AB60]/65 bg-[#1B160C]/95 p-3 shadow-lg sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0">
                          <p
                            id="deck-reset-confirm-title"
                            className="text-xs font-semibold text-[#FAF5EA]"
                          >
                            Switch to <DeckPersonaName deck={pendingDeckDef} /> and reset current deal?
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#CFC6B4]">
                            A hand is currently in progress. Switching deals a fresh hand with the selected deck.
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setPendingDeckType(null)}
                            className="rounded-lg border border-[#FAF7F0]/18 bg-[#FAF7F0]/[0.06] px-2.5 py-1.5 text-xs font-medium text-[#E5DFD2] hover:bg-[#FAF7F0]/[0.12] transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54]"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            data-testid="deck-switch-confirm-btn"
                            onClick={handleConfirmPendingDeck}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2BA6F] bg-[#C89B54] px-3 py-1.5 text-xs font-semibold text-[#111713] hover:bg-[#D9AF67] transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF7F0]"
                          >
                            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Switch &amp; Reset</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {deckGroups.map((group) => (
                      <section key={group.formatCode} className="space-y-2">
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#CFA962]">
                            {group.formatLabel}
                          </h3>
                          <span className="font-mono text-[10px] text-[#ABA393] tabular-nums">
                            {group.options.filter((o) => o.playable).length} ready
                            {group.options.some((o) => o.inDevelopment)
                              ? ` · ${group.options.filter((o) => o.inDevelopment).length} in dev`
                              : ''}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {group.options.map((opt) => {
                            const isSelected = opt.deck.id === activeDeckType;
                            const isPending = opt.deck.id === pendingDeckType;
                            const nativeBackId = DECK_DEFAULT_CARD_BACKS[opt.deck.id];
                            const hasPublicThumb = PUBLIC_BACK_IDS.has(nativeBackId);
                            const swatchHex = CARD_BACKS[nativeBackId]?.swatchHex ?? '#1C2420';
                            const disabled = !opt.playable || isLiveLocked;

                            return (
                              <button
                                key={opt.deck.id}
                                type="button"
                                disabled={disabled}
                                aria-disabled={disabled}
                                aria-pressed={isSelected}
                                data-testid={`deck-option-${opt.deck.id}`}
                                title={`${opt.deck.ariaLabel} — ${opt.deck.subtitle}`}
                                onClick={() => handleDeckClick(opt.deck.id, opt.playable)}
                                className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54] ${
                                  isSelected
                                    ? 'border-[#D4AB60] bg-[#C89B54]/18 text-[#FAF7F0]'
                                    : isPending
                                      ? 'border-[#E6C580]/80 bg-[#C89B54]/12 text-[#FAF7F0]'
                                      : disabled
                                        ? 'cursor-not-allowed border-[#FAF7F0]/8 bg-[#FAF7F0]/[0.025] text-[#9E988C] opacity-72'
                                        : 'border-[#FAF7F0]/12 bg-[#FAF7F0]/[0.045] text-[#EDE7D9] hover:border-[#C89B54]/50 hover:bg-[#FAF7F0]/[0.085]'
                                }`}
                              >
                                <span
                                  aria-hidden="true"
                                  className="relative flex aspect-[5/7] w-8 shrink-0 items-center justify-center overflow-hidden rounded-[3px] border border-[#EDE4CF]/75 p-[1px] shadow-sm"
                                  style={{ backgroundColor: hasPublicThumb ? getCardBackPlateSpec(nativeBackId).groundColor : swatchHex }}
                                >
                                  {hasPublicThumb && (
                                    <img
                                      src={getCardBackThumbSrc(nativeBackId)}
                                      alt=""
                                      loading="lazy"
                                      decoding="async"
                                      referrerPolicy="no-referrer"
                                      className={`max-h-full max-w-full ${getCardBackThumbScaleClass(nativeBackId)} object-contain pointer-events-none select-none`}
                                    />
                                  )}
                                </span>

                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-1.5">
                                    <DeckPersonaName
                                      deck={opt.deck}
                                      className="truncate text-sm font-semibold"
                                    />
                                    <span className="shrink-0 font-mono text-[9.5px] uppercase tracking-[0.1em] text-[#B8AF9F]">
                                      {opt.deck.editionTier === 'House Edition' ? 'House' : 'Sig.'}
                                    </span>
                                  </div>
                                  <p className="mt-0.5 truncate text-[11px] text-[#B8B0A0]">
                                    {getDeckSubtitleText(opt.deck)}
                                  </p>
                                </div>

                                {isSelected ? (
                                  <span className="inline-flex shrink-0 items-center gap-1 rounded border border-[#D4AB60]/55 bg-[#C89B54]/22 px-1.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#F4D898]">
                                    <Check className="h-3 w-3" aria-hidden="true" />
                                    <span>Active</span>
                                  </span>
                                ) : opt.inDevelopment ? (
                                  <span className="shrink-0 rounded border border-[#FAF7F0]/14 bg-black/35 px-1.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#A8A194]">
                                    {isStageIDeck(opt.deck.id) ? 'Stage I' : 'In Dev'}
                                  </span>
                                ) : null}
                              </button>
                            );
                          })}
                        </div>
                      </section>
                    ))}
                  </div>
                )}

                {activeTab === 'backs' && (
                  <div
                    id="deck-back-panel-backs"
                    role="tabpanel"
                    aria-labelledby="deck-back-tab-backs"
                    className="space-y-4"
                  >
                    {/* Match back to deck toggle */}
                    <div className="flex items-center justify-between gap-3 rounded-xl border border-[#FAF7F0]/12 bg-[#FAF7F0]/[0.045] px-3.5 py-2.5">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#FAF5EA]">Match back to deck</p>
                        <p className="text-[11px] text-[#B8B0A0]">
                          Automatically pair each deck with its native card back
                        </p>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={matchDeckCardBack}
                        data-testid="match-card-back-switch"
                        onClick={onToggleMatchDeckCardBack}
                        className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54] ${
                          matchDeckCardBack
                            ? 'border-[#C89B54] bg-[#C89B54]/80'
                            : 'border-[#FAF7F0]/22 bg-[#FAF7F0]/12'
                        }`}
                      >
                        <span className="sr-only">Match back to deck</span>
                        <span
                          aria-hidden="true"
                          className={`inline-block h-3.5 w-3.5 rounded-full bg-[#FAF7F0] shadow transition-transform motion-reduce:transition-none ${
                            matchDeckCardBack ? 'translate-x-4' : 'translate-x-0.5'
                          }`}
                        />
                      </button>
                    </div>

                    {/* Group 1: House & Signature Editions */}
                    <section className="space-y-2" role="radiogroup" aria-label="House and Signature edition card backs">
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#CFA962]">
                          House &amp; Signature Backs
                        </h3>
                        <span className="font-mono text-[10px] text-[#ABA393] tabular-nums">
                          {baseBacks.length} backs
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
                        {baseBacks.map((option) => (
                          <BackTile
                            key={option.id}
                            option={option}
                            active={option.id === resolvedBackId}
                            isPreviewEdition={isInDevelopmentDeck(option.deckOrigin)}
                            onSelect={onSelectCardBack}
                          />
                        ))}
                      </div>
                    </section>

                    {/* Group 2: Alternate Plates */}
                    <section className="space-y-2 border-t border-[#FAF7F0]/10 pt-3.5" role="radiogroup" aria-label="Alternate plate card backs">
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#CFA962]">
                          Alternate Plates
                        </h3>
                        <span className="font-mono text-[10px] text-[#ABA393] tabular-nums">
                          {alternatePlates.length} plates
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
                        {alternatePlates.map((option) => (
                          <BackTile
                            key={option.id}
                            option={option}
                            active={option.id === resolvedBackId}
                            isPreviewEdition={false}
                            onSelect={onSelectCardBack}
                          />
                        ))}
                      </div>
                    </section>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
