import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import {
  BookOpen,
  Check,
  CornerUpLeft,
  Eye,
  Layers,
  Palette,
  Play,
  RefreshCw,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  TABLE_THEMES,
  TABLE_THEME_LIST,
  type TableThemeId,
} from '../engine/tableThemes';
import {
  NATIVE_CONTEXT_MENU_SELECTOR,
  buildEffectiveContextMenuActions,
  computeClampedContextMenuPosition,
  shouldAllowNativeContextMenu,
  type ContextMenuActionItem,
  type ContextMenuIconId,
  type TableContextMenuPayload,
} from '../engine/tableContextMenu';

interface TableContextMenuContextValue {
  tableTheme: TableThemeId;
  onSelectTableTheme: (theme: TableThemeId) => void;
  isMenuOpen: boolean;
  openMenu: (payload: TableContextMenuPayload) => void;
  closeMenu: () => void;
  openCardContextMenu: (
    e: React.MouseEvent<HTMLElement>,
    config: Omit<TableContextMenuPayload, 'scope' | 'x' | 'y'>
  ) => void;
  openFeltContextMenu: (
    e: React.MouseEvent<HTMLElement>,
    config: Omit<TableContextMenuPayload, 'scope' | 'x' | 'y'>
  ) => void;
}

const NOOP_CONTEXT: TableContextMenuContextValue = {
  tableTheme: 'emerald',
  onSelectTableTheme: () => {},
  isMenuOpen: false,
  openMenu: () => {},
  closeMenu: () => {},
  openCardContextMenu: () => {},
  openFeltContextMenu: () => {},
};

const TableContextMenuContext = createContext<TableContextMenuContextValue>(NOOP_CONTEXT);

export function useTableContextMenu(): TableContextMenuContextValue {
  return useContext(TableContextMenuContext);
}

const PROSE_TEXT_SELECTOR = 'p, h1, h2, h3, h4, h5, h6, blockquote, li, label, code, pre';

function isTargetExcludedFromFeltMenu(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  if (target.closest(NATIVE_CONTEXT_MENU_SELECTOR)) return true;

  // Preserve the browser menu on selectable prose text nodes (e.g. lore quotes, instructions)
  const textEl = target.closest(PROSE_TEXT_SELECTOR);
  if (textEl && typeof window !== 'undefined') {
    const userSelect = window.getComputedStyle(textEl).userSelect;
    if (userSelect !== 'none') return true;
  }

  return false;
}

const MenuActionIcon: React.FC<{ icon?: ContextMenuIconId }> = ({ icon }) => {
  const cls = 'h-3.5 w-3.5 shrink-0 text-[#D8B268]';
  switch (icon) {
    case 'inspect':
      return <Eye className={cls} aria-hidden="true" />;
    case 'peek':
      return <Search className={cls} aria-hidden="true" />;
    case 'flip':
      return <RotateCcw className={cls} aria-hidden="true" />;
    case 'play':
      return <Play className={cls} aria-hidden="true" />;
    case 'return':
      return <CornerUpLeft className={cls} aria-hidden="true" />;
    case 'mark':
      return <Check className={cls} aria-hidden="true" />;
    case 'draw':
      return <Layers className={cls} aria-hidden="true" />;
    case 'discard':
      return <Trash2 className={cls} aria-hidden="true" />;
    case 'rules':
      return <BookOpen className={cls} aria-hidden="true" />;
    case 'reset':
      return <RefreshCw className={cls} aria-hidden="true" />;
    case 'palette':
      return <Palette className={cls} aria-hidden="true" />;
    default:
      return <Sparkles className={cls} aria-hidden="true" />;
  }
};

interface FloatingTableContextMenuProps {
  menu: TableContextMenuPayload;
  tableTheme: TableThemeId;
  recommendedTableTheme?: TableThemeId;
  activeDeckLabel?: string;
  onSelectTableTheme: (theme: TableThemeId) => void;
  onMatchDeckSurface?: () => void;
  onClose: () => void;
}

const FloatingTableContextMenu: React.FC<FloatingTableContextMenuProps> = ({
  menu,
  tableTheme,
  recommendedTableTheme,
  activeDeckLabel,
  onSelectTableTheme,
  onMatchDeckSurface,
  onClose,
}) => {
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [hoveredThemeId, setHoveredThemeId] = useState<TableThemeId | null>(null);
  const [position, setPosition] = useState(() =>
    computeClampedContextMenuPosition({
      pointerX: menu.x,
      pointerY: menu.y,
      menuWidth: 268,
      menuHeight: 220,
      viewportWidth: typeof window !== 'undefined' ? window.innerWidth : 1280,
      viewportHeight: typeof window !== 'undefined' ? window.innerHeight : 800,
    })
  );

  // Measure rendered menu dimensions and clamp strictly inside viewport edges
  useLayoutEffect(() => {
    const el = menuRef.current;
    if (!el || typeof window === 'undefined') return;
    const rect = el.getBoundingClientRect();
    setPosition(
      computeClampedContextMenuPosition({
        pointerX: menu.x,
        pointerY: menu.y,
        menuWidth: rect.width || 268,
        menuHeight: rect.height || 200,
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight,
      })
    );
  }, [menu]);

  // Dismiss on outside click, Escape, scroll, blur, or resize
  useEffect(() => {
    const handlePointerDown = (e: PointerEvent) => {
      if (menuRef.current && e.target instanceof Node && menuRef.current.contains(e.target)) {
        return;
      }
      onClose();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
        return;
      }

      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Home' || e.key === 'End') {
        const container = menuRef.current;
        if (!container) return;
        const buttons = Array.from(
          container.querySelectorAll<HTMLButtonElement>('button[role="menuitem"]:not([disabled])')
        );
        if (buttons.length === 0) return;
        e.preventDefault();
        const activeIdx = buttons.indexOf(document.activeElement as HTMLButtonElement);
        let nextIdx = 0;
        if (e.key === 'Home') {
          nextIdx = 0;
        } else if (e.key === 'End') {
          nextIdx = buttons.length - 1;
        } else if (e.key === 'ArrowDown') {
          nextIdx = activeIdx < 0 ? 0 : (activeIdx + 1) % buttons.length;
        } else if (e.key === 'ArrowUp') {
          nextIdx = activeIdx <= 0 ? buttons.length - 1 : activeIdx - 1;
        }
        buttons[nextIdx]?.focus();
      }
    };

    const handleScroll = () => onClose();
    const handleBlur = () => onClose();
    const handleResize = () => onClose();

    window.addEventListener('pointerdown', handlePointerDown, true);
    window.addEventListener('keydown', handleKeyDown, true);
    window.addEventListener('scroll', handleScroll, true);
    window.addEventListener('blur', handleBlur);
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('pointerdown', handlePointerDown, true);
      window.removeEventListener('keydown', handleKeyDown, true);
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('resize', handleResize);
    };
  }, [onClose]);

  const activeThemeMeta = TABLE_THEMES[hoveredThemeId ?? tableTheme] ?? TABLE_THEMES.emerald;
  const recommendedThemeMeta = recommendedTableTheme ? TABLE_THEMES[recommendedTableTheme] : null;
  const isSurfaceMatched = Boolean(recommendedTableTheme && tableTheme === recommendedTableTheme);

  const effectiveActions = useMemo(
    () =>
      buildEffectiveContextMenuActions({
        scope: menu.scope,
        actions: menu.actions,
        tableTheme,
        recommendedTableTheme,
        recommendedThemeShortName: recommendedThemeMeta?.shortName,
        onMatchDeckSurface,
      }),
    [menu.scope, menu.actions, tableTheme, recommendedTableTheme, recommendedThemeMeta?.shortName, onMatchDeckSurface]
  );

  const content = (
    <div
      ref={menuRef}
      role="menu"
      aria-label={menu.title ? `${menu.title} actions` : 'Tabletop actions'}
      data-testid="table-context-menu"
      data-context-scope={menu.scope}
      onContextMenu={(e) => {
        if (e.shiftKey) return;
        e.preventDefault();
        e.stopPropagation();
      }}
      style={{
        left: `${position.left}px`,
        top: `${position.top}px`,
      }}
      className="fixed z-[90] w-[268px] max-w-[calc(100vw-20px)] overflow-hidden rounded-xl border border-[#C89B54]/48 bg-[#120E0A]/[0.97] text-[#FAF5E8] shadow-[0_18px_46px_rgba(0,0,0,0.84),0_2px_8px_rgba(0,0,0,0.52)] ring-1 ring-inset ring-[#FAF5E8]/[0.07] backdrop-blur-md select-none"
    >
      {/* Header */}
      {(menu.title || menu.subtitle) && (
        <div className="border-b border-[#C89B54]/22 bg-[#1B1510]/80 px-3 py-2">
          {menu.title && (
            <p className="truncate font-display text-[13.5px] font-semibold leading-tight text-[#FAF5E8]">
              {menu.title}
            </p>
          )}
          {menu.subtitle && (
            <p className="mt-0.5 truncate font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#CFA962]">
              {menu.subtitle}
            </p>
          )}
        </div>
      )}

      {/* Optional Compact Inline Table Surface Swatch Row (8 optically ordered dark → light) */}
      {menu.showFeltSwatches && (
        <div className="border-b border-[#C89B54]/20 px-3 py-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="shrink-0 font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#CFA962]">
              Table Surface
            </span>
            {recommendedTableTheme && (
              isSurfaceMatched ? (
                <span
                  data-testid="context-match-deck-status"
                  title={
                    activeDeckLabel
                      ? `Matched to ${activeDeckLabel} (${recommendedThemeMeta?.label ?? ''})`
                      : 'Surface matches active deck default'
                  }
                  className="shrink-0 font-mono text-[9px] uppercase tracking-[0.12em] text-[#8A806F]"
                >
                  Matched
                </span>
              ) : (
                onMatchDeckSurface && (
                  <button
                    type="button"
                    role="menuitem"
                    data-testid="context-match-deck-btn"
                    title={
                      activeDeckLabel && recommendedThemeMeta
                        ? `Reset surface to ${activeDeckLabel} default (${recommendedThemeMeta.label})`
                        : 'Reset surface to active deck default'
                    }
                    onClick={() => {
                      onMatchDeckSurface();
                      onClose();
                    }}
                    className="shrink-0 rounded-sm px-1 -mr-1 font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#E6C580] underline decoration-[#C89B54]/50 underline-offset-[3px] transition-colors hover:text-[#FAF5E8] hover:decoration-[#E6C580] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E6C580]"
                  >
                    Match Deck
                  </button>
                )
              )
            )}
          </div>
          <div className="mt-0.5 mb-2 flex items-baseline justify-between gap-2">
            <span className="truncate font-display text-[11.5px] italic text-[#E8DEC8]">
              {activeThemeMeta.label}
            </span>
            <span className="shrink-0 font-mono text-[9px] uppercase tracking-[0.12em] text-[#9E9381]">
              {hoveredThemeId && hoveredThemeId === recommendedTableTheme
                ? 'Deck Match'
                : activeThemeMeta.materialLabel}
            </span>
          </div>
          <div className="grid grid-cols-8 place-items-center gap-1" role="group" aria-label="Table surface">
            {TABLE_THEME_LIST.map((themeOption) => {
              const isSelected = themeOption.id === tableTheme;
              const isRecommended = themeOption.id === recommendedTableTheme;
              return (
                <div key={themeOption.id} className="flex flex-col items-center">
                  <button
                    type="button"
                    role="menuitem"
                    data-testid={`context-felt-swatch-${themeOption.id}`}
                    aria-label={
                      isRecommended
                        ? `Set table surface to ${themeOption.label} (deck default)`
                        : `Set table surface to ${themeOption.label}`
                    }
                    aria-pressed={isSelected}
                    title={`${themeOption.label} (${themeOption.materialLabel})${isRecommended ? ' · Deck Match' : ''}`}
                    onMouseEnter={() => setHoveredThemeId(themeOption.id)}
                    onMouseLeave={() => setHoveredThemeId(null)}
                    onFocus={() => setHoveredThemeId(themeOption.id)}
                    onBlur={() => setHoveredThemeId(null)}
                    onClick={() => {
                      onSelectTableTheme(themeOption.id);
                      onClose();
                    }}
                    style={{ backgroundColor: themeOption.swatchHex }}
                    className={`relative flex h-6 w-6 items-center justify-center rounded-full border transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C580] focus-visible:ring-offset-1 focus-visible:ring-offset-[#120E0A] ${
                      isSelected
                        ? 'scale-110 border-[#F2D38B] ring-2 ring-[#C89B54]/70 shadow-[0_0_10px_rgba(200,155,84,0.45)]'
                        : themeOption.isLightSurface
                          ? 'border-[#2A1F14]/40 hover:scale-110 hover:border-[#E6C580]'
                          : 'border-[#FAF5E8]/30 hover:scale-110 hover:border-[#E6C580]'
                    }`}
                  >
                    {isSelected && (
                      <Check
                        className={`h-3 w-3 ${
                          themeOption.isLightSurface
                            ? 'text-[#1E160E] drop-shadow-[0_1px_1px_rgba(255,255,255,0.45)]'
                            : 'text-[#FAF5E8] drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]'
                        }`}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                  <span className="mt-1 flex h-1.5 items-center justify-center" aria-hidden="true">
                    {isRecommended && (
                      <span
                        data-testid="context-swatch-recommended-dot"
                        className="h-1 w-1 rounded-full bg-[#D8B268] shadow-[0_0_4px_rgba(216,178,104,0.7)]"
                      />
                    )}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Action Rows */}
      {effectiveActions.length > 0 && (
        <div className="p-1.5">
          {effectiveActions.map((item: ContextMenuActionItem, idx: number) => (
            <React.Fragment key={item.id}>
              {item.separatorBefore && idx > 0 && (
                <div
                  role="separator"
                  className="my-1 border-t border-[#C89B54]/18"
                />
              )}
              <button
                type="button"
                role="menuitem"
                data-testid={`context-menu-action-${item.id}`}
                disabled={item.disabled}
                onClick={() => {
                  if (item.disabled) return;
                  onClose();
                  item.onSelect();
                }}
                className="flex w-full items-center justify-between gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-[12.5px] font-medium text-[#EFE6D2] transition-colors hover:bg-[#C89B54]/20 hover:text-[#FAF7F0] focus-visible:bg-[#C89B54]/22 focus-visible:text-[#FAF7F0] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-[#EFE6D2]"
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <MenuActionIcon icon={item.icon} />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.hint && (
                  <span className="shrink-0 font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#A89E8E]">
                    {item.hint}
                  </span>
                )}
              </button>
            </React.Fragment>
          ))}
        </div>
      )}
    </div>
  );

  if (typeof document === 'undefined') return null;
  return createPortal(content, document.body);
};

export interface TableContextMenuProviderProps {
  tableTheme: TableThemeId;
  recommendedTableTheme?: TableThemeId;
  activeDeckLabel?: string;
  onSelectTableTheme: (theme: TableThemeId) => void;
  onMatchDeckSurface?: () => void;
  children: React.ReactNode;
}

export const TableContextMenuProvider: React.FC<TableContextMenuProviderProps> = ({
  tableTheme,
  recommendedTableTheme,
  activeDeckLabel,
  onSelectTableTheme,
  onMatchDeckSurface,
  children,
}) => {
  const [menu, setMenu] = useState<TableContextMenuPayload | null>(null);

  const closeMenu = useCallback(() => {
    setMenu(null);
  }, []);

  const openMenu = useCallback((payload: TableContextMenuPayload) => {
    setMenu(payload);
  }, []);

  const openCardContextMenu = useCallback(
    (
      e: React.MouseEvent<HTMLElement>,
      config: Omit<TableContextMenuPayload, 'scope' | 'x' | 'y'>
    ) => {
      if (e.shiftKey) return;
      if (typeof document !== 'undefined' && document.querySelector('[data-testid="quick-inspect-loupe"]')) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      setMenu({
        ...config,
        scope: 'card',
        x: e.clientX,
        y: e.clientY,
      });
    },
    []
  );

  const openFeltContextMenu = useCallback(
    (
      e: React.MouseEvent<HTMLElement>,
      config: Omit<TableContextMenuPayload, 'scope' | 'x' | 'y'>
    ) => {
      const hasSelection =
        typeof window !== 'undefined' && Boolean(window.getSelection()?.toString().trim());
      const excluded = isTargetExcludedFromFeltMenu(e.target);

      if (
        shouldAllowNativeContextMenu({
          shiftKey: e.shiftKey,
          isExcludedTarget: excluded,
          hasTextSelection: hasSelection,
        })
      ) {
        return;
      }

      e.preventDefault();
      e.stopPropagation();
      setMenu({
        ...config,
        scope: 'felt',
        showFeltSwatches: config.showFeltSwatches ?? true,
        x: e.clientX,
        y: e.clientY,
      });
    },
    []
  );

  const value = useMemo<TableContextMenuContextValue>(
    () => ({
      tableTheme,
      onSelectTableTheme,
      isMenuOpen: Boolean(menu),
      openMenu,
      closeMenu,
      openCardContextMenu,
      openFeltContextMenu,
    }),
    [tableTheme, onSelectTableTheme, menu, openMenu, closeMenu, openCardContextMenu, openFeltContextMenu]
  );

  return (
    <TableContextMenuContext.Provider value={value}>
      {children}
      {menu && (
        <FloatingTableContextMenu
          menu={menu}
          tableTheme={tableTheme}
          recommendedTableTheme={recommendedTableTheme}
          activeDeckLabel={activeDeckLabel}
          onSelectTableTheme={onSelectTableTheme}
          onMatchDeckSurface={onMatchDeckSurface}
          onClose={closeMenu}
        />
      )}
    </TableContextMenuContext.Provider>
  );
};
