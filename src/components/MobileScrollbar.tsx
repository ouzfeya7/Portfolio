import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * MobileScrollbar — A custom visible scrollbar for mobile browsers (iOS/Android)
 * because ::-webkit-scrollbar is invisible on mobile Safari.
 *
 * It renders a floating neon pill on the right side that:
 * - Appears when the user scrolls and fades out after 2 seconds of inactivity
 * - Is draggable to scroll the page
 * - Only renders on touch devices
 */
export function MobileScrollbar() {
  const [thumbTop, setThumbTop] = useState(0);
  const [thumbHeight, setThumbHeight] = useState(0);
  const [visible, setVisible] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dragStartY = useRef(0);
  const dragStartScroll = useRef(0);

  // Calculate thumb position/size from current scroll state
  const updateThumb = useCallback(() => {
    const docHeight = document.documentElement.scrollHeight;
    const viewH = window.innerHeight;
    if (docHeight <= viewH) return; // No scrollbar needed

    const trackH = viewH - 120; // track height with top/bottom margins
    const ratio = viewH / docHeight;
    const tHeight = Math.max(44, trackH * ratio); // min 44px for touch target
    const scrollable = docHeight - viewH;
    const scrolled = window.scrollY;
    const tTop = (scrolled / scrollable) * (trackH - tHeight);

    setThumbHeight(tHeight);
    setThumbTop(tTop);
  }, []);

  // Show on scroll, auto-hide after 2s idle
  const handleScroll = useCallback(() => {
    updateThumb();
    setVisible(true);
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => setVisible(false), 2000);
  }, [updateThumb]);

  useEffect(() => {
    // Only mount on touch devices
    if (!('ontouchstart' in window)) return;

    updateThumb();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', updateThumb, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', updateThumb);
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, [handleScroll, updateThumb]);

  // Drag to scroll
  const onPointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    setIsDragging(true);
    dragStartY.current = e.clientY;
    dragStartScroll.current = window.scrollY;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    const trackH = window.innerHeight - 120;
    const dy = e.clientY - dragStartY.current;
    const docHeight = document.documentElement.scrollHeight;
    const viewH = window.innerHeight;
    const scrollRatio = (docHeight - viewH) / (trackH - thumbHeight);
    window.scrollTo({ top: dragStartScroll.current + dy * scrollRatio, behavior: 'instant' });
    updateThumb();
  };

  const onPointerUp = () => {
    setIsDragging(false);
    // restart hide timer after drag
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => setVisible(false), 2000);
  };

  // Don't render on desktop
  if (typeof window !== 'undefined' && !('ontouchstart' in window)) return null;

  return (
    <AnimatePresence>
      {(visible || isDragging) && (
        <motion.div
          ref={trackRef}
          aria-hidden="true"
          className="fixed right-1.5 z-[9999] pointer-events-none"
          style={{
            top: 60,
            bottom: 60,
            width: 6,
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {/* Track */}
          <div
            className="absolute inset-0 rounded-full"
            style={{ background: 'rgba(0,240,255,0.06)' }}
          />
          {/* Thumb */}
          <motion.div
            className="absolute left-0 right-0 rounded-full cursor-grab active:cursor-grabbing pointer-events-auto"
            style={{
              top: thumbTop,
              height: thumbHeight,
              background: isDragging
                ? 'linear-gradient(180deg, #f97316, #00f0ff)'
                : 'linear-gradient(180deg, #00f0ff, #f97316)',
              boxShadow: isDragging
                ? '0 0 12px rgba(249,115,22,0.8), 0 0 4px rgba(0,240,255,0.5)'
                : '0 0 8px rgba(0,240,255,0.6)',
              border: '1px solid rgba(255,255,255,0.3)',
              touchAction: 'none',
            }}
            animate={{
              scaleX: isDragging ? 1.5 : 1,
            }}
            transition={{ duration: 0.15 }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
