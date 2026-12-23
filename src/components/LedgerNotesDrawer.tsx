import React, { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { BookOpen, Plus, Trash2, X } from 'lucide-react';
import type { DeckType, PlayingCard } from '../engine/decks';
import { getCardLore } from '../data/lore';
import type { ActiveTableTiesResult } from '../data/relationships';
import { useDialogFocus } from '../hooks/useDialogFocus';

export interface LedgerNoteEntry {
  id: string;
  createdAt: string;
  deckLabel: string;
  spreadSummary: string;
  body: string;
}

const LEDGER_NOTES_STORAGE_KEY = 'riffleroller-ledger-notes-v1';

export function loadLedgerNotes(): LedgerNoteEntry[] {
  try {
    const raw = window.localStorage.getItem(LEDGER_NOTES_STORAGE_KEY);
    if (!raw || raw.length > 96_000) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is LedgerNoteEntry => {
        if (!item || typeof item !== 'object' || Array.isArray(item)) return false;
        const rec = item as Record<string, unknown>;
        return (
          typeof rec.id === 'string' &&
          typeof rec.createdAt === 'string' &&
          typeof rec.deckLabel === 'string' &&
          typeof rec.spreadSummary === 'string' &&
          typeof rec.body === 'string'
        );
      })
      .slice(0, 50);
  } catch {
    return [];
  }
}

export function saveLedgerNotes(notes: LedgerNoteEntry[]): void {
  try {
    window.localStorage.setItem(
      LEDGER_NOTES_STORAGE_KEY,
      JSON.stringify(notes.slice(0, 50))
    );
  } catch {
    // Ignore storage quota errors
  }
}

const DECK_LABELS: Record<DeckType, string> = {
  standard: 'Standard 52',
  euchre: 'Euchre 24',
  spanish: 'Spanish 48',
  tarot: 'Tarot 78',
};

interface LedgerNotesDrawerProps {
  open: boolean;
  isCloudSynced?: boolean;
  deckType: DeckType;
  faceUpCards: PlayingCard[];
  activeTies: ActiveTableTiesResult;
  notes: LedgerNoteEntry[];
  onSaveNotes: (next: LedgerNoteEntry[]) => void;
  onClose: () => void;
}

function buildSpreadSummary(
  faceUpCards: PlayingCard[],
  activeTies: ActiveTableTiesResult
): string {
  if (faceUpCards.length === 0) return 'Blank margin entry';
  const names = faceUpCards.map((c) => {
    const ch = getCardLore(c.id)?.character;
    const rev = c.reversed ? ' (Rev)' : '';
    return ch ? `${ch} (${c.name})${rev}` : `${c.name}${rev}`;
  });
  const tieTitles = activeTies.pairings.map((p) => p.relationship.title);
  if (tieTitles.length > 0) {
    return `${names.join(' · ')} — ${tieTitles.join(', ')}`;
  }
  return names.join(' · ');
}

export const LedgerNotesDrawer: React.FC<LedgerNotesDrawerProps> = ({
  open,
  isCloudSynced = false,
  deckType,
  faceUpCards,
  activeTies,
  notes,
  onSaveNotes,
  onClose,
}) => {
  const [draftBody, setDraftBody] = useState('');
  const [includeSpread, setIncludeSpread] = useState(true);
  const drawerRef = useRef<HTMLDivElement | null>(null);

  useDialogFocus(open, drawerRef, onClose, true);

  if (!open) return null;

  const currentSummary = buildSpreadSummary(faceUpCards, activeTies);

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draftBody.trim();
    if (!trimmed && faceUpCards.length === 0) return;

    const now = new Date();
    const createdAt = now.toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const entry: LedgerNoteEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt,
      deckLabel: DECK_LABELS[deckType],
      spreadSummary: includeSpread ? currentSummary : 'Parlor note',
      body: trimmed || 'Spread recorded without commentary.',
    };

    onSaveNotes([entry, ...notes].slice(0, 50));
    setDraftBody('');
  };

  const handleDeleteNote = (id: string) => {
    onSaveNotes(notes.filter((n) => n.id !== id));
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ledger-notes-title"
      data-testid="ledger-notes-drawer"
      className="fixed inset-0 z-50 flex justify-end bg-[#060504]/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        ref={drawerRef}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-md flex-col border-l border-[#C89B54]/30 bg-[#12100C] text-[#F5EFE2] shadow-[-24px_0_60px_rgba(0,0,0,0.75)] focus:outline-none"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[#FAF5E8]/12 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-4 w-4 text-[#D4AB60]" aria-hidden="true" />
            <div>
              <h2 id="ledger-notes-title" className="font-display text-lg font-semibold text-[#FAF5E8]">
                Parlor Ledger Notes
              </h2>
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#9F9584]">
                {isCloudSynced ? 'Synced with your Parlor Account' : 'Saved locally in this browser'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close ledger notes"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#C9C0B0] hover:bg-[#FAF5E8]/10 hover:text-[#FAF5E8] transition-colors"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Compose Form */}
        <form onSubmit={handleAddNote} className="border-b border-[#FAF5E8]/12 px-5 py-4 space-y-3">
          <div className="flex items-center justify-between gap-2 text-xs">
            <label className="inline-flex items-center gap-2 text-[#D4CBB9] cursor-pointer">
              <input
                type="checkbox"
                checked={includeSpread}
                onChange={(e) => setIncludeSpread(e.target.checked)}
                className="h-3.5 w-3.5 accent-[#C89B54]"
              />
              <span>Stamp face-up spread ({faceUpCards.length})</span>
            </label>
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#CFA962]">
              {DECK_LABELS[deckType]}
            </span>
          </div>

          {includeSpread && (
            <p className="rounded-lg border border-[#FAF5E8]/10 bg-[#191510] px-3 py-2 text-[11px] leading-relaxed text-[#C9C0B0]">
              {currentSummary}
            </p>
          )}

          <div>
            <label htmlFor="ledger-note-textarea" className="sr-only">
              Reading or story beat note
            </label>
            <textarea
              id="ledger-note-textarea"
              data-testid="ledger-note-input"
              rows={3}
              value={draftBody}
              onChange={(e) => setDraftBody(e.target.value)}
              placeholder="Record a reading, character hunch, or story beat from this hand..."
              className="w-full resize-none rounded-lg border border-[#FAF5E8]/15 bg-[#181410] px-3.5 py-2.5 text-xs sm:text-sm text-[#FAF5E8] placeholder:text-[#8E8575] focus:border-[#C89B54] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="submit"
              data-testid="ledger-note-save-btn"
              disabled={!draftBody.trim() && faceUpCards.length === 0}
              className="rr-btn-primary min-h-[36px] px-3.5 py-1.5 text-xs"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Record Entry</span>
            </button>
          </div>
        </form>

        {/* Saved Entries List */}
        <div className="scrollbar-quiet flex-1 overflow-y-auto px-5 py-4">
          {notes.length === 0 ? (
            <div className="py-10 text-center">
              <p className="font-display text-base text-[#EFE6D2]">The ledger is blank.</p>
              <p className="mt-1 text-xs leading-relaxed text-[#9F9584]">
                Deal a spread onto the baize, flip your cards, and stamp a quick note above to keep a record of readings or parlor scenes.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[#FAF5E8]/10" data-testid="ledger-notes-list">
              {notes.map((entry) => (
                <li key={entry.id} className="py-3.5 first:pt-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#CFA962] tabular-nums">
                      {entry.createdAt}
                      <span aria-hidden="true" className="mx-1.5 text-[#C89B54]/50">·</span>
                      {entry.deckLabel}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleDeleteNote(entry.id)}
                      aria-label={`Delete ledger note from ${entry.createdAt}`}
                      className="inline-flex min-h-[36px] min-w-[36px] shrink-0 items-center justify-center rounded-md text-[#9F9584] hover:bg-[#FAF5E8]/[0.06] hover:text-[#E59898] transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                  <p className="mt-1 text-[11px] text-[#B9B0A0] leading-relaxed">
                    {entry.spreadSummary}
                  </p>
                  <p className="mt-1.5 font-display text-[14.5px] leading-relaxed text-[#F5EFE2] whitespace-pre-wrap">
                    {entry.body}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
