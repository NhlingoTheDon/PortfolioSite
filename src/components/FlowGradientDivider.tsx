import { useEffect, useRef } from 'react';
import { DraggableSticker } from './DraggableSticker';

const LAPTOP_STICKER_SRC = '/assets/aistudio/halftone_laptop_sticker_trimmed.png';

// Palette derived from the reference gradient (exact brand #f74b00 orange, blueish teal, warm white, deep black)
const ORANGE_RGB = [247, 75, 0] as const;
const BLUE_RGB = [24, 143, 194] as const;
const WHITE_RGB = [242, 245, 248] as const;
// Muted plum-purple matching the dark ASCII portrait glyphs along the bottom of About Me
const PURPLE_RGB = [96, 80, 126] as const;
const CREAM_RGB = [206, 202, 192] as const;
const THERMAL_BLUE_RGB = [34, 132, 184] as const;
const CHARCOAL_RGB = [40, 42, 48] as const;
const EMBER_RGB = [178, 78, 28] as const;

// Density-ordered ASCII glyph particles matching the reference pattern
const ASCII_GLYPHS = ['.', ':', '+', '*', '=', '%', '#', '@'] as const;

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function mixRgb(
  c1: readonly [number, number, number],
  c2: readonly [number, number, number],
  t: number
): [number, number, number] {
  const clamped = Math.max(0, Math.min(1, t));
  return [
    Math.round(lerp(c1[0], c2[0], clamped)),
    Math.round(lerp(c1[1], c2[1], clamped)),
    Math.round(lerp(c1[2], c2[2], clamped)),
  ];
}

function sampleGradientStops(
  stops: ReadonlyArray<readonly [number, readonly [number, number, number]]>,
  t: number
): [number, number, number] {
  const clamped = Math.max(0, Math.min(1, t));
  for (let i = 0; i < stops.length - 1; i++) {
    const [p0, c0] = stops[i];
    const [p1, c1] = stops[i + 1];
    if (clamped >= p0 && clamped <= p1) {
      return mixRgb(c0, c1, (clamped - p0) / Math.max(0.0001, p1 - p0));
    }
  }
  const last = stops[stops.length - 1][1];
  return [last[0], last[1], last[2]];
}

// Horizontal color profile matching the exact Projects section thermal background edge beneath the divider
const PROJECTS_EDGE_STOPS: ReadonlyArray<readonly [number, readonly [number, number, number]]> = [
  [0.0, CREAM_RGB],
  [0.1, CREAM_RGB],
  [0.19, THERMAL_BLUE_RGB],
  [0.29, CHARCOAL_RGB],
  [0.42, EMBER_RGB],
  [0.54, CHARCOAL_RGB],
  [0.64, THERMAL_BLUE_RGB],
  [0.75, CREAM_RGB],
  [1.0, CREAM_RGB],
];

export function FlowGradientDivider() {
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
    let height = wrapper.clientHeight || 220;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    let isHovering = false;
    let hoverEnergy = 0;
    let targetHover = 0;

    let pointerX = width * 0.5;
    let pointerY = height * 0.5;
    let smoothX = width * 0.5;
    let smoothY = height * 0.5;
    let velX = 0;
    let velY = 0;

    interface Cell {
      x: number;
      y: number;
      nx: number;
      ny: number;
      angle: number;
      len: number;
      energy: number;
    }

    let cells: Cell[] = [];
    let spacing = 13;

    const buildGrid = () => {
      spacing = width < 640 ? 12 : 13;
      const cols = Math.ceil(width / spacing) + 1;
      const rows = Math.ceil(height / spacing) + 1;
      const offsetX = (width - (cols - 1) * spacing) / 2;
      const offsetY = (height - (rows - 1) * spacing) / 2;

      cells = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = offsetX + c * spacing;
          const y = offsetY + r * spacing;
          cells.push({
            x,
            y,
            nx: width > 0 ? x / width : 0,
            ny: height > 0 ? y / height : 0,
            angle: 0,
            len: spacing * 0.14,
            energy: 0,
          });
        }
      }
    };

    const resize = () => {
      const rect = wrapper.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      buildGrid();
      drawFrame(performance.now() * 0.001);
    };

    const drawGradientMesh = (t: number) => {
      const e = hoverEnergy;
      const driftX = prefersReducedMotion ? 0 : Math.sin(t * 0.35) * width * 0.055;
      const driftY = prefersReducedMotion ? 0 : Math.cos(t * 0.28) * height * 0.09;

      // Soft horizontal neutral gray base ONLY across the seam center so top & bottom edges dissolve cleanly
      const baseHoriz = ctx.createLinearGradient(0, 0, width, 0);
      baseHoriz.addColorStop(0.0, 'rgba(30, 31, 34, 0.72)');
      baseHoriz.addColorStop(0.12, 'rgba(17, 18, 21, 0.78)');
      baseHoriz.addColorStop(0.24, 'rgba(10, 10, 12, 0.88)');
      baseHoriz.addColorStop(0.4, 'rgba(16, 17, 20, 0.78)');
      baseHoriz.addColorStop(0.62, 'rgba(28, 29, 32, 0.68)');
      baseHoriz.addColorStop(0.84, 'rgba(42, 43, 46, 0.58)');
      baseHoriz.addColorStop(1.0, 'rgba(36, 37, 40, 0.62)');
      ctx.fillStyle = baseHoriz;
      ctx.fillRect(0, 0, width, height);

      // Subtle purple-charcoal whisper along the upper edge echoing the About Me ASCII portrait
      const topPurpleVeil = ctx.createLinearGradient(0, 0, 0, height * 0.58);
      topPurpleVeil.addColorStop(0, 'rgba(10, 10, 12, 0)');
      topPurpleVeil.addColorStop(0.45, 'rgba(32, 22, 48, 0.22)');
      topPurpleVeil.addColorStop(1, 'rgba(10, 10, 12, 0)');
      ctx.fillStyle = topPurpleVeil;
      ctx.fillRect(0, 0, width, height * 0.58);

      // Pure black anchor pocket matching the dark contour region on the left-center of Projects
      const blackGrad = ctx.createRadialGradient(
        width * 0.24,
        height * 0.58,
        0,
        width * 0.24,
        height * 0.58,
        Math.max(width * 0.22, height * 1.45)
      );
      blackGrad.addColorStop(0, 'rgba(8, 8, 10, 0.82)');
      blackGrad.addColorStop(0.55, 'rgba(10, 10, 12, 0.36)');
      blackGrad.addColorStop(1, 'rgba(10, 10, 12, 0)');
      ctx.fillStyle = blackGrad;
      ctx.fillRect(0, 0, width, height);

      // Soft neutral white-gray lift matching the bright cream right side of Projects
      const rightWhiteGrad = ctx.createRadialGradient(
        width * 0.8 + driftX * 0.25,
        height * 0.68,
        0,
        width * 0.8 + driftX * 0.25,
        height * 0.68,
        Math.max(width * 0.34, height * 1.6)
      );
      rightWhiteGrad.addColorStop(0, `rgba(224, 225, 228, ${(0.08 + e * 0.14).toFixed(3)})`);
      rightWhiteGrad.addColorStop(0.55, `rgba(184, 186, 190, ${(0.03 + e * 0.06).toFixed(3)})`);
      rightWhiteGrad.addColorStop(1, 'rgba(184, 186, 190, 0)');
      ctx.fillStyle = rightWhiteGrad;
      ctx.fillRect(0, 0, width, height);

      // Hover-activated orange (#f74b00), blueish teal, and white gradient bloom (zero muddy brown tint at rest)
      if (e > 0.005) {
        const ox = lerp(width * 0.18 + driftX, smoothX - width * 0.12, 0.5);
        const oy = lerp(height * 0.62 + driftY, smoothY + height * 0.06, 0.5);
        const oRad = Math.max(width * 0.38, height * 1.75);
        const orangeGrad = ctx.createRadialGradient(ox, oy, 0, ox, oy, oRad);
        orangeGrad.addColorStop(0, `rgba(247, 75, 0, ${(e * 0.68).toFixed(3)})`);
        orangeGrad.addColorStop(0.45, `rgba(247, 75, 0, ${(e * 0.26).toFixed(3)})`);
        orangeGrad.addColorStop(1, 'rgba(247, 75, 0, 0)');
        ctx.fillStyle = orangeGrad;
        ctx.fillRect(0, 0, width, height);

        const bx = lerp(width * 0.8 - driftX, smoothX + width * 0.14, 0.5);
        const by = lerp(height * 0.64 - driftY, smoothY + height * 0.06, 0.5);
        const bRad = Math.max(width * 0.38, height * 1.75);
        const blueGrad = ctx.createRadialGradient(bx, by, 0, bx, by, bRad);
        blueGrad.addColorStop(0, `rgba(24, 143, 194, ${(e * 0.62).toFixed(3)})`);
        blueGrad.addColorStop(0.48, `rgba(14, 96, 134, ${(e * 0.22).toFixed(3)})`);
        blueGrad.addColorStop(1, 'rgba(14, 96, 134, 0)');
        ctx.fillStyle = blueGrad;
        ctx.fillRect(0, 0, width, height);

        const wRad = Math.max(width * 0.26, height * 1.2);
        const whiteGrad = ctx.createRadialGradient(smoothX, smoothY, 0, smoothX, smoothY, wRad);
        whiteGrad.addColorStop(0, `rgba(255, 255, 255, ${(e * 0.34).toFixed(3)})`);
        whiteGrad.addColorStop(0.5, `rgba(235, 239, 244, ${(e * 0.12).toFixed(3)})`);
        whiteGrad.addColorStop(1, 'rgba(235, 239, 244, 0)');
        ctx.fillStyle = whiteGrad;
        ctx.fillRect(0, 0, width, height);
      }
    };

    const drawFrame = (t: number) => {
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      drawGradientMesh(t);

      const flowTime = prefersReducedMotion ? 0 : t * 0.62;
      const hoverRadius = Math.max(170, Math.min(280, width * 0.22));
      const speedMag = Math.min(1, Math.hypot(velX, velY) / 28);
      const moveAngle = Math.atan2(velY, velX);

      const fontSize = width < 640 ? 9.5 : 10.5;
      ctx.font = `500 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];

        // Vertical fade so glyph particles dissolve invisibly into About Me and Projects
        const edgeFade = Math.sin(Math.max(0, Math.min(1, cell.ny)) * Math.PI);
        const vMask = edgeFade * edgeFade;
        if (vMask < 0.04) continue;

        // Sweeping curl-like ribbon waves matching the reference hover motion
        const waveA = Math.sin(cell.nx * 5.2 + Math.cos(cell.ny * 4.1 + flowTime * 0.7) * 1.4 - flowTime * 0.55);
        const waveB = Math.cos(cell.ny * 6.8 - cell.nx * 3.4 + flowTime * 0.42);
        const baseAngle = waveA * 1.15 + waveB * 0.55;

        // Gentle left-to-right density progression modulated by live wave ridges
        const ridge = Math.max(0, Math.sin(cell.nx * 7.0 + waveB * 1.8 - flowTime * 0.48) * 0.5 + 0.5);
        const baseAlpha = 0.14 + Math.pow(ridge, 1.75) * 0.4;

        // Magnetic swirl distortion around the hovered cursor
        const dx = cell.x - smoothX;
        const dy = cell.y - smoothY;
        const dist = Math.hypot(dx, dy);

        let localInfluence = 0;
        let targetAngle = baseAngle;

        if (hoverEnergy > 0.005 && dist < hoverRadius) {
          const norm = 1 - dist / hoverRadius;
          localInfluence = norm * norm * hoverEnergy;

          // Swirling tangent angle blending gently with cursor motion
          const swirlAngle = Math.atan2(dy, dx) + Math.PI * 0.5;
          const blendedHoverAngle =
            speedMag > 0.12
              ? swirlAngle + Math.sin(moveAngle - swirlAngle) * speedMag * 0.65
              : swirlAngle;

          // Shortest-angle interpolation toward swirl
          let diff = blendedHoverAngle - baseAngle;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          targetAngle = baseAngle + diff * localInfluence;
        }

        // Smooth angular easing for fluid silky motion
        let aDiff = targetAngle - cell.angle;
        while (aDiff > Math.PI) aDiff -= Math.PI * 2;
        while (aDiff < -Math.PI) aDiff += Math.PI * 2;
        cell.angle += aDiff * (prefersReducedMotion ? 1 : 0.16);

        cell.energy += (localInfluence - cell.energy) * 0.16;

        const alpha = Math.min(0.96, (baseAlpha + cell.energy * 0.65) * vMask);
        if (alpha < 0.04) continue;

        // Select ASCII glyph density echoing the sparse-to-dense gradient in the reference image
        const density = Math.min(
          0.999,
          Math.max(0, cell.nx * 0.48 + Math.pow(ridge, 1.45) * 0.28 + cell.energy * 0.56)
        );
        const glyph = ASCII_GLYPHS[Math.floor(density * ASCII_GLYPHS.length)];

        // Resting particle color matches BOTH pages spatially:
        // Top half blends into About Me's muted plum-purple ASCII portrait;
        // Bottom half mirrors the exact thermal zones of Projects beneath it (cream, blue rim, charcoal, ember orange)
        const vertBlend = Math.max(0, Math.min(1, (cell.ny - 0.14) / 0.68));
        const projectsEdgeRgb = sampleGradientStops(PROJECTS_EDGE_STOPS, cell.nx);
        const pageBaseRgb = mixRgb(PURPLE_RGB, projectsEdgeRgb, vertBlend);

        // Hover gradient color seamlessly across Orange -> White -> Blueish
        let hoverRgb: [number, number, number];
        if (cell.nx < 0.5) {
          hoverRgb = mixRgb(ORANGE_RGB, WHITE_RGB, cell.nx * 2);
        } else {
          hoverRgb = mixRgb(WHITE_RGB, BLUE_RGB, (cell.nx - 0.5) * 2);
        }

        // Smoothly transition from page-matched colors into orange/white/blue when hovered
        const saturationMix = Math.min(1, hoverEnergy * 0.75 + cell.energy * 0.55);
        const finalR = Math.round(lerp(pageBaseRgb[0], hoverRgb[0], saturationMix));
        const finalG = Math.round(lerp(pageBaseRgb[1], hoverRgb[1], saturationMix));
        const finalB = Math.round(lerp(pageBaseRgb[2], hoverRgb[2], saturationMix));

        // Subtle orbital displacement along the flow angle so the glyph grid ripples fluidly on hover
        const drift = (prefersReducedMotion ? 0 : Math.pow(ridge, 1.6) * 1.1) + cell.energy * 4.2;
        const px = cell.x + Math.cos(cell.angle) * drift;
        const py = cell.y + Math.sin(cell.angle) * drift;

        // Soft ambient glow on strong hover crests
        if (cell.energy > 0.35) {
          ctx.save();
          ctx.shadowColor = `rgba(${finalR}, ${finalG}, ${finalB}, ${(cell.energy * 0.6).toFixed(3)})`;
          ctx.shadowBlur = 8 * cell.energy;
          ctx.fillStyle = `rgba(${finalR}, ${finalG}, ${finalB}, ${alpha.toFixed(3)})`;
          ctx.fillText(glyph, px, py);
          ctx.restore();
        } else {
          ctx.fillStyle = `rgba(${finalR}, ${finalG}, ${finalB}, ${alpha.toFixed(3)})`;
          ctx.fillText(glyph, px, py);
        }
      }

      ctx.restore();
    };

    const tick = (now: number) => {
      if (isDisposed) return;

      hoverEnergy += (targetHover - hoverEnergy) * (prefersReducedMotion ? 1 : 0.11);
      smoothX += (pointerX - smoothX) * (prefersReducedMotion ? 1 : 0.16);
      smoothY += (pointerY - smoothY) * (prefersReducedMotion ? 1 : 0.16);
      velX *= 0.88;
      velY *= 0.88;

      if (isVisible) {
        drawFrame(now * 0.001);
      }

      if (isVisible && !document.hidden && (!prefersReducedMotion || Math.abs(targetHover - hoverEnergy) > 0.005)) {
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

    const handlePointerMove = (event: PointerEvent) => {
      const rect = wrapper.getBoundingClientRect();
      const nextX = event.clientX - rect.left;
      const nextY = event.clientY - rect.top;
      velX = nextX - pointerX;
      velY = nextY - pointerY;
      pointerX = nextX;
      pointerY = nextY;
      if (!isHovering) {
        smoothX = nextX;
        smoothY = nextY;
      }
      isHovering = true;
      targetHover = 1;
    };

    const handlePointerEnter = (event: PointerEvent) => {
      const rect = wrapper.getBoundingClientRect();
      pointerX = event.clientX - rect.left;
      pointerY = event.clientY - rect.top;
      smoothX = pointerX;
      smoothY = pointerY;
      velX = 0;
      velY = 0;
      isHovering = true;
      targetHover = 1;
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
            'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.45) 18%, black 42%, black 58%, rgba(0,0,0,0.45) 82%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.45) 18%, black 42%, black 58%, rgba(0,0,0,0.45) 82%, transparent 100%)',
        }}
      >
        <canvas ref={canvasRef} className="block w-full h-full pointer-events-none" />
      </div>

      {/* Fixed halftone laptop typing sticker centered between My Education and Projects (hover peel only) */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-40">
        <DraggableSticker
          sectionRef={outerRef}
          src={LAPTOP_STICKER_SRC}
          alt="Halftone hands typing on a laptop sticker"
          ariaLabel="Decorative halftone hands typing on a laptop sticker with hover peel effect"
          imgWidth={640}
          imgHeight={545}
          restRotation={0}
          draggable={false}
          className="w-[155px] sm:w-[190px] lg:w-[215px] xl:w-[235px]"
        />
      </div>
    </div>
  );
}
