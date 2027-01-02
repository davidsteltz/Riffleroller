import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  Minimize2,
  RotateCcw,
  RotateCw,
  X,
} from 'lucide-react';
import { getDeckDefinition, isTarotDeck, type DeckType } from '../engine/decks';
import { getCardFormat } from '../engine/cardFormat';
import {
  CARD_BACKS,
  DECK_DEFAULT_CARD_BACKS,
  PREVIEW_CARD_BACK_LIST,
  STANDARD_CARD_BACK_LIST,
  type CardBackConfig,
  type CardBackId,
} from '../engine/cardBacks';
import {
  buildCanonicalFolioItems,
  formatFolioAnnouncement,
  getFolioGroupChips,
  type FolioItem,
} from '../engine/folioOrder';
import { soundEngine } from '../engine/soundEngine';
import { hapticsEngine } from '../engine/hapticsEngine';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { useDialogFocus } from '../hooks/useDialogFocus';
import { useSwipeDownToClose } from '../hooks/useSwipeDownToClose';
import { CardBackArt, CardFacePlate } from './CardVisual';
import { LoupePanZoomStage } from './LoupePanZoomStage';
import { getCardLore } from '../data/lore';
import { getRelationshipsForCard } from '../data/relationships';
import {
  computeGalleryLightboxFrame,
  resolveGalleryLightboxViewportClass,
  type GalleryLightboxFrame,
} from '../engine/galleryInspection';
import { TABLE_THEMES, type TableThemeId } from '../engine/tableThemes';
import { DeckBackShortName, DeckPersonaName } from './DeckTitle';

interface DeckExamineFolioProps {
  isActive: boolean;
  deckType: DeckType;
  tableTheme: TableThemeId;
  onSwitchToShuffle?: () => void;
}

/**
 * Renders a Folio card plate (face + paired back) at exact native 176×248 proportion
 * with solid, opaque cardstock outer borders and zero frosted/translucent edges.
 */
const FolioScaledCard: React.FC<{
  item: FolioItem;
  deckType: DeckType;
  backId: CardBackId;
  flipped: boolean;
  rotated180: boolean;
  reducedMotion: boolean;
  mode: 'stack' | 'loupe';
  frameOverride?: GalleryLightboxFrame;
}> = ({ item, deckType, backId, flipped, rotated180, reducedMotion, mode, frameOverride }) => {
  const isBackSpecimen = item.kind === 'back';
  const showBack = isBackSpecimen || flipped;
  const isTarot = isTarotDeck(deckType);
  const fmt = getCardFormat(deckType);
  const baseWidth = fmt.baseWidth;
  const baseHeight = fmt.baseHeight;
  const useDynamicFrame = mode === 'loupe' && Boolean(frameOverride);

  const outerSizeClass = useDynamicFrame
    ? ''
    : isTarot
      ? mode === 'loupe'
        ? 'w-[229px] h-[395px] sm:w-[275px] sm:h-[474px] lg:w-[299px] lg:h-[517px]'
        : 'w-[201px] h-[347px] sm:w-[229px] sm:h-[395px] lg:w-[246px] lg:h-[426px]'
      : mode === 'loupe'
        ? 'w-[243px] h-[342px] sm:w-[308px] sm:h-[434px] lg:w-[334px] lg:h-[471px]'
        : 'w-[218px] h-[307px] sm:w-[254px] sm:h-[357px] lg:w-[271px] lg:h-[382px]';

  const innerScaleClass = useDynamicFrame
    ? ''
    : isTarot
      ? mode === 'loupe'
        ? 'scale-[1.30] sm:scale-[1.56] lg:scale-[1.70]'
        : 'scale-[1.14] sm:scale-[1.30] lg:scale-[1.40]'
      : mode === 'loupe'
        ? 'scale-[1.38] sm:scale-[1.75] lg:scale-[1.90]'
        : 'scale-[1.24] sm:scale-[1.44] lg:scale-[1.54]';

  const backConfig = CARD_BACKS[backId] ?? CARD_BACKS.standard;

  const cardShadowClass =
    mode === 'loupe'
      ? ''
      : 'shadow-[0_18px_42px_rgba(0,0,0,0.68),0_2px_6px_rgba(0,0,0,0.38)]';

  return (
    <div
      className={`relative shrink-0 ${outerSizeClass} ${
        mode === 'loupe' ? 'pointer-events-none select-none' : ''
      } transition-transform ${
        reducedMotion ? 'duration-0' : 'duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]'
      }`}
      style={{
        ...(useDynamicFrame && frameOverride
          ? { width: frameOverride.width, height: frameOverride.height }
          : undefined),
        transform: rotated180 ? 'rotate(180deg)' : 'rotate(0deg)',
      }}
    >
      <div
        style={{
          width: baseWidth,
          height: baseHeight,
          ...(useDynamicFrame && frameOverride
            ? { transform: `scale(${frameOverride.scale})` }
            : undefined),
        }}
        className={`perspective-1200 origin-top-left ${innerScaleClass}`}
      >
        {isBackSpecimen ? (
          <div className={`h-full w-full rounded-[12px] overflow-hidden bg-transparent ${cardShadowClass}`}>
            <CardBackArt
              deckType={deckType}
              backId={backId}
              ignorePreference
              className="h-full w-full"
              alt={`${backConfig.label} card back`}
            />
          </div>
        ) : reducedMotion ? (
          <div className={`relative h-full w-full rounded-[12px] overflow-hidden bg-transparent ${cardShadowClass}`}>
            <div
              className={`absolute inset-0 transition-opacity duration-150 ${
                showBack ? 'opacity-0 pointer-events-none' : 'opacity-100'
              }`}
              aria-hidden={showBack}
            >
              {item.card && <CardFacePlate card={item.card} className="h-full w-full" />}
            </div>
            <div
              className={`absolute inset-0 transition-opacity duration-150 ${
                showBack ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
              aria-hidden={!showBack}
            >
              <CardBackArt
                deckType={deckType}
                backId={backId}
                ignorePreference
                className="h-full w-full"
                alt={`${backConfig.label} card back`}
              />
            </div>
          </div>
        ) : (
          <div
            className={`preserve-3d relative h-full w-full transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              showBack ? 'rotate-y-180' : ''
            }`}
          >
            <div className={`backface-hidden absolute inset-0 rounded-[12px] overflow-hidden bg-transparent ${cardShadowClass}`}>
              {item.card && <CardFacePlate card={item.card} className="h-full w-full" />}
            </div>
            <div className={`backface-hidden rotate-y-180 absolute inset-0 rounded-[12px] overflow-hidden bg-transparent ${cardShadowClass}`}>
              <CardBackArt
                deckType={deckType}
                backId={backId}
                ignorePreference
                className="h-full w-full"
                alt={`${backConfig.label} card back`}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const DeckExamineFolio: React.FC<DeckExamineFolioProps> = ({
  isActive,
  deckType,
  tableTheme,
}) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const deckDef = getDeckDefinition(deckType);
  const themeConfig = TABLE_THEMES[tableTheme];
  const defaultBackId: CardBackId = DECK_DEFAULT_CARD_BACKS[deckType] ?? 'standard';

  const [selectedBackId, setSelectedBackId] = useState<CardBackId>(defaultBackId);
  const [backSwitcherOpen, setBackSwitcherOpen] = useState(false);
  const [loupeBackSwitcherOpen, setLoupeBackSwitcherOpen] = useState(false);
  const backSwitcherRef = useRef<HTMLDivElement | null>(null);
  const loupeBackSwitcherRef = useRef<HTMLDivElement | null>(null);
  const loupeDialogRef = useRef<HTMLDivElement | null>(null);
  const loupeScrollRef = useRef<HTMLDivElement | null>(null);
  const loupeBackdropRef = useRef<HTMLDivElement | null>(null);
  const loupeZoomRef = useRef<number>(1.0);
  const [loupeViewport, setLoupeViewport] = useState<{ width: number; height: number }>(() =>
    typeof window !== 'undefined'
      ? { width: window.innerWidth, height: window.innerHeight }
      : { width: 1280, height: 800 }
  );
  const handleLoupeZoomChange = useCallback((nextZoom: number) => {
    loupeZoomRef.current = nextZoom;
  }, []);

  useEffect(() => {
    setSelectedBackId(defaultBackId);
  }, [defaultBackId]);

  const activeBackConfig = CARD_BACKS[selectedBackId] ?? CARD_BACKS.standard;

  const items = useMemo(
    () => buildCanonicalFolioItems(deckType, activeBackConfig),
    [deckType, activeBackConfig]
  );

  const groupChips = useMemo(() => getFolioGroupChips(items), [items]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isRotated180, setIsRotated180] = useState(false);
  const [isLoupeOpen, setIsLoupeOpen] = useState(false);
  const [stepPulseDir, setStepPulseDir] = useState<-1 | 0 | 1>(0);

  // Pointer drag state for tactile thumb-flipping
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const pointerStartRef = useRef<{ x: number; y: number; time: number; id: number } | null>(null);
  const lastWheelTimeRef = useRef(0);
  const pulseTimerRef = useRef<number | null>(null);

  // Plain-English ARIA live announcements (zero Unicode Braille)
  const [announcement, setAnnouncement] = useState('');
  const liveRegionId = useId();

  // Reset position & announcement when switching decks
  useEffect(() => {
    setCurrentIndex(0);
    setIsFlipped(false);
    setIsRotated180(false);
    setIsLoupeOpen(false);
    setBackSwitcherOpen(false);
    setLoupeBackSwitcherOpen(false);
    const nextDeckDef = getDeckDefinition(deckType);
    const nextBack = CARD_BACKS[DECK_DEFAULT_CARD_BACKS[deckType] ?? 'standard'] ?? CARD_BACKS.standard;
    const nextItems = buildCanonicalFolioItems(deckType, nextBack);
    setAnnouncement(
      `${nextDeckDef.ariaLabel} folio loaded. Plate 1 of ${nextItems.length}: ${nextItems[0]?.title ?? nextBack.label}.`
    );
  }, [deckType]);

  // Cleanup step animation timer
  useEffect(() => {
    return () => {
      if (pulseTimerRef.current !== null) {
        window.clearTimeout(pulseTimerRef.current);
      }
    };
  }, []);

  // Close popovers on outside click
  useEffect(() => {
    if (!backSwitcherOpen && !loupeBackSwitcherOpen) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        backSwitcherOpen &&
        backSwitcherRef.current &&
        !backSwitcherRef.current.contains(e.target as Node)
      ) {
        setBackSwitcherOpen(false);
      }
      if (
        loupeBackSwitcherOpen &&
        loupeBackSwitcherRef.current &&
        !loupeBackSwitcherRef.current.contains(e.target as Node)
      ) {
        setLoupeBackSwitcherOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [backSwitcherOpen, loupeBackSwitcherOpen]);

  // Lock body scroll & manage dialog focus when Loupe is open
  const closeLoupe = useCallback(() => {
    setIsLoupeOpen(false);
    setLoupeBackSwitcherOpen(false);
    soundEngine.playCardSlide(0, 0.45);
  }, []);

  useDialogFocus(isLoupeOpen, loupeDialogRef, closeLoupe, true);
  useSwipeDownToClose({
    isOpen: isLoupeOpen,
    dialogRef: loupeDialogRef,
    scrollContainerRef: loupeScrollRef,
    backdropRef: loupeBackdropRef,
    zoomRef: loupeZoomRef,
    reducedMotion: prefersReducedMotion,
    onClose: closeLoupe,
  });

  useEffect(() => {
    if (!isLoupeOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const syncViewport = () => {
      setLoupeViewport((prev) =>
        prev.width === window.innerWidth && prev.height === window.innerHeight
          ? prev
          : { width: window.innerWidth, height: window.innerHeight }
      );
    };
    syncViewport();

    window.addEventListener('resize', syncViewport);
    window.addEventListener('orientationchange', syncViewport);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('resize', syncViewport);
      window.removeEventListener('orientationchange', syncViewport);
    };
  }, [isLoupeOpen]);

  const loupeIsTarot78 = isTarotDeck(deckType);
  // FolioScaledCard always renders inside fmt.baseWidth × fmt.baseHeight (176×248 or 176×304),
  // so pass isBack: false to preserve exact aspect ratio with zero edge clipping.
  const loupeFrame = useMemo(
    () =>
      computeGalleryLightboxFrame({
        viewportWidth: loupeViewport.width,
        viewportHeight: loupeViewport.height,
        isBack: false,
        isTarot78: loupeIsTarot78,
      }),
    [loupeViewport.width, loupeViewport.height, loupeIsTarot78]
  );
  const loupeViewportClass = resolveGalleryLightboxViewportClass({
    isBack: false,
    isTarot78: loupeIsTarot78,
  });

  const safeIndex = Math.max(0, Math.min(items.length - 1, currentIndex));
  const currentItem = items[safeIndex] ?? items[0];
  const prevFolioItem = safeIndex > 0 ? items[safeIndex - 1] : null;
  const nextFolioItem = safeIndex < items.length - 1 ? items[safeIndex + 1] : null;
  const activeGroup = currentItem?.group ?? 'back';

  const triggerStepPulse = useCallback(
    (dir: -1 | 1) => {
      if (prefersReducedMotion) return;
      setStepPulseDir(dir);
      if (pulseTimerRef.current !== null) {
        window.clearTimeout(pulseTimerRef.current);
      }
      pulseTimerRef.current = window.setTimeout(() => {
        setStepPulseDir(0);
        pulseTimerRef.current = null;
      }, 170);
    },
    [prefersReducedMotion]
  );

  const stepIndex = useCallback(
    (delta: number, silentFeedback = false) => {
      if (items.length === 0) return;
      setCurrentIndex((prev) => {
        const next = Math.max(0, Math.min(items.length - 1, prev + delta));
        if (next !== prev) {
          const side = next % 2 === 0 ? 'left' : 'right';
          if (!silentFeedback) {
            soundEngine.playRiffleTick(side, next / Math.max(1, items.length - 1));
            hapticsEngine.pulseCardLeaf(side);
          }
          triggerStepPulse(delta > 0 ? 1 : -1);
          setAnnouncement(formatFolioAnnouncement(next, items));
          setIsFlipped(false);
          setIsRotated180(false);
        }
        return next;
      });
    },
    [items, triggerStepPulse]
  );

  const jumpToIndex = useCallback(
    (index: number) => {
      const targetIdx = Math.max(0, Math.min(items.length - 1, index));
      setCurrentIndex(targetIdx);
      setIsFlipped(false);
      setIsRotated180(false);
      soundEngine.playCardSlide(0, 0.58);
      hapticsEngine.pulseCardTap();
      setAnnouncement(formatFolioAnnouncement(targetIdx, items));
    },
    [items]
  );

  const toggleFlip = useCallback(() => {
    if (currentItem?.kind === 'back') return;
    setIsFlipped((prev) => {
      const next = !prev;
      soundEngine.playCardFlip(0, 0.72);
      hapticsEngine.pulseCardTap();
      setAnnouncement(
        formatFolioAnnouncement(safeIndex, items, {
          flipped: next,
          rotated180: isRotated180,
          backLabel: activeBackConfig.label,
        })
      );
      return next;
    });
  }, [activeBackConfig.label, currentItem?.kind, isRotated180, items, safeIndex]);

  const toggleRotate = useCallback(() => {
    setIsRotated180((prev) => {
      const next = !prev;
      soundEngine.playCardSlide(0, 0.5);
      hapticsEngine.pulseCardTap();
      setAnnouncement(
        formatFolioAnnouncement(safeIndex, items, {
          flipped: isFlipped,
          rotated180: next,
          backLabel: activeBackConfig.label,
        })
      );
      return next;
    });
  }, [activeBackConfig.label, isFlipped, items, safeIndex]);

  const handleSelectBackPlate = useCallback(
    (back: CardBackConfig) => {
      setSelectedBackId(back.id);
      setBackSwitcherOpen(false);
      setLoupeBackSwitcherOpen(false);
      soundEngine.playCardSlide(0, 0.5);
      hapticsEngine.pulseCardTap();
      setAnnouncement(`Paired back plate changed to ${back.label}.`);
    },
    []
  );

  // Full keyboard navigation (active view only)
  useEffect(() => {
    if (!isActive) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }

      // If another unrelated dialog (not our loupe) is open, stand down
      const openDialog = document.querySelector('[role="dialog"]');
      if (openDialog && !isLoupeOpen) return;

      const targetIsButton = e.target instanceof HTMLButtonElement;

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepIndex(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepIndex(1);
      } else if ((e.key === ' ' || e.key === 'Enter') && !targetIsButton) {
        e.preventDefault();
        toggleFlip();
      } else if ((e.key === 'r' || e.key === 'R') && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        toggleRotate();
      } else if (e.key === 'Escape') {
        if (backSwitcherOpen || loupeBackSwitcherOpen) {
          e.preventDefault();
          setBackSwitcherOpen(false);
          setLoupeBackSwitcherOpen(false);
        } else if (isLoupeOpen) {
          e.preventDefault();
          closeLoupe();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isActive,
    isLoupeOpen,
    backSwitcherOpen,
    loupeBackSwitcherOpen,
    stepIndex,
    toggleFlip,
    toggleRotate,
    closeLoupe,
  ]);

  // Tactile pointer drag / swipe / tap-for-loupe handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    pointerStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      time: Date.now(),
      id: e.pointerId,
    };
    setIsDragging(true);
    setDragX(0);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !pointerStartRef.current) return;
    const dx = e.clientX - pointerStartRef.current.x;
    setDragX(dx);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !pointerStartRef.current) return;
    const dx = e.clientX - pointerStartRef.current.x;
    const dy = e.clientY - pointerStartRef.current.y;
    const elapsed = Date.now() - pointerStartRef.current.time;
    setIsDragging(false);
    setDragX(0);
    pointerStartRef.current = null;

    try {
      e.currentTarget.releasePointerCapture?.(e.pointerId);
    } catch {
      // Ignore pointer capture release errors
    }

    // Short stationary tap/click opens Loupe view
    if (Math.abs(dx) < 10 && Math.abs(dy) < 10 && elapsed < 380) {
      setIsLoupeOpen(true);
      soundEngine.playCardSlide(0, 0.56);
      hapticsEngine.pulseCardTap();
      return;
    }

    // Horizontal swipe rifles through the stack
    if (Math.abs(dx) > 36) {
      stepIndex(dx < 0 ? 1 : -1);
    }
  };

  const handlePointerCancel = () => {
    setIsDragging(false);
    setDragX(0);
    pointerStartRef.current = null;
  };

  // Scroll wheel riffling
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const now = Date.now();
    if (now - lastWheelTimeRef.current < 130) return;
    const primaryDelta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(primaryDelta) > 12) {
      lastWheelTimeRef.current = now;
      stepIndex(primaryDelta > 0 ? 1 : -1);
    }
  };

  const cardLore = useMemo(() => {
    if (!currentItem?.card) return undefined;
    return getCardLore(currentItem.card.id);
  }, [currentItem?.card]);

  const cardTies = useMemo(() => {
    if (!currentItem?.card) return [];
    return getRelationshipsForCard(currentItem.card.id);
  }, [currentItem?.card]);

  // Tactile tilt & spring impulse
  const dragTiltDeg = Math.max(-11, Math.min(11, dragX * 0.055));
  const dragLiftY = Math.min(10, Math.abs(dragX) * 0.04);
  const pulseOffsetX = stepPulseDir * -10;
  const pulseTiltDeg = stepPulseDir * -1.8;

  const isUsingAlternateBack = selectedBackId !== defaultBackId;
  const remainingBehind = Math.max(0, items.length - 1 - safeIndex);
  const stackDepthLayers = Math.min(3, remainingBehind);

  const renderBackSwitcherPopover = (isLoupePopover: boolean) => (
    <div
      role="listbox"
      aria-label="Select paired card back plate"
      className={`absolute ${
        isLoupePopover ? 'left-1/2 -translate-x-1/2 bottom-full mb-2' : 'right-0 top-full mt-1.5'
      } z-50 max-h-[320px] w-72 overflow-y-auto rounded-xl border border-[#C89B54]/35 bg-[#12100D] p-1.5 shadow-[0_18px_42px_rgba(0,0,0,0.88)] scrollbar-quiet text-left`}
    >
      {isUsingAlternateBack && (
        <button
          type="button"
          onClick={() => handleSelectBackPlate(CARD_BACKS[defaultBackId])}
          className="mb-1.5 w-full rounded-lg border border-[#C89B54]/30 bg-[#C89B54]/12 px-2.5 py-1.5 text-left font-mono text-[10.5px] text-[#F0D18D] hover:bg-[#C89B54]/22 transition-colors"
        >
          ↺ Reset to {CARD_BACKS[defaultBackId]?.label} (Native)
        </button>
      )}
      <div className="px-2 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#C89B54]/80">
        House, Signature &amp; Alternate Plates
      </div>
      {STANDARD_CARD_BACK_LIST.map((back) => {
        const active = back.id === selectedBackId;
        return (
          <button
            key={back.id}
            type="button"
            role="option"
            aria-selected={active}
            onClick={() => handleSelectBackPlate(back)}
            className={`w-full flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-xs transition-colors ${
              active
                ? 'bg-[#C89B54]/24 text-[#FAF7F0] font-semibold'
                : 'text-[#D0C6B4] hover:bg-[#FAF7F0]/8 hover:text-[#FAF7F0]'
            }`}
          >
            <span className="flex items-center gap-2 min-w-0">
              <span
                className="h-3 w-3 rounded-full border border-white/25 shrink-0"
                style={{ backgroundColor: back.swatchHex }}
                aria-hidden="true"
              />
              <span className="min-w-0 truncate text-[11.5px]">
                {back.label}
                <span className="ml-1.5 text-[10px] text-[#A89F91] font-normal">
                  · <DeckPersonaName deck={back.deckOrigin} />
                </span>
              </span>
            </span>
            <span className="font-mono text-[9px] uppercase tracking-wider text-[#A89F91] shrink-0">
              {back.tier === 'House Edition'
                ? 'House'
                : back.tier === 'Signature Edition'
                  ? 'Signature'
                  : 'Alternate'}
            </span>
          </button>
        );
      })}
      {PREVIEW_CARD_BACK_LIST.length > 0 && (
        <>
          <div className="mt-1.5 border-t border-[#FAF7F0]/10 px-2 pb-1 pt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#A89F91]">
            In-Press Signature Plates
          </div>
          {PREVIEW_CARD_BACK_LIST.map((back) => {
            const active = back.id === selectedBackId;
            return (
              <button
                key={back.id}
                type="button"
                role="option"
                aria-selected={active}
                aria-label={`${back.label} — ${getDeckDefinition(back.deckOrigin).ariaLabel}`}
                onClick={() => handleSelectBackPlate(back)}
                className={`w-full flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-xs transition-colors ${
                  active
                    ? 'bg-[#C89B54]/24 text-[#FAF7F0] font-semibold'
                    : 'text-[#C4BAA8] hover:bg-[#FAF7F0]/8 hover:text-[#FAF7F0]'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span
                    className="h-3 w-3 rounded-full border border-white/25 shrink-0"
                    style={{ backgroundColor: back.swatchHex }}
                    aria-hidden="true"
                  />
                  <span className="min-w-0 truncate text-[11.5px]">
                    {back.label}
                    <span className="ml-1.5 text-[10px] text-[#A89F91] font-normal">
                      · <DeckPersonaName deck={back.deckOrigin} />
                    </span>
                  </span>
                </span>
                <span className="font-mono text-[9px] uppercase tracking-wider text-[#9A9080] shrink-0">
                  Preview
                </span>
              </button>
            );
          })}
        </>
      )}
    </div>
  );

  return (
    <div
      data-testid="deck-examine-folio"
      className="relative flex flex-col items-center w-full select-none text-[#FAF7F0]"
    >
      {/* Polite screen-reader / refreshable Braille live region (plain text only, zero Unicode Braille) */}
      {isActive && (
        <div id={liveRegionId} className="sr-only" aria-live="polite" aria-atomic="true">
          {announcement}
        </div>
      )}

      {/* Top Folio Controls Bar: Deck Identity, Group Jump Chips & Live Back Plate Switcher */}
      <div className="w-full flex flex-col gap-3 pb-3.5 border-b border-[#FAF7F0]/12 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-baseline justify-center lg:justify-start gap-x-2.5 gap-y-1">
          <h1 className="font-display optical-align text-xl sm:text-2xl font-semibold text-[#FAF7F0]">
            <DeckPersonaName deck={deckDef} />
          </h1>
          <span aria-hidden="true" className="text-[#C89B54]/50">·</span>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#E6BE72]">
            {deckDef.contextSubtitle}
          </span>
          <span aria-hidden="true" className="text-[#C89B54]/50">·</span>
          <span className="font-mono text-[11px] text-[#D8CEBC]">Folio View</span>
        </div>

        <div className="flex flex-wrap items-center justify-center lg:justify-end gap-2">
          {/* Compact Group Jump Chips */}
          <div
            role="tablist"
            aria-label="Jump to deck section"
            className="rr-seg flex-wrap gap-0.5"
            style={{ backgroundColor: themeConfig.controlTrayBg }}
          >
            {groupChips.map((chip) => {
              const selected = activeGroup === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  data-active={selected ? 'true' : 'false'}
                  data-testid={`folio-jump-${chip.id}`}
                  onClick={() => jumpToIndex(chip.startIndex)}
                  className="rr-seg-item px-2.5 py-1 text-[11px] font-medium shrink-0 whitespace-nowrap"
                >
                  {chip.label}
                </button>
              );
            })}
          </div>

          {/* Live Back Plate Switcher */}
          <div ref={backSwitcherRef} className="relative">
            <button
              type="button"
              data-testid="folio-back-switcher"
              aria-haspopup="listbox"
              aria-expanded={backSwitcherOpen}
              aria-label={`Paired card back: ${activeBackConfig.label}. Choose another back plate.`}
              onClick={() => setBackSwitcherOpen((o) => !o)}
              className="inline-flex min-h-[34px] items-center gap-2 rounded-lg border border-[#C89B54]/35 px-2.5 py-1 text-xs font-medium text-[#FAF7F0] hover:border-[#C89B54]/65 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54]"
              style={{ backgroundColor: themeConfig.controlTrayBg }}
            >
              <span
                className="h-2.5 w-2.5 rounded-full border border-white/30 shrink-0"
                style={{ backgroundColor: activeBackConfig.swatchHex }}
                aria-hidden="true"
              />
              <span className="text-[11px] text-[#C8BFA9] hidden sm:inline">Back:</span>
              <span className="truncate max-w-[125px] text-[11.5px]">
                {activeBackConfig.label}
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-[#E6BE72] transition-transform duration-150 ${
                  backSwitcherOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {backSwitcherOpen && renderBackSwitcherPopover(false)}
          </div>
        </div>
      </div>

      {/* Main Tactile Thumb-Flip Stage */}
      <div
        onWheel={handleWheel}
        className="w-full flex flex-col items-center justify-center pt-5 pb-2"
      >
        {/* Unobstructed Card Stage with Subtle Physical Stack Depth & Side Step Arrows */}
        <div className="relative flex items-center justify-center gap-4 sm:gap-8">
          {/* Desktop Prev Arrow */}
          <button
            type="button"
            aria-label="Previous card in stack"
            disabled={safeIndex <= 0}
            onClick={() => stepIndex(-1)}
            className="hidden sm:flex h-11 w-11 items-center justify-center rounded-full border border-[#C89B54]/30 bg-[#0E0C09]/65 text-[#E6C580] hover:border-[#C89B54]/65 hover:bg-[#C89B54]/18 disabled:opacity-25 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54]"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>

          {/* Physical Stack Container */}
          <div className="relative flex items-center justify-center touch-pan-y py-2">
            {/* Solid opaque cardstock stack depth layers underneath */}
            {Array.from({ length: stackDepthLayers }).map((_, layerIdx) => {
              const depth = stackDepthLayers - layerIdx;
              const offsetY = depth * 3.5;
              const offsetX = depth % 2 === 0 ? -depth * 1.4 : depth * 1.6;
              const rot = depth % 2 === 0 ? -1.4 * depth * 0.5 : 1.1 * depth * 0.5;
              return (
                <div
                  key={depth}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 my-2 rounded-[12px] bg-[#EFE9DA] border border-[#2B231A]/35 shadow-[0_10px_22px_rgba(0,0,0,0.45)]"
                  style={{
                    transform: prefersReducedMotion
                      ? `translateY(${offsetY}px)`
                      : `translate(${offsetX}px, ${offsetY}px) rotate(${rot}deg) scale(${1 - depth * 0.014})`,
                    opacity: Math.max(0.45, 0.92 - depth * 0.16),
                  }}
                />
              );
            })}

            {/* Interactive Active Card */}
            <div
              role="button"
              tabIndex={0}
              data-testid="folio-active-card"
              aria-label={
                currentItem.kind === 'back'
                  ? `${currentItem.title}, plate ${safeIndex + 1} of ${items.length}. Click or press Enter to inspect & zoom, or press R to rotate 180 degrees.`
                  : `${currentItem.title}, plate ${safeIndex + 1} of ${items.length}. Click to inspect & zoom, or press Space to flip.`
              }
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerCancel}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  e.stopPropagation();
                  if (currentItem.kind === 'back') {
                    setIsLoupeOpen(true);
                    soundEngine.playCardSlide(0, 0.56);
                    hapticsEngine.pulseCardTap();
                  } else {
                    toggleFlip();
                  }
                }
              }}
              style={{
                transform: prefersReducedMotion
                  ? 'none'
                  : `translate3d(${dragX * 0.68 + pulseOffsetX}px, ${-dragLiftY}px, 0) rotate(${dragTiltDeg + pulseTiltDeg}deg)`,
                cursor: isDragging ? 'grabbing' : 'pointer',
              }}
              className={`relative z-10 rounded-[12px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72] focus-visible:ring-offset-4 focus-visible:ring-offset-[#0E1B16] ${
                isDragging || prefersReducedMotion
                  ? 'transition-none'
                  : 'transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]'
              }`}
            >
              <FolioScaledCard
                item={currentItem}
                deckType={deckType}
                backId={selectedBackId}
                flipped={isFlipped}
                rotated180={isRotated180}
                reducedMotion={prefersReducedMotion}
                mode="stack"
              />
            </div>
          </div>

          {/* Desktop Next Arrow */}
          <button
            type="button"
            aria-label="Next card in stack"
            disabled={safeIndex >= items.length - 1}
            onClick={() => stepIndex(1)}
            className="hidden sm:flex h-11 w-11 items-center justify-center rounded-full border border-[#C89B54]/30 bg-[#0E0C09]/65 text-[#E6C580] hover:border-[#C89B54]/65 hover:bg-[#C89B54]/18 disabled:opacity-25 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54]"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Minimal Index Pill & Card Title Outside Card Frame (Unobstructed Artwork) */}
        <div className="mt-5 flex flex-col items-center text-center">
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
            <span
              data-testid="folio-index-pill"
              className="rounded-full border border-[#C89B54]/30 bg-[#0E0C09]/70 px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-[#E6BE72]"
            >
              {safeIndex + 1} / {items.length}
            </span>
            <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#C9C0B0]">
              {currentItem.groupLabel}
            </span>
            {isFlipped && currentItem.kind === 'card' && (
              <>
                <span aria-hidden="true" className="text-[#C89B54]/50">·</span>
                <span className="text-[11px] text-[#E6C580]">{activeBackConfig.label} Back</span>
              </>
            )}
            {isRotated180 && (
              <>
                <span aria-hidden="true" className="text-[#C89B54]/50">·</span>
                <span className="text-[11px] text-[#E6C580]">180° Inverted</span>
              </>
            )}
          </div>

          <h2
            data-testid="folio-card-title"
            className="mt-1.5 font-display text-xl sm:text-2xl font-semibold text-[#FAF7F0] tracking-tight"
          >
            {currentItem.title}
          </h2>
          <p className="mt-0.5 text-xs text-[#C9C0B0] max-w-md">
            {cardLore?.character ? `${cardLore.character} · ` : ''}
            {currentItem.subtitle}
          </p>
        </div>

        {/* Compact Action Strip */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            aria-label="Previous plate"
            disabled={safeIndex <= 0}
            onClick={() => stepIndex(-1)}
            className="sm:hidden rr-btn-secondary min-h-[38px] px-3 py-1.5 text-xs disabled:opacity-30"
          >
            <ChevronLeft className="h-4 w-4 text-[#E6C580]" aria-hidden="true" />
            <span>Prev</span>
          </button>

          {currentItem.kind === 'card' && (
            <button
              type="button"
              data-testid="folio-flip-btn"
              onClick={toggleFlip}
              className="rr-btn-secondary min-h-[38px] px-3.5 py-1.5 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
              <span>{isFlipped ? 'Show Front' : 'Flip Back'}</span>
            </button>
          )}

          <button
            type="button"
            data-testid="folio-rotate-btn"
            aria-pressed={isRotated180}
            onClick={toggleRotate}
            className={`rr-btn-secondary min-h-[38px] px-3.5 py-1.5 text-xs ${
              isRotated180 ? '!border-[#D4AB60] !bg-[#C89B54]/22 !text-[#FAF7F0]' : ''
            }`}
          >
            <RotateCw className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
            <span>Rotate 180°</span>
          </button>

          <button
            type="button"
            data-testid="folio-loupe-btn"
            onClick={() => {
              setIsLoupeOpen(true);
              soundEngine.playCardSlide(0, 0.56);
              hapticsEngine.pulseCardTap();
            }}
            className="rr-btn-primary min-h-[38px] px-4 py-1.5 text-xs"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Inspect Plate</span>
          </button>

          <button
            type="button"
            aria-label="Next plate"
            disabled={safeIndex >= items.length - 1}
            onClick={() => stepIndex(1)}
            className="sm:hidden rr-btn-secondary min-h-[38px] px-3 py-1.5 text-xs disabled:opacity-30"
          >
            <span>Next</span>
            <ChevronRight className="h-4 w-4 text-[#E6C580]" aria-hidden="true" />
          </button>
        </div>

        {/* Subtle Keyboard & Gesture Cue */}
        <p className="mt-3 text-center font-mono text-[10.5px] text-[#A8B5AD]">
          Swipe, scroll, or <span className="text-[#E6C580]">← / →</span> to riffle ·{' '}
          <span className="text-[#E6C580]">Space</span> flip ·{' '}
          <span className="text-[#E6C580]">R</span> rotate 180° · Click card to inspect
        </p>
      </div>

      {/* Full-Scale Loupe Focus Modal */}
      {isLoupeOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="folio-loupe-title"
            data-testid="folio-loupe-modal"
            className="fixed inset-0 z-50 flex items-center justify-center p-1.5 sm:p-4"
            onClick={closeLoupe}
          >
            <div
              ref={loupeBackdropRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[#060504]/88 backdrop-blur-md"
            />
            <div
              ref={loupeDialogRef}
              tabIndex={-1}
              onClick={(e) => e.stopPropagation()}
              className="relative z-10 flex max-h-[94dvh] w-full max-w-2xl flex-col items-center overflow-hidden rounded-2xl border border-[#C89B54]/42 bg-[#0E0C09] shadow-[0_32px_80px_rgba(0,0,0,0.92)] focus:outline-none will-change-transform"
            >
              <button
                type="button"
                aria-label="Close card inspector"
                onClick={closeLoupe}
                className="absolute right-2.5 top-2 z-30 flex h-10 w-10 items-center justify-center rounded-lg bg-[#0E0C09]/80 text-[#C9C0B0] backdrop-blur-sm hover:bg-[#FAF5E8]/10 hover:text-[#FAF5E8] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72] sm:right-3.5 sm:top-3.5"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>

              <div
                ref={loupeScrollRef}
                className="scrollbar-quiet flex min-h-0 w-full flex-1 flex-col items-center overflow-y-auto overflow-x-hidden px-2.5 pt-11 pb-5 sm:px-6 sm:pt-12 sm:pb-6"
              >
                {/* Full-Scale Unobstructed Card Plate with 100%–500% Pan & Zoom */}
                <div className="my-0.5 flex items-center justify-center">
                  <LoupePanZoomStage
                    resetKey={`${deckType}:${currentItem.id}`}
                    isOpen={isLoupeOpen}
                    rotated180={isRotated180}
                    reducedMotion={prefersReducedMotion}
                    viewportClassName={loupeViewportClass}
                    viewportStyle={{ width: loupeFrame.width, height: loupeFrame.height }}
                    roundedClassName="rounded-[12px]"
                    onSwipePrev={items.length > 1 ? () => stepIndex(-1, true) : undefined}
                    onSwipeNext={items.length > 1 ? () => stepIndex(1, true) : undefined}
                    canSwipePrev={safeIndex > 0}
                    canSwipeNext={safeIndex < items.length - 1}
                    onZoomChange={handleLoupeZoomChange}
                    prevSlide={
                      prevFolioItem ? (
                        <FolioScaledCard
                          item={prevFolioItem}
                          deckType={deckType}
                          backId={selectedBackId}
                          flipped={false}
                          rotated180={false}
                          reducedMotion={prefersReducedMotion}
                          mode="loupe"
                          frameOverride={loupeFrame}
                        />
                      ) : undefined
                    }
                    nextSlide={
                      nextFolioItem ? (
                        <FolioScaledCard
                          item={nextFolioItem}
                          deckType={deckType}
                          backId={selectedBackId}
                          flipped={false}
                          rotated180={false}
                          reducedMotion={prefersReducedMotion}
                          mode="loupe"
                          frameOverride={loupeFrame}
                        />
                      ) : undefined
                    }
                  >
                    <FolioScaledCard
                      item={currentItem}
                      deckType={deckType}
                      backId={selectedBackId}
                      flipped={isFlipped}
                      rotated180={false}
                      reducedMotion={prefersReducedMotion}
                      mode="loupe"
                      frameOverride={loupeFrame}
                    />
                  </LoupePanZoomStage>
                </div>

                {/* Unobtrusive Loupe Controls */}
                <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    aria-label="Previous plate"
                    disabled={safeIndex <= 0}
                    onClick={() => stepIndex(-1)}
                    className="rr-btn-secondary min-h-[38px] px-3 py-1.5 text-xs disabled:opacity-30"
                  >
                    <ChevronLeft className="h-4 w-4 text-[#E6C580]" aria-hidden="true" />
                    <span>Prev</span>
                  </button>

                  {currentItem.kind === 'card' && (
                    <button
                      type="button"
                      data-testid="loupe-flip-btn"
                      onClick={toggleFlip}
                      className="rr-btn-secondary min-h-[38px] px-3.5 py-1.5 text-xs"
                    >
                      <RotateCcw className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                      <span>{isFlipped ? 'Show Front' : 'Flip Back'}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    data-testid="loupe-rotate-btn"
                    aria-pressed={isRotated180}
                    onClick={toggleRotate}
                    className={`rr-btn-secondary min-h-[38px] px-3.5 py-1.5 text-xs ${
                      isRotated180 ? '!border-[#D4AB60] !bg-[#C89B54]/22 !text-[#FAF7F0]' : ''
                    }`}
                  >
                    <RotateCw className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                    <span>Rotate 180°</span>
                  </button>

                  {/* Live Back Switcher inside Loupe */}
                  <div ref={loupeBackSwitcherRef} className="relative">
                    <button
                      type="button"
                      aria-haspopup="listbox"
                      aria-expanded={loupeBackSwitcherOpen}
                      onClick={() => setLoupeBackSwitcherOpen((o) => !o)}
                      className="rr-btn-secondary min-h-[38px] px-3 py-1.5 text-xs"
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full border border-white/30 shrink-0"
                        style={{ backgroundColor: activeBackConfig.swatchHex }}
                        aria-hidden="true"
                      />
                      <span className="truncate max-w-[110px]">
                        <DeckBackShortName back={activeBackConfig} />
                      </span>
                      <ChevronDown className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                    </button>
                    {loupeBackSwitcherOpen && renderBackSwitcherPopover(true)}
                  </div>

                  <button
                    type="button"
                    aria-label="Next plate"
                    disabled={safeIndex >= items.length - 1}
                    onClick={() => stepIndex(1)}
                    className="rr-btn-secondary min-h-[38px] px-3 py-1.5 text-xs disabled:opacity-30"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-4 w-4 text-[#E6C580]" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={closeLoupe}
                    className="rr-btn-secondary min-h-[38px] px-3 py-1.5 text-xs"
                  >
                    <Minimize2 className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                    <span>Done</span>
                  </button>
                </div>

                {/* Loupe Metadata Header (below card + controls to match Gallery flow) */}
                <div className="mt-4 flex flex-col items-center text-center px-2">
                  <div className="flex items-center gap-2 font-mono text-[11px] text-[#E6BE72] tabular-nums">
                    <span>
                      {safeIndex + 1} / {items.length}
                    </span>
                    <span aria-hidden="true" className="text-[#C89B54]/50">·</span>
                    <span className="uppercase tracking-[0.14em]">{currentItem.groupLabel}</span>
                    {isRotated180 && (
                      <>
                        <span aria-hidden="true" className="text-[#C89B54]/50">·</span>
                        <span>180°</span>
                      </>
                    )}
                  </div>
                  <h3
                    id="folio-loupe-title"
                    className="mt-1 font-display text-2xl sm:text-[1.75rem] font-semibold text-[#FAF7F0]"
                  >
                    {currentItem.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#C4BAA8]">{currentItem.subtitle}</p>
                </div>

                <p className="mt-3 text-center font-mono text-[10px] text-[#9A9080] [@media(pointer:coarse)]:hidden">
                  Scroll, pinch, double-click, or <span className="text-[#E6C580]">+ / −</span> to zoom up to 500% · Drag to pan · <span className="text-[#E6C580]">0</span> reset · <span className="text-[#E6C580]">← / →</span> riffle · <span className="text-[#E6C580]">Space</span> flip · <span className="text-[#E6C580]">R</span> rotate
                </p>

                {/* Archival Lore & Parlor Ties */}
                {(cardLore || cardTies.length > 0) && (
                  <div className="mt-4 w-full max-w-lg border-t border-[#FAF5E8]/12 pt-4 text-left">
                    {cardLore && (
                      <div>
                        {cardLore.character && (
                          <p className="font-display text-sm font-semibold text-[#E6BE72]">
                            {cardLore.character}
                          </p>
                        )}
                        <p className="mt-1 text-xs leading-relaxed text-[#D8CEBC]">
                          {cardLore.lore}
                        </p>
                      </div>
                    )}
                    {cardTies.length > 0 && (
                      <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#A89F91]">
                          Parlor Ledger:
                        </span>
                        {cardTies.map((tie, idx) => (
                          <React.Fragment key={tie.relationship.id}>
                            {idx > 0 && (
                              <span aria-hidden="true" className="text-[#C89B54]/50">·</span>
                            )}
                            <span className="text-[#E6C580] font-medium">
                              {tie.relationship.title}
                            </span>
                          </React.Fragment>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
