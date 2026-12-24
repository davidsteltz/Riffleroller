import React, { useMemo, useState } from 'react';
import type { PlayingCard } from '../engine/decks';
import { generateStandaloneDailyBroadside } from '../engine/vignettePress';
import { BroadsidePressModal } from './BroadsidePressModal';
import { TablePlatePeekModal } from './TablePlatePeekModal';

import type { TableThemeId } from '../engine/tableThemes';

interface StandaloneDailyBroadsideProps {
  open: boolean;
  parlorUid?: string | null;
  tableTheme?: TableThemeId;
  onChapbookChange?: (count: number) => void;
  onOpenArchive?: () => void;
  onClose: () => void;
}

/**
 * Opens Today's Broadside in a standalone press blade without loading or leaving
 * for the full Woodblock Archive exhibition.
 */
export const StandaloneDailyBroadside: React.FC<StandaloneDailyBroadsideProps> = ({
  open,
  parlorUid,
  tableTheme = 'leather',
  onChapbookChange,
  onOpenArchive,
  onClose,
}) => {
  const [peekCard, setPeekCard] = useState<PlayingCard | null>(null);

  const daily = useMemo(
    () => (open ? generateStandaloneDailyBroadside(new Date()) : null),
    [open]
  );

  const faceUpIds = useMemo(
    () => new Set(daily ? daily.cards.map((c) => c.id) : []),
    [daily]
  );

  if (!open || !daily) return null;

  return (
    <>
      <BroadsidePressModal
        open={open}
        parlorUid={parlorUid}
        tableTheme={tableTheme}
        cards={daily.cards}
        source="daily"
        dateKey={daily.vignette.dateKey}
        initialToneId={daily.vignette.tone.id}
        initialView="proof"
        onChapbookChange={onChapbookChange}
        onInspectCard={(card) => setPeekCard(card)}
        onOpenArchive={onOpenArchive}
        onClose={() => {
          setPeekCard(null);
          onClose();
        }}
      />

      {peekCard && (
        <TablePlatePeekModal
          card={peekCard}
          canonicalDeck={daily.deckCards}
          faceUpCards={daily.cards}
          faceUpCardIds={faceUpIds}
          onSelectCard={setPeekCard}
          onClose={() => setPeekCard(null)}
        />
      )}
    </>
  );
};
