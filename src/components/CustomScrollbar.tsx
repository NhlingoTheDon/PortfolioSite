import { useEffect, useRef, useState } from 'react';

const TRACK_INSET = 6;
const MIN_THUMB_HEIGHT = 48;

interface CustomScrollbarProps {
  hidden?: boolean;
}

export function CustomScrollbar({ hidden = false }: CustomScrollbarProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const thumbRef = useRef<HTMLDivElement | null>(null);
  const [hasOverflow, setHasOverflow] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const metricsRef = useRef({
    trackHeight: 0,
    thumbHeight: MIN_THUMB_HEIGHT,
    maxScroll: 0,
  });
  const dragStateRef = useRef({
    dragging: false,
    startY: 0,
    startScrollY: 0,
  });
  const hideTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const updatePosition = () => {
      const thumb = thumbRef.current;
      const docHeight = document.documentElement.scrollHeight;
      const viewportHeight = window.innerHeight;
      const maxScroll = Math.max(0, docHeight - viewportHeight);
      const trackHeight = Math.max(0, viewportHeight - TRACK_INSET * 2);

      const overflow = maxScroll > 2;
      setHasOverflow((prev) => (prev === overflow ? prev : overflow));

      if (!overflow || !thumb) {
        metricsRef.current = { trackHeight, thumbHeight: 0, maxScroll: 0 };
        return;
      }

      const rawThumb = (viewportHeight / docHeight) * trackHeight;
      const thumbHeight = Math.max(
        MIN_THUMB_HEIGHT,
        Math.min(trackHeight * 0.45, rawThumb)
      );
      const maxThumbOffset = Math.max(0, trackHeight - thumbHeight);
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      const thumbY = progress * maxThumbOffset;

      metricsRef.current = { trackHeight, thumbHeight, maxScroll };
      thumb.style.height = `${thumbHeight}px`;
      thumb.style.transform = `translate3d(0, ${thumbY}px, 0)`;
    };

    const scheduleUpdate = () => {
      if (rafRef.current !== null) return;
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        updatePosition();
      });
    };

    const handleScroll = () => {
      scheduleUpdate();
      setIsActive(true);
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
      }
      hideTimerRef.current = window.setTimeout(() => {
        setIsActive(false);
        hideTimerRef.current = null;
      }, 900);
    };

    updatePosition();

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    const resizeObserver = new ResizeObserver(scheduleUpdate);
    resizeObserver.observe(document.documentElement);
    resizeObserver.observe(document.body);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', scheduleUpdate);
      resizeObserver.disconnect();
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (!dragStateRef.current.dragging) return;
      const { trackHeight, thumbHeight, maxScroll } = metricsRef.current;
      const maxThumbOffset = trackHeight - thumbHeight;
      if (maxThumbOffset <= 0 || maxScroll <= 0) return;

      const deltaY = e.clientY - dragStateRef.current.startY;
      const scrollDelta = (deltaY / maxThumbOffset) * maxScroll;
      const targetScroll = Math.min(
        maxScroll,
        Math.max(0, dragStateRef.current.startScrollY + scrollDelta)
      );
      window.scrollTo({ top: targetScroll, behavior: 'auto' });
    };

    const handlePointerUp = () => {
      if (!dragStateRef.current.dragging) return;
      dragStateRef.current.dragging = false;
      setIsDragging(false);
      document.body.style.userSelect = '';
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      document.body.style.userSelect = '';
    };
  }, []);

  const handleThumbPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    dragStateRef.current = {
      dragging: true,
      startY: e.clientY,
      startScrollY: window.scrollY,
    };
    setIsDragging(true);
    document.body.style.userSelect = 'none';
  };

  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const track = trackRef.current;
    if (!track) return;
    const { trackHeight, thumbHeight, maxScroll } = metricsRef.current;
    const maxThumbOffset = trackHeight - thumbHeight;
    if (maxThumbOffset <= 0 || maxScroll <= 0) return;

    const rect = track.getBoundingClientRect();
    const clickY = e.clientY - rect.top - thumbHeight / 2;
    const clampedOffset = Math.min(maxThumbOffset, Math.max(0, clickY));
    const targetScroll = (clampedOffset / maxThumbOffset) * maxScroll;
    window.scrollTo({ top: targetScroll, behavior: 'smooth' });
  };

  const expanded = isHovered || isDragging;
  const visible = hasOverflow && !hidden;

  return (
    <div
      ref={trackRef}
      aria-hidden="true"
      onPointerDown={handleTrackPointerDown}
      onPointerEnter={() => setIsHovered(true)}
      onPointerLeave={() => setIsHovered(false)}
      className={`fixed top-[8px] bottom-[8px] right-[3px] sm:right-[5px] w-[16px] z-[48] flex justify-end pr-[2px] sm:pr-[3px] pointer-events-none md:pointer-events-auto transition-opacity duration-300 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        ref={thumbRef}
        onPointerDown={handleThumbPointerDown}
        style={{
          background:
            'linear-gradient(180deg, rgba(255, 206, 68, 0.9) 0%, rgba(255, 126, 10, 0.78) 28%, rgba(247, 75, 0, 0.76) 70%, rgba(214, 34, 0, 0.88) 100%)',
          boxShadow: expanded
            ? 'inset 1.5px 1.5px 2px rgba(255, 244, 196, 0.92), inset -1.5px -2px 3px rgba(175, 24, 0, 0.55), inset 0 0 6px rgba(255, 178, 56, 0.6), 0 0 16px rgba(247, 86, 0, 0.62), 0 4px 12px rgba(0, 0, 0, 0.5)'
            : isActive
              ? 'inset 1.25px 1.25px 2px rgba(255, 240, 188, 0.86), inset -1px -1.5px 2.5px rgba(175, 24, 0, 0.5), inset 0 0 5px rgba(255, 168, 48, 0.5), 0 0 12px rgba(247, 82, 0, 0.5), 0 3px 10px rgba(0, 0, 0, 0.45)'
              : 'inset 1px 1px 1.5px rgba(255, 236, 176, 0.78), inset -1px -1px 2px rgba(165, 20, 0, 0.45), inset 0 0 4px rgba(255, 158, 38, 0.4), 0 0 10px rgba(247, 75, 0, 0.38), 0 2px 8px rgba(0, 0, 0, 0.42)',
        }}
        className={`relative overflow-hidden rounded-full backdrop-blur-md border border-[#ffdfa0]/45 will-change-transform cursor-grab active:cursor-grabbing transition-[width,opacity,box-shadow] duration-200 ease-out motion-reduce:transition-none ${
          expanded
            ? 'w-[10px] opacity-100'
            : isActive
              ? 'w-[8px] opacity-98'
              : 'w-[6.5px] opacity-88'
        }`}
      >
        {/* Top specular glass crown reflection */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-[1px] inset-x-[1px] h-[22%] max-h-[26px] rounded-full bg-gradient-to-b from-[#fff7cc]/90 via-[#ffd666]/45 to-transparent"
        />
        {/* Vertical glossy edge highlight echoing the 3D capsule sheen */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-[1.5px] top-[10%] bottom-[12%] w-[1.5px] rounded-full bg-gradient-to-b from-[#fff5cc]/75 via-[#ffb84d]/35 to-transparent"
        />
        {/* Bottom warm red-orange inner refraction bounce */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[1px] inset-x-[1px] h-[16%] max-h-[18px] rounded-full bg-gradient-to-t from-[#ff4d00]/75 via-[#d62200]/35 to-transparent"
        />
      </div>
    </div>
  );
}
