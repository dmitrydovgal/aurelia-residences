import React, { useEffect, useRef } from 'react';
import { CHAPTERS, RESIDENCES_NAV, BRAND } from '../data/chapters.js';

export default function Menu({ open, current, onClose, onNavigate }) {
  const closeBtn = useRef(null);
  const ch = CHAPTERS.map((c, i) => ({ key: i, index: c.index, title: c.title, final: c.final }));
  const items = [...ch.filter((c) => !c.final), { key: 'residences', ...RESIDENCES_NAV }, ...ch.filter((c) => c.final)]; // the selector sits between the last two chapters

  useEffect(() => {
    if (!open) return undefined;
    const prev = document.activeElement;
    closeBtn.current?.focus();
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); prev?.focus?.(); };
  }, [open, onClose]);

  return (
    <div className={`menu${open ? ' is-open' : ''}`} role="dialog" aria-modal="true" aria-label="Navigation" aria-hidden={!open} inert={!open || undefined}>
      <div className="menu__bg" />
      <button className="menu__close" ref={closeBtn} onClick={onClose} aria-label="Close menu">
        <span>Close</span><i aria-hidden="true" />
      </button>
      <nav className="menu__nav">
        <ol>
          {items.map((it, k) => (
            <li key={it.key} style={{ '--i': k }}>
              <button className={`menu__item${current === it.key ? ' is-current' : ''}`} onClick={() => onNavigate(it.key)}>
                <span className="menu__n">{it.index}</span>
                <span className="menu__t">{it.title}</span>
              </button>
            </li>
          ))}
        </ol>
      </nav>
      <p className="menu__foot label"><span>{BRAND.name} {BRAND.sub}</span><span>{BRAND.tagline}</span></p>
    </div>
  );
}
