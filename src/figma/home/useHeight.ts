import { useEffect, useRef } from 'react';

/** Reports an element's layout height (unaffected by the page's scale transform) whenever it changes. */
export function useHeight<T extends HTMLElement>(onHeight?: (h: number) => void) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !onHeight) return;
    const report = () => onHeight(Math.ceil(el.offsetHeight));
    report();
    const ro = new ResizeObserver(report);
    ro.observe(el);
    return () => ro.disconnect();
  }, [onHeight]);
  return ref;
}
