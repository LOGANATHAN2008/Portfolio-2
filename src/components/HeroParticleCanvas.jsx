import { useEffect, useRef } from 'react';
import { Camera, Geometry, Mesh, Program, Renderer } from 'ogl';
import { useReducedMotion } from 'framer-motion';

/**
 * Lightweight WebGL OGL particle constellation rendered in the Hero backdrop.
 * Gracefully skips if prefers-reduced-motion is active or WebGL is unavailable.
 */
export default function HeroParticleCanvas({ isDarkBlue = false }) {
  const containerRef = useRef(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const container = containerRef.current;
    if (!container || prefersReduced) return;

    let renderer;
    let rafId;

    try {
      renderer = new Renderer({
        alpha: true,
        dpr: Math.min(window.devicePixelRatio || 1, 1.75),
      });
    } catch {
      return;
    }

    const gl = renderer.gl;
    gl.clearColor(0, 0, 0, 0);
    container.appendChild(gl.canvas);
    gl.canvas.style.width = '100%';
    gl.canvas.style.height = '100%';
    gl.canvas.style.display = 'block';

    const camera = new Camera(gl, { fov: 45 });
    camera.position.set(0, 0, 6);

    const resize = () => {
      if (!container) return;
      renderer.setSize(container.clientWidth, container.clientHeight);
      camera.perspective({
        aspect: gl.canvas.width / Math.max(gl.canvas.height, 1),
      });
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const count = 85;
    const positions = new Float32Array(count * 3);
    const randoms = new Float32Array(count * 4);

    for (let i = 0; i < count; i++) {
      positions.set(
        [(Math.random() - 0.5) * 9, (Math.random() - 0.5) * 5.5, (Math.random() - 0.5) * 3],
        i * 3
      );
      randoms.set(
        [Math.random(), Math.random(), Math.random(), Math.random()],
        i * 4
      );
    }

    const geometry = new Geometry(gl, {
      position: { size: 3, data: positions },
      random: { size: 4, data: randoms },
    });

    const program = new Program(gl, {
      vertex: `
        attribute vec3 position;
        attribute vec4 random;
        uniform mat4 modelViewMatrix;
        uniform mat4 projectionMatrix;
        uniform float uTime;
        varying vec4 vRandom;

        void main() {
          vRandom = random;
          vec3 pos = position;
          pos.x += sin(uTime * 0.4 + random.x * 6.28) * 0.25;
          pos.y += cos(uTime * 0.35 + random.y * 6.28) * 0.25;
          vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
          gl_PointSize = (18.0 + random.z * 14.0) / -mvPos.z;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragment: `
        precision highp float;
        uniform float uDark;
        varying vec4 vRandom;

        void main() {
          float dist = length(gl_PointCoord - vec2(0.5));
          if (dist > 0.5) discard;
          float alpha = smoothstep(0.5, 0.05, dist) * mix(0.32, 0.55, uDark);
          vec3 lightBlue = vec3(0.184, 0.42, 1.0);
          vec3 skyBlue = vec3(0.749, 0.851, 1.0);
          vec3 color = mix(lightBlue, skyBlue, vRandom.w * 0.65);
          gl_FragColor = vec4(color, alpha);
        }
      `,
      uniforms: {
        uTime: { value: 0 },
        uDark: { value: isDarkBlue ? 1.0 : 0.0 },
      },
      transparent: true,
      depthTest: false,
    });

    const particles = new Mesh(gl, { mode: gl.POINTS, geometry, program });

    let start = performance.now();
    const update = (now) => {
      const elapsed = (now - start) * 0.001;
      program.uniforms.uTime.value = elapsed;
      program.uniforms.uDark.value = document.documentElement.classList.contains('dark')
        ? 1.0
        : 0.0;
      particles.rotation.y = elapsed * 0.03;
      renderer.render({ scene: particles, camera });
      rafId = requestAnimationFrame(update);
    };

    rafId = requestAnimationFrame(update);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      if (gl.canvas && gl.canvas.parentNode === container) {
        container.removeChild(gl.canvas);
      }
    };
  }, [prefersReduced]);

  if (prefersReduced) return null;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 opacity-80"
    />
  );
}
