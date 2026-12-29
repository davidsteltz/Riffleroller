import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookmarkPlus, Check, Pencil, RotateCcw, Sparkles, Trash2, X } from 'lucide-react';
import { isTarotDeck, type DeckType, type PlayingCard } from '../engine/decks';
import { getCardDimensionsForWidth } from '../engine/cardFormat';
import {
  MAX_SPREAD_LABEL_LENGTH,
  MAX_SPREAD_NAME_LENGTH,
  TAROT_SPREADS,
  computeSpatialSpreadMetrics,
  getDefaultLabelsForSpread,
  type PatternSpreadId,
  type SavedSpreadTemplate,
  type SpreadSlotSpec,
} from '../engine/tarotSpreads';

export interface SpreadDrawnItem {
  card: PlayingCard;
  faceUp: boolean;
  drawnAt: number;
  dealOrder: number;
}

interface TarotSpreadCanvasProps {
  spreadId: PatternSpreadId;
  deckType: DeckType;
  cards: SpreadDrawnItem[];
  labels: string[];
  savedTemplates: SavedSpreadTemplate[];
  activeTemplateId: string | null;
  deckRemaining: number;
  spreadBg: string;
  isLightSurface?: boolean;
  onChangeLabel: (index: number, value: string) => void;
  onResetLabels: () => void;
  onSaveTemplate: (name: string) => void;
  onApplyTemplate: (template: SavedSpreadTemplate) => void;
  onDeleteTemplate: (templateId: string) => void;
  onDealMissing: (count: number) => void;
  renderCard: (
    item: SpreadDrawnItem,
    slotIdx: number,
    compact?: boolean,
    dimensions?: { width: number; height: number }
  ) => React.ReactNode;
}

const SpatialGuideSvg: React.FC<{ spreadId: PatternSpreadId }> = ({ spreadId }) => {
  if (spreadId === 'pentagram') {
    // Subtle 5-point star joining the five positions (I-V)
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
      >
        <polygon
          points="50,20 69,80 16,45 84,45 31,80"
          fill="none"
          stroke="#C89B54"
          strokeWidth="0.35"
          strokeDasharray="1.4 1.2"
        />
      </svg>
    );
  }
  if (spreadId === 'horseshoe') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-22"
      >
        <path
          d="M 11 22 C 15 76, 85 76, 89 22"
          fill="none"
          stroke="#C89B54"
          strokeWidth="0.4"
          strokeDasharray="1.5 1.2"
        />
      </svg>
    );
  }
  if (spreadId === 'year-wheel') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-18"
      >
        <ellipse
          cx="50"
          cy="50"
          rx="39"
          ry="37"
          fill="none"
          stroke="#C89B54"
          strokeWidth="0.35"
          strokeDasharray="1.4 1.4"
        />
        <line x1="50" y1="11" x2="50" y2="89" stroke="#C89B54" strokeWidth="0.2" />
        <line x1="9" y1="50" x2="91" y2="50" stroke="#C89B54" strokeWidth="0.2" />
      </svg>
    );
  }
  if (spreadId === 'celtic-cross') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-18"
      >
        <line x1="13" y1="50" x2="59" y2="50" stroke="#C89B54" strokeWidth="0.3" strokeDasharray="1.2 1.2" />
        <line x1="36" y1="17" x2="36" y2="83" stroke="#C89B54" strokeWidth="0.3" strokeDasharray="1.2 1.2" />
        <line x1="84" y1="14" x2="84" y2="86" stroke="#C89B54" strokeWidth="0.3" strokeDasharray="1.2 1.2" />
      </svg>
    );
  }
  return null;
};

export const TarotSpreadCanvas: React.FC<TarotSpreadCanvasProps> = ({
  spreadId,
  deckType,
  cards,
  labels,
  savedTemplates,
  activeTemplateId,
  deckRemaining,
  spreadBg,
  isLightSurface = false,
  onChangeLabel,
  onResetLabels,
  onSaveTemplate,
  onApplyTemplate,
  onDeleteTemplate,
  onDealMissing,
  renderCard,
}) => {
  const [editingLabels, setEditingLabels] = useState(false);
  const [saveOpen, setSaveOpen] = useState(false);
  const [presetName, setPresetName] = useState('');
  const [raisedCrossIdx, setRaisedCrossIdx] = useState<0 | 1 | null>(null);
  const spatialCanvasRef = useRef<HTMLDivElement | null>(null);
  const [spatialWidth, setSpatialWidth] = useState(1120);

  const def = TAROT_SPREADS[spreadId];
  const defaultLabels = useMemo(
    () => getDefaultLabelsForSpread(spreadId, deckType),
    [deckType, spreadId]
  );
  const matchingTemplates = useMemo(
    () => savedTemplates.filter((t) => t.baseSpreadId === spreadId),
    [savedTemplates, spreadId]
  );
  const hasCustomLabels = useMemo(
    () => labels.some((lbl, idx) => lbl.trim() !== (defaultLabels[idx] ?? '').trim()),
    [defaultLabels, labels]
  );
  const missingCount = Math.max(0, def.cardCount - cards.length);
  const canUseSpatial = def.layoutMode === 'spatial';

  useEffect(() => {
    if (!canUseSpatial) return;
    const node = spatialCanvasRef.current;
    if (!node) return;
    const updateWidth = () => {
      const next = Math.round(node.getBoundingClientRect().width);
      if (next >= 240) setSpatialWidth(next);
    };
    updateWidth();
    window.addEventListener('resize', updateWidth);
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateWidth) : null;
    observer?.observe(node);
    return () => {
      window.removeEventListener('resize', updateWidth);
      observer?.disconnect();
    };
  }, [canUseSpatial, spreadId]);

  const isTarot = isTarotDeck(deckType);
  const mobileCardDims = useMemo(
    () => getCardDimensionsForWidth(deckType, 144),
    [deckType]
  );

  const spatialMetrics = useMemo(
    () => computeSpatialSpreadMetrics(spreadId, spatialWidth, deckType),
    [deckType, spreadId, spatialWidth]
  );

  const handleSubmitPreset = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = presetName.trim();
    if (!cleaned) return;
    onSaveTemplate(cleaned);
    setPresetName('');
    setSaveOpen(false);
    setEditingLabels(false);
  };

  const renderSlotLabel = (slot: SpreadSlotSpec, compact = false, maxWidthPx?: number) => {
    const value = labels[slot.index] ?? slot.defaultLabel;
    const resolvedMaxW = maxWidthPx ? Math.max(112, maxWidthPx) : compact ? 132 : 176;
    if (editingLabels) {
      return (
        <input
          type="text"
          value={value}
          maxLength={MAX_SPREAD_LABEL_LENGTH}
          onChange={(e) => onChangeLabel(slot.index, e.target.value)}
          aria-label={`Label for position ${slot.roman}`}
          placeholder={slot.defaultLabel}
          style={{ maxWidth: `${resolvedMaxW}px` }}
          className="w-full rounded border border-[#C89B54]/45 bg-black/55 px-1.5 py-0.5 text-center font-mono text-[10px] text-[#F4D898] placeholder:text-[#8E9691] focus:border-[#F2C974] focus:outline-none"
        />
      );
    }
    return (
      <span
        style={{ maxWidth: `${resolvedMaxW}px` }}
        className={`block truncate text-center font-mono uppercase tracking-[0.14em] ${
          isLightSurface ? 'text-[#3A2B1D]' : 'text-[#D8BE87]'
        } ${compact ? 'text-[9.5px]' : 'text-[10.5px]'}`}
        title={`${slot.roman}. ${value}`}
      >
        <span className="opacity-65 mr-1">{slot.roman}</span>
        {value}
      </span>
    );
  };

  const renderPlaceholder = (
    slot: SpreadSlotSpec,
    compact = false,
    dimensions?: { width: number; height: number }
  ) => {
    const labelText = labels[slot.index] ?? slot.defaultLabel;
    return (
      <div
        style={dimensions ? { width: `${dimensions.width}px`, height: `${dimensions.height}px` } : undefined}
        className={`flex flex-col items-center justify-center rounded-[12px] border border-dashed backdrop-blur-xs px-2 text-center ${
          isLightSurface
            ? 'border-[#3A2B1D]/30 bg-[#3A2B1D]/[0.07]'
            : 'border-[#C89B54]/30 bg-[#0A0D16]/44'
        } ${
          dimensions
            ? ''
            : compact
              ? isTarot
                ? 'h-[249px] w-[144px]'
                : 'h-[203px] w-[144px]'
              : isTarot
                ? 'h-[249px] w-[144px] sm:h-[304px] sm:w-[176px] lg:h-[353px] lg:w-[204px] xl:h-[373px] xl:w-[216px]'
                : 'h-[203px] w-[144px] sm:h-[248px] sm:w-[176px] lg:h-[302px] lg:w-[214px] xl:h-[327px] xl:w-[232px]'
        }`}
      >
        <span
          className={`font-display ${
            isLightSurface ? 'text-[#2C2014]/85' : 'text-[#D8BE87]/75'
          } ${compact ? 'text-base' : 'text-lg'}`}
        >
          {slot.roman}
        </span>
        <span
          className={`mt-1 leading-tight ${
            isLightSurface ? 'text-[#3A2C1E]/85' : 'text-[#DCE6E0]/85'
          } ${compact ? 'text-[9.5px] line-clamp-2' : 'text-[11px] line-clamp-2'}`}
        >
          {labelText}
        </span>
      </div>
    );
  };

  const renderSingleSlot = (
    slot: SpreadSlotSpec,
    compact = false,
    isSpatial = false,
    dimensions?: { width: number; height: number }
  ) => {
    const slotItem = cards[slot.index];
    const isCrossBase = spreadId === 'celtic-cross' && slot.index === 0;
    const isCrossCard = spreadId === 'celtic-cross' && slot.index === 1;
    const zIndex = isCrossCard
      ? raisedCrossIdx === 1
        ? 30
        : raisedCrossIdx === 0
          ? 12
          : 20
      : isCrossBase
        ? raisedCrossIdx === 0
          ? 30
          : 15
        : 10;

    return (
      <div
        key={slot.index}
        data-spread-slot={slot.index}
        onPointerEnter={
          isCrossBase ? () => setRaisedCrossIdx(0) : isCrossCard ? () => setRaisedCrossIdx(1) : undefined
        }
        onPointerLeave={isCrossBase || isCrossCard ? () => setRaisedCrossIdx(null) : undefined}
        style={
          isSpatial
            ? {
                position: 'absolute',
                left: `${slot.xPct}%`,
                top: `${slot.yPct}%`,
                transform: 'translate(-50%, -50%)',
                gap: `${spatialMetrics.labelGapPx}px`,
                zIndex,
              }
            : undefined
        }
        className={`flex flex-col items-center ${isSpatial ? 'transition-[z-index] duration-150' : compact ? 'gap-2.5' : 'gap-3'}`}
      >
        {/* Label above normal slots; for Celtic Cross Card II put label neatly below so it clears Card I */}
        {!isCrossCard && renderSlotLabel(slot, compact, dimensions ? dimensions.width + 16 : undefined)}

        <div
          className={
            isCrossCard && isSpatial
              ? 'rotate-90 transition-transform duration-200 hover:scale-[1.03]'
              : ''
          }
        >
          {slotItem
            ? renderCard(slotItem, slot.index, compact, dimensions)
            : renderPlaceholder(slot, compact, dimensions)}
        </div>

        {isCrossCard && (
          <div className={isSpatial ? 'translate-y-4 rounded bg-[#0B0B0D]/82 backdrop-blur-sm px-1.5 py-0.5' : ''}>
            {renderSlotLabel(slot, compact, dimensions ? dimensions.height + 12 : undefined)}
          </div>
        )}
      </div>
    );
  };

  return (
      <div
        data-testid="drawn-cards-spread"
        data-layout={spreadId}
        style={{ backgroundColor: spreadBg }}
        className={`rounded-2xl border p-3.5 sm:p-5 space-y-4 backdrop-blur-md ${
          isLightSurface
            ? 'border-[#3A2B1D]/22 shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_14px_34px_rgba(32,22,12,0.16)]'
            : 'border-[#C89B54]/26 bg-gradient-to-b from-white/[0.03] to-black/15 shadow-[inset_0_1px_0_rgba(255,244,218,0.09),0_18px_44px_rgba(0,0,0,0.40)]'
        }`}
      >
        {/* Pattern Header & Label Controls */}
        <div
          className={`flex flex-wrap items-center justify-between gap-2.5 border-b pb-3 ${
            isLightSurface ? 'border-[#2E2216]/16' : 'border-[#FAF7F0]/10'
          }`}
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-2">
              <h3
                className={`font-display text-base font-semibold ${
                  isLightSurface ? 'text-[#221910]' : 'text-[#FAF7F0]'
                }`}
              >
                {def.name}
              </h3>
              <span
                className={`font-mono text-[10.5px] uppercase tracking-[0.14em] tabular-nums ${
                  isLightSurface ? 'text-[#5A4228]' : 'text-[#D8BE87]'
                }`}
              >
                {def.cardCount} positions
              </span>
            </div>
            <p
              className={`mt-0.5 text-[11.5px] ${
                isLightSurface ? 'text-[#443527]' : 'text-[#C6C0B4]'
              }`}
            >
              {def.description}
            </p>
          </div>

        <div className="flex flex-wrap items-center gap-2">
          {missingCount > 0 && (
            <button
              type="button"
              disabled={deckRemaining === 0}
              onClick={() => onDealMissing(Math.min(missingCount, deckRemaining))}
              className="rr-btn-primary inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap px-3 text-xs font-medium"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Deal {missingCount === def.cardCount ? `${def.cardCount} Cards` : `${missingCount} Missing`}</span>
            </button>
          )}

          <button
            type="button"
            aria-pressed={editingLabels}
            onClick={() => setEditingLabels((v) => !v)}
            className={`rr-btn-secondary inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap px-2.5 text-xs ${
              editingLabels ? '!border-[#D4AB60] !bg-[#C89B54]/18 !text-[#F6E2AE]' : ''
            }`}
          >
            {editingLabels ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Done Editing</span>
              </>
            ) : (
              <>
                <Pencil className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                <span>Edit Labels</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setSaveOpen((v) => !v)}
            className="rr-btn-ghost inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap px-2.5 text-xs"
          >
            <BookmarkPlus className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
            <span>Save Preset</span>
          </button>

          {hasCustomLabels && (
            <button
              type="button"
              onClick={onResetLabels}
              title="Reset position labels to traditional defaults"
              className="rr-btn-ghost inline-flex min-h-[34px] items-center gap-1 whitespace-nowrap px-2.5 text-xs"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Save Custom Label Preset Inline Bar */}
      {saveOpen && (
        <form
          onSubmit={handleSubmitPreset}
          className="flex flex-wrap items-center gap-2 rounded-lg border border-[#C89B54]/35 bg-[#0B0B0D]/66 p-2.5 backdrop-blur-md"
        >
          <input
            type="text"
            value={presetName}
            maxLength={MAX_SPREAD_NAME_LENGTH}
            onChange={(e) => setPresetName(e.target.value)}
            placeholder={`Name this ${def.shortLabel} preset (e.g., Sunday Check-In)`}
            aria-label="Custom spread preset name"
            className="min-h-[36px] flex-1 min-w-[200px] rounded-md border border-[#FAF7F0]/18 bg-black/45 px-3 text-xs text-[#FAF7F0] placeholder:text-[#8E9691] focus:border-[#D4AB60] focus:outline-none"
          />
          <button
            type="submit"
            disabled={!presetName.trim()}
            className="rr-btn-primary min-h-[36px] px-3.5 text-xs"
          >
            Save Labels
          </button>
          <button
            type="button"
            onClick={() => {
              setSaveOpen(false);
              setPresetName('');
            }}
            aria-label="Cancel saving preset"
            className="rr-btn-ghost inline-flex min-h-[36px] min-w-[36px] items-center justify-center px-2 text-xs"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </form>
      )}

      {/* Saved Custom Presets for This Pattern */}
      {matchingTemplates.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span className="font-mono uppercase tracking-[0.12em] text-[#B9B0A0]">
            Saved presets:
          </span>
          {matchingTemplates.map((tpl) => {
            const active = activeTemplateId === tpl.id;
            return (
              <div
                key={tpl.id}
                className={`inline-flex items-center rounded-md border transition-colors ${
                  active
                    ? 'border-[#D4AB60]/70 bg-[#C89B54]/18 text-[#F6E2AE]'
                    : 'border-[#FAF7F0]/14 bg-black/30 text-[#E6DFD2]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onApplyTemplate(tpl)}
                  className="px-2.5 py-1 text-[11px] font-medium hover:text-[#FAF7F0]"
                >
                  {tpl.name}
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteTemplate(tpl.id)}
                  aria-label={`Delete preset ${tpl.name}`}
                  title={`Delete ${tpl.name}`}
                  className="border-l border-[#FAF7F0]/12 px-1.5 py-1 text-[#C8B9A6] hover:text-[#F4A894]"
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Spatial Layout (Desktop/Tablet) */}
      {canUseSpatial ? (
        <>
          <div
            ref={spatialCanvasRef}
            data-testid="spatial-spread-canvas"
            className="relative hidden w-full overflow-hidden rounded-xl border border-[#C89B54]/18 bg-[#080B14]/46 shadow-[inset_0_2px_22px_rgba(0,0,0,0.38)] backdrop-blur-md md:block"
            style={{ height: spatialMetrics.canvasHeight }}
          >
            <SpatialGuideSvg spreadId={spreadId} />
            {def.slots.map((slot) =>
              renderSingleSlot(slot, spatialMetrics.compact, true, {
                width: spatialMetrics.cardWidth,
                height: spatialMetrics.cardHeight,
              })
            )}
          </div>

          {/* Mobile Responsive Reflow */}
          <div className="grid grid-cols-2 gap-x-2.5 gap-y-4 justify-items-center md:hidden">
            {def.slots.map((slot) =>
              renderSingleSlot(slot, true, false, mobileCardDims)
            )}
          </div>
        </>
      ) : (
        /* Structured CSS Grid Layout (3-Card, Crossroads, Relationship Mirror, 3×3 Portrait) */
        <div
          className={`grid gap-x-3 gap-y-5 justify-items-center ${
            spreadId === 'three-card'
              ? 'grid-cols-1 sm:grid-cols-3'
              : 'grid-cols-2 md:grid-cols-3'
          }`}
        >
          {[...def.slots]
            .sort((a, b) => {
              const rowDiff = (a.gridRow ?? 1) - (b.gridRow ?? 1);
              if (rowDiff !== 0) return rowDiff;
              return (a.gridCol ?? 1) - (b.gridCol ?? 1);
            })
            .map((slot) => renderSingleSlot(slot, false, false))}
        </div>
      )}

      {/* Hint for Celtic Cross hover/peek on desktop */}
      {spreadId === 'celtic-cross' && cards.length >= 2 && (
        <p className="hidden text-center text-[11px] text-[#B9B0A0] md:block">
          Hover or tap Position I or II to bring either crossed card to the front.
        </p>
      )}

      {/* Overflow Drawn Cards */}
      {cards.length > def.cardCount && (
        <div className="border-t border-[#FAF7F0]/10 pt-4">
          <p className="mb-3 text-center font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#DCE6E0]">
            Additional Drawn Cards
          </p>
          <div className="flex flex-wrap items-start justify-center gap-4">
            {cards.slice(def.cardCount).map((item, extraIdx) =>
              renderCard(item, def.cardCount + extraIdx, false)
            )}
          </div>
        </div>
      )}
    </div>
  );
};
