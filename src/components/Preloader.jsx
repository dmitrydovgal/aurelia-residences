import React, { useEffect, useRef, useState } from 'react';
import { BRAND } from '../data/chapters.js';
import { loadFilm } from './filmLoader.js';
import { prefersReducedMotion } from '../util.js';

const MIN_MS = 2200;   // the counter never runs faster than this, so the logo always gets its moment
const FADE_MS = 900;   // must match the CSS transition

/** Full-screen loader: logo + 0–100 % while the film downloads. Calls onReady(videoUrl) at 100 %, then fades out. */
export default function Preloader({ onReady }) {
  const [pct, setPct] = useState(0);
  const [out, setOut] = useState(false);
  const [gone, setGone] = useState(false);
  const barRef = useRef(null);

  useEffect(() => {
    const reduced = prefersReducedMotion();
    const minMs = reduced ? 600 : MIN_MS;
    let raf = 0, shown = 0, target = 0, url = null, done = false, prev = performance.now();
    const t0 = prev;
    let guess = 0; // unknown file size: creep towards 90 %

    loadFilm((p) => { if (p == null) guess = Math.min(0.9, guess + 0.004); target = p == null ? guess : p; })
      .then((u) => { url = u; target = 1; });

    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.25, (now - prev) / 1000); prev = now;   // time-based, so a throttled tab does not slow the counter
      const cap = Math.min(1, (now - t0) / minMs);                // time floor
      const goal = Math.min(target, cap);
      shown += (goal - shown) * (1 - Math.exp(-dt * 7));
      if (goal - shown < 0.0015) shown = goal;
      const v = Math.round(shown * 100);
      setPct((p) => (p === v ? p : v));
      if (barRef.current) barRef.current.style.setProperty('--p', shown.toFixed(4));
      if (!done && shown >= 1 && url) {
        done = true;
        cancelAnimationFrame(raf);
        onReady(url);
        setTimeout(() => setOut(true), 350);
        setTimeout(() => setGone(true), 350 + FADE_MS + 50);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (gone) return null;
  return (
    <div className={`preloader${out ? ' is-out' : ''}`} role="status" aria-live="polite" aria-label={`Loading ${pct}%`}>
      <div className="preloader__inner">
        <div className="preloader__logo">
          <b>{BRAND.name}</b>
          <span>{BRAND.sub}</span>
        </div>
        <div className="preloader__bar" ref={barRef}><i /></div>
        <div className="preloader__pct" aria-hidden="true">{String(pct).padStart(3, '0')}<small>%</small></div>
      </div>
    </div>
  );
}
