import { Suspense, lazy, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { StudioCardPreview } from './components/StudioCardPreview.tsx';
import './index.css';

const App = lazy(() => import('./App.tsx'));

/**
 * Optional dev-only single-card studio preview target (e.g. 'back:tarija' or 'card:tarija:tar-spades-a').
 * Ignored in production builds (`import.meta.env.DEV === false`) so GitHub Pages always boots Riffleroller normally.
 */
const DEV_STUDIO_PREVIEW_TARGET: string | null = 'back:venetia';

function getInitialPreviewTarget(): string | null {
  const params = new URLSearchParams(window.location.search);
  const queryTarget = params.get('preview');
  if (queryTarget) return queryTarget;
  return import.meta.env.DEV ? DEV_STUDIO_PREVIEW_TARGET : null;
}

const RootShell = () => {
  const [previewTarget, setPreviewTarget] = useState<string | null>(getInitialPreviewTarget);

  if (previewTarget) {
    return (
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
    );
  }

  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0D1A15]" />}>
      <App />
    </Suspense>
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
