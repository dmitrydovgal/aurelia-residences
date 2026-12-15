import React, { useCallback, useEffect, useState, lazy, Suspense } from 'react';
import Film, { jumpToChapter, flyToResidences, backToInterior } from './components/Film.jsx';
import Selector from './components/Selector.jsx';
import Header from './components/Header.jsx';
import Menu from './components/Menu.jsx';
import { APARTMENTS } from './data/apartments.js';

const Explorer = lazy(() => import('./components/Explorer.jsx')); // three.js is fetched only on demand

/**
 * stage:  film     – scroll-driven chapters 01–04 (the Film stays mounted in every stage, so the page never resets)
 *         select   – apartment selector, fades in over the darkened last room (05 — RESIDENCES)
 *         explore  – full-screen 3D explorer
 */
export default function App() {
  const [stage, setStage] = useState('film');
  const [apartmentId, setApartmentId] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  // page scroll belongs to the film only
  // page scroll belongs to the film only. Locking must never move the page: browsers may reset the scroll offset
  // when overflow flips to hidden, so the position is saved and restored around it.
  useEffect(() => {
    const root = document.documentElement;
    const lock = stage !== 'film' || menuOpen;
    if (lock && !root.classList.contains('is-locked')) {
      const y = window.scrollY;
      root.classList.add('is-locked');
      if (window.scrollY !== y) window.scrollTo(0, y);
    } else if (!lock) root.classList.remove('is-locked');
  }, [stage, menuOpen]);

  const toSelector = useCallback(() => setStage('select'), []);

  const backToFilm = useCallback(() => { setStage('film'); setApartmentId(null); backToInterior(); }, []);

  const navigate = useCallback((key) => {
    setMenuOpen(false);
    if (key === 'residences') {
      if (stage === 'explore') setStage('select');
      else if (stage === 'film') flyToResidences();
      return;
    }
    setApartmentId(null);
    setStage('film');
    jumpToChapter(key); // unlocks the page first, then scrolls
  }, [stage]);

  const apartment = APARTMENTS.find((a) => a.id === apartmentId) || null;
  const currentNav = stage === 'select' || stage === 'explore' ? 'residences' : null;

  return (
    <>
      <Film onEnd={toSelector} />
      {stage === 'select' && <Selector onSelect={(a) => { setApartmentId(a.id); setStage('explore'); }} onBack={backToFilm} />}
      {stage === 'explore' && apartment && (
        <Suspense fallback={<div className="explorer-loading label">Loading</div>}>
          <Explorer apartment={apartment} apartments={APARTMENTS} onSwitch={(a) => setApartmentId(a.id)} onBack={() => setStage('select')} />
        </Suspense>
      )}
      <Header dark={stage !== 'film'} menuOpen={menuOpen} onMenu={() => setMenuOpen(true)} onHome={() => navigate(0)} />
      <Menu open={menuOpen} current={currentNav} onClose={() => setMenuOpen(false)} onNavigate={navigate} />
    </>
  );
}
