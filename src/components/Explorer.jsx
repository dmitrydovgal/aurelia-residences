import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ApartmentViewer } from '../viewer/ApartmentViewer.js';
import ApartmentIcon from './ApartmentIcon.jsx';
import Callouts, { buildItems } from './Callouts.jsx';
import { STATUS_NOTE } from '../data/apartments.js';
import { prefersReducedMotion } from '../util.js';

function useCompact() {
  const [c, setC] = useState(() => window.matchMedia('(max-width: 760px)').matches);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 760px)');
    const on = () => setC(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return c;
}

export default function Explorer({ apartment, apartments, onSwitch, onBack }) {
  const stage = useRef(null);
  const panel = useRef(null);
  const [viewer, setViewer] = useState(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [hintGone, setHintGone] = useState(false);
  const [active, setActive] = useState(null);
  const compact = useCompact();
  const items = buildItems(apartment);

  // viewer lives as long as the explorer; models are swapped inside it
  useEffect(() => {
    let v;
    try { v = new ApartmentViewer(stage.current, { reducedMotion: prefersReducedMotion() }); }
    catch (e) { console.warn('WebGL unavailable:', e.message); setFailed(true); return undefined; }
    setViewer(v);
    if (import.meta.env.DEV) { window.__viewer = v; import('gsap').then((m) => { window.__gsap = m.default; }); } // dev-only debugging handle
    const hide = () => setHintGone(true);
    v.controls.addEventListener('start', hide);
    return () => { v.dispose(); setViewer(null); };
  }, []);

  useEffect(() => {
    if (!viewer) return undefined;
    viewer.setLayout({ compact, bottomInset: compact ? (panel.current?.offsetHeight || 210) : 0 });
    return undefined;
  }, [viewer, compact, apartment.id]);

  useEffect(() => {
    if (!viewer) return undefined;
    let cancelled = false;
    setReady(false); setActive(null);
    viewer.setLayout({ compact, bottomInset: compact ? (panel.current?.offsetHeight || 210) : 0 });
    viewer.show(apartment).then(() => { if (!cancelled) setReady(true); }).catch((e) => { console.error(e); if (!cancelled) setFailed(true); });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewer, apartment.id]);

  const leave = useCallback((done) => {
    if (leaving) return;
    setLeaving(true); setReady(false);
    const t = viewer ? viewer.disassemble() : Promise.resolve();
    t.then(() => setTimeout(done, 150));
  }, [viewer, leaving]);

  const switchTo = (a) => { if (a.id === apartment.id || leaving) return; setLeaving(true); setReady(false); (viewer ? viewer.disassemble() : Promise.resolve()).then(() => { setLeaving(false); onSwitch(a); }); };

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') leave(onBack); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [leave, onBack]);

  return (
    <section className={`explorer${leaving ? ' is-leaving' : ''}`} aria-label={`${apartment.name} explorer`}>
      <div className="explorer__bg" aria-hidden="true" />
      <div className="explorer__cue" aria-hidden="true" key={apartment.id} />
      <div className="viewer" ref={stage} role="img" aria-label={`Interactive concept 3D model of the ${apartment.name}. Drag to rotate, scroll or pinch to zoom.`} />

      {!failed && viewer && <Callouts viewer={viewer} apartment={apartment} ready={ready} compact={compact} active={active} onActive={setActive} />}

      <header className="explorer__top">
        <button className="back" onClick={() => leave(onBack)} aria-label="Back to apartment selection">
          <svg width="30" height="10" viewBox="0 0 34 10" aria-hidden="true"><path d="M34 5H1M6 .8 1 5l5 4.2" fill="none" stroke="currentColor" strokeWidth="1" /></svg>
          <span>Residences</span>
        </button>
        <div className="explorer__id" key={apartment.id}>
          <span className="explorer__id-n">{apartment.index}</span>
          <span className="explorer__id-name">{apartment.name}</span>
          <ApartmentIcon id={apartment.id} size={24} className="explorer__id-icon" />
        </div>
        <div className="explorer__actions">
          <button className="link-btn" onClick={() => viewer?.resetCamera()} disabled={!ready}>Reset view</button>
        </div>
      </header>

      {failed && (
        <div className="fallback">
          <p className="label">3D preview unavailable on this device</p>
          <h2>{apartment.name}</h2>
          <p className="fallback__sub">{apartment.subtitle}</p>
          <dl>
            {items.map((it) => (<div key={it.id}><dt className="label">{it.label}</dt><dd>{it.fmt.text}{it.fmt.placeholder && <sup>*</sup>}</dd></div>))}
          </dl>
        </div>
      )}

      {compact && !failed && (
        <div className="panel" ref={panel}>
          <p className="panel__sub">{apartment.subtitle}</p>
          <ul>
            {items.map((it, i) => (
              <li key={it.id} className={active === i ? 'is-active' : ''} onClick={() => setActive(active === i ? null : i)}>
                <span className="panel__n">{it.n}</span>
                <span className="panel__label">{it.label}</span>
                <span className="panel__value">{it.fmt.text}{it.fmt.placeholder && <sup>*</sup>}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <footer className="explorer__bottom">
        <nav className="switcher" aria-label="Residence type">
          {apartments.map((a) => (
            <button key={a.id} className={a.id === apartment.id ? 'is-current' : ''} onClick={() => switchTo(a)} aria-current={a.id === apartment.id}>
              <span>{a.index}</span>{a.name}
            </button>
          ))}
        </nav>
        {!compact && <p className={`hint label${hintGone || !ready ? ' is-gone' : ''}`}>Drag to rotate&ensp;·&ensp;Scroll to zoom</p>}
        <p className="note">{STATUS_NOTE}</p>
      </footer>

      {/* screen-reader equivalent of the annotations */}
      <dl className="sr-only">
        {items.map((it) => (<div key={it.id}><dt>{it.label}</dt><dd>{it.fmt.text}{it.fmt.placeholder ? ' (illustrative placeholder)' : ''}</dd></div>))}
      </dl>
    </section>
  );
}
