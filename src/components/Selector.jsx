import React from 'react';
import { APARTMENTS } from '../data/apartments.js';

/** The selector lives on top of the film while the veil is dark (`open`); it is not a separate page: scrolling on simply
 *  fades it out again and the film continues. */
export default function Selector({ open, onSelect }) {
  return (
    <section className={`selector${open ? ' is-on' : ''}`} aria-labelledby="selector-title" aria-hidden={!open} inert={!open || undefined}>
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
                  <span className="sel-item__name">{a.name}</span>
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

    </section>
  );
}
