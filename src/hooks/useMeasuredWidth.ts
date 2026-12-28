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
      if (ref.current) {
        const rectWidth = Math.round(ref.current.getBoundingClientRect().width);
        if (rectWidth > 0) {
          setWidth(rectWidth);
          return;
        }
      }
      setWidth(getFallback());
    };

    update();

    if (typeof ResizeObserver !== 'undefined' && el) {
      const observer = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (entry && entry.contentRect.width > 0) {
          setWidth(Math.round(entry.contentRect.width));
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
