import React, { useEffect, useRef, memo } from 'react';

function detectHardwareLite() {
  if (typeof window === 'undefined') return false;
  try {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return true;
    const cores = navigator.hardwareConcurrency || 8;
    if (cores <= 2) return true;
  } catch {}
  return false;
}

const ShaderCanvas = ({
  hue = 220,
  xOffset = -0.55,
  speed = 1.6,
  intensity = 1.1,
  size = 2,
  warp = 1,
}) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
    });
    if (!gl) return;

    let isSoftGpu = false;
    try {
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      if (dbg) {
        const renderer = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
        if (/swiftshader|llvmpipe|softpipe|software|microsoft basic/i.test(renderer)) {
          isSoftGpu = true;
        }
      }
    } catch {}

    let isLite = detectHardwareLite();
    if (isLite) {
      document.body.classList.add('lite');
    }

    const octaves = isLite || isSoftGpu ? 5 : 7;
    const renderScale = isLite || isSoftGpu ? 0.35 : 0.55;

    const vertSrc = `
      attribute vec2 aPosition;
      void main() {
        gl_Position = vec4(aPosition, 0.0, 1.0);
      }
    `;

    const fragSrc = `
      #ifdef GL_FRAGMENT_PRECISION_HIGH
      precision highp float;
      #else
      precision mediump float;
      #endif
      uniform vec2 iResolution;
      uniform float iTime;
      uniform float uHue;
      uniform float uXOffset;
      uniform float uSpeed;
      uniform float uIntensity;
      uniform float uSize;
      uniform float uWarp;
      uniform vec3 uK;
      uniform float uF;

      #define OCTAVE_COUNT ${octaves}
      const mat2 ROT2 = mat2(1.8008942, -0.869931, 0.869931, 1.8008942);

      float hash12(vec2 p) {
          vec3 p3 = fract(vec3(p.xyx) * 0.1031);
          p3 += dot(p3, p3.yzx + 33.33);
          return fract((p3.x + p3.y) * p3.z);
      }

      float noise(vec2 p) {
          vec2 ip = floor(p);
          vec2 fp = fract(p);
          float a = hash12(ip);
          float b = hash12(ip + vec2(1.0, 0.0));
          float c = hash12(ip + vec2(0.0, 1.0));
          float d = hash12(ip + vec2(1.0, 1.0));
          vec2 t = smoothstep(0.0, 1.0, fp);
          return mix(mix(a, b, t.x), mix(c, d, t.x), t.y);
      }

      float fbm(vec2 p) {
          float value = 0.0;
          float amplitude = 0.5;
          for (int i = 0; i < OCTAVE_COUNT; ++i) {
              value += amplitude * noise(p);
              p = p * ROT2;
              amplitude *= 0.5;
          }
          return value;
      }

      void mainImage(out vec4 fragColor, in vec2 fragCoord) {
          vec2 uv = fragCoord / iResolution.xy;
          uv = 2.0 * uv - 1.0;
          uv.x *= iResolution.x / iResolution.y;
          uv.x += uXOffset;

          uv += uWarp * (2.0 * fbm(uv * uSize + 0.8 * iTime * uSpeed) - 1.0);

          float jag = (noise(vec2(uv.y * 46.0, iTime * uSpeed * 7.0)) - 0.5) * 0.016;
          float dist = abs(uv.x + jag);

          vec3 col = uK / dist;
          col += vec3(0.80, 0.90, 1.0) * smoothstep(0.045, 0.0, dist) * (0.35 + 0.5 * uF) * (0.8 + 0.2 * sin(uv.y * 3.2 - iTime * uSpeed * 2.6));
          col += vec3(0.16, 0.26, 0.60) * (0.012 * uF) / (dist * dist + 0.06);
          fragColor = vec4(col, 1.0);
      }

      void main() {
          mainImage(gl_FragColor, gl_FragCoord.xy);
      }
    `;

    const compile = (src, type) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compile(vertSrc, gl.VERTEX_SHADER);
    const fs = compile(fragSrc, gl.FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);

    const aPos = gl.getAttribLocation(prog, 'aPosition');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, 'iResolution');
    const uTime = gl.getUniformLocation(prog, 'iTime');
    const uHue = gl.getUniformLocation(prog, 'uHue');
    const uXOffset = gl.getUniformLocation(prog, 'uXOffset');
    const uSpeed = gl.getUniformLocation(prog, 'uSpeed');
    const uIntensity = gl.getUniformLocation(prog, 'uIntensity');
    const uSize = gl.getUniformLocation(prog, 'uSize');
    const uWarp = gl.getUniformLocation(prog, 'uWarp');
    const uK = gl.getUniformLocation(prog, 'uK');
    const uF = gl.getUniformLocation(prog, 'uF');

    gl.uniform1f(uHue, hue);
    gl.uniform1f(uXOffset, xOffset);
    gl.uniform1f(uSpeed, speed);
    gl.uniform1f(uIntensity, intensity);
    gl.uniform1f(uSize, size);
    gl.uniform1f(uWarp, warp);

    const hsv2rgb = (h, s, v) => {
      const f = (n) => {
        const k = (n + h * 6) % 6;
        return v - v * s * Math.max(Math.min(k, 4 - k, 1), 0);
      };
      return [f(5), f(3), f(1)];
    };
    const baseRgb = hsv2rgb(hue / 360, 0.7, 0.8);

    const hash11 = (p) => {
      p = (p * 0.1031) % 1;
      if (p < 0) p += 1;
      p *= p + 33.33;
      p *= p + p;
      const r = p % 1;
      return r < 0 ? r + 1 : r;
    };

    let activeScale = renderScale;
    const resize = () => {
      const w = Math.max(1, Math.round(canvas.clientWidth * activeScale));
      const h = Math.max(1, Math.round(canvas.clientHeight * activeScale));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    let scrolling = false;
    let scrollTimer = 0;
    const onScroll = () => {
      scrolling = true;
      clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(() => {
        scrolling = false;
      }, 140);
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    let raf = 0;
    const t0 = performance.now();
    let lastDraw = 0;
    let frames = 0;
    let fpsCheckStart = t0;
    let fpsChecked = isLite;

    const render = (now) => {
      raf = requestAnimationFrame(render);
      if (document.hidden) return;

      // Auto-detect severe GPU lag in first 2.5s and switch to smooth lite mode
      if (!fpsChecked) {
        frames++;
        if (now - fpsCheckStart > 2200) {
          const fps = (frames * 1000) / (now - fpsCheckStart);
          fpsChecked = true;
          if (fps < 22) {
            isLite = true;
            activeScale = 0.35;
            resize();
            document.body.classList.add('lite');
          }
        }
      }

      // Throttle frame rate in lite mode or while actively scrolling so scroll stays 60fps
      const minInterval = isLite ? 33 : scrolling ? 28 : 16;
      if (now - lastDraw < minInterval) return;
      lastDraw = now;

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      const t = (now - t0) / 1000;
      gl.uniform1f(uTime, t);
      const f = hash11(t * speed);
      const k = 0.07 * f * intensity;
      gl.uniform3f(uK, baseRgb[0] * k, baseRgb[1] * k, baseRgb[2] * k);
      gl.uniform1f(uF, f);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };
    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(scrollTimer);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buf);
    };
  }, [hue, xOffset, speed, intensity, size, warp]);

  return <canvas ref={canvasRef} className="w-full h-full relative block" />;
};

const PARTICLES = [
  { left: '16%', size: 3.5, dur: 12, delay: -3, sway: 20, swayDur: 4.5, color: '#9DB8FF' },
  { left: '52%', size: 4, dur: 14, delay: -6, sway: 24, swayDur: 5.0, color: '#6F9BFF' },
  { left: '84%', size: 3, dur: 11, delay: -2, sway: 18, swayDur: 4.2, color: '#C4D5FF' },
];

const MobileParticles = memo(() => (
  <div className="absolute inset-0 overflow-hidden">
    <div className="mp-halo" />
    {PARTICLES.map((p, i) => (
      <span
        key={i}
        className="mp-fall"
        style={{ left: p.left, animationDuration: `${p.dur}s`, animationDelay: `${p.delay}s` }}
      >
        <span
          className="mp-sway"
          style={{
            animationDuration: `${p.swayDur}s`,
            '--sw': `${p.sway}px`,
            '--pc': p.color,
            width: p.size,
            height: p.size,
          }}
        />
      </span>
    ))}
  </div>
));

export default function BackgroundShader({ isDesktop }) {
  return (
    <>
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-black" aria-hidden="true">
        <div className="absolute inset-0 bg-black/80" />
        {isDesktop ? (
          <div className="absolute inset-0">
            <ShaderCanvas hue={220} xOffset={-0.55} speed={1.6} intensity={1.1} size={2} />
          </div>
        ) : (
          <MobileParticles />
        )}
      </div>
      <div
        className="fixed inset-0 pointer-events-none z-0 opacity-[0.35]"
        aria-hidden="true"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(255, 255, 255, 0.08) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255, 255, 255, 0.08) 1px, transparent 1px)
          `,
          backgroundSize: '4rem 4rem',
        }}
      />
    </>
  );
}
