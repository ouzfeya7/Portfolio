import { useEffect, useRef } from 'react';

/**
 * useScrollLock — Locks body scroll when `active` is true,
 * restoring the exact scroll position when `active` becomes false.
 *
 * Works on iOS by using position:fixed + top offset trick.
 * Does NOT use `overflow:hidden` on #root (which resets scrollTop to 0).
 */
export function useScrollLock(active: boolean) {
  const scrollYRef = useRef(0);

  useEffect(() => {
    if (!active) return;

    // Capture current scroll position before locking
    scrollYRef.current = window.scrollY;

    // Lock: make body fixed at the current scroll offset
    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollYRef.current}px`;
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.body.style.width = '100%';
    document.body.style.overflowY = 'scroll'; // keep scrollbar width to avoid layout shift

    return () => {
      // Restore scroll position
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.left = '';
      document.body.style.right = '';
      document.body.style.width = '';
      document.body.style.overflowY = '';

      // Scroll back to exactly where the user was
      window.scrollTo({ top: scrollYRef.current, behavior: 'instant' });
    };
  }, [active]);
}
