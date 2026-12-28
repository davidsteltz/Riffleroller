import { useEffect, useState, type RefObject } from 'react';

export function useMeasuredWidth(
  ref: RefObject<HTMLElement | null>,
  fallbackInsetPx = 44
): number {
  const getFallback = () =>
    typeof window !== 'undefined' ? Math.max(280, window.innerWidth - fallbackInsetPx) : 960;

  const [width, setWidth] = useState<number>(getFallback);

  useEffect(() => {
    const el = ref.current;
    const update = () => {
      const fallback = getFallback();
      if (ref.current) {
        const rectWidth = Math.round(ref.current.getBoundingClientRect().width);
        if (rectWidth > 0) {
          setWidth(Math.min(rectWidth, typeof window !== 'undefined' ? window.innerWidth : rectWidth));
          return;
        }
      }
      setWidth(fallback);
    };

    update();

    if (typeof ResizeObserver !== 'undefined' && el) {
      const observer = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (entry && entry.contentRect.width > 0) {
          const measured = Math.round(entry.contentRect.width);
          setWidth(Math.min(measured, typeof window !== 'undefined' ? window.innerWidth : measured));
        }
      });
      observer.observe(el);
      window.addEventListener('resize', update);
      return () => {
        observer.disconnect();
        window.removeEventListener('resize', update);
      };
    }

    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [ref, fallbackInsetPx]);

  return width;
}
