import React, { useEffect } from 'react';
import ApartmentIcon from './ApartmentIcon.jsx';
import { APARTMENTS } from '../data/apartments.js';

export default function Selector({ onSelect, onBack }) {
  // scrolling back up lifts the veil: the same gesture that brought the visitor here takes them back
  useEffect(() => {
    const wheel = (e) => { if (e.deltaY < -40) onBack(); };
    const key = (e) => { if (e.key === 'ArrowUp' || e.key === 'PageUp') onBack(); };
    window.addEventListener('wheel', wheel, { passive: true });
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener('wheel', wheel); window.removeEventListener('keydown', key); };
  }, [onBack]);
  return (
    <section className="selector" aria-labelledby="selector-title">
      <div className="selector__top"><button className="link-btn" onClick={onBack}>← Back to the film</button></div>

      <div className="selector__grid">
        <div className="selector__intro">
          <p className="label selector__eyebrow" style={{ '--i': 0 }}>05&ensp;—&ensp;The Residences</p>
          <h1 id="selector-title" className="selector__title" style={{ '--i': 1 }}>FIND YOUR PLACE</h1>
          <p className="selector__lead" style={{ '--i': 2 }}>Discover a residence designed around the way you live.</p>
        </div>

        <ol className="selector__list">
          {APARTMENTS.map((a, k) => (
            <li key={a.id} style={{ '--i': 3 + k }}>
              <button className="sel-item" onClick={() => onSelect(a)} aria-label={`${a.name} — ${a.subtitle}`}>
                <span className="sel-item__index">{a.index}</span>
                <span className="sel-item__main">
                  <span className="sel-item__name">{a.name}<ApartmentIcon id={a.id} className="sel-item__icon" /></span>
                  <span className="sel-item__sub">{a.subtitle}</span>
                </span>
                <span className="sel-item__cue" aria-hidden="true">
                  <span>Explore</span>
                  <svg width="34" height="10" viewBox="0 0 34 10"><path d="M0 5h33M28 .8 33 5l-5 4.2" fill="none" stroke="currentColor" strokeWidth="1" /></svg>
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>

      <p className="selector__foot label" style={{ '--i': 8 }}>Four residence types · Concept visualisations</p>
    </section>
  );
}
