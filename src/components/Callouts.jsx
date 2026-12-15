import React, { useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { formatSpec } from '../data/apartments.js';

export function buildItems(apartment) {
  return apartment.callouts.map((c, i) => ({ ...c, n: i + 1, fmt: formatSpec(apartment.specs[c.spec]) }));
}

const LABEL_W = 214, LABEL_H = 58, SLOT = 78, MARGIN = 28;

/**
 * Architectural annotations. Anchors are 3D model-space points; every frame they are projected through the live
 * camera, so lines stay attached while the model rotates or zooms. Labels live in two columns beside the model,
 * ordered by anchor height and pushed apart to avoid collisions. On compact screens only numbered markers are
 * drawn on the model and the values move into the bottom info panel (see Explorer).
 */
export default function Callouts({ viewer, apartment, ready, compact, active, onActive }) {
  const items = useMemo(() => buildItems(apartment), [apartment]);
  const lines = useRef([]); const rings = useRef([]); const dots = useRef([]);
  const labels = useRef([]); const inner = useRef([]); const marks = useRef([]); const mpos = useRef([]);
  const last = useRef(0); const upd = useRef(null);
  const state = useRef([]);

  useEffect(() => {
    if (!viewer) return undefined;
    state.current = items.map(() => ({ x: 0, y: 0, init: false }));

    const update = () => {
      const now = performance.now();
      const ease = 1 - Math.exp(-Math.min(0.05, (now - (last.current || now - 16)) / 1000) * 11);
      last.current = now;
      const b = viewer.screenBounds();
      const P = items.map((it) => viewer.project(it.anchor));
      if (compact) {
        items.forEach((_, i) => { const m = mpos.current[i]; if (m) m.style.transform = `translate(${P[i].x}px, ${P[i].y}px) translate(-50%, -50%)`; });
        return;
      }
      const cx = (b.minX + b.maxX) / 2;
      const cap = Math.ceil(items.length / 2);
      let left = items.map((_, i) => i).filter((i) => P[i].x < cx);
      let right = items.map((_, i) => i).filter((i) => P[i].x >= cx);
      while (left.length > cap) { left.sort((p, q) => P[q].x - P[p].x); right.push(left.shift()); }
      while (right.length > cap) { right.sort((p, q) => P[p].x - P[q].x); left.push(right.shift()); }

      const top = 170, bottom = b.h - 120;
      const place = (idxs, side) => {
        idxs.sort((p, q) => P[p].y - P[q].y);
        const ys = idxs.map((i) => Math.min(Math.max(P[i].y, top), bottom));
        for (let k = 1; k < ys.length; k++) ys[k] = Math.max(ys[k], ys[k - 1] + SLOT);
        const over = (ys[ys.length - 1] ?? 0) - bottom;
        if (over > 0) for (let k = 0; k < ys.length; k++) ys[k] -= over;
        for (let k = ys.length - 2; k >= 0; k--) ys[k] = Math.min(ys[k], ys[k + 1] - SLOT);
        const edge = side === 'l'
          ? Math.max(MARGIN + LABEL_W + 12, b.minX - 60)
          : Math.min(b.w - MARGIN - LABEL_W - 12, b.maxX + 60);
        idxs.forEach((i, k) => {
          const s = state.current[i];
          const tx = edge, ty = ys[k];
          if (!s.init) { s.x = tx; s.y = ty; s.init = true; } else { s.x += (tx - s.x) * ease; s.y += (ty - s.y) * ease; }
          const lab = labels.current[i];
          if (lab) {
            lab.dataset.side = side;
            lab.classList.toggle('is-left', side === 'l');
            const lx = side === 'l' ? s.x - 12 - LABEL_W : s.x + 12;
            lab.style.transform = `translate(${lx}px, ${s.y - LABEL_H / 2}px)`;
          }
          const elbow = side === 'l' ? s.x + 38 : s.x - 38;
          const a = P[i];
          lines.current[i]?.setAttribute('points', `${a.x},${a.y} ${elbow},${s.y} ${s.x},${s.y}`);
          rings.current[i]?.setAttribute('transform', `translate(${a.x} ${a.y})`);
          dots.current[i]?.setAttribute('transform', `translate(${a.x} ${a.y})`);
        });
      };
      place(left, 'l'); place(right, 'r');
    };
    upd.current = update;
    update();
    const off = viewer.onFrame(update);
    return () => off();
  }, [viewer, items, compact]);

  // entrance when the model is assembled, quick fade-out as soon as it is not (switching, leaving)
  useEffect(() => {
    if (!viewer) return undefined;
    const all = () => [...lines.current, ...rings.current, ...dots.current, ...inner.current, ...marks.current].filter(Boolean);
    if (!ready) {
      gsap.to(all(), { opacity: 0, duration: 0.3, ease: 'power1.out', overwrite: 'auto' });
      return undefined;
    }
    // place everything exactly at its slot before it fades in (nothing slides in from a stale position)
    state.current.forEach((s) => { s.init = false; });
    upd.current?.();
    const tl = gsap.timeline({ defaults: { ease: 'power2.out', overwrite: 'auto' } });
    items.forEach((_, i) => {
      const at = i * 0.07;
      if (compact) { tl.fromTo(marks.current[i], { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.45 }, at); return; }
      const side = labels.current[i]?.dataset.side === 'l' ? 1 : -1;
      tl.fromTo(rings.current[i], { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.4, transformOrigin: '50% 50%' }, at)
        .fromTo(dots.current[i], { opacity: 0 }, { opacity: 1, duration: 0.3 }, at + 0.05)
        .fromTo(lines.current[i], { strokeDashoffset: 1, opacity: 0.8 }, { strokeDashoffset: 0, duration: 0.6, ease: 'power2.inOut' }, at + 0.1)
        .fromTo(inner.current[i], { opacity: 0, x: 10 * side }, { opacity: 1, x: 0, duration: 0.5 }, at + 0.3);
    });
    return () => { tl.kill(); };
  }, [viewer, ready, items, compact]);

  if (compact) {
    return (
      <div className="callouts is-compact" aria-hidden="true">
        {items.map((it, i) => (
          <div key={it.id} ref={(el) => (mpos.current[i] = el)} className="marker-pos">
            <button ref={(el) => (marks.current[i] = el)} className={`marker${active === i ? ' is-active' : ''}`}
              style={{ opacity: 0, pointerEvents: ready ? 'auto' : 'none' }} onClick={() => onActive?.(i)} tabIndex={-1}>
              {it.n}
            </button>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="callouts" aria-hidden="true">
      <svg className="callouts__svg" width="100%" height="100%">
        {items.map((it, i) => (
          <g key={it.id} className={active === i ? 'is-active' : ''}>
            <polyline ref={(el) => (lines.current[i] = el)} pathLength="1" className="callout-line" style={{ opacity: 0 }} />
            <circle ref={(el) => (rings.current[i] = el)} r="6" className="callout-ring" style={{ opacity: 0 }} />
            <circle ref={(el) => (dots.current[i] = el)} r="2" className="callout-dot" style={{ opacity: 0 }} />
          </g>
        ))}
      </svg>
      {items.map((it, i) => (
        <div key={it.id} ref={(el) => (labels.current[i] = el)} className="callout" style={{ pointerEvents: ready ? 'auto' : 'none' }}
          onMouseEnter={() => onActive?.(i)} onMouseLeave={() => onActive?.(null)}>
          <div className="callout__in" ref={(el) => (inner.current[i] = el)} style={{ opacity: 0 }}>
            <span className="callout__label">{it.label}</span>
            <span className="callout__value">
              {it.fmt.text}{it.fmt.placeholder && <sup title="Illustrative placeholder">*</sup>}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
