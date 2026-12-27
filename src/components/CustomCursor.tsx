import { useEffect, useRef, useState } from 'react';

const CURSOR_IMAGE = '/assets/aistudio/fluffy_pink_cursor.png';
const HOTSPOT_X = 5;
const HOTSPOT_Y = 3;

export function CustomCursor() {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [pressed, setPressed] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => setEnabled(mq.matches);
    sync();

    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const isInteractive = (target: EventTarget | null): boolean => {
      if (!(target instanceof Element)) return false;
      return Boolean(
        target.closest(
          'a, button, [role="button"], [role="menuitem"], input, textarea, select, label'
        )
      );
    };

    const handleMove = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== 'mouse' && event.pointerType !== 'pen') {
        setVisible(false);
        return;
      }

      if (wrapperRef.current) {
        wrapperRef.current.style.transform = `translate3d(${event.clientX - HOTSPOT_X}px, ${event.clientY - HOTSPOT_Y}px, 0)`;
      }

      setVisible(true);
      setHovering(isInteractive(event.target));
    };

    const handleDown = () => setPressed(true);
    const handleUp = () => setPressed(false);
    const handleLeave = () => setVisible(false);
    const handleEnter = () => setVisible(true);

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerdown', handleDown, { passive: true });
    window.addEventListener('pointerup', handleUp, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    document.addEventListener('mouseenter', handleEnter);

    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerdown', handleDown);
      window.removeEventListener('pointerup', handleUp);
      document.removeEventListener('mouseleave', handleLeave);
      document.removeEventListener('mouseenter', handleEnter);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      className={`pointer-events-none fixed top-0 left-0 z-[9999] will-change-transform transition-opacity duration-150 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <img
        src={CURSOR_IMAGE}
        alt=""
        draggable={false}
        style={{
          transformOrigin: `${HOTSPOT_X}px ${HOTSPOT_Y}px`,
        }}
        className={`block w-[32px] h-auto select-none drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)] transition-transform duration-150 ease-out motion-reduce:transition-none ${
          pressed ? 'scale-[0.88] -rotate-6' : hovering ? 'scale-[1.15] rotate-3' : 'scale-100'
        }`}
      />
    </div>
  );
}
