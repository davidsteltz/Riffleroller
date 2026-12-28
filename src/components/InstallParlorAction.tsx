import React, { useState } from 'react';
import { Smartphone, Share, Check } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

/**
 * Quiet, hairline home-screen install action placed inside Menu / Settings.
 * Automatically suppresses itself when already launched in standalone mode,
 * and shows crisp iOS Safari Share -> Add to Home Screen instructions on iOS.
 */
export const InstallParlorAction: React.FC = () => {
  const { isInstalled, canPromptInstall, showIOSHint, promptInstall } = usePWAInstall();
  const [iosTipOpen, setIosTipOpen] = useState(false);

  if (isInstalled) {
    return (
      <div
        data-testid="pwa-standalone-badge"
        className="mt-2 flex items-center justify-between gap-2 border-t border-[#FAF7F0]/10 pt-2 text-[11px] text-[#B8AE9A]"
      >
        <span className="inline-flex items-center gap-1.5 font-medium text-[#D8D3C5]">
          <Check className="h-3.5 w-3.5 text-[#8EC9A5]" aria-hidden="true" />
          Full-Screen Parlor
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#9EB9A7]">
          Installed
        </span>
      </div>
    );
  }

  if (!canPromptInstall && !showIOSHint) {
    return null;
  }

  return (
    <div
      data-testid="pwa-install-row"
      className="mt-2 space-y-1.5 border-t border-[#FAF7F0]/10 pt-2"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-[#D8D3C5] leading-tight">
            Home-Screen Parlor
          </p>
          <p className="truncate text-[10.5px] text-[#9E988C] leading-tight">
            Drops browser chrome on flights
          </p>
        </div>
        {canPromptInstall ? (
          <button
            type="button"
            data-testid="pwa-install-btn"
            onClick={() => {
              void promptInstall();
            }}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-[#C89B54]/45 bg-[#C89B54]/14 px-2.5 py-1 text-[11px] font-medium text-[#F4D898] hover:border-[#D4AB60] hover:bg-[#C89B54]/24 hover:text-[#FAF7F0] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54]"
          >
            <Smartphone className="h-3 w-3" aria-hidden="true" />
            Install
          </button>
        ) : (
          <button
            type="button"
            data-testid="pwa-ios-hint-btn"
            aria-expanded={iosTipOpen}
            onClick={() => setIosTipOpen((prev) => !prev)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-[#FAF7F0]/18 bg-[#FAF7F0]/8 px-2.5 py-1 text-[11px] font-medium text-[#E8DFCB] hover:border-[#C89B54]/45 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54]"
          >
            <Share className="h-3 w-3 text-[#C89B54]" aria-hidden="true" />
            Add
          </button>
        )}
      </div>

      {showIOSHint && iosTipOpen && (
        <p className="rounded-md border border-[#C89B54]/25 bg-[#111418]/80 px-2.5 py-1.5 text-[11px] leading-snug text-[#D8D0C0]">
          In Safari, tap <strong className="text-[#F4D898]">Share</strong> then{' '}
          <strong className="text-[#F4D898]">Add to Home Screen</strong> for a full-screen Smoked
          Velvet launch.
        </p>
      )}
    </div>
  );
};
