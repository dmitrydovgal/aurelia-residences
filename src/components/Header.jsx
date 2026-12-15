import React, { useEffect, useState } from 'react';
import { BRAND } from '../data/chapters.js';

export default function Header({ dark, menuOpen, onMenu, onHome }) {
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    let last = false;
    const on = () => { const c = window.scrollY > 60; if (c !== last) { last = c; setCompact(c); } };
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return (
    <header className={`header${compact ? ' is-compact' : ''}${dark ? ' is-dark' : ''}${menuOpen ? ' is-menu' : ''}`}>
      <button className="brand" onClick={onHome} aria-label={`${BRAND.name} ${BRAND.sub} — start`}>
        <b>{BRAND.name}</b><span>{BRAND.sub}</span>
      </button>
      <button className="menu-btn" onClick={onMenu} aria-expanded={menuOpen} aria-haspopup="dialog" aria-label={menuOpen ? 'Close menu' : 'Open menu'}>
        <span className="menu-btn__label">Menu</span>
        <span className="menu-btn__icon" aria-hidden="true"><i /><i /></span>
      </button>
    </header>
  );
}
