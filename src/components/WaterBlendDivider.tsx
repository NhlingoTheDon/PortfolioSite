import { useEffect, useRef } from 'react';
import { DraggableSticker } from './DraggableSticker';

const COFFEE_STICKER_SRC = '/assets/aistudio/coffee_sticker_trimmed.png';
const WORK_STICKER_SRC = '/assets/aistudio/work_sticker_trimmed.png';

interface WaterWave {
  x: number;
  y: number;
  vx: number;
  vy: number;
  startR: number;
  maxR: number;
  bornAt: number;
  lifespan: number;
  rgb: readonly [number, number, number];
  kind: 'ripple' | 'wash';
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function mixRgb(
  c1: readonly [number, number, number],
  c2: readonly [number, number, number],
  t: number
): [number, number, number] {
  const k = Math.max(0, Math.min(1, t));
  return [
    Math.round(lerp(c1[0], c2[0], k)),
    Math.round(lerp(c1[1], c2[1], k)),
    Math.round(lerp(c1[2], c2[2], k)),
  ];
}

// Color map matching the seamless bottom transition of Projects:
// 0%–75% yellow-amber & black -> 75%–100% black & cool blue
const SEAM_STOPS: ReadonlyArray<readonly [number, readonly [number, number, number]]> = [
  [0.0, [92, 58, 12]],
  [0.24, [132, 88, 14]],
  [0.48, [176, 122, 18]],
  [0.68, [142, 62, 12]],
  [0.79, [16, 18, 26]],
  [0.9, [20, 74, 132]],
  [1.0, [28, 108, 178]],
];

function sampleSeamColor(nx: number): [number, number, number] {
  const clamped = Math.max(0, Math.min(1, nx));
  for (let i = 0; i < SEAM_STOPS.length - 1; i++) {
    const [p0, c0] = SEAM_STOPS[i];
    const [p1, c1] = SEAM_STOPS[i + 1];
    if (clamped >= p0 && clamped <= p1) {
      return mixRgb(c0, c1, (clamped - p0) / Math.max(0.0001, p1 - p0));
    }
  }
  return [28, 108, 178];
}

export function WaterBlendDivider() {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let isDisposed = false;
    let isVisible = true;

    let width = wrapper.clientWidth || 1440;
    let height = wrapper.clientHeight || 112;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const waves: WaterWave[] = [];
    let isHovering = false;
    let hoverEnergy = 0;
    let targetHover = 0;

    let lastX = -9999;
    let lastY = -9999;
    let lastRippleAt = 0;
    let pointerX = width * 0.5;
    let pointerY = height * 0.5;

    const resize = () => {
      const rect = wrapper.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };

    const spawnWaterDisturbance = (x: number, y: number, vx: number, vy: number) => {
      const now = performance.now();
      const nx = width > 0 ? x / width : 0.5;
      const pullOffset = vx >= 0 ? -0.09 : 0.09;
      const localColor = sampleSeamColor(nx);
      const blendedColor = mixRgb(localColor, sampleSeamColor(nx + pullOffset), 0.5);

      // Soft disappearing paintbrush bleed wash
      waves.push({
        x,
        y,
        vx: vx * 0.14,
        vy: vy * 0.06,
        startR: Math.max(26, height * 0.28),
        maxR: Math.min(130, Math.max(76, height * 1.15)),
        bornAt: now,
        lifespan: 1550,
        rgb: blendedColor,
        kind: 'wash',
      });

      // Soft liquid caustic water ripple (Gaussian crest + dark refraction trough)
      if (now - lastRippleAt > 125) {
        waves.push({
          x,
          y,
          vx: vx * 0.05,
          vy: 0,
          startR: 12,
          maxR: 165,
          bornAt: now,
          lifespan: 1950,
          rgb: mixRgb(localColor, [255, 255, 255], 0.22),
          kind: 'ripple',
        });
        lastRippleAt = now;
      }

      if (waves.length > 42) {
        waves.splice(0, waves.length - 42);
      }
    };

    const drawSeamlessMesh = (t: number) => {
      const sway = prefersReducedMotion ? 0 : Math.sin(t * 0.34) * width * 0.03;

      // Pure transparent-edge vertical ambient washes — ZERO hard line, ZERO polygon contour
      // 1. Soft yellow-amber mist bridging across 0%–76%
      ctx.save();
      const amberX = width * 0.36 + sway;
      const amberY = height * 0.42;
      const amberRx = Math.max(240, width * 0.44);
      const amberRy = height * 0.68;
      ctx.translate(amberX, amberY);
      ctx.scale(1, amberRy / amberRx);
      const amberGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, amberRx);
      amberGrad.addColorStop(0, 'rgba(164, 112, 16, 0.22)');
      amberGrad.addColorStop(0.45, 'rgba(118, 70, 12, 0.1)');
      amberGrad.addColorStop(0.8, 'rgba(40, 22, 6, 0.03)');
      amberGrad.addColorStop(1, 'rgba(3, 3, 5, 0)');
      ctx.fillStyle = amberGrad;
      ctx.beginPath();
      ctx.arc(0, 0, amberRx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 2. Gentle warm amber-gold left edge fill (0%–24%)
      ctx.save();
      const leftRx = Math.max(180, width * 0.26);
      const leftRy = height * 0.62;
      ctx.translate(width * 0.08 - sway * 0.5, height * 0.4);
      ctx.scale(1, leftRy / leftRx);
      const leftGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, leftRx);
      leftGrad.addColorStop(0, 'rgba(128, 84, 14, 0.16)');
      leftGrad.addColorStop(0.6, 'rgba(56, 36, 8, 0.06)');
      leftGrad.addColorStop(1, 'rgba(3, 3, 5, 0)');
      ctx.fillStyle = leftGrad;
      ctx.beginPath();
      ctx.arc(0, 0, leftRx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 3. Soft cool midnight-blue mist bridging across 70%–100% matched to the shared deep-navy seam hue
      ctx.save();
      const blueX = width * 0.9 - sway * 0.35;
      const blueY = height * 0.5;
      const blueRx = Math.max(240, width * 0.32);
      const blueRy = height * 0.92;
      ctx.translate(blueX, blueY);
      ctx.scale(1, blueRy / blueRx);
      const blueGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, blueRx);
      blueGrad.addColorStop(0, 'rgba(12, 42, 84, 0.24)');
      blueGrad.addColorStop(0.45, 'rgba(8, 28, 58, 0.14)');
      blueGrad.addColorStop(0.8, 'rgba(5, 16, 36, 0.05)');
      blueGrad.addColorStop(1, 'rgba(3, 3, 5, 0)');
      ctx.fillStyle = blueGrad;
      ctx.beginPath();
      ctx.arc(0, 0, blueRx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 3b. Far-right edge deep-navy cushion ensuring smooth vertical continuity at the page edge
      ctx.save();
      const edgeRx = Math.max(160, width * 0.18);
      const edgeRy = height * 0.98;
      ctx.translate(width * 0.99, height * 0.5);
      ctx.scale(1, edgeRy / edgeRx);
      const edgeGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, edgeRx);
      edgeGrad.addColorStop(0, 'rgba(10, 38, 76, 0.2)');
      edgeGrad.addColorStop(0.55, 'rgba(7, 24, 52, 0.1)');
      edgeGrad.addColorStop(1, 'rgba(3, 3, 5, 0)');
      ctx.fillStyle = edgeGrad;
      ctx.beginPath();
      ctx.arc(0, 0, edgeRx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 4. Subtle dark deep-water veil along the center row across 0%–72%, feathering cleanly to zero before the right-side blue zone
      ctx.save();
      const veilX = width * 0.32;
      const veilY = height * 0.5;
      const veilRx = Math.max(260, width * 0.44);
      const veilRy = height * 0.55;
      ctx.translate(veilX, veilY);
      ctx.scale(1, veilRy / veilRx);
      const centerVeil = ctx.createRadialGradient(0, 0, 0, 0, 0, veilRx);
      centerVeil.addColorStop(0, 'rgba(3, 3, 5, 0.34)');
      centerVeil.addColorStop(0.62, 'rgba(3, 3, 5, 0.24)');
      centerVeil.addColorStop(1, 'rgba(3, 3, 5, 0)');
      ctx.fillStyle = centerVeil;
      ctx.beginPath();
      ctx.arc(0, 0, veilRx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const drawRealisticRipple = (
      x: number,
      y: number,
      r: number,
      fadeOut: number,
      rgb: readonly [number, number, number]
    ) => {
      // Elliptical perspective water refraction using soft radial gradient ring (dark trough + glowing crest)
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(1.85, 0.56);

      const bandWidth = Math.max(14, r * 0.28);
      const innerR = Math.max(0.5, r - bandWidth);
      const outerR = r + bandWidth;

      const grad = ctx.createRadialGradient(0, 0, innerR, 0, 0, outerR);
      grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
      grad.addColorStop(0.28, `rgba(2, 3, 6, ${(fadeOut * 0.36).toFixed(3)})`); // subtle shadow trough
      grad.addColorStop(0.56, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${(fadeOut * 0.34).toFixed(3)})`); // luminous water crest
      grad.addColorStop(0.76, `rgba(255, 255, 255, ${(fadeOut * 0.14).toFixed(3)})`); // soft specular sheen
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, outerR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const renderFrame = (now: number) => {
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      drawSeamlessMesh(now * 0.001);

      for (let i = waves.length - 1; i >= 0; i--) {
        const w = waves[i];
        const age = now - w.bornAt;
        if (age >= w.lifespan) {
          waves.splice(i, 1);
          continue;
        }

        const p = age / w.lifespan;
        const eased = 1 - Math.pow(1 - p, 2.2);
        const fadeOut = Math.pow(1 - p, 1.9);

        w.x += w.vx;
        w.y += w.vy;
        w.vx *= 0.94;
        w.vy *= 0.94;

        const r = lerp(w.startR, w.maxR, eased);

        if (w.kind === 'wash') {
          ctx.save();
          ctx.translate(w.x, w.y);
          ctx.scale(1.6, 0.72);
          const wash = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
          wash.addColorStop(0, `rgba(${w.rgb[0]}, ${w.rgb[1]}, ${w.rgb[2]}, ${(fadeOut * 0.34).toFixed(3)})`);
          wash.addColorStop(0.55, `rgba(${w.rgb[0]}, ${w.rgb[1]}, ${w.rgb[2]}, ${(fadeOut * 0.14).toFixed(3)})`);
          wash.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = wash;
          ctx.beginPath();
          ctx.arc(0, 0, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          drawRealisticRipple(w.x, w.y, r, fadeOut, w.rgb);
        }
      }

      // Subtle glowing surface sheen following the hovered cursor
      if (hoverEnergy > 0.01) {
        const localColor = sampleSeamColor(width > 0 ? pointerX / width : 0.5);
        const rx = Math.max(90, width * 0.1);
        ctx.save();
        ctx.translate(pointerX, pointerY);
        ctx.scale(1.4, 0.65);
        const sheen = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
        sheen.addColorStop(
          0,
          `rgba(${localColor[0]}, ${localColor[1]}, ${localColor[2]}, ${(hoverEnergy * 0.32).toFixed(3)})`
        );
        sheen.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = sheen;
        ctx.beginPath();
        ctx.arc(0, 0, rx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.restore();
    };

    const tick = (now: number) => {
      if (isDisposed) return;

      hoverEnergy += (targetHover - hoverEnergy) * (prefersReducedMotion ? 1 : 0.1);
      if (isVisible) {
        renderFrame(now);
      }

      if (isVisible && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const startLoop = () => {
      if (isDisposed || !isVisible || document.hidden || rafId !== 0) return;
      rafId = requestAnimationFrame(tick);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else {
        startLoop();
      }
    };

    const handlePointerEnter = (event: PointerEvent) => {
      const rect = wrapper.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      pointerX = x;
      pointerY = y;
      lastX = x;
      lastY = y;
      isHovering = true;
      targetHover = 1;
      if (!prefersReducedMotion) {
        spawnWaterDisturbance(x, y, 0, 0);
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      const rect = wrapper.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const vx = isHovering ? x - lastX : 0;
      const vy = isHovering ? y - lastY : 0;
      pointerX = x;
      pointerY = y;
      lastX = x;
      lastY = y;
      isHovering = true;
      targetHover = 1;

      if (!prefersReducedMotion && Math.hypot(vx, vy) > 2.2) {
        spawnWaterDisturbance(x, y, vx, vy);
      }
    };

    const handlePointerLeave = () => {
      isHovering = false;
      targetHover = 0;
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
    wrapper.addEventListener('pointerenter', handlePointerEnter, { passive: true });
    wrapper.addEventListener('pointermove', handlePointerMove, { passive: true });
    wrapper.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    startLoop();

    return () => {
      isDisposed = true;
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      wrapper.removeEventListener('pointerenter', handlePointerEnter);
      wrapper.removeEventListener('pointermove', handlePointerMove);
      wrapper.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, []);

  return (
    <div
      ref={outerRef}
      className="relative z-30 w-full h-[80px] sm:h-[96px] lg:h-[112px] -my-[40px] sm:-my-[48px] lg:-my-[56px] select-none bg-transparent"
    >
      <div
        ref={wrapperRef}
        aria-hidden="true"
        className="w-full h-full overflow-hidden bg-transparent"
        style={{
          maskImage:
            'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.6) 24%, black 50%, rgba(0,0,0,0.6) 76%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.6) 24%, black 50%, rgba(0,0,0,0.6) 76%, transparent 100%)',
        }}
      >
        <canvas ref={canvasRef} className="block w-full h-full pointer-events-none" />
      </div>

      {/* Fixed WORK & coffee sticker duo centered between Projects and Tech Tools with extra-bendy hover peel */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-40">
        <div className="pointer-events-none relative z-20">
          <DraggableSticker
            sectionRef={outerRef}
            src={COFFEE_STICKER_SRC}
            alt="Illustrated character holding a warm coffee mug sticker"
            ariaLabel="Decorative coffee mug character sticker with extra-bendy hover peel effect"
            imgWidth={640}
            imgHeight={613}
            restRotation={0}
            draggable={false}
            behindContent
            behindZClass="z-20"
            priority={30}
            edgeBend={1.45}
            className="w-[96px] sm:w-[114px] lg:w-[130px] xl:w-[140px]"
          />
        </div>

        {/* Stacked WORK typography sticker overlaying the lower-right side of the coffee sticker */}
        <div className="pointer-events-none absolute left-[71%] top-[33%] z-30">
          <DraggableSticker
            sectionRef={outerRef}
            src={WORK_STICKER_SRC}
            alt="Bold stacked WORK typography sticker"
            ariaLabel="Decorative WORK typography sticker with extra-bendy hover peel effect"
            imgWidth={438}
            imgHeight={640}
            restRotation={0}
            draggable={false}
            behindContent
            behindZClass="z-30"
            priority={40}
            edgeBend={1.45}
            className="w-[59px] sm:w-[71px] lg:w-[81px] xl:w-[87px]"
          />
        </div>
      </div>
    </div>
  );
}
