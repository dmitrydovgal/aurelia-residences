import React, { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../util.js';

/*
 * Ambient motes: a few dozen soft golden lights that wander and slowly pulse like fireflies, so the film never looks frozen
 * when the visitor stops scrolling. One small <canvas> between the video and the text; it runs on its own clock (independent of
 * the scroll loop), pauses when the tab is hidden and is skipped entirely for reduced motion.
 */


function makeSprite() {
  const s = 64, c = document.createElement('canvas'); c.width = c.height = s;
  const g = c.getContext('2d'), grad = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  // white-hot core, amber halo: the amber still reads on bright daylight scenes, the whole thing glows on dark ones
  grad.addColorStop(0, 'rgba(255,246,214,1)'); grad.addColorStop(0.16, 'rgba(255,218,135,0.92)');
  grad.addColorStop(0.42, 'rgba(255,170,70,0.34)'); grad.addColorStop(1, 'rgba(255,150,50,0)');
  g.fillStyle = grad; g.fillRect(0, 0, s, s);
  return c;
}

export default function Fireflies() {
  const ref = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const cv = ref.current, ctx = cv.getContext('2d'), sprite = makeSprite();
    let W = 0, H = 0, dpr = 1, raf = 0, last = 0, T = 0, P = [];
    const rnd = (a, b) => a + Math.random() * (b - a);

    const build = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      const n = Math.round(Math.min(56, Math.max(18, W / 28)));
      P = Array.from({ length: n }, () => ({
        x: Math.random(), y: Math.random(),
        ax: rnd(0.012, 0.05), ay: rnd(0.012, 0.045),
        fx: rnd(0.08, 0.26), fy: rnd(0.07, 0.22),
        px: rnd(0, 6.28), py: rnd(0, 6.28),
        m: Math.random() < 0.2 ? rnd(1.8, 3) : rnd(0.3, 1.5), // personal speed: a few quick ones, most slow
        t: rnd(0, 100),
        vy: rnd(-0.006, 0.002),                    // a very slow overall drift (mostly upward), wrapping around
        size: rnd(10, 28),                          // glow diameter in css px
        tw: rnd(0.35, 0.9), tp: rnd(0, 6.28),      // pulse speed / phase
        a: rnd(0.6, 1),
      }));
    };

    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      if (document.hidden) { last = now; return; }
      const dt = Math.min(0.1, (now - last) / 1000 || 0.016); last = now; T += dt;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'source-over';
      for (const p of P) {
        p.t += dt * p.m; p.y += p.vy * p.m * dt; if (p.y < -0.05) p.y = 1.05; else if (p.y > 1.05) p.y = -0.05;
        const x = (p.x + p.ax * Math.sin(p.t * p.fx + p.px)) * W;
        const y = (p.y + p.ay * Math.sin(p.t * p.fy + p.py)) * H;
        const pulse = Math.pow(0.5 + 0.5 * Math.sin(p.t * p.tw + p.tp), 1.6); // mostly dim, glowing up now and then
        const al = p.a * (0.12 + 0.88 * pulse);
        if (al < 0.02) continue;
        const s = p.size * (0.8 + 0.4 * pulse);
        ctx.globalAlpha = al;
        ctx.drawImage(sprite, x - s / 2, y - s / 2, s, s);
      }
      ctx.globalAlpha = 1;
    };

    build();
    window.addEventListener('resize', build);
    last = performance.now(); raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', build); };
  }, []);

  return <canvas ref={ref} className="fireflies" aria-hidden="true" />;
}
