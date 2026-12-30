import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  Download,
  HardDrive,
  RefreshCw,
  Trash2,
  WifiOff,
  X,
} from 'lucide-react';
import { getDeckDefinition, type DeckType } from '../engine/decks';
import { useOfflineParlor } from '../engine/offlineParlor';
import {
  OFFLINE_RELEASED_DECKS,
  areAllReleasedDecksSelected,
  buildOfflineDownloadPlan,
  countDeckTierAssets,
  estimateDeckBundleBytes,
  formatStorageBytes,
  hasPendingScopeChanges,
  type OfflineResolutionTier,
} from '../engine/offlineParlorModel';

export const OfflineParlorPanel: React.FC = () => {
  const {
    prefs,
    manifest,
    manifestLoading,
    status,
    isOnline,
    isDownloading,
    progress,
    downloadError,
    updateBannerReady,
    swSupported,
    deckIntegrityById,
    incompleteSelectedDecks,
    isDeckSavedOffline,
    toggleDeckSelection,
    toggleAllDecksSelection,
    setResolutionTier,
    startDownload,
    cancelDownload,
    clearOfflineCache,
    refreshManifest,
  } = useOfflineParlor();

  const [expanded, setExpanded] = useState(
    () => status !== 'not-saved' || !isOnline
  );

  // Defer manifest fetch until the user opens Offline Parlor (opted-in users check quietly on mount)
  useEffect(() => {
    if (expanded && !manifest && !manifestLoading) {
      void refreshManifest();
    }
  }, [expanded, manifest, manifestLoading, refreshManifest]);

  const plan = useMemo(
    () => buildOfflineDownloadPlan(manifest, prefs.selectedDecks, prefs.tier),
    [manifest, prefs.selectedDecks, prefs.tier]
  );

  const allSelected = useMemo(
    () => areAllReleasedDecksSelected(prefs.selectedDecks),
    [prefs.selectedDecks]
  );

  const pendingChanges = useMemo(() => hasPendingScopeChanges(prefs), [prefs]);

  const statusBadge = (() => {
    if (status === 'downloading') {
      return {
        label: 'Saving…',
        cls: 'border-[#D9B166]/60 bg-[#C89B54]/20 text-[#F4D898]',
      };
    }
    if (status === 'update-available') {
      return {
        label: 'Update available',
        cls: 'border-[#E6C580]/70 bg-[#C89B54]/22 text-[#FAF0D7]',
      };
    }
    if (status === 'incomplete') {
      return {
        label: 'Incomplete',
        cls: 'border-[#E08A4B]/65 bg-[#6B3312]/45 text-[#FAD2B0]',
      };
    }
    if (status === 'ready') {
      return {
        label: 'Ready offline',
        cls: 'border-[#6EAB87]/55 bg-[#2A5E42]/35 text-[#CDEBD8]',
      };
    }
    return {
      label: 'Not saved',
      cls: 'border-[#FAF7F0]/18 bg-[#FAF7F0]/8 text-[#C8C0B0]',
    };
  })();

  const progressPct =
    progress && progress.totalFiles > 0
      ? Math.min(100, Math.round((progress.completedFiles / progress.totalFiles) * 100))
      : 0;

  const primaryButtonLabel = isDownloading
    ? 'Saving…'
    : status === 'update-available'
      ? 'Install Offline Update'
      : status === 'incomplete'
        ? 'Repair Offline Bundle'
        : status === 'ready' && pendingChanges
          ? 'Update Saved Decks'
          : status === 'ready'
            ? 'Verify Saved Bundle'
            : 'Save for Offline Play';

  return (
    <section
      aria-labelledby="offline-parlor-heading"
      data-testid="offline-parlor-panel"
      className="mt-2.5 border-t border-[#FAF7F0]/10 pt-2.5"
    >
      {/* Header row with status & quiet collapse disclosure */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          data-testid="offline-parlor-toggle"
          aria-expanded={expanded}
          onClick={() => setExpanded((prev) => !prev)}
          className="group flex min-w-0 flex-1 items-center justify-between gap-2 rounded-md py-0.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54]"
        >
          <span className="flex min-w-0 items-center gap-2">
            <HardDrive className="h-3.5 w-3.5 shrink-0 text-[#C89B54]" aria-hidden="true" />
            <span
              id="offline-parlor-heading"
              className="truncate text-xs font-medium text-[#EFE7D6] group-hover:text-[#FAF7F0]"
            >
              Offline Parlor
            </span>
          </span>
          <span className="flex shrink-0 items-center gap-1.5">
            {!isOnline && (
              <span
                data-testid="offline-mode-chip"
                className="inline-flex items-center gap-1 rounded border border-[#D89A58]/50 bg-[#5C3614]/45 px-1.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#F7D7A8]"
              >
                <WifiOff className="h-2.5 w-2.5" aria-hidden="true" />
                Offline
              </span>
            )}
            <span
              data-testid="offline-parlor-status"
              className={`inline-flex items-center rounded border px-1.5 py-0.5 font-mono text-[9.5px] tracking-[0.05em] ${statusBadge.cls}`}
            >
              {statusBadge.label}
            </span>
            <ChevronDown
              className={`h-3.5 w-3.5 text-[#A89E8B] transition-transform duration-150 ${
                expanded ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </span>
        </button>
      </div>

      {/* Quiet reconnection update notice */}
      {updateBannerReady && !isDownloading && (
        <div
          data-testid="offline-update-notice"
          className="mt-2 flex items-center justify-between gap-2 rounded-md border border-[#D9B166]/45 bg-[#C89B54]/14 px-2.5 py-1.5 text-[11px] text-[#F6E4BE]"
        >
          <span className="inline-flex items-center gap-1.5">
            <RefreshCw className="h-3 w-3 shrink-0 text-[#E6C580]" aria-hidden="true" />
            New deck updates ready
          </span>
          <button
            type="button"
            onClick={() => {
              setExpanded(true);
              void startDownload();
            }}
            className="shrink-0 font-mono text-[10px] uppercase tracking-[0.08em] text-[#F5DBA0] underline underline-offset-2 hover:text-[#FAF7F0]"
          >
            Update
          </button>
        </div>
      )}

      {expanded && (
        <div className="mt-2 space-y-2.5 rounded-lg border border-[#FAF7F0]/12 bg-[#080B09]/45 p-2.5">
          <p className="text-[11px] leading-snug text-[#C4BCA9]">
            Save the tabletop, self-hosted type, and chosen decks locally for airplane-mode play.
          </p>

          {/* Base scope row (required for airplane mode) */}
          <div className="flex items-center justify-between gap-2 rounded border border-[#FAF7F0]/10 bg-[#FAF7F0]/[0.03] px-2 py-1.5 text-[11px]">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#E8DFCB]">
              <Check className="h-3 w-3 shrink-0 text-[#8EC9A5]" aria-hidden="true" />
              Core App + Table Assets
            </span>
            <span className="font-mono text-[10px] text-[#B8AE9A] tabular-nums">
              {manifest ? formatStorageBytes(plan.coreBytes) : manifestLoading ? '…' : '—'}
            </span>
          </div>

          {/* Resolution Tier selector */}
          <div className="space-y-1">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#A89E8B]">
              Resolution Tier
            </p>
            <div
              role="radiogroup"
              aria-label="Offline artwork resolution tier"
              className="grid grid-cols-1 gap-1 sm:grid-cols-2"
            >
              {(
                [
                  {
                    id: 'table-ready' as OfflineResolutionTier,
                    label: 'Table-Ready',
                    detail: 'Lighter storage · crisp table plates',
                  },
                  {
                    id: 'full-folio' as OfflineResolutionTier,
                    label: 'Full Inspector Folio',
                    detail: 'Includes high-res hero scans',
                  },
                ] as const
              ).map((tierOption) => {
                const active = prefs.tier === tierOption.id;
                return (
                  <button
                    key={tierOption.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    data-testid={`offline-tier-${tierOption.id}`}
                    disabled={isDownloading}
                    onClick={() => setResolutionTier(tierOption.id)}
                    className={`flex flex-col items-start rounded-md border px-2 py-1.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54] ${
                      active
                        ? 'border-[#C89B54] bg-[#C89B54]/18 text-[#FAF7F0]'
                        : 'border-[#FAF7F0]/12 bg-[#FAF7F0]/[0.03] text-[#D8D0C0] hover:border-[#FAF7F0]/28'
                    }`}
                  >
                    <span className="text-[11px] font-semibold leading-tight">
                      {tierOption.label}
                    </span>
                    <span className="mt-0.5 text-[10px] leading-tight text-[#B5AC98]">
                      {tierOption.detail}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Deck Selector */}
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#A89E8B]">
                Decks ({prefs.selectedDecks.length}/{OFFLINE_RELEASED_DECKS.length})
              </p>
              <button
                type="button"
                data-testid="offline-toggle-all-decks"
                disabled={isDownloading}
                onClick={toggleAllDecksSelection}
                className="font-mono text-[10px] text-[#E6C580] hover:text-[#FAF0D7] underline underline-offset-2 disabled:opacity-40"
              >
                {allSelected ? 'Clear selection' : 'All Released Decks'}
              </button>
            </div>
            <div className="scrollbar-quiet grid max-h-[156px] grid-cols-1 gap-1 overflow-y-auto pr-0.5 min-[420px]:grid-cols-2">
              {OFFLINE_RELEASED_DECKS.map((deckType: DeckType) => {
                const def = getDeckDefinition(deckType);
                const checked = prefs.selectedDecks.includes(deckType);
                const bundle = manifest?.decks[deckType];
                const integrity = deckIntegrityById[deckType];
                const deckBytes = estimateDeckBundleBytes(bundle, prefs.tier);
                const assetCount = countDeckTierAssets(bundle, prefs.tier);
                const isIncomplete = Boolean(manifest && integrity && !integrity.complete);
                const alreadySaved =
                  !isIncomplete && isDeckSavedOffline(deckType);
                const titleDetail = isIncomplete
                  ? `${def.ariaLabel} — ${integrity?.reason ?? 'Incomplete offline bundle'}`
                  : `${def.ariaLabel} — ${def.subtitle} (${assetCount} offline assets)`;

                return (
                  <label
                    key={deckType}
                    data-testid={`offline-deck-option-${deckType}`}
                    title={titleDetail}
                    className={`flex cursor-pointer items-center justify-between gap-1.5 rounded border px-2 py-1 text-[11px] transition-colors ${
                      isIncomplete
                        ? 'border-[#E08A4B]/55 bg-[#6B3312]/25 text-[#FAD2B0]'
                        : checked
                          ? 'border-[#C89B54]/60 bg-[#C89B54]/14 text-[#FAF7F0]'
                          : 'border-[#FAF7F0]/10 bg-[#FAF7F0]/[0.025] text-[#CBC3B3] hover:border-[#FAF7F0]/22'
                    } ${isDownloading ? 'opacity-60 pointer-events-none' : ''}`}
                  >
                    <span className="flex min-w-0 items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={isDownloading}
                        onChange={() => toggleDeckSelection(deckType)}
                        className="h-3.5 w-3.5 accent-[#C89B54]"
                      />
                      <span className="truncate font-medium">
                        {def.label}
                        {alreadySaved ? ' · saved' : ''}
                      </span>
                    </span>
                    <span
                      data-testid={`offline-deck-meta-${deckType}`}
                      className={`shrink-0 font-mono text-[9.5px] tabular-nums ${
                        isIncomplete ? 'text-[#F5B789]' : 'text-[#A99E8B]'
                      }`}
                    >
                      {!manifest
                        ? '—'
                        : isIncomplete
                          ? integrity?.status === 'unavailable'
                            ? 'Unavailable'
                            : `${integrity?.missingAssetCount ?? 0} missing`
                          : `${assetCount} · ${formatStorageBytes(deckBytes)}`}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Incomplete / Unavailable Warning Notice */}
          {incompleteSelectedDecks.length > 0 && (
            <div
              role="alert"
              data-testid="offline-incomplete-warning"
              className="flex items-start gap-1.5 rounded-md border border-[#E08A4B]/55 bg-[#6B3312]/35 px-2 py-1.5 text-[11px] leading-snug text-[#FAD2B0]"
            >
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F2A66B]" aria-hidden="true" />
              <span>
                {incompleteSelectedDecks
                  .map((item) => {
                    const label = getDeckDefinition(item.deckType).label;
                    return `${label} (${item.reason ?? 'incomplete'})`;
                  })
                  .join('; ')}{' '}
                — will not be marked as saved until all plates are present.
              </span>
            </div>
          )}

          {/* Pre-download Estimate + Progress Bar */}
          <div className="flex items-center justify-between gap-2 border-t border-[#FAF7F0]/10 pt-2 text-[11px]">
            <span className="text-[#C4BCA9]">Estimated download</span>
            <span
              data-testid="offline-estimated-size"
              className="font-mono font-medium text-[#F4D898] tabular-nums"
            >
              {manifest ? `~${formatStorageBytes(plan.totalBytes)}` : 'Calculating…'}
            </span>
          </div>

          {isDownloading && progress && (
            <div data-testid="offline-download-progress" className="space-y-1">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#FAF7F0]/12">
                <div
                  className="h-full rounded-full bg-[#C89B54] transition-[width] duration-150"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-[#C8C0B0] tabular-nums">
                <span className="truncate">{progress.currentLabel}</span>
                <span>
                  {progress.completedFiles}/{progress.totalFiles} ·{' '}
                  {formatStorageBytes(progress.loadedBytes)}
                </span>
              </div>
            </div>
          )}

          {downloadError && (
            <p role="alert" className="text-[11px] text-[#F2B5A7]">
              {downloadError}
            </p>
          )}

          {!swSupported && (
            <p className="text-[11px] text-[#C4BCA9]">
              Service Worker caching is unavailable in this browser context.
            </p>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            {isDownloading ? (
              <button
                type="button"
                data-testid="offline-cancel-btn"
                onClick={cancelDownload}
                className="rr-btn-secondary flex-1 px-3 py-1.5 text-xs"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                Cancel
              </button>
            ) : (
              <button
                type="button"
                data-testid="offline-save-btn"
                disabled={!swSupported || !isOnline || manifestLoading}
                onClick={() => void startDownload()}
                className="rr-btn-primary flex-1 px-3 py-1.5 text-xs"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                {primaryButtonLabel}
              </button>
            )}

            {prefs.optedIn && prefs.savedVersion && !isDownloading && (
              <button
                type="button"
                data-testid="offline-clear-btn"
                onClick={() => void clearOfflineCache()}
                className="rr-btn-ghost px-2.5 py-1.5 text-xs"
                title="Remove downloaded offline parlor data"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Clear Offline Cache
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
