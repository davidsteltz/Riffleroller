import { Suspense, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { lazyWithRetry } from './engine/lazyWithRetry.ts';
import { OfflineParlorProvider } from './engine/offlineParlor.ts';
import './styles/self-hosted-fonts.css';
import './index.css';

const App = lazyWithRetry(() => import('./App.tsx'));
const StudioCardPreview = lazyWithRetry(() =>
  import('./components/StudioCardPreview.tsx').then((mod) => ({
    default: mod.StudioCardPreview,
  }))
);

/**
 * Optional dev-only single-card studio preview target (e.g. 'back:tarija' or 'card:tarija:tar-spades-a').
 * Ignored in production builds (`import.meta.env.DEV === false`) so GitHub Pages always boots Riffleroller normally.
 */
const DEV_STUDIO_PREVIEW_TARGET: string | null = null;

function getInitialPreviewTarget(): string | null {
  const params = new URLSearchParams(window.location.search);
  const queryTarget = params.get('preview');
  if (queryTarget) return queryTarget;
  return import.meta.env.DEV ? DEV_STUDIO_PREVIEW_TARGET : null;
}

const AppLoadingFallback = () => (
  <div
    role="status"
    aria-label="Opening Riffleroller"
    className="flex min-h-screen flex-col items-center justify-center bg-[#081510] px-6 text-center text-[#E8DFCB]"
    style={{
      backgroundImage:
        'radial-gradient(ellipse 72% 52% at 50% 24%, rgba(200, 155, 84, 0.08) 0%, rgba(14, 34, 25, 0.56) 54%, rgba(7, 18, 14, 0.96) 100%)',
    }}
  >
    <svg
      viewBox="0 0 282 309"
      fill="none"
      aria-hidden="true"
      className="h-[82px] w-auto sm:h-[96px] -translate-y-2.5 drop-shadow-[0_6px_14px_rgba(2,7,5,0.72)]"
    >
      <defs>
        <linearGradient id="rr-boot-gold" x1="10%" y1="0%" x2="90%" y2="100%">
          <stop offset="0%" stopColor="#F7E5B4" />
          <stop offset="30%" stopColor="#D6AD5E" />
          <stop offset="62%" stopColor="#A67B31" />
          <stop offset="100%" stopColor="#E9CC87" />
        </linearGradient>
        <mask id="rr-boot-weave">
          <rect width="282" height="309" fill="black" />
          <path
            fill="white"
            d="M 43,84 C 41,68 30,62 18,67 C 11,69 10,60 18,54 C 31,45 48,52 56,67 C 66,47 84,37 105,35 C 129,33 152,38 171,50 L 163,63 C 146,52 127,48 107,50 C 84,52 67,65 63,86 L 63,142 C 73,144 85,144 97,142 L 97,158 C 85,156 72,156 63,159 L 63,218 C 64,233 72,243 85,244 C 93,245 94,254 86,257 C 73,261 59,254 52,238 C 44,253 29,258 15,250 C 8,246 9,237 17,236 C 30,235 40,224 43,206 L 43,164 C 40,156 35,152 31,149 C 35,146 40,142 43,134 Z"
          />
          <path
            fill="white"
            d="M 184,39 C 214,44 235,66 240,86 C 244,91 250,93 255,94 C 249,97 244,101 239,108 C 231,130 210,147 183,152 C 202,163 216,184 227,209 C 236,229 245,239 256,238 C 262,237 265,229 266,221 C 268,214 277,217 275,228 C 272,246 259,256 243,254 C 225,252 212,235 201,210 C 190,185 177,165 156,156 L 141,155 L 141,141 C 178,142 214,124 218,96 C 221,72 206,56 181,53 Z"
          />
          <path
            fill="black"
            stroke="black"
            strokeWidth="9"
            strokeLinejoin="round"
            strokeLinecap="round"
            d="M 64,23 C 64,15 72,9 82,11 C 92,13 99,21 104,31 C 116,13 134,5 153,9 C 180,14 196,40 194,76 C 192,113 170,140 133,150 C 151,166 164,191 174,224 C 184,255 197,277 215,280 C 223,281 227,275 229,268 C 233,260 242,264 239,274 C 234,290 220,299 203,297 C 181,294 166,271 153,231 C 143,199 131,175 116,158 L 116,241 C 122,235 129,233 134,237 C 138,241 135,248 128,250 C 123,251 119,254 117,260 C 119,274 128,282 140,283 C 147,283 148,293 139,297 C 126,302 111,293 105,277 C 96,292 82,299 69,293 C 61,289 62,279 71,278 C 83,277 93,266 95,248 L 95,60 C 93,41 85,30 72,31 C 66,31 64,27 64,23 Z"
          />
          <path
            fill="white"
            d="M 64,23 C 64,15 72,9 82,11 C 92,13 99,21 104,31 C 116,13 134,5 153,9 C 180,14 196,40 194,76 C 192,113 170,140 133,150 C 151,166 164,191 174,224 C 184,255 197,277 215,280 C 223,281 227,275 229,268 C 233,260 242,264 239,274 C 234,290 220,299 203,297 C 181,294 166,271 153,231 C 143,199 131,175 116,158 L 116,241 C 122,235 129,233 134,237 C 138,241 135,248 128,250 C 123,251 119,254 117,260 C 119,274 128,282 140,283 C 147,283 148,293 139,297 C 126,302 111,293 105,277 C 96,292 82,299 69,293 C 61,289 62,279 71,278 C 83,277 93,266 95,248 L 95,60 C 93,41 85,30 72,31 C 66,31 64,27 64,23 Z"
          />
          <path
            fill="black"
            d="M 116,135 C 148,125 170,104 172,76 C 173,47 161,29 144,28 C 128,27 118,41 116,64 Z"
          />
        </mask>
      </defs>
      <rect width="282" height="309" fill="url(#rr-boot-gold)" mask="url(#rr-boot-weave)" />
    </svg>
    <div className="mt-3 h-px w-12 sm:w-14 bg-[#C89B54]/38" aria-hidden="true" />
  </div>
);

const RootShell = () => {
  const [previewTarget, setPreviewTarget] = useState<string | null>(getInitialPreviewTarget);

  if (previewTarget) {
    return (
      <ErrorBoundary label="Card Preview">
        <Suspense fallback={<AppLoadingFallback />}>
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
        </Suspense>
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

createRoot(document.getElementById('root')!).render(
  <OfflineParlorProvider>
    <RootShell />
  </OfflineParlorProvider>
);
