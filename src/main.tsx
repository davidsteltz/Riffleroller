import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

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

createRoot(document.getElementById('root')!).render(<App />);

