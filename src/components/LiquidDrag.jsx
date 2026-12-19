import { useCallback, useEffect, useRef, useState } from 'react';
import { Mesh, Program, Renderer, Texture, Triangle } from 'ogl';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

function drawRoundedRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function drawStar(ctx, cx, cy, outerRadius, innerRadius, color) {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    const r = i % 2 === 0 ? outerRadius : innerRadius;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function wrapLines(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let current = '';

  for (let i = 0; i < words.length; i++) {
    const candidate = current ? `${current} ${words[i]}` : words[i];
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = words[i];
    }
  }
  if (current) lines.push(current);
  return lines;
}

function getInitials(name = 'Client') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}

/**
 * Renders a crisp high-DPI Client Review card onto a Canvas2D surface for WebGL texture sampling.
 */
function paintReviewCard(canvas, review, { width, height, dpr, isDark, avatarImg }) {
  const w = Math.max(width, 280);
  const h = Math.max(height, 260);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);

  const isCompact = w < 580;
  const padX = isCompact ? 26 : 44;
  const padY = isCompact ? 26 : 38;
  const cardRadius = 28;

  // Card Background Fill
  drawRoundedRect(ctx, 1, 1, w - 2, h - 2, cardRadius);
  const bgGrad = ctx.createLinearGradient(0, 0, w, h);
  if (isDark) {
    bgGrad.addColorStop(0, '#0C205A');
    bgGrad.addColorStop(0.55, '#091845');
    bgGrad.addColorStop(1, '#071336');
  } else {
    bgGrad.addColorStop(0, '#FFFFFF');
    bgGrad.addColorStop(0.55, '#F8FBFF');
    bgGrad.addColorStop(1, '#EFF6FF');
  }
  ctx.fillStyle = bgGrad;
  ctx.fill();

  ctx.save();
  ctx.clip();

  // Subtle ambient blue aura blob inside card
  const auraGrad = ctx.createRadialGradient(w * 0.88, h * 0.14, 12, w * 0.88, h * 0.14, w * 0.45);
  if (isDark) {
    auraGrad.addColorStop(0, 'rgba(56, 189, 248, 0.20)');
    auraGrad.addColorStop(1, 'rgba(37, 99, 235, 0)');
  } else {
    auraGrad.addColorStop(0, 'rgba(147, 197, 253, 0.34)');
    auraGrad.addColorStop(1, 'rgba(239, 246, 255, 0)');
  }
  ctx.fillStyle = auraGrad;
  ctx.fillRect(0, 0, w, h);

  // Decorative background quotation mark
  ctx.font = `800 ${isCompact ? 82 : 112}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillStyle = isDark ? 'rgba(96, 165, 250, 0.08)' : 'rgba(37, 99, 235, 0.06)';
  ctx.fillText('”', w - padX - (isCompact ? 42 : 60), padY + (isCompact ? 56 : 74));

  // Header: 5 Stars + Rating Score
  const starColor = isDark ? '#60A5FA' : '#2563EB';
  const starCount = review.rating ?? 5;
  const starY = padY + 9;
  for (let i = 0; i < starCount; i++) {
    drawStar(ctx, padX + 8 + i * 20, starY, 7.5, 3.4, starColor);
  }

  ctx.font = '700 12px "Sora", "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = isDark ? '#93C5FD' : '#2563EB';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${starCount}.0 / 5.0`, padX + starCount * 20 + 8, starY + 0.5);

  // Quote Text
  const quoteFontSize = isCompact ? 15.5 : 19.5;
  const lineHeight = quoteFontSize * 1.56;
  ctx.font = `500 ${quoteFontSize}px "Inter", system-ui, sans-serif`;
  ctx.fillStyle = isDark ? '#FFFFFF' : '#0B1B3A';
  ctx.textBaseline = 'top';

  const maxTextWidth = w - padX * 2;
  const lines = wrapLines(ctx, `“${review.quote}”`, maxTextWidth);
  const maxLines = isCompact ? 5 : 4;
  const startQuoteY = padY + (isCompact ? 34 : 44);

  lines.slice(0, maxLines).forEach((line, idx) => {
    let text = line;
    if (idx === maxLines - 1 && lines.length > maxLines) {
      text = `${line.replace(/[”\s]+$/, '')}…”`;
    }
    ctx.fillText(text, padX, startQuoteY + idx * lineHeight);
  });

  // Footer Divider Hairline
  const footerHeight = isCompact ? 92 : 64;
  const dividerY = h - padY - footerHeight;
  ctx.strokeStyle = isDark ? 'rgba(59, 130, 246, 0.30)' : 'rgba(191, 219, 254, 0.85)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padX, dividerY);
  ctx.lineTo(w - padX, dividerY);
  ctx.stroke();

  // Avatar Circle
  const avatarR = isCompact ? 19 : 22;
  const avatarCx = padX + avatarR;
  const avatarCy = dividerY + (isCompact ? 26 : 34);

  ctx.save();
  ctx.beginPath();
  ctx.arc(avatarCx, avatarCy, avatarR, 0, Math.PI * 2);
  ctx.closePath();
  ctx.fillStyle = isDark ? 'rgba(29, 78, 216, 0.38)' : '#EFF6FF';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = isDark ? 'rgba(96, 165, 250, 0.48)' : '#BFDBFE';
  ctx.stroke();
  ctx.clip();

  let drewAvatar = false;
  if (avatarImg && avatarImg.complete && avatarImg.naturalWidth > 0) {
    try {
      ctx.drawImage(
        avatarImg,
        avatarCx - avatarR,
        avatarCy - avatarR,
        avatarR * 2,
        avatarR * 2
      );
      drewAvatar = true;
    } catch {
      drewAvatar = false;
    }
  }
  if (!drewAvatar) {
    ctx.font = `700 ${isCompact ? 12 : 14}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = isDark ? '#93C5FD' : '#1D4ED8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(getInitials(review.name), avatarCx, avatarCy + 0.5);
    ctx.textAlign = 'left';
  }
  ctx.restore();

  // Author Name & Role
  const authorX = padX + avatarR * 2 + 13;
  ctx.textBaseline = 'top';
  ctx.font = `700 ${isCompact ? 14 : 15.5}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillStyle = isDark ? '#FFFFFF' : '#0B1B3A';
  ctx.fillText(review.name, authorX, avatarCy - 17);

  ctx.font = `500 ${isCompact ? 12 : 13}px "Inter", sans-serif`;
  ctx.fillStyle = isDark ? '#BFD9FF' : '#475569';
  ctx.fillText(review.role, authorX, avatarCy + 3);

  // Project Tag Pill
  if (review.project) {
    ctx.font = `600 ${isCompact ? 10.5 : 11.5}px "JetBrains Mono", monospace`;
    const tagTextWidth = ctx.measureText(review.project).width;
    const tagPadX = 12;
    const tagW = tagTextWidth + tagPadX * 2;
    const tagH = isCompact ? 24 : 28;
    const tagX = isCompact ? padX : w - padX - tagW;
    const tagY = isCompact ? dividerY + 56 : avatarCy - tagH / 2;

    drawRoundedRect(ctx, tagX, tagY, tagW, tagH, tagH / 2);
    ctx.fillStyle = isDark ? 'rgba(29, 78, 216, 0.35)' : '#EFF6FF';
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = isDark ? 'rgba(59, 130, 246, 0.48)' : '#BFDBFE';
    ctx.stroke();

    ctx.fillStyle = isDark ? '#93C5FD' : '#1D4ED8';
    ctx.textBaseline = 'middle';
    ctx.fillText(review.project, tagX + tagPadX, tagY + tagH / 2 + 0.5);
  }

  ctx.restore();

  // Outer Glass Hairline Border
  drawRoundedRect(ctx, 1, 1, w - 2, h - 2, cardRadius);
  ctx.lineWidth = 1.25;
  ctx.strokeStyle = isDark ? 'rgba(59, 130, 246, 0.42)' : 'rgba(147, 197, 253, 0.72)';
  ctx.stroke();

  ctx.restore();
}

const VERTEX_SHADER = `
  attribute vec2 position;
  attribute vec2 uv;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;

  uniform sampler2D uCurrTex;
  uniform sampler2D uNextTex;
  uniform float uProgress;
  uniform float uVelocity;
  uniform float uDistortion;
  uniform float uDispersion;
  uniform float uShine;
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uHover;

  varying vec2 vUv;

  vec4 sampleChromatic(sampler2D tex, vec2 uv, vec2 shift) {
    float r = texture2D(tex, clamp(uv + shift, 0.002, 0.998)).r;
    float g = texture2D(tex, clamp(uv, 0.002, 0.998)).g;
    float b = texture2D(tex, clamp(uv - shift, 0.002, 0.998)).b;
    float a = texture2D(tex, clamp(uv, 0.002, 0.998)).a;
    return vec4(r, g, b, a);
  }

  void main() {
    float p = clamp(uProgress, 0.0, 1.0);
    float vel = clamp(abs(uVelocity), 0.0, 2.5);
    float waveAmt = sin(p * 3.14159265);
    float motion = clamp(waveAmt + vel * 0.38, 0.0, 1.35);

    // Subtle pointer lens distortion while hovering/dragging
    vec2 toPointer = vUv - uPointer;
    float pDist = length(toPointer);
    float pRipple = smoothstep(0.32, 0.0, pDist) * uHover * (0.004 + 0.008 * clamp(vel, 0.0, 1.0)) * uDistortion;
    vec2 pointerDisp = normalize(toPointer + vec2(0.0001)) * pRipple * sin(uTime * 3.2 - pDist * 18.0);

    // Liquid fold wave across card during slide transition / drag
    float foldWave = sin(vUv.y * 7.0 + uTime * 2.4 + p * 6.2831) * 0.036 * waveAmt * uDistortion;
    float swirlY = cos(vUv.x * 6.0 - uTime * 2.0) * 0.016 * waveAmt * uDistortion;

    float w = 0.28;
    float sweep = mix(1.0 + w, -w, p);
    float seam = smoothstep(sweep - w, sweep + w, vUv.x + foldWave);

    vec2 uvCurr = vUv + vec2(p * 0.14 + foldWave, swirlY) + pointerDisp;
    vec2 uvNext = vUv + vec2((p - 1.0) * 0.14 - foldWave, -swirlY) + pointerDisp;

    // Chromatic RGB dispersion stronger along high-velocity / liquid seam
    float edgeBand = sin(seam * 3.14159265);
    vec2 rgbShift = vec2(
      (0.013 * waveAmt + 0.011 * edgeBand + 0.005 * vel * waveAmt + pRipple * 0.3) * uDispersion,
      0.004 * waveAmt * uDispersion
    );

    vec4 colCurr = sampleChromatic(uCurrTex, uvCurr, rgbShift);
    vec4 colNext = sampleChromatic(uNextTex, uvNext, rgbShift);

    vec4 color = mix(colCurr, colNext, seam);

    // Specular liquid glass shine sweeping across the curved transition crest
    float crest = smoothstep(0.18, 0.0, abs(vUv.x + foldWave - sweep));
    float highlight = (crest * waveAmt * 0.34 + edgeBand * vel * 0.08) * uShine;
    color.rgb += vec3(0.45, 0.76, 1.0) * highlight * color.a;

    gl_FragColor = color;
  }
`;

/**
 * Interactive WebGL LiquidDrag Carousel (OGL shader) with drag momentum,
 * arrow buttons, keyboard navigation, HiDPI typography textures, and reduced-motion fallback.
 */
export default function LiquidDrag({
  items = [],
  isDark = false,
  initialIndex = 0,
  duration = 0.85,
  dragSensitivity = 1,
  distortion = 1,
  dispersion = 1,
  shine = 1,
  maxDpr = 2,
  draggable = true,
  keyboard = true,
  showArrows = true,
  loop = true,
  autoPlayMs = 5400,
  onIndexChange,
  className = 'mx-auto max-w-3xl',
  stageClassName = 'h-[355px] sm:h-[320px]',
}) {
  const prefersReduced = useReducedMotion();
  const stageRef = useRef(null);
  const canvasHostRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [isDragging, setIsDragging] = useState(false);
  const [paused, setPaused] = useState(false);
  const [webglReady, setWebglReady] = useState(true);

  const count = items.length;
  const scrollState = useRef({
    current: initialIndex,
    target: initialIndex,
    velocity: 0,
    isDragging: false,
    startX: 0,
    lastX: 0,
    startTarget: initialIndex,
    pointer: [0.5, 0.5],
    hover: 0,
    targetHover: 0,
  });

  const texturesRef = useRef([]);
  const offscreenCanvasesRef = useRef([]);
  const avatarImagesRef = useRef({});
  const activeIndexRef = useRef(initialIndex);

  const wrapIndex = useCallback(
    (idx) => {
      if (count <= 0) return 0;
      if (loop) return ((idx % count) + count) % count;
      return Math.max(0, Math.min(count - 1, idx));
    },
    [count, loop]
  );

  const goTo = useCallback(
    (nextStep) => {
      if (count <= 1) return;
      const state = scrollState.current;
      const currentRounded = Math.round(state.target);
      const nextTarget =
        typeof nextStep === 'function' ? nextStep(currentRounded) : nextStep;

      if (!loop) {
        state.target = Math.max(0, Math.min(count - 1, nextTarget));
      } else {
        state.target = nextTarget;
      }

      const wrapped = wrapIndex(Math.round(state.target));
      activeIndexRef.current = wrapped;
      setActiveIndex(wrapped);
      onIndexChange?.(wrapped);
    },
    [count, loop, onIndexChange, wrapIndex]
  );

  const handlePrev = useCallback(() => goTo((cur) => cur - 1), [goTo]);
  const handleNext = useCallback(() => goTo((cur) => cur + 1), [goTo]);

  // Preload review avatars cleanly
  useEffect(() => {
    items.forEach((item) => {
      if (!item.avatar || avatarImagesRef.current[item.id]) return;
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = item.avatar;
      img.onload = () => {
        avatarImagesRef.current[item.id] = img;
        const idx = items.findIndex((entry) => entry.id === item.id);
        const canvas = offscreenCanvasesRef.current[idx];
        const tex = texturesRef.current[idx];
        const host = canvasHostRef.current;
        if (canvas && tex && host) {
          const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
          paintReviewCard(canvas, item, {
            width: host.clientWidth,
            height: host.clientHeight,
            dpr,
            isDark,
            avatarImg: img,
          });
          tex.image = canvas;
          tex.needsUpdate = true;
        }
      };
    });
  }, [items, isDark, maxDpr]);

  // Auto-advance carousel when idle
  useEffect(() => {
    if (paused || isDragging || prefersReduced || count <= 1 || !autoPlayMs) return;
    const id = setInterval(() => {
      goTo((cur) => cur + 1);
    }, autoPlayMs);
    return () => clearInterval(id);
  }, [paused, isDragging, prefersReduced, count, autoPlayMs, goTo]);

  // Keyboard navigation when focused or hovering
  useEffect(() => {
    if (!keyboard) return;
    const onKeyDown = (e) => {
      const stage = stageRef.current;
      if (!stage) return;
      if (!stage.contains(document.activeElement) && !paused) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [keyboard, paused, handlePrev, handleNext]);

  // OGL WebGL LiquidDrag Renderer
  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host || prefersReduced || count === 0) return;

    let renderer;
    try {
      renderer = new Renderer({
        alpha: true,
        antialias: true,
        dpr: Math.min(window.devicePixelRatio || 1, maxDpr),
      });
    } catch {
      setWebglReady(false);
      return;
    }

    const gl = renderer.gl;
    gl.clearColor(0, 0, 0, 0);
    host.appendChild(gl.canvas);
    gl.canvas.style.width = '100%';
    gl.canvas.style.height = '100%';
    gl.canvas.style.display = 'block';

    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);

    // Prepare Canvas2D textures for all items
    const canvases = items.map(() => document.createElement('canvas'));
    offscreenCanvasesRef.current = canvases;

    const textures = items.map((item, idx) => {
      paintReviewCard(canvases[idx], item, {
        width: host.clientWidth,
        height: host.clientHeight,
        dpr,
        isDark,
        avatarImg: avatarImagesRef.current[item.id],
      });
      return new Texture(gl, {
        image: canvases[idx],
        generateMipmaps: false,
        minFilter: gl.LINEAR,
        magFilter: gl.LINEAR,
        flipY: true,
      });
    });
    texturesRef.current = textures;

    const geometry = new Triangle(gl);
    const program = new Program(gl, {
      vertex: VERTEX_SHADER,
      fragment: FRAGMENT_SHADER,
      transparent: true,
      uniforms: {
        uCurrTex: { value: textures[0] },
        uNextTex: { value: textures[wrapIndex(1)] },
        uProgress: { value: 0 },
        uVelocity: { value: 0 },
        uDistortion: { value: distortion },
        uDispersion: { value: dispersion },
        uShine: { value: shine },
        uTime: { value: 0 },
        uPointer: { value: [0.5, 0.5] },
        uHover: { value: 0 },
      },
    });

    const mesh = new Mesh(gl, { geometry, program });

    const handleResize = () => {
      if (!host) return;
      const w = host.clientWidth;
      const h = host.clientHeight;
      const currentDpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      renderer.dpr = currentDpr;
      renderer.setSize(w, h);

      items.forEach((item, idx) => {
        paintReviewCard(canvases[idx], item, {
          width: w,
          height: h,
          dpr: currentDpr,
          isDark,
          avatarImg: avatarImagesRef.current[item.id],
        });
        textures[idx].image = canvases[idx];
        textures[idx].needsUpdate = true;
      });
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    if (document.fonts?.ready) {
      document.fonts.ready.then(handleResize).catch(() => {});
    }

    let isVisible = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(host);

    let rafId;
    let lastTime = performance.now();
    const stiffness = 1 / Math.max(duration * 0.14, 0.04);

    const tick = (now) => {
      rafId = requestAnimationFrame(tick);
      if (!isVisible) return;

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const st = scrollState.current;
      const lerpAlpha = 1 - Math.exp(-stiffness * dt);
      const prev = st.current;
      st.current += (st.target - st.current) * lerpAlpha;
      const instantVel = (st.current - prev) / Math.max(dt, 0.008);
      st.velocity += (instantVel - st.velocity) * 0.18;

      if (Math.abs(st.target - st.current) < 0.0004 && !st.isDragging) {
        st.current = st.target;
        st.velocity *= 0.82;
      }

      st.hover += (st.targetHover - st.hover) * 0.12;

      const floorIdx = Math.floor(st.current);
      const progress = st.current - floorIdx;
      const currTexIdx = wrapIndex(floorIdx);
      const nextTexIdx = wrapIndex(floorIdx + 1);

      program.uniforms.uCurrTex.value = textures[currTexIdx];
      program.uniforms.uNextTex.value = textures[nextTexIdx];
      program.uniforms.uProgress.value = progress;
      program.uniforms.uVelocity.value = st.velocity;
      program.uniforms.uTime.value = now * 0.001;
      program.uniforms.uPointer.value = st.pointer;
      program.uniforms.uHover.value = st.hover;

      renderer.render({ scene: mesh });
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener('resize', handleResize);
      texturesRef.current = [];
      offscreenCanvasesRef.current = [];
      if (gl.canvas && gl.canvas.parentNode === host) {
        host.removeChild(gl.canvas);
      }
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, [
    items,
    count,
    isDark,
    prefersReduced,
    duration,
    distortion,
    dispersion,
    shine,
    maxDpr,
    wrapIndex,
  ]);

  // Pointer drag interactions
  const handlePointerDown = (e) => {
    if (!draggable || prefersReduced || !webglReady || count <= 1) return;
    if (e.button !== undefined && e.button !== 0) return;

    const host = canvasHostRef.current;
    if (!host) return;

    e.currentTarget.setPointerCapture?.(e.pointerId);
    const st = scrollState.current;
    st.isDragging = true;
    st.startX = e.clientX;
    st.lastX = e.clientX;
    st.startTarget = st.target;
    setIsDragging(true);
  };

  const handlePointerMove = (e) => {
    const host = canvasHostRef.current;
    if (!host) return;
    const rect = host.getBoundingClientRect();
    const st = scrollState.current;

    if (rect.width > 0 && rect.height > 0) {
      st.pointer = [
        Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
        Math.max(0, Math.min(1, 1 - (e.clientY - rect.top) / rect.height)),
      ];
      st.targetHover = 1;
    }

    if (!st.isDragging) return;
    const dx = e.clientX - st.startX;
    st.lastX = e.clientX;
    const deltaSlide = -(dx / Math.max(rect.width, 280)) * 1.25 * dragSensitivity;
    st.target = st.startTarget + deltaSlide;
  };

  const handlePointerUp = () => {
    const st = scrollState.current;
    if (!st.isDragging) return;
    st.isDragging = false;
    setIsDragging(false);

    const moved = st.target - st.startTarget;
    let snapped = Math.round(st.target);
    if (moved > 0.14 && snapped === st.startTarget) snapped = st.startTarget + 1;
    if (moved < -0.14 && snapped === st.startTarget) snapped = st.startTarget - 1;

    goTo(snapped);
  };

  const currentReview = items[activeIndex] ?? items[0];

  if (!currentReview) return null;

  return (
    <div
      ref={stageRef}
      tabIndex={0}
      aria-roledescription="carousel"
      aria-label="Client testimonials"
      onMouseEnter={() => {
        setPaused(true);
        scrollState.current.targetHover = 1;
      }}
      onMouseLeave={() => {
        setPaused(false);
        scrollState.current.targetHover = 0;
        if (scrollState.current.isDragging) handlePointerUp();
      }}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      className={`relative focus:outline-none ${className}`}
    >
      {/* Screen-reader live region */}
      <div className="sr-only" aria-live="polite">
        Review {activeIndex + 1} of {count}: {currentReview.name}, {currentReview.role} —{' '}
        {currentReview.quote}
      </div>

      {/* LiquidDrag WebGL Surface OR Reduced-Motion / Fallback Card */}
      {prefersReduced || !webglReady ? (
        <div className="glass-card rounded-[28px] p-7 sm:p-11">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentReview.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <p className="font-accent text-xs font-bold text-accent-electric">
                {currentReview.rating}.0 / 5.0
              </p>
              <blockquote className="mt-4 text-base sm:text-xl leading-relaxed font-medium text-ink-primary">
                &ldquo;{currentReview.quote}&rdquo;
              </blockquote>
              <div className="mt-6 flex items-center justify-between gap-4 border-t border-surface-border pt-5">
                <div>
                  <p className="font-display text-base font-bold text-ink-primary">
                    {currentReview.name}
                  </p>
                  <p className="text-xs sm:text-sm text-ink-body">{currentReview.role}</p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      ) : (
        <div
          ref={canvasHostRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          data-cursor-label="Drag"
          className={`relative w-full ${stageClassName} rounded-[24px] overflow-hidden select-none touch-pan-y shadow-glass transition-shadow duration-300 ${
            isDragging ? 'cursor-grabbing shadow-glass-hover' : 'cursor-grab hover:shadow-glass-hover'
          }`}
        />
      )}

      {/* Controls: Pagination Tabs + Liquid Arrow Buttons */}
      <div className="mt-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2" role="tablist" aria-label="Select testimonial">
          {items.map((review, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={review.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`View review ${idx + 1} by ${review.name}`}
                onClick={() => {
                  const state = scrollState.current;
                  const base = Math.round(state.target);
                  const currentWrapped = wrapIndex(base);
                  let delta = idx - currentWrapped;
                  if (loop && Math.abs(delta) > count / 2) {
                    delta = delta > 0 ? delta - count : delta + count;
                  }
                  goTo(base + delta);
                }}
                data-cursor="interactive"
                className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                  active
                    ? 'w-8 bg-accent-electric'
                    : 'w-2.5 bg-accent-sky/70 hover:bg-accent-electric/70'
                }`}
              />
            );
          })}
        </div>

        {showArrows ? (
          <div className="flex items-center gap-2">
            <motion.button
              type="button"
              onClick={handlePrev}
              whileHover={prefersReduced ? undefined : { scale: 1.08 }}
              whileTap={prefersReduced ? undefined : { scale: 0.88 }}
              transition={{ type: 'spring', stiffness: 450, damping: 22 }}
              aria-label="Previous review"
              data-cursor="interactive"
              className="flex h-10 w-10 items-center justify-center rounded-full border theme-nav-icon-btn transition-all cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </motion.button>
            <motion.button
              type="button"
              onClick={handleNext}
              whileHover={prefersReduced ? undefined : { scale: 1.08 }}
              whileTap={prefersReduced ? undefined : { scale: 0.88 }}
              transition={{ type: 'spring', stiffness: 450, damping: 22 }}
              aria-label="Next review"
              data-cursor="interactive"
              className="flex h-10 w-10 items-center justify-center rounded-full border theme-nav-icon-btn transition-all cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </motion.button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
