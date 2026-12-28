import { useEffect, useMemo, useRef, useState } from 'react';
import { TECH_STACK_ITEMS, TechIconItem } from './TechStackIcons';

interface PositionedIcon {
  item: TechIconItem;
  nx: number;
  ny: number;
  size: number;
  baseAlpha: number;
  rotation: number;
  phase: number;
  driftAmp: number;
  driftSpeed: number;
}

function createSeededRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function buildWaveIcons(): PositionedIcon[] {
  const rand = createSeededRandom(42071);
  const count = TECH_STACK_ITEMS.length;

  return TECH_STACK_ITEMS.map((item, i) => {
    // Spread evenly across full divider width with gentle natural staggering
    const nx = 0.03 + (i / (count - 1)) * 0.94;
    const centerDist = Math.abs(nx - 0.5) * 2;
    const centerWeight = Math.max(0.28, 1 - Math.pow(centerDist, 1.4));

    // Stagger vertically into an undulating 3-row wave ribbon
    const rowPattern = [0, -0.78, 0.72, -0.32, 0.36];
    const ny = rowPattern[i % rowPattern.length] + (rand() - 0.5) * 0.22;

    const size = Math.round(22 + centerWeight * 16 + (rand() - 0.5) * 4);
    const baseAlpha = 0.34 + centerWeight * 0.46;

    return {
      item,
      nx,
      ny,
      size,
      baseAlpha,
      rotation: (rand() - 0.5) * 14,
      phase: rand() * Math.PI * 2,
      driftAmp: 3 + rand() * 5,
      driftSpeed: 0.45 + rand() * 0.4,
    };
  });
}

export function SymbolWaveDivider() {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const iconRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [hoveredItem, setHoveredItem] = useState<TechIconItem | null>(null);

  const waveIcons = useMemo(() => buildWaveIcons(), []);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let isDisposed = false;
    let isVisible = true;

    let pointerX = -9999;
    let pointerY = -9999;
    let isHovering = false;

    // Smooth interpolated hover values per icon
    const mixes = new Float32Array(waveIcons.length);
    const scales = new Float32Array(waveIcons.length);
    const hasFilter = new Uint8Array(waveIcons.length);

    let width = wrapper.clientWidth || 1440;
    let height = wrapper.clientHeight || 220;

    const resize = () => {
      const rect = wrapper.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
    };

    const handlePointerMove = (event: PointerEvent) => {
      const rect = wrapper.getBoundingClientRect();
      pointerX = event.clientX - rect.left;
      pointerY = event.clientY - rect.top;
      isHovering = true;
    };

    const handlePointerLeave = () => {
      isHovering = false;
      pointerX = -9999;
      pointerY = -9999;
      setHoveredItem(null);
    };

    const animate = (now: number) => {
      if (isDisposed) return;
      const t = now * 0.001;
      const midY = height * 0.5;
      const bandHalfH = height * 0.27;
      const hoverRadius = width < 640 ? 110 : 170;
      const baseSizeScale = width < 640 ? 0.64 : width < 1024 ? 0.84 : 1;

      for (let i = 0; i < waveIcons.length; i++) {
        const el = iconRefs.current[i];
        if (!el) continue;

        const cfg = waveIcons[i];
        const x = cfg.nx * width;
        const waveY = prefersReducedMotion ? 0 : Math.sin(cfg.nx * Math.PI * 2 + t * 0.42) * 8;
        const driftY = prefersReducedMotion ? 0 : Math.sin(t * cfg.driftSpeed + cfg.phase) * cfg.driftAmp;
        const y = midY + cfg.ny * bandHalfH + waveY + driftY;

        let targetMix = 0;
        let targetScale = 0;
        if (isHovering) {
          const dist = Math.hypot(x - pointerX, y - pointerY);
          if (dist < hoverRadius) {
            const closeness = 1 - dist / hoverRadius;
            const eased = closeness * closeness;
            targetMix = Math.min(1, eased * 1.45);
            targetScale = eased * 0.34;
          }
        }

        mixes[i] += (targetMix - mixes[i]) * 0.16;
        scales[i] += (targetScale - scales[i]) * 0.16;

        const mix = mixes[i];
        const scale = baseSizeScale * (1 + scales[i]);
        const rot = cfg.rotation * (1 - mix);

        // Interpolate smoothly from white (255,255,255) to exact brand orange #f74b00 (247,75,0)
        const r = Math.round(255 + (247 - 255) * mix);
        const g = Math.round(255 + (75 - 255) * mix);
        const b = Math.round(255 + (0 - 255) * mix);
        const alpha = Math.min(1, cfg.baseAlpha + mix * (1 - cfg.baseAlpha));

        el.style.transform = `translate3d(-50%, -50%, 0) translate3d(0, ${(waveY + driftY).toFixed(2)}px, 0) scale(${scale.toFixed(3)}) rotate(${rot.toFixed(1)}deg)`;
        el.style.color = `rgb(${r}, ${g}, ${b})`;
        el.style.opacity = alpha.toFixed(3);
        if (mix > 0.15) {
          el.style.filter = `drop-shadow(0 0 ${(14 * mix).toFixed(1)}px rgba(247, 75, 0, ${(mix * 0.7).toFixed(3)}))`;
          hasFilter[i] = 1;
        } else if (hasFilter[i]) {
          el.style.filter = 'none';
          hasFilter[i] = 0;
        }
      }

      if (isVisible && !document.hidden) {
        rafId = requestAnimationFrame(animate);
      } else {
        rafId = 0;
      }
    };

    const startLoop = () => {
      if (isDisposed || !isVisible || document.hidden || rafId !== 0) return;
      rafId = requestAnimationFrame(animate);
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
    observer.observe(wrapper);

    resize();
    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    wrapper.addEventListener('pointermove', handlePointerMove, { passive: true });
    wrapper.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    startLoop();

    return () => {
      isDisposed = true;
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      wrapper.removeEventListener('pointermove', handlePointerMove);
      wrapper.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [waveIcons]);

  return (
    <div
      ref={wrapperRef}
      role="region"
      aria-label="Technology stack showcase"
      className="relative z-20 w-full h-[210px] sm:h-[250px] -my-[105px] sm:-my-[125px] overflow-hidden select-none"
    >
      {/* Seamless vertical gradient mesh melting Hero into About Me */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(10,10,12,0.82) 26%, rgba(5,5,7,0.97) 50%, rgba(10,10,12,0.82) 74%, rgba(0,0,0,0) 100%)',
        }}
      />

      {/* Subtle warm radial mesh glow centered on the divider seam */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 62% 58% at 50% 50%, rgba(247,75,0,0.09) 0%, rgba(0,0,0,0) 76%)',
        }}
      />

      {/* Organic wave of tech stack icons turning #f74b00 orange on hover */}
      <div className="relative z-10 w-full h-full">
        {waveIcons.map((cfg, index) => (
          <button
            key={cfg.item.id}
            type="button"
            ref={(node) => {
              iconRefs.current[index] = node;
            }}
            onMouseEnter={() => setHoveredItem(cfg.item)}
            onMouseLeave={() => setHoveredItem((curr) => (curr?.id === cfg.item.id ? null : curr))}
            onFocus={() => setHoveredItem(cfg.item)}
            onBlur={() => setHoveredItem((curr) => (curr?.id === cfg.item.id ? null : curr))}
            aria-label={`${cfg.item.name} — ${cfg.item.category}`}
            style={{
              left: `${(cfg.nx * 100).toFixed(2)}%`,
              top: `${(50 + cfg.ny * 27).toFixed(2)}%`,
              width: `${cfg.size}px`,
              height: `${cfg.size}px`,
            }}
            className="absolute p-0.5 flex items-center justify-center will-change-transform text-white cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f74b00] rounded-md"
          >
            {cfg.item.render()}
          </button>
        ))}
      </div>

      {/* Quiet inline readout when hovering/focusing a specific technology icon */}
      <div
        aria-live="polite"
        className={`pointer-events-none absolute bottom-5 sm:bottom-6 inset-x-0 z-20 flex justify-center transition-opacity duration-150 ${
          hoveredItem ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {hoveredItem && (
          <div className="inline-flex items-center gap-2 text-[12.5px] sm:text-[13px] tracking-[-0.005em] text-white/95 bg-black/75 backdrop-blur-md border border-white/15 px-3.5 py-1 rounded-full">
            <span className="font-semibold text-[#f74b00]">{hoveredItem.name}</span>
            <span aria-hidden="true" className="text-white/35">
              ·
            </span>
            <span className="text-white/75">{hoveredItem.category}</span>
          </div>
        )}
      </div>
    </div>
  );
}
