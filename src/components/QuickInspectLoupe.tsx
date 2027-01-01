import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { BookOpen, X } from 'lucide-react';
import type { PlayingCard } from '../engine/decks';
import {
  LOUPE_CARD_BASE_HEIGHT,
  LOUPE_CARD_BASE_WIDTH,
  computeLoupeCardDimensions,
  getLoupeDismissHint,
  type LoupeDismissReason,
} from '../engine/quickInspectLoupe';
import type { QuickInspectLoupeItem } from '../hooks/useQuickInspectLoupe';
import { CardFacePlate } from './CardVisual';

export interface QuickInspectLoupeProps {
  item: QuickInspectLoupeItem | null;
  onDismiss: (reason: LoupeDismissReason) => void;
  /** Optional hook to open the full lore & Ledger Ties dossier for the inspected card. */
  onOpenFullDossier?: (card: PlayingCard) => void;
}

function readViewportSize(): { width: number; height: number } {
  if (typeof window === 'undefined') return { width: 1280, height: 800 };
  return {
    width: window.innerWidth,
    height: window.innerHeight,
  };
}

/**
 * Single shared quick-inspect loupe overlay for all live gameplay tables
 * (hand, trick showdown, turn-up, discard, drawn, and tableau cards).
 *
 * Renders the card face at its full intrinsic 176:248 aspect ratio at native
 * resolution without clipping borders or corner indices, and closes cleanly on
 * pointer release (hold), pointer leave (hover), tap-outside (pinned), or Escape.
 */
export const QuickInspectLoupe: React.FC<QuickInspectLoupeProps> = ({
  item,
  onDismiss,
  onOpenFullDossier,
}) => {
  const [viewport, setViewport] = useState(readViewportSize);
  const [entered, setEntered] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!item) {
      setEntered(false);
      return;
    }
    const syncViewport = () => setViewport(readViewportSize());
    syncViewport();
    window.addEventListener('resize', syncViewport);

    const raf = window.requestAnimationFrame(() => setEntered(true));
    return () => {
      window.removeEventListener('resize', syncViewport);
      window.cancelAnimationFrame(raf);
    };
  }, [item?.card.id, item?.mode]);

  // Focus the close button gently when opened in pinned modal mode for keyboard accessibility
  useEffect(() => {
    if (item?.mode === 'pinned') {
      const raf = window.requestAnimationFrame(() => {
        closeBtnRef.current?.focus({ preventScroll: true });
      });
      return () => window.cancelAnimationFrame(raf);
    }
  }, [item?.mode, item?.card.id]);

  if (!item || typeof document === 'undefined') return null;

  const isHover = item.mode === 'hover';
  const isPinned = item.mode === 'pinned';
  const isHold = item.mode === 'hold';

  const dims = computeLoupeCardDimensions({
    viewportWidth: viewport.width,
    viewportHeight: viewport.height,
    mode: item.mode,
  });

  const dismissHint = getLoupeDismissHint(item.mode);

  const overlay = (
    <div
      data-testid="quick-inspect-loupe"
      data-loupe-mode={item.mode}
      data-loupe-card-id={item.card.id}
      role={isPinned ? 'dialog' : 'status'}
      aria-modal={isPinned ? 'true' : undefined}
      aria-label={`Card preview: ${item.card.name}`}
      onClick={
        isPinned
          ? () => onDismiss('tap_outside')
          : undefined
      }
      onContextMenu={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onPointerDown={(e) => e.stopPropagation()}
      onPointerMove={(e) => e.stopPropagation()}
      onPointerUp={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      onTouchMove={(e) => e.stopPropagation()}
      onTouchEnd={(e) => e.stopPropagation()}
      className={`fixed inset-0 z-[75] flex flex-col items-center justify-center p-4 sm:p-6 transition-opacity duration-150 ease-out motion-reduce:transition-none ${
        isHover
          ? 'pointer-events-auto bg-[#060709]/48'
          : isHold
            ? 'pointer-events-auto select-none bg-[#060709]/68 backdrop-blur-[3px]'
            : 'bg-[#060709]/76 backdrop-blur-[4px]'
      } ${entered ? 'opacity-100' : 'opacity-0'}`}
    >
      <div
        onClick={isPinned ? (e) => e.stopPropagation() : undefined}
        className={`flex max-w-full flex-col items-center gap-3 transition-transform duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
          entered ? 'scale-100' : 'scale-[0.95]'
        } ${isPinned ? 'pointer-events-auto' : 'pointer-events-none'}`}
      >
        {/* Full Intrinsic-Aspect Card Preview Frame (zero border or index clipping) */}
        <div
          data-testid="quick-inspect-card-frame"
          className="relative shrink-0 overflow-visible rounded-[14px] ring-1 ring-[#D8B671]/55 shadow-[0_28px_72px_rgba(0,0,0,0.82),0_0_28px_rgba(200,155,84,0.18)]"
          style={{
            width: dims.width,
            height: dims.height,
            aspectRatio: `${LOUPE_CARD_BASE_WIDTH} / ${LOUPE_CARD_BASE_HEIGHT}`,
          }}
        >
          <CardFacePlate
            card={item.card}
            jumboIndex={false}
            className="h-full w-full !rounded-[13px] !shadow-none"
          />
        </div>

        {/* Clean Parlor Metadata & Dismissal Strip */}
        <div
          className="flex items-center justify-between gap-3 rounded-xl border border-[#C9D1D7]/22 bg-[#101316]/[0.96] px-3.5 py-2.5 text-[#F4F1EA] shadow-[0_14px_34px_rgba(0,0,0,0.68)]"
          style={{ minWidth: Math.min(dims.width, 280), maxWidth: 'min(92vw, 360px)' }}
        >
          <div className="min-w-0 flex-1">
            <p className="truncate font-sans text-sm font-semibold leading-tight text-[#F6F2E9]">
              {item.card.name}
            </p>
            {item.contextNote &&
            item.contextNote.trim().toLowerCase() !== item.card.name.trim().toLowerCase() ? (
              <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 font-sans text-[11px] leading-snug text-[#B8C2C8]">
                <span className="font-medium text-[#E6C580]">{item.contextNote}</span>
                <span className="text-[#8A949B]" aria-hidden="true">·</span>
                <span className="text-[#AEB8BE]">{dismissHint}</span>
              </div>
            ) : (
              <p className="mt-0.5 font-sans text-[11px] leading-snug text-[#B8C2C8]">
                {dismissHint}
              </p>
            )}
          </div>

          {isPinned && (
            <div className="flex shrink-0 items-center gap-1.5">
              {onOpenFullDossier && (
                <button
                  type="button"
                  data-testid="quick-inspect-dossier-btn"
                  onClick={() => {
                    const card = item.card;
                    onDismiss('close_button');
                    onOpenFullDossier(card);
                  }}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#C89B54]/45 bg-[#191D20] px-2.5 text-xs font-medium text-[#EFE3C6] hover:border-[#E6C580] hover:bg-[#23282C] transition-colors cursor-pointer"
                  title="Open full parlor lore & ledger"
                >
                  <BookOpen className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                  <span>Lore</span>
                </button>
              )}
              <button
                ref={closeBtnRef}
                type="button"
                data-testid="quick-inspect-close-btn"
                onClick={() => onDismiss('close_button')}
                aria-label="Close card preview"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#C9D1D7]/22 bg-[#171B1E] text-[#D7DFE4] hover:border-[#C89B54]/60 hover:bg-[#22272B] hover:text-[#FAF7F0] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C580]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(overlay, document.body);
};
