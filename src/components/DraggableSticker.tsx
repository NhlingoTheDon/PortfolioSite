import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';

const DEFAULT_STICKER_SRC = '/assets/aistudio/neon_portrait_sticker_trimmed.png';
const DEFAULT_IMG_W = 680;
const DEFAULT_IMG_H = 470;
const PAD_SCALE = 1.76; // Generous canvas margin so curled corners & tilts never clip
const DEFAULT_REST_ROTATION = -5; // Subtle natural angle matching resting screenshot
const MESH_COLS = 30;
const MESH_ROWS = 22;
const SUPPORT_DIRS = 64;

interface DraggableStickerProps {
  sectionRef: RefObject<HTMLElement | null>;
  src?: string;
  alt?: string;
  ariaLabel?: string;
  imgWidth?: number;
  imgHeight?: number;
  restRotation?: number;
  className?: string;
  behindContent?: boolean;
  behindZClass?: string;
  priority?: number;
  draggable?: boolean;
  edgeBend?: number;
  boundsPaddingY?: number;
}

interface StickerController {
  getPriority: () => number;
  isDragging: () => boolean;
  canHover: () => boolean;
  canDrag: () => boolean;
  hitTest: (clientX: number, clientY: number) => boolean;
  hoverMove: (clientX: number, clientY: number) => void;
  hoverLeave: () => void;
  startDrag: (clientX: number, clientY: number, pointerId: number) => void;
  moveDrag: (clientX: number, clientY: number) => void;
  endDrag: () => void;
}

interface SectionStickerHub {
  controllers: Set<StickerController>;
  active: StickerController | null;
  activePointerId: number;
  cleanup: () => void;
}

const sectionHubs = new WeakMap<HTMLElement, SectionStickerHub>();

function registerSectionSticker(section: HTMLElement, controller: StickerController): () => void {
  let hub = sectionHubs.get(section);

  if (!hub) {
    const controllers = new Set<StickerController>();
    const state: SectionStickerHub = {
      controllers,
      active: null,
      activePointerId: -1,
      cleanup: () => {},
    };

    const sortedControllers = () =>
      Array.from(controllers).sort((a, b) => b.getPriority() - a.getPriority());

    const findHoverHit = (clientX: number, clientY: number): StickerController | null => {
      for (const ctrl of sortedControllers()) {
        if (ctrl.canHover() && ctrl.hitTest(clientX, clientY)) {
          return ctrl;
        }
      }
      return null;
    };

    const findDragHit = (clientX: number, clientY: number): StickerController | null => {
      for (const ctrl of sortedControllers()) {
        if (ctrl.canDrag() && ctrl.hitTest(clientX, clientY)) {
          return ctrl;
        }
      }
      return null;
    };

    const onWindowMove = (event: PointerEvent) => {
      if (!state.active || event.pointerId !== state.activePointerId) return;
      state.active.moveDrag(event.clientX, event.clientY);
    };

    const finishWindowDrag = (event: PointerEvent) => {
      if (!state.active || event.pointerId !== state.activePointerId) return;
      const ctrl = state.active;
      state.active = null;
      state.activePointerId = -1;
      window.removeEventListener('pointermove', onWindowMove);
      window.removeEventListener('pointerup', finishWindowDrag);
      window.removeEventListener('pointercancel', finishWindowDrag);
      ctrl.endDrag();
    };

    const onSectionPointerMove = (event: PointerEvent) => {
      if (state.active) return;
      const hit = findHoverHit(event.clientX, event.clientY);
      for (const ctrl of controllers) {
        if (ctrl === hit) {
          ctrl.hoverMove(event.clientX, event.clientY);
        } else {
          ctrl.hoverLeave();
        }
      }
    };

    const onSectionPointerLeave = () => {
      if (state.active) return;
      for (const ctrl of controllers) {
        ctrl.hoverLeave();
      }
    };

    const onSectionPointerDown = (event: PointerEvent) => {
      if (event.button !== 0 && event.pointerType === 'mouse') return;
      if (
        event.target instanceof Element &&
        event.target.closest('a, button, input, textarea, select, [role="button"]')
      ) {
        return;
      }

      const hit = findDragHit(event.clientX, event.clientY);
      if (!hit) return;

      event.preventDefault();
      event.stopPropagation();

      for (const ctrl of controllers) {
        if (ctrl !== hit) ctrl.hoverLeave();
      }

      state.active = hit;
      state.activePointerId = event.pointerId;
      hit.startDrag(event.clientX, event.clientY, event.pointerId);

      window.addEventListener('pointermove', onWindowMove);
      window.addEventListener('pointerup', finishWindowDrag);
      window.addEventListener('pointercancel', finishWindowDrag);
    };

    const onSectionTouchStart = (event: TouchEvent) => {
      if (event.touches.length !== 1) return;
      if (
        event.target instanceof Element &&
        event.target.closest('a, button, input, textarea, select, [role="button"]')
      ) {
        return;
      }
      const touch = event.touches[0];
      if (findDragHit(touch.clientX, touch.clientY)) {
        // Prevent page scroll from hijacking touch drag even if sticker sits behind text/cards
        event.preventDefault();
      }
    };

    section.addEventListener('pointermove', onSectionPointerMove);
    section.addEventListener('pointerleave', onSectionPointerLeave);
    section.addEventListener('pointerdown', onSectionPointerDown);
    section.addEventListener('touchstart', onSectionTouchStart, { passive: false });

    state.cleanup = () => {
      section.removeEventListener('pointermove', onSectionPointerMove);
      section.removeEventListener('pointerleave', onSectionPointerLeave);
      section.removeEventListener('pointerdown', onSectionPointerDown);
      section.removeEventListener('touchstart', onSectionTouchStart);
      window.removeEventListener('pointermove', onWindowMove);
      window.removeEventListener('pointerup', finishWindowDrag);
      window.removeEventListener('pointercancel', finishWindowDrag);
    };

    hub = state;
    sectionHubs.set(section, hub);
  }

  hub.controllers.add(controller);

  return () => {
    hub.controllers.delete(controller);
    if (hub.active === controller) {
      hub.active = null;
      hub.activePointerId = -1;
    }
    if (hub.controllers.size === 0) {
      hub.cleanup();
      sectionHubs.delete(section);
    }
  };
}

interface VelocitySample {
  x: number;
  y: number;
  t: number;
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const degToRad = (d: number) => (d * Math.PI) / 180;

const VERT_SHADER_SRC = `
  attribute vec2 aPos;
  attribute vec2 aUv;

  uniform float uAspect;
  uniform float uPadScale;
  uniform float uRotZ;
  uniform float uTiltX;
  uniform float uTiltY;
  uniform float uLiftZ;
  uniform vec2 uFlex;
  uniform vec2 uGrabLocal;
  uniform float uGrabStrength;
  uniform vec2 uCurlDir;
  uniform float uCurlOffset;
  uniform float uCurlRadius;
  uniform float uCurlAmount;

  varying vec2 vUv;
  varying float vCreaseShade;
  varying float vCurlT;
  varying float vLocalZ;
  varying vec2 vCentered;

  void main() {
    vUv = aUv;
    vec2 centered = vec2(aPos.x * uAspect, aPos.y);
    vCentered = centered;

    vec3 p = vec3(centered, 0.0);

    // 1. Subtle flexible vinyl air-drape / lag bow driven by motion velocity.
    // Kept gently curved so the portrait always stays natural and undistorted.
    vec2 rel = p.xy - uGrabLocal * uGrabStrength;
    float distSq = dot(rel, rel);
    float flexPush = dot(rel, uFlex);
    p.z += -abs(flexPush) * 0.22 - length(uFlex) * distSq * 0.14;
    p.xy -= uFlex * (distSq * 0.085);

    // Soft gravity droop when pinched/held off center
    if (uGrabStrength > 0.001) {
      float hang = length(rel);
      p.z -= hang * hang * 0.065 * uGrabStrength;
    }

    // 2. Real cylindrical corner/edge peel curl with flat turned-over flap
    vCreaseShade = 0.0;
    vCurlT = 0.0;
    if (uCurlAmount > 0.001) {
      vec2 dir = normalize(uCurlDir);
      vec2 perp = vec2(-dir.y, dir.x);
      float s = dot(p.xy, dir) - uCurlOffset;
      float tCoord = dot(p.xy, perp);

      if (s > 0.0) {
        float R = max(uCurlRadius, 0.052);
        float maxArc = 3.14159265 * R;
        float theta = clamp(s / R, 0.0, 3.14159265);
        vCurlT = clamp(s / (maxArc * 0.9), 0.0, 1.0);

        float newS;
        float newZ;
        if (s < maxArc) {
          newS = uCurlOffset + sin(theta) * R;
          newZ = (1.0 - cos(theta)) * R;
          // Slight soft shading along the curved fold cylinder
          vCreaseShade = sin(theta) * 0.26;
        } else {
          // Flat folded-back vinyl corner lip hovering cleanly over the face
          float over = s - maxArc;
          newS = uCurlOffset - over;
          newZ = 2.0 * R + over * 0.03;
          vCreaseShade = 0.12;
        }

        // Lift slightly forward to avoid Z-fighting near tight folds
        newZ += 0.003 * vCurlT;
        p.xy = dir * newS + perp * tCoord;
        p.z += newZ;
      } else {
        // Soft ambient crease shadow on the stuck face right beside the fold line
        float nearFold = smoothstep(-0.16, 0.0, s);
        vCreaseShade = nearFold * 0.24 * uCurlAmount;
      }
    }

    vLocalZ = p.z;

    // 3. Subtle 3D tilt (X, Y) + sticker rotation (Z)
    float cx = cos(uTiltX);
    float sx = sin(uTiltX);
    float cy = cos(uTiltY);
    float sy = sin(uTiltY);
    float cz = cos(uRotZ);
    float sz = sin(uRotZ);

    // Rotate around Z first in sticker plane
    p.xy = vec2(p.x * cz - p.y * sz, p.x * sz + p.y * cz);

    // Tilt around X
    float y1 = p.y * cx - p.z * sx;
    float z1 = p.y * sx + p.z * cx;
    p.y = y1;
    p.z = z1;

    // Tilt around Y
    float x2 = p.x * cy + p.z * sy;
    float z2 = -p.x * sy + p.z * cy;
    p.x = x2;
    p.z = z2;

    // Elevate gently off the wall while held, hovered, or gliding
    p.z += uLiftZ;

    // Gentle perspective camera (flattering, zero fish-eye distortion)
    float camDist = 4.6;
    float persp = camDist / max(0.8, camDist - p.z);

    float ndcX = (p.x * persp) / (0.5 * uAspect * uPadScale);
    float ndcY = (p.y * persp) / (0.5 * uPadScale);
    // Keep Z strictly within [-1, 1] with closer vertices winning depth test
    float ndcZ = clamp(-p.z * 0.35, -0.95, 0.95);

    gl_Position = vec4(ndcX, ndcY, ndcZ, 1.0);
  }
`;

const FRAG_SHADER_SRC = `
  precision mediump float;

  uniform sampler2D uTex;
  uniform vec2 uSheenPos;
  uniform float uSheenStrength;
  uniform float uCurlAmount;

  varying vec2 vUv;
  varying float vCreaseShade;
  varying float vCurlT;
  varying float vLocalZ;
  varying vec2 vCentered;

  void main() {
    vec4 tex = texture2D(uTex, vUv);
    if (tex.a < 0.01) discard;

    vec3 color;
    if (gl_FrontFacing) {
      color = tex.rgb;

      // Subtle glossy vinyl reflection sliding along the sticker surface
      float d = distance(vUv, uSheenPos);
      float sheen = smoothstep(0.55, 0.0, d) * uSheenStrength;
      color += vec3(1.0, 0.96, 0.92) * sheen * 0.19;

      // Diagonal crisp rim sheen when curling or flexing
      float diag = vCentered.x * 0.72 + vCentered.y * 0.68;
      float band = smoothstep(0.28, 0.0, abs(diag - (uSheenPos.x - 0.5) * 1.1));
      color += vec3(1.0, 0.98, 0.95) * band * uSheenStrength * 0.1;

      // Soft ambient crease shadow near the peel fold
      color *= 1.0 - vCreaseShade * 0.75;
    } else {
      // Matte-white vinyl backing exposed when a corner curls back over
      vec3 baseBack = vec3(0.955, 0.955, 0.968);
      float paperShade = 0.88 + 0.12 * (1.0 - vCurlT);
      float liftHighlight = clamp(vLocalZ * 0.9, 0.0, 0.14);
      color = baseBack * paperShade - vec3(vCreaseShade * 0.28) + vec3(liftHighlight * 0.35);
      color = clamp(color, 0.0, 1.0);
    }

    // Premultiplied alpha output avoids halos along the die-cut edge
    gl_FragColor = vec4(color * tex.a, tex.a);
  }
`;

function compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(gl: WebGLRenderingContext): WebGLProgram | null {
  const vert = compileShader(gl, gl.VERTEX_SHADER, VERT_SHADER_SRC);
  const frag = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SHADER_SRC);
  if (!vert || !frag) return null;

  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vert);
  gl.attachShader(program, frag);
  gl.linkProgram(program);
  gl.deleteShader(vert);
  gl.deleteShader(frag);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

function buildGridGeometry() {
  const vertCount = (MESH_ROWS + 1) * (MESH_COLS + 1);
  const data = new Float32Array(vertCount * 4); // x, y, u, v
  let ptr = 0;

  for (let r = 0; r <= MESH_ROWS; r++) {
    const v = r / MESH_ROWS;
    const y = v - 0.5;
    for (let c = 0; c <= MESH_COLS; c++) {
      const u = c / MESH_COLS;
      const x = u - 0.5;
      data[ptr++] = x;
      data[ptr++] = y;
      data[ptr++] = u;
      data[ptr++] = v;
    }
  }

  const indices = new Uint16Array(MESH_ROWS * MESH_COLS * 6);
  let iPtr = 0;
  const stride = MESH_COLS + 1;

  for (let r = 0; r < MESH_ROWS; r++) {
    for (let c = 0; c < MESH_COLS; c++) {
      const i0 = r * stride + c;
      const i1 = i0 + 1;
      const i2 = i0 + stride + 1;
      const i3 = i0 + stride;
      // CCW front-facing winding looking from +Z
      indices[iPtr++] = i0;
      indices[iPtr++] = i1;
      indices[iPtr++] = i2;
      indices[iPtr++] = i0;
      indices[iPtr++] = i2;
      indices[iPtr++] = i3;
    }
  }

  return { data, indices };
}

export function DraggableSticker({
  sectionRef,
  src = DEFAULT_STICKER_SRC,
  alt = 'Nhlanhla Shabangu neon portrait sticker',
  ariaLabel = 'Flexible flickable portrait sticker — peel, drag, and flick anywhere inside the About section',
  imgWidth = DEFAULT_IMG_W,
  imgHeight = DEFAULT_IMG_H,
  restRotation = DEFAULT_REST_ROTATION,
  className = 'w-[252px] sm:w-[300px] lg:w-[348px] xl:w-[384px]',
  behindContent = false,
  behindZClass = 'z-[5]',
  priority,
  draggable = true,
  edgeBend = 1,
  boundsPaddingY = 0,
}: DraggableStickerProps) {
  const effectivePriority = priority ?? (behindContent ? 5 : 30);
  const aspect = imgWidth / Math.max(1, imgHeight);
  const hitW = aspect >= 1 ? 96 : Math.max(48, Math.round(96 * aspect));
  const hitH = aspect >= 1 ? Math.max(48, Math.round(96 / aspect)) : 96;

  const slotRef = useRef<HTMLDivElement | null>(null);
  const stickerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [inSection, setInSection] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [webglReady, setWebglReady] = useState(false);

  const reducedMotionRef = useRef(false);
  const rafRef = useRef<number | null>(null);

  // Alpha mask & radial support hull computed once from the loaded sticker PNG
  const maskDataRef = useRef<{
    alpha: Uint8Array;
    support: Float32Array;
    minU: number;
    maxU: number;
    minV: number;
    maxV: number;
    ready: boolean;
  }>({
    alpha: new Uint8Array(0),
    support: new Float32Array(SUPPORT_DIRS).fill(0.5),
    minU: 0.21,
    maxU: 0.77,
    minV: 0.01,
    maxV: 0.99,
    ready: false,
  });

  const glStateRef = useRef<{
    gl: WebGLRenderingContext;
    program: WebGLProgram;
    indexCount: number;
    tex: WebGLTexture;
    uniforms: Record<string, WebGLUniformLocation | null>;
    vbo: WebGLBuffer | null;
    ibo: WebGLBuffer | null;
  } | null>(null);

  // Smooth spring & flick-inertia physics state
  const physRef = useRef({
    // Position relative to home slot (px)
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,

    // Target while returning home or held
    dragTargetX: 0,
    dragTargetY: 0,

    // Mode: 'resting' | 'dragging' | 'flying' | 'returning'
    mode: 'resting' as 'resting' | 'dragging' | 'flying' | 'returning',

    // Whole-sticker rotation (deg)
    rot: restRotation,
    vRot: 0,
    targetRot: restRotation,

    // Subtle 3D tilt (rad)
    tiltX: 0,
    tiltY: 0,
    vTiltX: 0,
    vTiltY: 0,
    targetTiltX: 0,
    targetTiltY: 0,

    // Elevation lift off page surface
    lift: 0,
    vLift: 0,
    targetLift: 0,

    // Flexible air-drape bow vector
    flexX: 0,
    flexY: 0,
    vFlexX: 0,
    vFlexY: 0,
    targetFlexX: 0,
    targetFlexY: 0,

    // Grab anchor inside aspect-corrected sticker plane
    grabLocalX: 0,
    grabLocalY: 0,
    grabStrength: 0,
    targetGrabStrength: 0,

    // Dynamic corner/edge peel curl
    curlAmount: 0,
    vCurlAmount: 0,
    targetCurlAmount: 0,
    curlDirX: 0.55,
    curlDirY: -0.84,
    targetCurlDirX: 0.55,
    targetCurlDirY: -0.84,
    curlRadius: 0.14,
    targetCurlRadius: 0.14,

    // Gloss sheen coordinate in UV space
    sheenX: 0.5,
    sheenY: 0.5,
    sheenStrength: 0,
    targetSheenStrength: 0,

    // Drag tracking & rolling velocity history for silky flicks
    pointerId: -1,
    grabOffsetX: 0,
    grabOffsetY: 0,
    samples: [] as VelocitySample[],
  });

  const getSupportDistance = useCallback((dx: number, dy: number) => {
    const mask = maskDataRef.current;
    if (!mask.ready) return 0.45;
    let angle = Math.atan2(dy, dx);
    if (angle < 0) angle += Math.PI * 2;
    const fIdx = (angle / (Math.PI * 2)) * SUPPORT_DIRS;
    const i0 = Math.floor(fIdx) % SUPPORT_DIRS;
    const i1 = (i0 + 1) % SUPPORT_DIRS;
    const frac = fIdx - Math.floor(fIdx);
    return lerp(mask.support[i0], mask.support[i1], frac);
  }, []);

  const getSectionBounds = useCallback(() => {
    const slot = slotRef.current;
    const section = sectionRef.current;
    if (!slot || !section) return null;

    const slotRect = slot.getBoundingClientRect();
    const sectionRect = section.getBoundingClientRect();
    const mask = maskDataRef.current;
    const pad = 14;

    // Bounds match the visible die-cut silhouette rather than empty transparent margins
    const visLeft = slotRect.left + slotRect.width * mask.minU;
    const visRight = slotRect.left + slotRect.width * mask.maxU;
    const visTop = slotRect.top + slotRect.height * (1 - mask.maxV);
    const visBottom = slotRect.top + slotRect.height * (1 - mask.minV);

    return {
      minX: sectionRect.left + pad - visLeft,
      maxX: sectionRect.right - pad - visRight,
      minY: sectionRect.top - boundsPaddingY + pad - visTop,
      maxY: sectionRect.bottom + boundsPaddingY - pad - visBottom,
    };
  }, [boundsPaddingY, sectionRef]);

  const toStickerLocalUV = useCallback((clientX: number, clientY: number) => {
    const slot = slotRef.current;
    if (!slot) return { u: 0.5, v: 0.5, lx: 0, ly: 0 };
    const slotRect = slot.getBoundingClientRect();
    const p = physRef.current;

    const cx = slotRect.left + slotRect.width * 0.5 + p.x;
    const cy = slotRect.top + slotRect.height * 0.5 + p.y;

    // Undo CSS-equivalent rotation so hit-testing & corner peels match rendered pixels
    const rad = -degToRad(p.rot);
    const dx = clientX - cx;
    const dy = clientY - cy;
    const rx = dx * Math.cos(rad) - dy * Math.sin(rad);
    const ry = dx * Math.sin(rad) + dy * Math.cos(rad);

    const u = rx / Math.max(1, slotRect.width) + 0.5;
    // WebGL UV v=1 at top, v=0 at bottom
    const v = 0.5 - ry / Math.max(1, slotRect.height);

    return {
      u,
      v,
      lx: (u - 0.5) * aspect,
      ly: v - 0.5,
    };
  }, [aspect]);

  const isHitOnSticker = useCallback(
    (u: number, v: number) => {
      if (u < -0.04 || u > 1.04 || v < -0.04 || v > 1.04) return false;
      const mask = maskDataRef.current;
      if (!mask.ready) {
        return u >= 0.1 && u <= 0.9 && v >= 0 && v <= 1;
      }

      const cx = clamp(Math.round(u * (hitW - 1)), 0, hitW - 1);
      const cy = clamp(Math.round((1 - v) * (hitH - 1)), 0, hitH - 1);

      // Small 2-pixel halo around the die-cut edge makes catching corners feel effortless
      for (let oy = -2; oy <= 2; oy++) {
        const py = cy + oy;
        if (py < 0 || py >= hitH) continue;
        for (let ox = -2; ox <= 2; ox++) {
          const px = cx + ox;
          if (px < 0 || px >= hitW) continue;
          if (mask.alpha[py * hitW + px] > 28) return true;
        }
      }
      return false;
    },
    [hitW, hitH]
  );

  const renderFrame = useCallback(() => {
    const el = stickerRef.current;
    const p = physRef.current;
    if (el) {
      el.style.transform = `translate3d(${p.x.toFixed(2)}px, ${p.y.toFixed(2)}px, 0)`;
    }

    const glState = glStateRef.current;
    if (!glState) {
      // Fallback for non-WebGL browsers
      if (el) {
        const scale = 1 + p.lift * 0.22;
        el.style.transform = `translate3d(${p.x.toFixed(2)}px, ${p.y.toFixed(2)}px, 0) rotate(${p.rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      }
      return;
    }

    const { gl, program, indexCount, tex, uniforms } = glState;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.max(1, Math.round(canvas.clientWidth * dpr));
    const targetH = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
      gl.viewport(0, 0, targetW, targetH);
    }

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(program);

    const dirLen = Math.hypot(p.curlDirX, p.curlDirY) || 1;
    const ndx = p.curlDirX / dirLen;
    const ndy = p.curlDirY / dirLen;
    const edgeDist = getSupportDistance(ndx, ndy);
    // Start fold cleanly right outside the actual silhouette, sliding inward as curl grows
    const peelDepth = p.curlAmount * 0.34;
    const curlOffset = edgeDist + 0.015 - peelDepth;

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(uniforms.uTex, 0);
    gl.uniform1f(uniforms.uAspect, aspect);
    gl.uniform1f(uniforms.uPadScale, PAD_SCALE);
    gl.uniform1f(uniforms.uRotZ, degToRad(p.rot));
    gl.uniform1f(uniforms.uTiltX, p.tiltX);
    gl.uniform1f(uniforms.uTiltY, p.tiltY);
    gl.uniform1f(uniforms.uLiftZ, p.lift);
    gl.uniform2f(uniforms.uFlex, p.flexX, p.flexY);
    gl.uniform2f(uniforms.uGrabLocal, p.grabLocalX, p.grabLocalY);
    gl.uniform1f(uniforms.uGrabStrength, p.grabStrength);
    gl.uniform2f(uniforms.uCurlDir, ndx, ndy);
    gl.uniform1f(uniforms.uCurlOffset, curlOffset);
    gl.uniform1f(uniforms.uCurlRadius, p.curlRadius);
    gl.uniform1f(uniforms.uCurlAmount, p.curlAmount);
    gl.uniform2f(uniforms.uSheenPos, p.sheenX, p.sheenY);
    gl.uniform1f(uniforms.uSheenStrength, p.sheenStrength);

    gl.drawElements(gl.TRIANGLES, indexCount, gl.UNSIGNED_SHORT, 0);
  }, [aspect, getSupportDistance]);

  const ensureLoop = useCallback(() => {
    if (rafRef.current !== null) return;
    let prevTime = performance.now();

    const step = (now: number) => {
      const p = physRef.current;
      const dt = clamp((now - prevTime) / 16.6667, 0.2, 2.2);
      prevTime = now;

      if (reducedMotionRef.current) {
        if (p.mode === 'dragging') {
          p.x = p.dragTargetX;
          p.y = p.dragTargetY;
        } else if (p.mode === 'returning' || p.mode === 'flying') {
          p.x = 0;
          p.y = 0;
          p.mode = 'resting';
        }
        p.vx = 0;
        p.vy = 0;
        p.rot = restRotation;
        p.tiltX = 0;
        p.tiltY = 0;
        p.flexX = 0;
        p.flexY = 0;
        p.curlAmount = 0;
        p.grabStrength = 0;
        p.lift = p.mode === 'dragging' ? 0.14 : 0;
        p.sheenStrength = 0;
        renderFrame();
        rafRef.current = null;
        return;
      }

      if (p.mode === 'dragging') {
        // Responsive crisp spring tracking the pointer with subtle natural momentum
        const prevX = p.x;
        const prevY = p.y;
        const k = 0.34;
        const d = Math.pow(0.62, dt);
        p.vx = (p.vx + (p.dragTargetX - p.x) * k * dt) * d;
        p.vy = (p.vy + (p.dragTargetY - p.y) * k * dt) * d;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        // Instantaneous velocity drives subtle vinyl bend & gentle swing
        const instVx = (p.x - prevX) / dt;
        const instVy = (p.y - prevY) / dt;

        // Pendulum torque from grabbing off-center
        const torque = (p.grabLocalX * instVy - p.grabLocalY * instVx) * 0.45;
        p.targetRot = clamp(restRotation + instVx * 0.42 + torque, restRotation - 20, restRotation + 24);
        p.targetTiltX = clamp(-instVy * 0.011, -0.26, 0.26);
        p.targetTiltY = clamp(instVx * 0.012, -0.28, 0.28);

        // Smooth air-drape curvature lagging softly behind motion (kept subtle & natural)
        p.targetFlexX = clamp(-instVx * 0.011, -0.28, 0.28);
        p.targetFlexY = clamp(instVy * 0.011, -0.28, 0.28);
        p.targetLift = 0.26;
        p.targetGrabStrength = 1;
        p.targetSheenStrength = 0.75;
        p.sheenX = lerp(p.sheenX, clamp(0.5 + instVx * 0.012, 0.15, 0.85), 0.18 * dt);
        p.sheenY = lerp(p.sheenY, clamp(0.5 - instVy * 0.012, 0.15, 0.85), 0.18 * dt);

        // Trailing edge curls gently backward while dragging fast
        const speed = Math.hypot(instVx, instVy);
        if (speed > 2.5) {
          p.targetCurlDirX = lerp(p.targetCurlDirX, -instVx / speed, 0.22 * dt);
          p.targetCurlDirY = lerp(p.targetCurlDirY, instVy / speed, 0.22 * dt);
          p.targetCurlAmount = clamp(0.14 + speed * 0.014, 0.14, 0.52);
          p.targetCurlRadius = 0.14;
        } else {
          p.targetCurlAmount = 0.09;
          p.targetCurlRadius = 0.16;
        }
      } else if (p.mode === 'flying') {
        // Seamless flick inertia across the About Me section with smooth air drag
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        const drag = Math.pow(0.922, dt);
        p.vx *= drag;
        p.vy *= drag;

        // Soft cushioned ricochet off section edges
        const bounds = getSectionBounds();
        if (bounds) {
          const bounce = 0.54;
          if (p.x < bounds.minX) {
            p.x = bounds.minX;
            if (p.vx < 0) {
              const impact = Math.abs(p.vx);
              p.vx = impact * bounce;
              p.vRot += clamp(impact * 0.08, -2.5, 2.5);
              p.targetCurlDirX = -0.96;
              p.targetCurlDirY = 0.12;
              p.curlAmount = Math.max(p.curlAmount, clamp(impact * 0.022, 0.16, 0.58));
              p.vFlexX += clamp(impact * 0.008, 0, 0.16);
            }
          } else if (p.x > bounds.maxX) {
            p.x = bounds.maxX;
            if (p.vx > 0) {
              const impact = Math.abs(p.vx);
              p.vx = -impact * bounce;
              p.vRot -= clamp(impact * 0.08, -2.5, 2.5);
              p.targetCurlDirX = 0.96;
              p.targetCurlDirY = 0.12;
              p.curlAmount = Math.max(p.curlAmount, clamp(impact * 0.022, 0.16, 0.58));
              p.vFlexX -= clamp(impact * 0.008, 0, 0.16);
            }
          }

          if (p.y < bounds.minY) {
            p.y = bounds.minY;
            if (p.vy < 0) {
              const impact = Math.abs(p.vy);
              p.vy = impact * bounce;
              p.targetCurlDirX = 0.12;
              p.targetCurlDirY = 0.96;
              p.curlAmount = Math.max(p.curlAmount, clamp(impact * 0.022, 0.16, 0.58));
              p.vFlexY -= clamp(impact * 0.008, 0, 0.16);
            }
          } else if (p.y > bounds.maxY) {
            p.y = bounds.maxY;
            if (p.vy > 0) {
              const impact = Math.abs(p.vy);
              p.vy = -impact * bounce;
              p.targetCurlDirX = 0.12;
              p.targetCurlDirY = -0.96;
              p.curlAmount = Math.max(p.curlAmount, clamp(impact * 0.022, 0.16, 0.58));
              p.vFlexY += clamp(impact * 0.008, 0, 0.16);
            }
          }
        }

        const speed = Math.hypot(p.vx, p.vy);
        p.targetLift = clamp(speed * 0.011, 0, 0.34);
        p.targetTiltX = clamp(-p.vy * 0.0085, -0.24, 0.24);
        p.targetTiltY = clamp(p.vx * 0.009, -0.26, 0.26);
        p.targetFlexX = clamp(-p.vx * 0.0085, -0.24, 0.24);
        p.targetFlexY = clamp(p.vy * 0.0085, -0.24, 0.24);
        p.targetGrabStrength = 0;

        // Subtle angular spin dampens naturally so it lands cleanly without tumbling wildly
        p.rot += p.vRot * dt;
        p.vRot *= Math.pow(0.89, dt);
        // Gently bias final resting angle to stay attractive & readable
        p.targetRot = clamp(p.rot, restRotation - 22, restRotation + 26);

        if (speed > 2.2) {
          p.targetCurlDirX = lerp(p.targetCurlDirX, -p.vx / speed, 0.15 * dt);
          p.targetCurlDirY = lerp(p.targetCurlDirY, p.vy / speed, 0.15 * dt);
          p.targetCurlAmount = clamp(speed * 0.016, 0.08, 0.5);
          p.targetCurlRadius = 0.135;
          p.targetSheenStrength = clamp(speed * 0.025, 0.15, 0.72);
          p.sheenX = lerp(p.sheenX, clamp(0.5 + p.vx * 0.01, 0.15, 0.85), 0.14 * dt);
          p.sheenY = lerp(p.sheenY, clamp(0.5 - p.vy * 0.01, 0.15, 0.85), 0.14 * dt);
        } else {
          // Settle down smoothly onto the surface where it landed
          p.targetCurlAmount = 0;
          p.targetSheenStrength = 0;
          p.targetTiltX = 0;
          p.targetTiltY = 0;
          p.targetFlexX = 0;
          p.targetFlexY = 0;
        }

        if (speed < 0.22 && Math.abs(p.vRot) < 0.08) {
          p.vx = 0;
          p.vy = 0;
          p.vRot = 0;
          p.mode = 'resting';
          p.targetLift = 0;
          p.targetTiltX = 0;
          p.targetTiltY = 0;
          p.targetFlexX = 0;
          p.targetFlexY = 0;
          p.targetCurlAmount = 0;
          p.targetSheenStrength = 0;
        }
      } else if (p.mode === 'returning') {
        // Elastic glide right back to the sticky home spot on leaving the About section
        const k = 0.125;
        const d = Math.pow(0.76, dt);
        p.vx = (p.vx + (0 - p.x) * k * dt) * d;
        p.vy = (p.vy + (0 - p.y) * k * dt) * d;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        p.targetRot = restRotation;
        p.targetTiltX = clamp(-p.vy * 0.006, -0.18, 0.18);
        p.targetTiltY = clamp(p.vx * 0.006, -0.18, 0.18);
        p.targetFlexX = clamp(-p.vx * 0.006, -0.16, 0.16);
        p.targetFlexY = clamp(p.vy * 0.006, -0.16, 0.16);
        p.targetLift = clamp(Math.hypot(p.x, p.y) * 0.0008, 0, 0.24);
        p.targetGrabStrength = 0;
        p.targetCurlAmount = clamp(Math.hypot(p.vx, p.vy) * 0.008, 0, 0.25);
        p.targetSheenStrength = 0;

        if (Math.hypot(p.x, p.y) < 0.25 && Math.hypot(p.vx, p.vy) < 0.15) {
          p.x = 0;
          p.y = 0;
          p.vx = 0;
          p.vy = 0;
          p.mode = 'resting';
          p.targetTiltX = 0;
          p.targetTiltY = 0;
          p.targetFlexX = 0;
          p.targetFlexY = 0;
          p.targetLift = 0;
          p.targetCurlAmount = 0;
        }
      }

      // Smooth spring integration for rotation, tilt, flexible bow, lift & peel curl
      if (p.mode !== 'flying') {
        const kRot = p.mode === 'dragging' ? 0.22 : 0.13;
        const dRot = Math.pow(p.mode === 'dragging' ? 0.72 : 0.75, dt);
        p.vRot = (p.vRot + (p.targetRot - p.rot) * kRot * dt) * dRot;
        p.rot += p.vRot * dt;
      }

      const kTilt = 0.2;
      const dTilt = Math.pow(0.72, dt);
      p.vTiltX = (p.vTiltX + (p.targetTiltX - p.tiltX) * kTilt * dt) * dTilt;
      p.tiltX += p.vTiltX * dt;
      p.vTiltY = (p.vTiltY + (p.targetTiltY - p.tiltY) * kTilt * dt) * dTilt;
      p.tiltY += p.vTiltY * dt;

      const kFlex = 0.19;
      const dFlex = Math.pow(0.71, dt);
      p.vFlexX = (p.vFlexX + (p.targetFlexX - p.flexX) * kFlex * dt) * dFlex;
      p.flexX += p.vFlexX * dt;
      p.vFlexY = (p.vFlexY + (p.targetFlexY - p.flexY) * kFlex * dt) * dFlex;
      p.flexY += p.vFlexY * dt;

      const kLift = 0.22;
      const dLift = Math.pow(0.7, dt);
      p.vLift = (p.vLift + (p.targetLift - p.lift) * kLift * dt) * dLift;
      p.lift += p.vLift * dt;

      p.grabStrength = lerp(p.grabStrength, p.targetGrabStrength, 0.2 * dt);

      // Curl direction follows smoothly; curl amount springs crisply like real vinyl
      p.curlDirX = lerp(p.curlDirX, p.targetCurlDirX, 0.22 * dt);
      p.curlDirY = lerp(p.curlDirY, p.targetCurlDirY, 0.22 * dt);
      p.curlRadius = lerp(p.curlRadius, p.targetCurlRadius, 0.18 * dt);

      const kCurl = 0.22;
      const dCurl = Math.pow(0.72, dt);
      p.vCurlAmount = (p.vCurlAmount + (p.targetCurlAmount - p.curlAmount) * kCurl * dt) * dCurl;
      p.curlAmount = clamp(p.curlAmount + p.vCurlAmount * dt, 0, 1);

      p.sheenStrength = lerp(p.sheenStrength, p.targetSheenStrength, 0.16 * dt);

      renderFrame();

      const settled =
        p.mode === 'resting' &&
        Math.abs(p.targetRot - p.rot) < 0.05 &&
        Math.abs(p.vRot) < 0.04 &&
        Math.abs(p.targetTiltX - p.tiltX) < 0.002 &&
        Math.abs(p.targetTiltY - p.tiltY) < 0.002 &&
        Math.abs(p.targetFlexX - p.flexX) < 0.002 &&
        Math.abs(p.targetFlexY - p.flexY) < 0.002 &&
        Math.abs(p.targetLift - p.lift) < 0.003 &&
        Math.abs(p.targetCurlAmount - p.curlAmount) < 0.003 &&
        Math.abs(p.targetSheenStrength - p.sheenStrength) < 0.01 &&
        Math.abs(p.targetGrabStrength - p.grabStrength) < 0.01;

      if (settled) {
        p.rot = p.targetRot;
        p.vRot = 0;
        p.tiltX = p.targetTiltX;
        p.tiltY = p.targetTiltY;
        p.flexX = p.targetFlexX;
        p.flexY = p.targetFlexY;
        p.lift = p.targetLift;
        p.curlAmount = p.targetCurlAmount;
        p.sheenStrength = p.targetSheenStrength;
        p.grabStrength = p.targetGrabStrength;
        renderFrame();
        rafRef.current = null;
        return;
      }

      rafRef.current = window.requestAnimationFrame(step);
    };

    rafRef.current = window.requestAnimationFrame(step);
  }, [getSectionBounds, renderFrame]);

  const resetHome = useCallback(() => {
    const p = physRef.current;
    p.pointerId = -1;
    p.samples = [];
    p.mode = 'returning';
    p.targetRot = restRotation;
    p.targetTiltX = 0;
    p.targetTiltY = 0;
    p.targetFlexX = 0;
    p.targetFlexY = 0;
    p.targetLift = 0;
    p.targetGrabStrength = 0;
    p.targetCurlAmount = 0;
    p.targetSheenStrength = 0;
    setIsDragging(false);
    setIsHovered(false);
    ensureLoop();
  }, [ensureLoop, restRotation]);

  // Initialize WebGL mesh + load sticker PNG & precompute alpha hull
  useEffect(() => {
    reducedMotionRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let disposed = false;
    const canvas = canvasRef.current;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = src;

    const buildAlphaHull = (loadedImg: HTMLImageElement) => {
      const off = document.createElement('canvas');
      off.width = hitW;
      off.height = hitH;
      const ctx = off.getContext('2d');
      if (!ctx) return;

      ctx.clearRect(0, 0, hitW, hitH);
      ctx.drawImage(loadedImg, 0, 0, hitW, hitH);
      const data = ctx.getImageData(0, 0, hitW, hitH).data;
      const alpha = new Uint8Array(hitW * hitH);
      const support = new Float32Array(SUPPORT_DIRS).fill(0.15);

      let minX = hitW;
      let maxX = 0;
      let minY = hitH;
      let maxY = 0;

      const opaquePts: Array<[number, number]> = [];

      for (let y = 0; y < hitH; y++) {
        for (let x = 0; x < hitW; x++) {
          const a = data[(y * hitW + x) * 4 + 3];
          alpha[y * hitW + x] = a;
          if (a > 30) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
            const lx = ((x + 0.5) / hitW - 0.5) * aspect;
            const ly = 0.5 - (y + 0.5) / hitH;
            opaquePts.push([lx, ly]);
          }
        }
      }

      // Compute exact max projection in every direction so curl folds kiss the real die-cut border
      for (let i = 0; i < SUPPORT_DIRS; i++) {
        const angle = (i / SUPPORT_DIRS) * Math.PI * 2;
        const dx = Math.cos(angle);
        const dy = Math.sin(angle);
        let maxDot = 0.15;
        for (let k = 0; k < opaquePts.length; k++) {
          const pt = opaquePts[k];
          const dot = pt[0] * dx + pt[1] * dy;
          if (dot > maxDot) maxDot = dot;
        }
        support[i] = maxDot;
      }

      maskDataRef.current = {
        alpha,
        support,
        minU: clamp(minX / hitW, 0, 0.45),
        maxU: clamp((maxX + 1) / hitW, 0.55, 1),
        minV: clamp(1 - (maxY + 1) / hitH, 0, 0.45),
        maxV: clamp(1 - minY / hitH, 0.55, 1),
        ready: true,
      };
    };

    const initWebGL = (loadedImg: HTMLImageElement) => {
      if (!canvas) return;
      const gl = canvas.getContext('webgl', {
        alpha: true,
        antialias: true,
        premultipliedAlpha: true,
        depth: true,
      });
      if (!gl) return;

      const program = createProgram(gl);
      if (!program) return;

      const { data, indices } = buildGridGeometry();
      const vbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);

      const ibo = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

      const aPos = gl.getAttribLocation(program, 'aPos');
      const aUv = gl.getAttribLocation(program, 'aUv');
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 16, 0);
      gl.enableVertexAttribArray(aUv);
      gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 16, 8);

      const tex = gl.createTexture();
      if (!tex) return;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, loadedImg);

      gl.disable(gl.CULL_FACE);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      const uniformNames = [
        'uTex',
        'uAspect',
        'uPadScale',
        'uRotZ',
        'uTiltX',
        'uTiltY',
        'uLiftZ',
        'uFlex',
        'uGrabLocal',
        'uGrabStrength',
        'uCurlDir',
        'uCurlOffset',
        'uCurlRadius',
        'uCurlAmount',
        'uSheenPos',
        'uSheenStrength',
      ];
      const uniforms: Record<string, WebGLUniformLocation | null> = {};
      for (const name of uniformNames) {
        uniforms[name] = gl.getUniformLocation(program, name);
      }

      glStateRef.current = {
        gl,
        program,
        indexCount: indices.length,
        tex,
        uniforms,
        vbo,
        ibo,
      };
      setWebglReady(true);
      renderFrame();
    };

    img.onload = () => {
      if (disposed) return;
      buildAlphaHull(img);
      initWebGL(img);
    };

    renderFrame();

    const handleResize = () => renderFrame();
    window.addEventListener('resize', handleResize);

    return () => {
      disposed = true;
      window.removeEventListener('resize', handleResize);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      const glState = glStateRef.current;
      if (glState) {
        glState.gl.deleteTexture(glState.tex);
        if (glState.vbo) glState.gl.deleteBuffer(glState.vbo);
        if (glState.ibo) glState.gl.deleteBuffer(glState.ibo);
        glState.gl.deleteProgram(glState.program);
        glStateRef.current = null;
      }
    };
  }, [aspect, hitH, hitW, renderFrame, src]);

  // Snap smoothly back home & lock dragging once the user leaves the section
  useEffect(() => {
    if (!draggable) {
      setInSection(true);
      return;
    }

    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = Boolean(entries[0]?.isIntersecting);
        setInSection(visible);
        if (!visible) {
          resetHome();
        }
      },
      {
        threshold: 0.06,
        rootMargin:
          boundsPaddingY > 0
            ? `${boundsPaddingY}px 0px ${boundsPaddingY}px 0px`
            : '0px',
      }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, [boundsPaddingY, draggable, sectionRef, resetHome]);

  const startDragAt = useCallback(
    (clientX: number, clientY: number, pointerId: number) => {
      if (!draggable || !inSection) return;
      const { u, v, lx, ly } = toStickerLocalUV(clientX, clientY);
      if (!isHitOnSticker(u, v)) return;

      const p = physRef.current;
      const now = performance.now();

      // Catch effortlessly even mid-flight!
      p.mode = 'dragging';
      p.pointerId = pointerId;
      p.grabOffsetX = clientX - p.x;
      p.grabOffsetY = clientY - p.y;
      p.dragTargetX = p.x;
      p.dragTargetY = p.y;
      p.grabLocalX = lx;
      p.grabLocalY = ly;
      p.targetGrabStrength = 1;
      p.targetLift = 0.26;
      p.vLift += 0.045;
      p.samples = [{ x: clientX, y: clientY, t: now }];

      // Slight peel toward grabbed edge
      const gLen = Math.hypot(lx, ly);
      if (gLen > 0.08) {
        p.targetCurlDirX = lx / gLen;
        p.targetCurlDirY = ly / gLen;
        p.targetCurlAmount = 0.26;
        p.targetCurlRadius = 0.125;
      }

      setIsDragging(true);
      setIsHovered(true);
      ensureLoop();
    },
    [draggable, ensureLoop, inSection, isHitOnSticker, toStickerLocalUV]
  );

  const moveDragAt = useCallback(
    (clientX: number, clientY: number) => {
      const p = physRef.current;
      if (p.mode !== 'dragging') return;

      const now = performance.now();
      const rawX = clientX - p.grabOffsetX;
      const rawY = clientY - p.grabOffsetY;

      const bounds = getSectionBounds();
      if (bounds) {
        p.dragTargetX = clamp(rawX, bounds.minX, bounds.maxX);
        p.dragTargetY = clamp(rawY, bounds.minY, bounds.maxY);
      } else {
        p.dragTargetX = rawX;
        p.dragTargetY = rawY;
      }

      // Keep recent 100ms window of pointer samples for silky accurate flick inertia
      p.samples.push({ x: clientX, y: clientY, t: now });
      const cutoff = now - 105;
      while (p.samples.length > 2 && p.samples[0].t < cutoff) {
        p.samples.shift();
      }

      ensureLoop();
    },
    [ensureLoop, getSectionBounds]
  );

  const endDragAt = useCallback(() => {
    const p = physRef.current;
    if (p.mode !== 'dragging') return;

    // Compute smooth weighted release velocity (in px per 16.67ms frame)
    const now = performance.now();
    const recent = p.samples.filter((s) => now - s.t <= 105);
    let releaseVx = 0;
    let releaseVy = 0;

    if (recent.length >= 2) {
      const first = recent[0];
      const last = recent[recent.length - 1];
      const elapsed = Math.max(8, last.t - first.t);
      releaseVx = ((last.x - first.x) / elapsed) * 16.67;
      releaseVy = ((last.y - first.y) / elapsed) * 16.67;
    }

    const vx = clamp(releaseVx * 0.85 + p.vx * 0.25, -52, 52);
    const vy = clamp(releaseVy * 0.85 + p.vy * 0.25, -52, 52);
    const speed = Math.hypot(vx, vy);

    p.pointerId = -1;
    p.samples = [];
    p.targetGrabStrength = 0;
    setIsDragging(false);

    if (speed > 2.4 && !reducedMotionRef.current) {
      // Flick! Launch seamlessly across the section with smooth momentum
      p.mode = 'flying';
      p.vx = vx * 1.12;
      p.vy = vy * 1.12;
      const spin = (p.grabLocalX * vy - p.grabLocalY * vx) * 0.14;
      p.vRot = clamp(spin, -4.5, 4.5);
    } else {
      // Gentle calm placement right where dropped — slight tactile stick-down settle
      p.mode = 'resting';
      p.vx = 0;
      p.vy = 0;
      p.targetRot = clamp(p.rot * 0.55 + restRotation * 0.45, restRotation - 12, restRotation + 16);
      p.targetTiltX = 0;
      p.targetTiltY = 0;
      p.targetFlexX = 0;
      p.targetFlexY = 0;
      p.targetLift = 0;
      p.vLift -= 0.04;
      p.targetCurlAmount = 0;
      p.targetSheenStrength = 0;
    }

    ensureLoop();
  }, [ensureLoop, restRotation]);

  const hoverAt = useCallback(
    (clientX: number, clientY: number) => {
      const p = physRef.current;
      if (!inSection || p.mode === 'dragging') return;

      const { u, v, lx, ly } = toStickerLocalUV(clientX, clientY);
      setIsHovered(true);

      // Gentle hover tilt & crisp corner peel tracking nearest die-cut edge
      const bend = Math.max(0.5, edgeBend);
      p.targetTiltX = clamp((0.5 - v) * 0.24 * bend, -0.2, 0.2);
      p.targetTiltY = clamp((u - 0.5) * 0.24 * bend, -0.2, 0.2);
      p.targetLift = 0.08 + Math.max(0, bend - 1) * 0.06;
      p.sheenX = lerp(p.sheenX, u, 0.35);
      p.sheenY = lerp(p.sheenY, v, 0.35);
      p.targetSheenStrength = 0.58;

      const distFromCenter = Math.hypot(lx, ly);
      if (distFromCenter > 0.05) {
        p.targetCurlDirX = lx / distFromCenter;
        p.targetCurlDirY = ly / distFromCenter;
        p.targetCurlAmount = clamp((distFromCenter - 0.12) * 1.45 * bend, 0.1 * bend, Math.min(0.76, 0.52 * bend));
        p.targetCurlRadius = 0.115 * (1 + clamp(bend - 1, 0, 0.8) * 0.22);
      }

      ensureLoop();
    },
    [edgeBend, ensureLoop, inSection, toStickerLocalUV]
  );

  const hoverLeave = useCallback(() => {
    const p = physRef.current;
    if (p.mode === 'dragging') return;
    setIsHovered(false);
    if (p.mode === 'resting') {
      p.targetTiltX = 0;
      p.targetTiltY = 0;
      p.targetLift = 0;
      p.targetCurlAmount = 0;
      p.targetSheenStrength = 0;
      ensureLoop();
    }
  }, [ensureLoop]);

  // Register draggable stickers with the section hub so even stickers behind text/cards stay reachable anywhere in the section
  const handlersRef = useRef({
    effectivePriority,
    inSection,
    draggable,
    toStickerLocalUV,
    isHitOnSticker,
    hoverAt,
    hoverLeave,
    startDragAt,
    moveDragAt,
    endDragAt,
  });
  handlersRef.current = {
    effectivePriority,
    inSection,
    draggable,
    toStickerLocalUV,
    isHitOnSticker,
    hoverAt,
    hoverLeave,
    startDragAt,
    moveDragAt,
    endDragAt,
  };

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const controller: StickerController = {
      getPriority: () => handlersRef.current.effectivePriority,
      isDragging: () => physRef.current.mode === 'dragging',
      canHover: () => handlersRef.current.inSection,
      canDrag: () => handlersRef.current.draggable && handlersRef.current.inSection,
      hitTest: (clientX, clientY) => {
        const { u, v } = handlersRef.current.toStickerLocalUV(clientX, clientY);
        return handlersRef.current.isHitOnSticker(u, v);
      },
      hoverMove: (clientX, clientY) => handlersRef.current.hoverAt(clientX, clientY),
      hoverLeave: () => handlersRef.current.hoverLeave(),
      startDrag: (clientX, clientY, pointerId) =>
        handlersRef.current.startDragAt(clientX, clientY, pointerId),
      moveDrag: (clientX, clientY) => handlersRef.current.moveDragAt(clientX, clientY),
      endDrag: () => handlersRef.current.endDragAt(),
    };

    return registerSectionSticker(section, controller);
  }, [sectionRef]);

  const shadowFilter = isDragging
    ? 'drop-shadow(0 28px 32px rgba(0, 0, 0, 0.78)) drop-shadow(0 8px 18px rgba(247, 75, 0, 0.24))'
    : isHovered
      ? 'drop-shadow(0 16px 22px rgba(0, 0, 0, 0.65)) drop-shadow(0 4px 12px rgba(247, 75, 0, 0.14))'
      : 'drop-shadow(0 10px 18px rgba(0, 0, 0, 0.54))';

  const zClass = behindContent
    ? behindZClass
    : isDragging
      ? 'z-40'
      : inSection
        ? 'z-30'
        : 'z-20';

  return (
    <div
      ref={slotRef}
      style={{ aspectRatio: `${imgWidth} / ${imgHeight}` }}
      className={`relative shrink-0 select-none ${className}`}
    >
      <div
        ref={stickerRef}
        role="img"
        aria-label={ariaLabel}
        className={`relative w-full h-full select-none will-change-transform ${zClass} ${
          draggable && boundsPaddingY <= 0
            ? 'pointer-events-none'
            : inSection
              ? 'pointer-events-auto'
              : 'pointer-events-none'
        } ${draggable && isDragging ? 'cursor-grabbing' : draggable && isHovered ? 'cursor-grab' : ''}`}
      >
        {/* Padded WebGL surface renders flexible vinyl drape, corner peel curl & matte backing */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          style={{ filter: shadowFilter }}
          className={`pointer-events-none absolute -inset-[38%] w-[176%] h-[176%] transition-[filter] duration-200 ease-out ${
            webglReady ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Fallback image before WebGL initializes or if WebGL is unavailable */}
        {!webglReady && (
          <img
            src={src}
            alt={alt}
            loading="lazy"
            decoding="async"
            draggable={false}
            style={{ filter: shadowFilter }}
            className="block w-full h-full object-contain pointer-events-none select-none"
          />
        )}
      </div>
    </div>
  );
}
