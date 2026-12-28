import React from 'react';
import { getDeckDefinition, type DeckDefinition, type DeckType } from '../engine/decks';
import type { CardBackConfig } from '../engine/cardBacks';

function resolveDeck(deck: DeckDefinition | DeckType): DeckDefinition {
  return typeof deck === 'string' ? getDeckDefinition(deck) : deck;
}

/**
 * Renders a deck's persona display name from the Single Source of Truth.
 * For Hebrew deck titles (דוד), enforces the David font family and
 * bidirectional isolation (`dir="rtl" lang="he"` + `unicode-bidi: isolate`)
 * so adjacent English labels, middots, or format suffixes never scramble.
 */
export const DeckPersonaName: React.FC<{
  deck: DeckDefinition | DeckType;
  className?: string;
  includeTransliteration?: boolean;
}> = ({ deck, className = '', includeTransliteration = false }) => {
  const def = resolveDeck(deck);

  if (def.dir === 'rtl' && def.lang === 'he') {
    return (
      <>
        <span
          dir="rtl"
          lang="he"
          style={{ unicodeBidi: 'isolate', fontFamily: 'var(--font-hebrew)' }}
          className={`font-hebrew-deck inline-block ${className}`.trim()}
        >
          {def.label}
        </span>
        {includeTransliteration && def.transliteration ? (
          <span> ({def.transliteration})</span>
        ) : null}
      </>
    );
  }

  if (def.lang === 'ar' && def.nativeLabel) {
    return (
      <>
        <span className={className || undefined}>{def.label}</span>{' '}
        <span className="inline-flex items-baseline">
          <span>(</span>
          <span
            dir="rtl"
            lang="ar"
            style={{ unicodeBidi: 'isolate', fontFamily: 'var(--font-arabic)' }}
            className="font-arabic-deck inline-block font-normal"
          >
            {def.nativeLabel}
          </span>
          <span>)</span>
        </span>
      </>
    );
  }

  return className ? <span className={className}>{def.label}</span> : <>{def.label}</>;
};

/**
 * Renders the canonical combined deck label (e.g. `Catracho · La Tigra, Baraja 48`,
 * `דוד (David) · Masorah, Tarot 78`, `Cimarron · Standard 52`) with bidi-isolated
 * Hebrew typography when applicable.
 */
export const DeckFullLabel: React.FC<{
  deck: DeckDefinition | DeckType;
  tier?: string;
  className?: string;
  nameClassName?: string;
}> = ({ deck, tier, className = '', nameClassName = '' }) => {
  const def = resolveDeck(deck);
  const suffix =
    def.lang === 'he' && def.transliteration
      ? ` (${def.transliteration}) · ${def.originName}, ${def.formatSubtitle}`
      : def.label === def.originName
        ? ` · ${def.formatSubtitle}`
        : ` · ${def.originName}, ${def.formatSubtitle}`;

  const content = (
    <>
      <DeckPersonaName deck={def} className={nameClassName} />
      <span>{suffix}</span>
      {tier ? <span> ({tier})</span> : null}
    </>
  );

  return className ? <span className={className}>{content}</span> : content;
};

/**
 * Renders a compact CardBack shortName swatch label with David Hebrew isolation for דוד.
 */
export const DeckBackShortName: React.FC<{
  back: CardBackConfig;
  className?: string;
}> = ({ back, className = '' }) => {
  if (back.deckOrigin === 'masorah' && back.shortName === 'דוד') {
    return (
      <span
        dir="rtl"
        lang="he"
        style={{ unicodeBidi: 'isolate', fontFamily: 'var(--font-hebrew)' }}
        className={`font-hebrew-deck inline-block ${className}`.trim()}
      >
        {back.shortName}
      </span>
    );
  }

  if (back.deckOrigin === 'mizan' && back.shortName === 'ميزان') {
    return (
      <span
        dir="rtl"
        lang="ar"
        style={{ unicodeBidi: 'isolate', fontFamily: 'var(--font-arabic)' }}
        className={`font-arabic-deck inline-block font-normal ${className}`.trim()}
      >
        {back.shortName}
      </span>
    );
  }

  return className ? <span className={className}>{back.shortName}</span> : <>{back.shortName}</>;
};
