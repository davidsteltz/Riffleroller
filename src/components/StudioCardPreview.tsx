import React, { useMemo, useState } from 'react';
import { ArrowRight, FlipHorizontal2, RotateCw } from 'lucide-react';
import { createDeck, getDeckDefinition, type DeckType, type PlayingCard } from '../engine/decks';
import { CARD_BACKS, isValidCardBackId, type CardBackId } from '../engine/cardBacks';
import { CardBackArt, CardFacePlate } from './CardVisual';

export interface StudioCardPreviewProps {
  /** Target format: "back:<backId>" or "card:<deckType>:<cardId>" */
  target: string;
  onExitPreview: () => void;
}

type ResolvedPreview =
  | {
      kind: 'back';
      backId: CardBackId;
      deckType: DeckType;
      title: string;
      subtitle: string;
      sampleCard: PlayingCard | null;
    }
  | {
      kind: 'card';
      card: PlayingCard;
      deckType: DeckType;
      title: string;
      subtitle: string;
    };

function resolvePreviewTarget(raw: string): ResolvedPreview | null {
  const trimmed = raw.trim();
  if (trimmed.startsWith('back:')) {
    const id = trimmed.slice('back:'.length);
    if (!isValidCardBackId(id)) return null;
    const def = CARD_BACKS[id];
    const deck = createDeck(def.deckOrigin, 0);
    return {
      kind: 'back',
      backId: id,
      deckType: def.deckOrigin,
      title: `${def.originLabel} — ${def.label}`,
      subtitle: def.subtitle,
      sampleCard: deck.find((c) => c.shortRank === 'A') ?? deck[0] ?? null,
    };
  }

  if (trimmed.startsWith('card:')) {
    const parts = trimmed.slice('card:'.length).split(':');
    if (parts.length < 2) return null;
    const deckType = parts[0] as DeckType;
    const cardId = parts.slice(1).join(':');
    const deckDef = getDeckDefinition(deckType);
    const deck = createDeck(deckDef.id, 2);
    const card = deck.find((c) => c.id === cardId);
    if (!card) return null;
    return {
      kind: 'card',
      card,
      deckType: deckDef.id,
      title: `${deckDef.fullLabel} — ${card.name}`,
      subtitle: card.suit,
    };
  }

  return null;
}

export const StudioCardPreview: React.FC<StudioCardPreviewProps> = ({
  target,
  onExitPreview,
}) => {
  const resolved = useMemo(() => resolvePreviewTarget(target), [target]);
  const [rotated, setRotated] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [sizeMode, setSizeMode] = useState<'studio' | 'table'>('studio');

  if (!resolved) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#12100E] px-6 text-center text-[#F5EFE0]">
        <p className="font-display text-lg">Card preview target not found.</p>
        <button
          type="button"
          onClick={onExitPreview}
          className="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#C89B54]/45 px-4 py-2 text-xs font-medium text-[#E8C988] transition-colors hover:bg-[#C89B54]/12"
        >
          <span>Open Full App</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    );
  }

  const cardDimensions =
    sizeMode === 'studio'
      ? 'w-[min(78vw,356px)] aspect-[848/1264]'
      : 'w-[176px] aspect-[848/1264]';

  const showingBack = resolved.kind === 'back' ? !flipped : flipped;
  const faceCard = resolved.kind === 'card' ? resolved.card : resolved.sampleCard;

  return (
    <main className="relative flex min-h-screen w-full flex-col items-center justify-between overflow-hidden bg-[radial-gradient(ellipse_at_50%_42%,#241D17_0%,#14110E_62%,#0B0907_100%)] px-6 py-8 text-[#F5EFE0]">
      {/* Top bar: quiet studio label + one-click exit to full Riffleroller */}
      <header className="flex w-full max-w-4xl items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="font-display text-sm sm:text-base font-semibold tracking-tight text-[#FAF5E8] truncate">
            {resolved.title}
          </p>
          <p className="mt-0.5 text-xs text-[#B8AE9D] truncate">{resolved.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={onExitPreview}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#C89B54]/40 bg-[#1B1612]/90 px-3.5 py-2 text-xs font-medium text-[#E8C988] whitespace-nowrap transition-colors hover:border-[#D9B16A]/70 hover:text-[#FAF5E8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72]"
        >
          <span>Open Full App</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </header>

      {/* Center: single card on dark felt bench */}
      <section className="my-auto flex flex-col items-center justify-center py-6">
        <div
          className={`relative transition-transform duration-300 ease-out ${cardDimensions}`}
          style={{ transform: rotated ? 'rotate(180deg)' : 'rotate(0deg)' }}
        >
          {showingBack ? (
            <CardBackArt
              deckType={resolved.deckType}
              backId={resolved.kind === 'back' ? resolved.backId : undefined}
              ignorePreference
              alt={resolved.title}
              className="h-full w-full shadow-[0_24px_60px_rgba(0,0,0,0.68)]"
            />
          ) : faceCard ? (
            <CardFacePlate
              card={faceCard}
              className="h-full w-full shadow-[0_24px_60px_rgba(0,0,0,0.68)]"
            />
          ) : null}
        </div>
      </section>

      {/* Bottom: minimal tactile inspection controls */}
      <footer className="flex flex-wrap items-center justify-center gap-3">
        <div
          role="group"
          aria-label="Preview size"
          className="inline-flex items-center rounded-lg border border-[#C89B54]/25 bg-[#191511]/90 p-1"
        >
          <button
            type="button"
            onClick={() => setSizeMode('studio')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              sizeMode === 'studio'
                ? 'bg-[#C89B54]/22 text-[#FAF5E8]'
                : 'text-[#B5AA97] hover:text-[#F5EFE0]'
            }`}
          >
            Close-Up
          </button>
          <button
            type="button"
            onClick={() => setSizeMode('table')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              sizeMode === 'table'
                ? 'bg-[#C89B54]/22 text-[#FAF5E8]'
                : 'text-[#B5AA97] hover:text-[#F5EFE0]'
            }`}
          >
            Table Scale
          </button>
        </div>

        <button
          type="button"
          onClick={() => setRotated((r) => !r)}
          aria-pressed={rotated}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#C89B54]/30 bg-[#191511]/90 px-3.5 py-2 text-xs font-medium text-[#E5DAC6] whitespace-nowrap transition-colors hover:border-[#C89B54]/55 hover:text-[#FAF5E8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72]"
        >
          <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{rotated ? '180° Rotated' : 'Rotate 180°'}</span>
        </button>

        {faceCard && (
          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            aria-pressed={flipped}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#C89B54]/30 bg-[#191511]/90 px-3.5 py-2 text-xs font-medium text-[#E5DAC6] whitespace-nowrap transition-colors hover:border-[#C89B54]/55 hover:text-[#FAF5E8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72]"
          >
            <FlipHorizontal2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{showingBack ? 'Peek Deck Face' : 'Show Card Back'}</span>
          </button>
        )}
      </footer>
    </main>
  );
};
