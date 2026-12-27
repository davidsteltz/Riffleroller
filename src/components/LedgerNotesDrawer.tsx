import React, { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { BookOpen, Plus, Trash2, X } from 'lucide-react';
import type { DeckType, PlayingCard } from '../engine/decks';
import { TABLE_THEMES, type TableThemeId } from '../engine/tableThemes';
import { getCardLore } from '../data/lore';
import type { ActiveTableTiesResult } from '../data/relationships';
import { useDialogFocus } from '../hooks/useDialogFocus';
import { SurfaceTexture } from './SurfaceTexture';
import { RRMonogramMark } from './RRMonogramMark';
import tableFeltTexture from '../assets/images/table_baize_felt_1797437003642.webp';

const WALNUT_GRAIN_VERTICAL = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='128' height='512' viewBox='0 0 128 512'%3E%3Cfilter id='wlv' x='0' y='0' width='1' height='1'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.15 0.012' numOctaves='4' seed='19' stitchTiles='stitch'/%3E%3CfeColorMatrix type='matrix' values='0.58 0 0 0 0.18  0.34 0 0 0 0.09  0.16 0 0 0 0.04  0 0 0 1 0'/%3E%3C/filter%3E%3Crect width='128' height='512' filter='url(%23wlv)'/%3E%3C/svg%3E")`;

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
  standard: 'French · Standard 52',
  adirondack: 'Adirondack · Standard 52',
  'thousand-islands': 'Thousand Islands · Standard 52',
  tarija: 'Tarija · Standard 52',
  'la-tigra': 'La Tigra · Standard 52',
  edo: 'Edo · Standard 52',
  venetia: 'Venetia · Standard 52',
  providence: 'Providence · Standard 52',
  cimarron: 'Cimarron · Standard 52',
  masorah: 'Masorah · Standard 52',
  'observatory-52': 'Observatory · Standard 52',
  grimm: 'Grimm · Standard 52',
  wonderland: 'Wonderland · Standard 52',
  encore: 'Midnight Encore · Standard 52',
  euchre: 'Victorian · Euchre 24',
  spanish: 'Spanish · Baraja 48',
  tarot: 'Pastoral · Tarot 78',
  thoth: 'Deco · Tarot 78',
};

interface LedgerNotesDrawerProps {
  open: boolean;
  isCloudSynced?: boolean;
  tableTheme?: TableThemeId;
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
  tableTheme = 'leather',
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

  const drawerTheme = TABLE_THEMES[tableTheme] ?? TABLE_THEMES.leather;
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
      className="fixed inset-0 z-50 flex justify-end bg-black/52 backdrop-blur-[5px]"
      onClick={onClose}
    >
      {/* Handcrafted Walnut & Brass Side-Cabinet Drawer Shell */}
      <div
        ref={drawerRef}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="walnut-rail relative flex h-full w-full max-w-md flex-col overflow-hidden pl-[10px] py-[10px] sm:pl-[12px] sm:py-[12px] pr-0 text-[#F5EFE2] shadow-[-28px_0_68px_rgba(0,0,0,0.78)] focus:outline-none"
      >
        {/* Vertical Black-Walnut Grain Overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 mix-blend-soft-light opacity-85"
          style={{
            backgroundImage: WALNUT_GRAIN_VERTICAL,
            backgroundRepeat: 'repeat',
            backgroundSize: '128px 512px',
          }}
        />
        {/* Sculpted Brushed-Brass Leading Edge Rim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-[3px]"
          style={{
            background:
              'linear-gradient(180deg, #4B2B14 0%, #C89B54 22%, #F1D392 50%, #C89B54 78%, #4B2B14 100%)',
          }}
        />

        {/* Inlaid Routered Shadow Groove + Metallic Brass Inner Bezel */}
        <div className="relative z-10 ml-[2px] flex min-h-0 flex-1 flex-col rounded-l-[15px] bg-[#120804] p-[1.5px] pr-0 shadow-[0_1px_0_rgba(255,222,170,0.16),inset_2px_0_4px_rgba(0,0,0,0.85)]">
          <div
            className="flex min-h-0 flex-1 flex-col rounded-l-[14px] p-[1.25px] pr-0"
            style={{
              background:
                'linear-gradient(165deg, #E8C77F 0%, #8E6425 32%, #D4AC5F 54%, #6D4B1A 78%, #DFBA6E 100%)',
            }}
          >
            {/* Recessed Table-Matched Baize / Velvet / Leather Interior */}
            <div
              className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-l-[13px] shadow-[inset_10px_0_28px_rgba(0,0,0,0.62),inset_0_1px_0_rgba(255,244,218,0.08)]"
              style={{ backgroundColor: drawerTheme.pageBg }}
            >
              {/* Table-Matched Wool Baize / Surface Weave Layer */}
              <img
                src={tableFeltTexture}
                alt=""
                aria-hidden="true"
                decoding="async"
                referrerPolicy="no-referrer"
                className={`pointer-events-none absolute inset-0 h-full w-full object-cover scale-[1.03] transition-opacity duration-300 ${drawerTheme.feltOpacityClass}`}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-88"
                style={{ background: drawerTheme.arenaBg }}
              />
              <SurfaceTexture theme={tableTheme} variant="arena" />
              {/* Warm Overhead Parlor-Lamp Sheen */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_85%_48%_at_50%_0%,rgba(255,240,204,0.11),rgba(0,0,0,0.34)_100%)]"
              />

              {/* Header */}
              <div className="relative z-10 flex items-center justify-between gap-3 border-b border-[#C89B54]/24 bg-[#080B09]/38 px-5 py-3.5 backdrop-blur-sm">
                <div className="flex items-center gap-3 min-w-0">
                  <RRMonogramMark
                    variant="foil"
                    surface="dark"
                    className="h-7 w-7 shrink-0 drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]"
                  />
                  <div className="min-w-0">
                    <h2 id="ledger-notes-title" className="font-display optical-align text-lg font-semibold text-[#FAF7F0]">
                      Parlor Ledger Notes
                    </h2>
                    <p className="text-[11px] text-[#D6C39A] truncate">
                      {isCloudSynced ? 'Synced with your Parlor Account' : 'Saved locally in this browser'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close ledger notes"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#C9C0B0] hover:bg-[#FAF5E8]/10 hover:text-[#FAF5E8] transition-colors"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Compose Blotter Folio */}
              <form
                onSubmit={handleAddNote}
                className="relative z-10 border-b border-[#C89B54]/22 bg-[#090806]/28 px-5 py-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <label className="inline-flex items-center gap-2 text-[#E5DEC9] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeSpread}
                      onChange={(e) => setIncludeSpread(e.target.checked)}
                      className="h-3.5 w-3.5 accent-[#C89B54]"
                    />
                    <span>Stamp face-up spread ({faceUpCards.length})</span>
                  </label>
                  <span className="font-mono text-[10px] tracking-[0.12em] text-[#E6C580] tabular-nums">
                    {DECK_LABELS[deckType]}
                  </span>
                </div>

                {includeSpread && (
                  <p className="rounded-lg border border-[#C89B54]/24 bg-[#0B0A08]/48 px-3 py-2 text-[11px] leading-relaxed text-[#DFD5C0] shadow-[inset_0_1px_6px_rgba(0,0,0,0.35)]">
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
                    className="w-full resize-none rounded-lg border border-[#C89B54]/30 bg-[#F7F1E2] px-3.5 py-2.5 font-display text-[13.5px] leading-relaxed text-[#1F1811] placeholder:text-[#7A6B56] shadow-[inset_0_2px_6px_rgba(32,20,8,0.16)] focus:border-[#D8B268] focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[#C8BEAC] tabular-nums">
                    {notes.length} {notes.length === 1 ? 'entry' : 'entries'} bound
                  </span>
                  <button
                    type="submit"
                    data-testid="ledger-note-save-btn"
                    disabled={!draftBody.trim() && faceUpCards.length === 0}
                    className="rr-btn-primary min-h-[38px] px-4 py-1.5 text-xs whitespace-nowrap shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Record Entry</span>
                  </button>
                </div>
              </form>

              {/* Saved Entries Leaf (Warm Cotton-Rag Folio seated on Recessed Felt) */}
              <div className="scrollbar-quiet overscroll-contain relative z-10 flex-1 overflow-y-auto px-4 py-4 sm:px-5">
                {notes.length === 0 ? (
                  <div
                    style={{
                      background:
                        'radial-gradient(circle at 50% 30%, #F8F3E7 0%, #F1E9D6 72%, #E8DEC5 100%)',
                    }}
                    className="relative rounded-xl border border-[#C89B54]/50 px-5 py-8 text-center text-[#1E1711] shadow-[0_14px_32px_rgba(0,0,0,0.42)]"
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-[6px] rounded-[7px] border border-[#8A682D]/30"
                    />
                    <p className="relative font-display text-base font-semibold text-[#1A130D]">
                      The ledger is blank.
                    </p>
                    <p className="relative mt-1.5 text-xs leading-relaxed text-[#5B4936]">
                      Deal a spread onto the baize, flip your cards, and stamp a quick note above to keep a record of readings or parlor scenes.
                    </p>
                  </div>
                ) : (
                  <div
                    style={{
                      background:
                        'radial-gradient(circle at 50% 20%, #F8F3E7 0%, #F2EBDA 68%, #E9DFC8 100%)',
                    }}
                    className="relative rounded-xl border border-[#C89B54]/55 px-4 py-3.5 text-[#1E1711] shadow-[0_16px_36px_rgba(0,0,0,0.44)]"
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-[6px] rounded-[7px] border border-[#8A682D]/28"
                    />
                    <ul
                      className="relative divide-y divide-[#8A682D]/25"
                      data-testid="ledger-notes-list"
                    >
                      {notes.map((entry) => (
                        <li key={entry.id} className="py-3.5 first:pt-1 last:pb-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-mono text-[10px] tracking-[0.12em] text-[#7A5B24] tabular-nums">
                              {entry.createdAt}
                              <span aria-hidden="true" className="mx-1.5 text-[#8A682D]/50">·</span>
                              {entry.deckLabel}
                            </p>
                            <button
                              type="button"
                              onClick={() => handleDeleteNote(entry.id)}
                              aria-label={`Delete ledger note from ${entry.createdAt}`}
                              className="inline-flex min-h-[34px] min-w-[34px] shrink-0 items-center justify-center rounded-md text-[#7B674E] hover:bg-[#7E2B2A]/10 hover:text-[#7E2B2A] transition-colors"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                          <p className="mt-0.5 text-[11px] leading-relaxed text-[#5F4D39]">
                            {entry.spreadSummary}
                          </p>
                          <p className="mt-1.5 font-display text-[14.5px] leading-relaxed text-[#1E1711] whitespace-pre-wrap">
                            {entry.body}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>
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
