import React, { useCallback, useEffect, useState, lazy, Suspense } from 'react';
import Film, { jumpToChapter, flyToResidences } from './components/Film.jsx';
import Selector from './components/Selector.jsx';
import Header from './components/Header.jsx';
import Menu from './components/Menu.jsx';
import Preloader from './components/Preloader.jsx';
import { APARTMENTS } from './data/apartments.js';

const Explorer = lazy(() => import('./components/Explorer.jsx')); // three.js is fetched only on demand

/**
 * stage:  film     – the scroll-driven film (it stays mounted in every stage, so the page never resets). Half-way through it
 *                    the film holds on the crown, the veil darkens and the apartment selector (05 — RESIDENCES) fades in over
 *                    it (`selectorOn`, reported by the Film); scrolling on lifts it again and the film continues.
 *         explore  – full-screen 3D explorer; closing it returns to the selector
 */
export default function App() {
  const [stage, setStage] = useState('film');
  const [apartmentId, setApartmentId] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [filmSrc, setFilmSrc] = useState(null); // set by the preloader once the whole film is in memory
  const [selectorOn, setSelectorOn] = useState(false);

  // page scroll belongs to the film only. Locking must never move the page: browsers may reset the scroll offset
  // when overflow flips to hidden, so the position is saved and restored around it.
  useEffect(() => {
    const root = document.documentElement;
    const lock = !filmSrc || stage !== 'film' || menuOpen;
    if (lock && !root.classList.contains('is-locked')) {
      const y = window.scrollY;
      root.classList.add('is-locked');
      if (window.scrollY !== y) window.scrollTo(0, y);
    } else if (!lock) root.classList.remove('is-locked');
  }, [stage, menuOpen, filmSrc]);

  const navigate = useCallback((key) => {
    setMenuOpen(false);
    if (key === 'residences') {
      setApartmentId(null);
      setStage('film');
      flyToResidences();
      return;
    }
    setApartmentId(null);
    setStage('film');
    jumpToChapter(key); // unlocks the page first, then scrolls
  }, []);

  const apartment = APARTMENTS.find((a) => a.id === apartmentId) || null;
  const currentNav = stage === 'explore' || selectorOn ? 'residences' : null;

  return (
    <>
      {filmSrc && <Film src={filmSrc} onZone={setSelectorOn} />}
      <Preloader onReady={setFilmSrc} />
      {filmSrc && <Selector open={selectorOn && stage === 'film'} onSelect={(a) => { setApartmentId(a.id); setStage('explore'); }} />}
      {stage === 'explore' && apartment && (
        <Suspense fallback={<div className="explorer-loading label">Loading</div>}>
          <Explorer apartment={apartment} apartments={APARTMENTS} onSwitch={(a) => setApartmentId(a.id)} onBack={() => setStage('film')} />
        </Suspense>
      )}
      <Header dark={stage !== 'film' || selectorOn} menuOpen={menuOpen} onMenu={() => setMenuOpen(true)} onHome={() => navigate(0)} />
      <Menu open={menuOpen} current={currentNav} onClose={() => setMenuOpen(false)} onNavigate={navigate} />
    </>
  );
}
