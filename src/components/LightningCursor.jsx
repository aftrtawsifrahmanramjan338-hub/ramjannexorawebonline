import React, { useEffect, useRef } from 'react';

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], .feature-card, .resource-item, .version-item, .version-btn, .modal-close, .back-btn, summary, label, select, input[type="range"], input[type="checkbox"]';

const C_LIGHT = '157, 184, 255';
const C_MID = '111, 155, 255';
const C_DEEP = '58, 99, 214';

function subdivide(pts, a, b, disp, depth) {
  if (depth === 0) {
    pts.push(b);
    return;
  }
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const off = (Math.random() - 0.5) * disp;
  const mid = {
    x: (a.x + b.x) / 2 + (-dy / len) * off,
    y: (a.y + b.y) / 2 + (dx / len) * off,
  };
  subdivide(pts, a, mid, disp * 0.58, depth - 1);
  subdivide(pts, mid, b, disp * 0.58, depth - 1);
}

function makeBolt(a, b, disp, depth = 4) {
  const pts = [a];
  subdivide(pts, a, b, disp, depth);
  return pts;
}

export default function LightningCursor() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const mqFine = window.matchMedia('(min-width: 1024px) and (hover: hover) and (pointer: fine)');
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const html = document.documentElement;

    let active = false;
    let raf = 0;
    let running = false;
    let width = 0;
    let height = 0;
    let dpr = 1;

    const pointer = { x: -100, y: -100, inside: false, seen: false };
    let trail = [];
    let bolts = [];
    let rings = [];
    let hovered = null;
    let textTarget = false;
    let speed = 0;
    let lastX = 0;
    let lastY = 0;
    let lastAmbient = 0;
    let lastHoverSpark = 0;
    let scale = 1;
    let pendingTarget = null;
    let dirtyHover = false;

    const bounds = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };

    const expandBounds = (x, y, pad) => {
      if (x - pad < bounds.x0) bounds.x0 = x - pad;
      if (y - pad < bounds.y0) bounds.y0 = y - pad;
      if (x + pad > bounds.x1) bounds.x1 = x + pad;
      if (y + pad > bounds.y1) bounds.y1 = y + pad;
    };

    const drawBolt = (pts, alpha, w) => {
      if (pts.length < 2 || alpha <= 0.01) return;
      const pad = w * 2.5 + 2;
      for (let i = 0; i < pts.length; i++) expandBounds(pts[i].x, pts[i].y, pad);

      const passes = [
        [w * 5, `rgba(${C_DEEP}, ${0.16 * alpha})`],
        [w * 2.6, `rgba(${C_MID}, ${0.42 * alpha})`],
        [w * 1.1, `rgba(${C_LIGHT}, ${0.9 * alpha})`],
        [w * 0.45, `rgba(255, 255, 255, ${alpha})`],
      ];

      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      for (const [lw, color] of passes) {
        ctx.lineWidth = lw;
        ctx.strokeStyle = color;
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
        ctx.stroke();
      }
    };

    const spawnBolt = (a, b, life, w, disp) => {
      const d = disp ?? Math.hypot(b.x - a.x, b.y - a.y) * 0.45;
      bolts.push({ pts: makeBolt(a, b, d), born: performance.now(), life, w });
      if (bolts.length > 40) bolts.splice(0, bolts.length - 40);
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bounds.x0 = bounds.y0 = Infinity;
      bounds.x1 = bounds.y1 = -Infinity;
    };

    const clearBounds = () => {
      if (bounds.x1 < bounds.x0) return;
      const x = Math.max(0, Math.floor(bounds.x0) - 2);
      const y = Math.max(0, Math.floor(bounds.y0) - 2);
      const x2 = Math.min(width, Math.ceil(bounds.x1) + 2);
      const y2 = Math.min(height, Math.ceil(bounds.y1) + 2);
      if (x2 > x && y2 > y) ctx.clearRect(x, y, x2 - x, y2 - y);
      bounds.x0 = bounds.y0 = Infinity;
      bounds.x1 = bounds.y1 = -Infinity;
    };

    // Dynamic Neon Energy Cursor
    const drawCursorArrow = (now) => {
      const { x, y } = pointer;
      const pulse = 0.9 + 0.1 * Math.sin(now / 120);
      const rotation = now / 550;

      scale += ((hovered ? 1.35 : 1) - scale) * 0.16;

      const s = scale;
      const r = 27 * s * pulse;

      expandBounds(x, y, r + 15);

      const glow = ctx.createRadialGradient(x, y, 0, x, y, r + 12);
      glow.addColorStop(0, 'rgba(157,184,255,0.35)');
      glow.addColorStop(0.5, 'rgba(0,242,254,0.14)');
      glow.addColorStop(1, 'rgba(0,242,254,0)');

      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, r + 12, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);

      // Rotating energy rings
      ctx.rotate(rotation);

      ctx.beginPath();
      ctx.arc(0, 0, 15, 0.3, Math.PI * 1.55);
      ctx.strokeStyle = 'rgba(0,242,254,0.95)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, 15, Math.PI * 1.65, Math.PI * 2.25);
      ctx.strokeStyle = 'rgba(157,184,255,0.85)';
      ctx.stroke();

      // Orbit particles
      for (let i = 0; i < 3; i++) {
        const a = rotation * 1.8 + i * Math.PI * 2 / 3;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 20, Math.sin(a) * 20, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = '#00F2FE';
        ctx.fill();
      }

      ctx.rotate(-rotation);

      // Central diamond pointer
      ctx.beginPath();
      ctx.moveTo(0, -15);
      ctx.lineTo(10, 0);
      ctx.lineTo(0, 15);
      ctx.lineTo(-10, 0);
      ctx.closePath();

      ctx.shadowColor = '#00F2FE';
      ctx.shadowBlur = 15;
      ctx.fillStyle = '#9DB8FF';
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();

      // Center energy core
      ctx.beginPath();
      ctx.arc(0, 0, 3.5 * pulse, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();

      ctx.restore();
    };

    const tick = (now) => {
      raf = 0;

      if (dirtyHover) {
        dirtyHover = false;
        const t = pendingTarget;
        hovered = t?.closest ? t.closest(INTERACTIVE_SELECTOR) : null;
        textTarget = !!(
          t?.closest &&
          t.closest('textarea, input[type="text"], input[type="password"], input[type="search"], input[type="url"], input[type="email"], input[type="number"], [contenteditable="true"]')
        );
      }

      clearBounds();
      ctx.globalCompositeOperation = 'lighter';
      trail = trail.filter((p) => now - p.t < 280);

      const dx = pointer.x - lastX;
      const dy = pointer.y - lastY;
      speed = speed * 0.8 + Math.hypot(dx, dy) * 0.2;
      lastX = pointer.x;
      lastY = pointer.y;

      if (pointer.inside && trail.length > 1) {
        const pts = [{ x: pointer.x, y: pointer.y }];
        for (let i = trail.length - 1; i >= 0; i--) pts.push(trail[i]);
        const n = pts.length - 1;

        for (let i = 0; i < n; i++) {
          const frac = 1 - i / n;
          const seg = makeBolt(
            pts[i],
            pts[i + 1],
            Math.min(26, 5 + speed * 1.3) * (0.4 + frac * 0.8),
            2
          );
          drawBolt(seg, frac * 0.95, 1.5 * (0.35 + frac * 0.65));
        }

        if (speed > 5 && Math.random() < 0.4) {
          const p = trail[Math.floor(Math.random() * trail.length)];
          const ang = Math.random() * Math.PI * 2;
          const dist = 24 + Math.random() * 46;
          spawnBolt(
            p,
            { x: p.x + Math.cos(ang) * dist, y: p.y + Math.sin(ang) * dist },
            150,
            0.8,
            dist * 0.5
          );
        }
      }

      if (pointer.inside && now - lastAmbient > 110) {
        lastAmbient = now;
        const ang = Math.random() * Math.PI * 2;
        const dist = 16 + Math.random() * 20;

        spawnBolt(
          { x: pointer.x, y: pointer.y },
          {
            x: pointer.x + Math.cos(ang) * dist,
            y: pointer.y + Math.sin(ang) * dist,
          },
          110,
          0.7,
          dist * 0.55
        );
      }

      if (pointer.inside && hovered && now - lastHoverSpark > 65) {
        lastHoverSpark = now;
        const rect = hovered.getBoundingClientRect();

        if (rect.width > 0 && rect.height > 0) {
          const edge = Math.floor(Math.random() * 4);
          const u = Math.random();
          const tx = edge === 0 || edge === 2
            ? rect.left + u * rect.width
            : edge === 1 ? rect.right : rect.left;

          const ty = edge === 0
            ? rect.top
            : edge === 1 || edge === 3
              ? rect.top + u * rect.height
              : rect.bottom;

          const d = Math.hypot(tx - pointer.x, ty - pointer.y);

          if (d < 190) {
            spawnBolt(
              { x: pointer.x, y: pointer.y },
              { x: tx, y: ty },
              120,
              0.9,
              d * 0.4
            );
          }
        }
      }

      bolts = bolts.filter((b) => now - b.born < b.life);

      for (const b of bolts) {
        const p = (now - b.born) / b.life;
        const flicker = 0.65 + Math.random() * 0.35;
        drawBolt(b.pts, (1 - p) * flicker, b.w);
      }

      rings = rings.filter((r) => now - r.born < 360);

      for (const r of rings) {
        const p = (now - r.born) / 360;
        ctx.lineWidth = 2.2 * (1 - p) + 0.4;
        ctx.strokeStyle = `rgba(${C_LIGHT}, ${0.75 * (1 - p)})`;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 6 + p * 58, 0, Math.PI * 2);
        ctx.stroke();
        expandBounds(r.x, r.y, 6 + p * 58 + 4);
      }

      if (pointer.inside && pointer.seen && !textTarget) {
        drawCursorArrow(now);
      }

      ctx.globalCompositeOperation = 'source-over';

      if (pointer.inside || bolts.length || rings.length || trail.length) {
        raf = requestAnimationFrame(tick);
      } else {
        running = false;
        clearBounds();
      }
    };

    const ensureLoop = () => {
      if (!running && active) {
        running = true;
        raf = requestAnimationFrame(tick);
      }
    };

    const onMove = (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.inside = true;
      pointer.seen = true;

      const last = trail[trail.length - 1];

      if (!last || Math.hypot(last.x - e.clientX, last.y - e.clientY) > 5) {
        trail.push({ x: e.clientX, y: e.clientY, t: performance.now() });
        if (trail.length > 26) trail.shift();
      }

      pendingTarget = e.target;
      dirtyHover = true;
      ensureLoop();
    };

    const onDown = (e) => {
      const origin = { x: e.clientX, y: e.clientY };
      const base = Math.random() * Math.PI * 2;

      for (let i = 0; i < 9; i++) {
        const ang = base + (i / 9) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
        const dist = 46 + Math.random() * 78;

        spawnBolt(
          origin,
          {
            x: origin.x + Math.cos(ang) * dist,
            y: origin.y + Math.sin(ang) * dist,
          },
          260,
          1.15,
          dist * 0.5
        );
      }

      rings.push({ x: origin.x, y: origin.y, born: performance.now() });
      ensureLoop();
    };

    const onLeave = () => {
      pointer.inside = false;
      hovered = null;
      pendingTarget = null;
      dirtyHover = false;
      ensureLoop();
    };

    const onEnter = (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.inside = true;
    };

    const onVis = () => {
      if (document.hidden) {
        pointer.inside = false;
        bolts = [];
        trail = [];
        rings = [];
      }
    };

    const enable = () => {
      if (active) return;
      active = true;
      resize();

      html.classList.add('lightning-cursor-on');

      window.addEventListener('resize', resize);
      window.addEventListener('mousemove', onMove, { passive: true });
      window.addEventListener('mousedown', onDown, { passive: true });
      document.documentElement.addEventListener('mouseleave', onLeave);
      document.documentElement.addEventListener('mouseenter', onEnter);
      document.addEventListener('visibilitychange', onVis);
    };

    const disable = () => {
      if (!active) return;
      active = false;

      html.classList.remove('lightning-cursor-on');

      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mousedown', onDown);
      document.documentElement.removeEventListener('mouseleave', onLeave);
      document.documentElement.removeEventListener('mouseenter', onEnter);
      document.removeEventListener('visibilitychange', onVis);

      cancelAnimationFrame(raf);
      running = false;
      trail = [];
      bolts = [];
      rings = [];

      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };

    const sync = () => {
      if (mqFine.matches && !mqReduced.matches) enable();
      else disable();
    };

    sync();

    mqFine.addEventListener('change', sync);
    mqReduced.addEventListener('change', sync);

    return () => {
      mqFine.removeEventListener('change', sync);
      mqReduced.removeEventListener('change', sync);
      disable();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 2147483646,
      }}
    />
  );
}
