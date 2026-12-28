import { useEffect, useRef } from 'react';

interface RippleWave {
  x: number;
  y: number;
  bornAt: number;
  strength: number;
}

interface BitmapWaveCanvasProps {
  containerRef: React.RefObject<HTMLElement | null>;
  onCursorShift?: (shiftX: number, shiftY: number) => void;
}

export function BitmapWaveCanvas({ containerRef, onCursorShift }: BitmapWaveCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let isDisposed = false;
    let isVisible = true;

    const ripples: RippleWave[] = [];
    let pointerX = -9999;
    let pointerY = -9999;
    let isHovering = false;
    let lastSpawnAt = 0;
    let lastSpawnX = -9999;
    let lastSpawnY = -9999;
    let smoothShiftX = 0;
    let smoothShiftY = 0;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawnRipple = (x: number, y: number, strength = 1) => {
      const now = performance.now();
      ripples.push({ x, y, bornAt: now, strength });
      if (ripples.length > 10) {
        ripples.shift();
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      pointerX = x;
      pointerY = y;
      isHovering = true;

      const now = performance.now();
      const distMoved = Math.hypot(x - lastSpawnX, y - lastSpawnY);
      if (now - lastSpawnAt > 95 && distMoved > 22) {
        spawnRipple(x, y, Math.min(1.25, 0.75 + distMoved / 140));
        lastSpawnAt = now;
        lastSpawnX = x;
        lastSpawnY = y;
      }
    };

    const handlePointerEnter = (event: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      pointerX = x;
      pointerY = y;
      isHovering = true;
      spawnRipple(x, y, 1.15);
    };

    const handlePointerLeave = () => {
      isHovering = false;
      pointerX = -9999;
      pointerY = -9999;
    };

    const handlePointerDown = (event: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      spawnRipple(event.clientX - rect.left, event.clientY - rect.top, 1.45);
    };

    const renderFrame = (now: number) => {
      if (isDisposed) return;

      const t = now * 0.001;
      ctx.clearRect(0, 0, width, height);

      // Gentle parallax shift on underlying ASCII portrait
      const targetShiftX = isHovering ? ((pointerX / width) - 0.5) * -14 : 0;
      const targetShiftY = isHovering ? ((pointerY / height) - 0.5) * -10 : 0;
      smoothShiftX += (targetShiftX - smoothShiftX) * 0.08;
      smoothShiftY += (targetShiftY - smoothShiftY) * 0.08;
      if (onCursorShift) {
        onCursorShift(smoothShiftX, smoothShiftY);
      }

      // Prune expired ripples (shorter lifespan keeps ripple radius compact)
      for (let i = ripples.length - 1; i >= 0; i--) {
        if (now - ripples[i].bornAt > 2400) {
          ripples.splice(i, 1);
        }
      }

      // Smaller, refined halftone bitmap dot spacing and radius
      const spacing = width < 640 ? 16 : 18;
      const maxRadius = spacing * 0.24;
      const cols = Math.ceil(width / spacing) + 1;
      const rows = Math.ceil(height / spacing) + 1;
      const offsetX = (width - (cols - 1) * spacing) * 0.5;
      const offsetY = (height - (rows - 1) * spacing) * 0.5;

      // Calm slow ambient wave field + compact interactive bitmap waves
      for (let row = 0; row < rows; row++) {
        const y = offsetY + row * spacing;
        const ny = y * 0.0068;

        for (let col = 0; col < cols; col++) {
          const x = offsetX + col * spacing;
          const nx = x * 0.0062;

          // Slower organic flowing wave field
          const w1 = Math.sin(nx * 1.4 + t * 0.22 + Math.cos(ny * 1.15 - t * 0.16));
          const w2 = Math.cos(ny * 1.65 - t * 0.18 + Math.sin(nx * 0.95 + t * 0.12));
          const w3 = Math.sin((nx + ny) * 0.9 - t * 0.14);
          const ambientRaw = (w1 + w2 * 0.85 + w3 * 0.6) / 2.45;
          let intensity = Math.max(0, (ambientRaw - 0.26) * 0.95);

          // Slower, smaller-radius circular hover ripples
          for (let i = 0; i < ripples.length; i++) {
            const ripple = ripples[i];
            const age = (now - ripple.bornAt) * 0.001;
            const radius = age * 95;
            const bandWidth = 26 + age * 10;
            const dist = Math.hypot(x - ripple.x, y - ripple.y);
            const delta = dist - radius;
            const envelope = Math.exp(-(delta * delta) / (2 * bandWidth * bandWidth));
            const lifeFade = Math.max(0, 1 - age / 2.4);
            const waveMod = 0.65 + 0.35 * Math.cos(delta * 0.12);
            intensity += envelope * waveMod * lifeFade * 0.9 * ripple.strength;
          }

          // Compact direct cursor proximity swell
          if (isHovering) {
            const cursorDist = Math.hypot(x - pointerX, y - pointerY);
            if (cursorDist < 100) {
              const swell = Math.exp(-(cursorDist * cursorDist) / (2 * 44 * 44));
              intensity += swell * 0.58;
            }
          }

          if (intensity < 0.08) continue;

          const clamped = Math.min(intensity, 1.12);
          const dotRadius = Math.min(maxRadius, clamped * maxRadius * 0.9);

          // Subtle white outer bloom on strong wave crests
          if (clamped > 0.6) {
            const bloomAlpha = Math.min(0.28, (clamped - 0.6) * 0.4);
            ctx.fillStyle = `rgba(255, 255, 255, ${bloomAlpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(x, y, dotRadius * 1.35, 0, Math.PI * 2);
            ctx.fill();
          }

          // Core halftone bitmap dot in crisp white
          const alpha = Math.min(0.9, 0.25 + clamped * 0.6);
          ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x, y, dotRadius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (!prefersReducedMotion && isVisible && !document.hidden) {
        rafId = requestAnimationFrame(renderFrame);
      } else {
        rafId = 0;
      }
    };

    const startLoop = () => {
      if (isDisposed || prefersReducedMotion || !isVisible || document.hidden || rafId !== 0) {
        return;
      }
      rafId = requestAnimationFrame(renderFrame);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else {
        startLoop();
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        if (isVisible) {
          startLoop();
        } else {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.01 }
    );
    observer.observe(container);

    resize();
    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    container.addEventListener('pointermove', handlePointerMove, { passive: true });
    container.addEventListener('pointerenter', handlePointerEnter, { passive: true });
    container.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    container.addEventListener('pointerdown', handlePointerDown, { passive: true });

    if (prefersReducedMotion) {
      renderFrame(performance.now());
    } else {
      startLoop();
    }

    return () => {
      isDisposed = true;
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerenter', handlePointerEnter);
      container.removeEventListener('pointerleave', handlePointerLeave);
      container.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [containerRef, onCursorShift]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full mix-blend-screen"
    />
  );
}
