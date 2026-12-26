import { Suspense, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { StudioCardPreview } from './components/StudioCardPreview.tsx';
import { lazyWithRetry } from './engine/lazyWithRetry.ts';
import './index.css';

const App = lazyWithRetry(() => import('./App.tsx'));

/**
 * Optional dev-only single-card studio preview target (e.g. 'back:tarija' or 'card:tarija:tar-spades-a').
 * Ignored in production builds (`import.meta.env.DEV === false`) so GitHub Pages always boots Riffleroller normally.
 */
const DEV_STUDIO_PREVIEW_TARGET: string | null = 'back:observatory-52';

function getInitialPreviewTarget(): string | null {
  const params = new URLSearchParams(window.location.search);
  const queryTarget = params.get('preview');
  if (queryTarget) return queryTarget;
  return import.meta.env.DEV ? DEV_STUDIO_PREVIEW_TARGET : null;
}

const AppLoadingFallback = () => (
  <div
    role="status"
    className="flex min-h-screen flex-col items-center justify-center bg-[radial-gradient(ellipse_at_50%_40%,#172D24_0%,#0B221A_68%,#071510_100%)] px-6 text-center text-[#E8DFCB]"
  >
    <p className="font-mono text-[10.5px] uppercase tracking-[0.24em] text-[#CFA962]/90">
      Riffleroller
    </p>
    <p className="mt-2 font-display text-lg text-[#FAF5E8]/90">Opening the parlor…</p>
  </div>
);

const RootShell = () => {
  const [previewTarget, setPreviewTarget] = useState<string | null>(getInitialPreviewTarget);

  if (previewTarget) {
    return (
      <ErrorBoundary label="Card Preview">
        <StudioCardPreview
          target={previewTarget}
          onSelectTarget={(nextTarget) => {
            const url = new URL(window.location.href);
            url.searchParams.set('preview', nextTarget);
            window.history.replaceState({}, '', url.toString());
            setPreviewTarget(nextTarget);
          }}
          onExitPreview={() => {
            const url = new URL(window.location.href);
            if (url.searchParams.has('preview')) {
              url.searchParams.delete('preview');
              window.history.replaceState({}, '', url.toString());
            }
            setPreviewTarget(null);
          }}
        />
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <Suspense fallback={<AppLoadingFallback />}>
        <App />
      </Suspense>
    </ErrorBoundary>
  );
};

// Quietly reveal scrollbars only while actively scrolling
const scrollTimers = new WeakMap<HTMLElement, number>();
const handleQuietScroll = (event: Event) => {
  const rawTarget = event.target;
  const el =
    rawTarget === document || rawTarget === document.body || rawTarget === window
      ? document.documentElement
      : rawTarget instanceof HTMLElement
        ? rawTarget
        : null;
  if (!el) return;

  el.classList.add('is-scrolling');
  const existing = scrollTimers.get(el);
  if (existing !== undefined) {
    window.clearTimeout(existing);
  }
  const nextTimer = window.setTimeout(() => {
    el.classList.remove('is-scrolling');
    scrollTimers.delete(el);
  }, 850);
  scrollTimers.set(el, nextTimer);
};

window.addEventListener('scroll', handleQuietScroll, { capture: true, passive: true });

createRoot(document.getElementById('root')!).render(<RootShell />);
