import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { CHAPTERS, FILM, CONTACT } from '../data/chapters.js';
import Plaque from './Plaque.jsx';
import Fireflies from './Fireflies.jsx';
import { isCompact, prefersReducedMotion } from '../util.js';

/*
 * SCROLL MODEL — the page scroll position is the playhead of ONE continuous video (no cuts, layers or dissolves).
 *
 *  The scroll track is a list of BLOCKS (see FILM.blocks). A chapter block owns the text of its chapter and the matching
 *  frame range of the film; playhead = piecewise-linear map scroll → frame, so every chapter starts exactly on its first frame.
 *  text i   : each line fades/slides in then out as a function of the scroll position (the last chapter's text stays)
 *  plaques  : ornamental medallions fade in/out in the corners opposite the headline, also as a function of scroll
 *  hold     : the film freezes on the crown frame; the veil darkens and the residence selector shows (onZone); scrolling on
 *             lifts the veil and the film flies on, into the night
 * The Film is never unmounted, so scrolling back up reverses everything exactly.
 */
const LAST_FILM = 0.8;      // last chapter: film ends at this share of its section, then holds the final frame
const VEIL_MAX = 0.94;
export const chapterAnchor = (i) => `chapter-${i}`;

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
const BLOCKS = FILM.blocks;
const NB = BLOCKS.length;
const FINAL = CHAPTERS.length - 1;                                      // the last text chapter (night, contacts)
const BLOCK_OF = CHAPTERS.map((_, i) => BLOCKS.findIndex((b) => b.chapter === i));
const HOLD = BLOCKS.findIndex((b) => b.hold);                           // the selector block
const AUTO_RATE = 1;        // playback speed of the film during the opening drift (1 = every one of the 24 frames/s, the smoothest the video can be)
const AUTO_LIMIT = 0.5;     // x H of the first chapter: it carries the visitor into the clouds, never through the whole site
const FRAME_AT = BLOCKS.reduce((a, b) => (a.push(a[a.length - 1] + (b.frames || 0)), a), [0]); // block start frames + total

const snap = () => window.dispatchEvent(new Event('film:snap'));
const unlock = () => document.documentElement.classList.remove('is-locked');
const sec = (i) => document.getElementById(chapterAnchor(i));
const motionBehavior = () => (prefersReducedMotion() ? 'auto' : 'smooth');

/** helpers used by the menu / selector */
export function jumpToChapter(i) { unlock(); window.scrollTo(0, sec(i).offsetTop); snap(); }
export function flyToResidences() {
  unlock();
  const el = document.getElementById(BLOCKS[HOLD].id);
  window.scrollTo(0, el.offsetTop + el.offsetHeight * 0.5); snap();
}

export default function Film({ src, onZone }) {
  const reduced = prefersReducedMotion();
  const [idx, setIdx] = useState(0);
  const [still, setStill] = useState(false);

  const root = useRef(null);
  const vid = useRef(null);
  const texts = useRef([]);
  const secs = useRef([]);
  const lineFill = useRef(null);
  const cueTop = useRef(null);
  const cueEnd = useRef(null);
  const zoneRef = useRef(onZone); zoneRef.current = onZone;
  const plaqueEls = useRef([]);

  const S = useRef({
    ys: 0, auto: 0, quiet: 0, t: 0, intro: 0, ended: false, idx: 0, lastT: -1, ready: false, T: [], Hs: [],
  }).current;

  useEffect(() => {
    const measure = () => {
      S.T = secs.current.slice(0, NB).map((e) => e.offsetTop);
      S.Hs = secs.current.slice(0, NB).map((e) => e.offsetHeight);
      S.quiet = 0;
    };
    /** scroll → time in the film (seconds) */
    const timeAt = (y) => {
      let i = 0;
      for (let k = 0; k < NB; k++) if (y >= S.T[k]) i = k;
      const blk = BLOCKS[i];
      let frame;
      if (blk.hold) frame = FRAME_AT[i] - 1;                      // frozen on the last frame of the chapter before
      else {
        const span = S.Hs[i] * (blk.chapter === FINAL ? LAST_FILM : 1);
        frame = FRAME_AT[i] + clamp01((y - S.T[i]) / span) * (blk.frames - 1);
      }
      return (frame + 0.5) / FILM.fps;
    };
    const seek = (force) => {
      const v = vid.current;
      if (!v || !S.ready || !(v.duration > 0) || S.playing) return;
      const t = Math.min(timeAt(S.ys), v.duration - 0.02);
      if (!force && (Math.abs(t - S.lastT) < 0.5 / FILM.fps || v.seeking)) return;
      S.lastT = t; v.currentTime = t;
    };
    S.timeAt = timeAt;
    S.onVideoReady = () => { S.ready = true; seek(true); };
    const v0 = vid.current;
    v0.src = src; v0.load(); // src: the film already downloaded by the preloader (blob URL)

    const sky = root.current.querySelector('.sky'); // hero shade pool behind the headline

    measure();
    // text lines: fade/slide in, hold, fade/slide out — all as a function of scroll
    const textFrame = (i) => {
      const art = texts.current[i];
      if (!art) return;
      const b = BLOCK_OF[i], T = S.T[b], H = S.Hs[b], y = S.ys;
      for (let k = 0; k < art.children.length; k++) {
        const el = art.children[k];
        const d = k * 0.035 * H;
        const e = i === 0 ? 1 : smooth((y - (T + 0.02 * H + d)) / (0.2 * H));
        const xStart = (i === 0 ? 0.2 : 0.66) * H + d * 0.5;
        const x = i === FINAL ? 0 : smooth((y - (T + xStart)) / (0.2 * H)); // the closing text stays
        const a = e * (1 - x) * (i === 0 ? S.intro : 1);
        const ty = (1 - e) * 36 - x * (i === 0 ? 44 : 28) + (i === 0 ? (1 - S.intro) * 24 : 0);
        el.style.opacity = a.toFixed(3);
        el.style.transform = `translate3d(0,${ty.toFixed(1)}px,0)`;
        if (k === 0) { el.style.setProperty('--e', a.toFixed(3)); if (i === FINAL) art.style.setProperty('--shade', a.toFixed(3)); }
      }
    };

    // plaques: fade/slide in, hold, fade/slide out as a function of the chapter's scroll progress; the ring draws itself (--e)
    const plaqueFrame = (i) => {
      const list = plaqueEls.current[i];
      if (!list) return;
      const b = BLOCK_OF[i], p = (S.ys - S.T[b]) / S.Hs[b];
      CHAPTERS[i].plaques.forEach((pl, j) => {
        const el = list[j];
        if (!el) return;
        const [a0, a1, b0, b1] = pl.at;
        const e = smooth((p - a0) / (a1 - a0)), x = smooth((p - b0) / (b1 - b0));
        el.style.setProperty('--a', (e * (1 - x)).toFixed(3));
        el.classList.toggle('is-live', e * (1 - x) > 0.6); // only a visible plaque can be hovered
        el.style.setProperty('--e', (e * (1 - x * 0.6)).toFixed(3));
        el.style.setProperty('--ty', ((1 - e) * 22 - x * 14).toFixed(1) + 'px');
        el.style.setProperty('--sc', (0.94 + 0.06 * e - 0.03 * x).toFixed(3));
      });
    };

    gsap.to(S, { intro: 1, duration: reduced ? 0 : 1.8, delay: reduced ? 0 : 0.5, ease: 'power2.out' });
    if (reduced) S.intro = 1;

    let raf = 0;
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - S.t) / 1000 || 0.016); S.t = now;
      const y = window.scrollY + S.auto; // S.auto: fractional drift offset while the page drifts on its own
      const prev = S.ys;
      S.ys = reduced || S.snap ? y : S.ys + (y - S.ys) * (1 - Math.exp(-dt * 7));
      S.snap = false;
      if (Math.abs(y - S.ys) < 0.2) S.ys = y;
      if (S.ys !== prev || S.intro < 1) S.quiet = 0; else S.quiet += 1;
      if (S.quiet > 14) return; // nothing is moving: no work at all

      const ys = S.ys, { T, Hs } = S;
      seek(false);
      const fly = clamp01(ys / (0.62 * Hs[0]));
      if (S.fly !== fly) { S.fly = fly; root.current.style.setProperty('--fly', fly.toFixed(4)); sky.classList.toggle('is-gone', fly >= 1); }
      for (let i = 0; i <= FINAL; i++) { textFrame(i); plaqueFrame(i); }

      // chapter indicator
      let ci = 0;
      for (let i = 0; i <= FINAL; i++) if (ys >= T[BLOCK_OF[i]] - 0.2 * Hs[BLOCK_OF[i]]) ci = i;
      if (ci !== S.idx) { S.idx = ci; setIdx(ci); }
      lineFill.current?.style.setProperty('--p', clamp01(ys / T[BLOCK_OF[FINAL]]).toFixed(4));

      // closing veil
      // closing veil around the hold block: it starts darkening while the camera is still rising, stays dark while the
      // residence selector is on screen, and lifts again as the film flies on into the night
      const h = HOLD, up0 = T[h] - 0.3 * Hs[h - 1], up1 = T[h] + 0.3 * Hs[h], dn0 = T[h] + 0.7 * Hs[h], dn1 = T[h] + Hs[h] + 0.25 * Hs[h + 1];
      const veil = smooth((ys - up0) / (up1 - up0)) * (1 - smooth((ys - dn0) / (dn1 - dn0)));
      root.current.style.setProperty('--veil', (veil * VEIL_MAX).toFixed(3));
      root.current.style.setProperty('--ui', clamp01(1 - veil * 2).toFixed(3));
      cueTop.current.classList.toggle('is-on', ys < 40);
      const sb = BLOCK_OF[FINAL - 1];
      cueEnd.current.classList.toggle('is-on', ys > T[sb] + 0.45 * Hs[sb] && ys < T[h] && veil < 0.05);
      const sel = veil > (S.sel ? 0.8 : 0.9);
      if (sel !== S.sel) { S.sel = sel; zoneRef.current?.(sel); }
    };
    raf = requestAnimationFrame(loop);

    const wake = () => { measure(); };
    const onSnap = () => { S.snap = true; S.quiet = 0; };
    const onScroll = () => { S.quiet = 0; };
    window.addEventListener('resize', wake);
    window.addEventListener('film:snap', onSnap);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.scrollTo(0, window.scrollY); S.ys = window.scrollY;

    return () => {
      cancelAnimationFrame(raf); gsap.killTweensOf(S);
      window.removeEventListener('resize', wake);
      window.removeEventListener('film:snap', onSnap);
      window.removeEventListener('scroll', onScroll);
      v0.removeAttribute('src'); v0.load();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // "Living site": right after load the film plays on its own in slow motion and carries the page into the clouds.
  // A scrubbed video can only move a frame every ~0.5 s at such a slow scroll speed (it looks like it stutters), so for this
  // opening the video really plays (steady frames) and the scene (text, clouds) follows its clock via S.auto.
  // The first thing the visitor does (wheel, touch, key, scrollbar drag, any scroll we did not make) hands over for good:
  // the real scroll position is set to where the drift had got to and their input continues from there.
  useEffect(() => {
    if (prefersReducedMotion() || window.scrollY > 4) return undefined;
    const v = vid.current;
    let raf = 0, last = 0, on = true;
    const H0 = () => secs.current[0]?.offsetHeight || 1;
    const fps = FILM.fps, n0 = BLOCKS[0].frames - 1;
    const yFromTime = (t) => clamp01((t * fps - 0.5) / n0) * H0();
    const pxPerSec = () => AUTO_RATE * (fps / n0) * H0(); // scroll-equivalent speed of the slow-motion playback
    const handOver = () => {
      if (!on) return;
      on = false; cancelAnimationFrame(raf);
      ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach((e) => window.removeEventListener(e, stop));
      window.removeEventListener('scroll', moved);
      if (S.playing) { v.pause(); S.playing = false; v.playbackRate = 1; S.lastT = -1; }
    };
    function stop() {
      const a = S.auto; S.auto = 0;
      handOver();
      if (a > 0) { window.scrollTo(0, Math.round(a)); S.quiet = 0; }
    }
    function moved() { if (window.scrollY > 1) { S.auto = 0; handOver(); } } // someone else moved the page
    const step = (now) => {
      if (!on) return;
      const dt = Math.min(0.25, (now - last) / 1000 || 0); last = now;
      raf = requestAnimationFrame(step);
      if (document.hidden || document.documentElement.classList.contains('is-locked')) return;
      const limit = H0() * AUTO_LIMIT;
      if (S.playing) { // a smooth clock, gently corrected by the video (whose own time only ticks 24 times a second)
        S.auto += pxPerSec() * dt;
        S.auto += (yFromTime(v.currentTime) - S.auto) * Math.min(1, dt * 6);
      }
      else {
        S.auto += pxPerSec() * dt; // keeps moving while the video is still loading, then the video takes over from here
        if (S.ready && !S.noPlay) {
          v.playbackRate = AUTO_RATE; v.currentTime = S.timeAt(S.auto);
          S.playing = true;
          v.play().catch(() => { S.playing = false; S.noPlay = true; });
        }
      }
      S.auto = Math.min(limit, S.auto);
      S.quiet = 0;
      if (S.auto >= limit) stop();
    };
    ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach((e) => window.addEventListener(e, stop, { passive: true }));
    window.addEventListener('scroll', moved, { passive: true });
    last = performance.now(); raf = requestAnimationFrame(step);
    return handOver;
  }, []);

  // Cursor parallax: the pointer (−1…1) is followed by a critically damped spring and written straight into each layer's
  // `translate` (no CSS variables on the root → no style recalculation of the whole tree, each layer lives on the GPU).
  // Depth = px at the screen edge. Only for a real mouse and without reduced motion; it idles once the values settle.
  useEffect(() => {
    if (prefersReducedMotion() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;
    const el = root.current;
    const q = (sel) => Array.from(el.querySelectorAll(sel));
    const L = [
      ...q('.film__layer').map((e) => [e, -14, -9, true]), // the film: one transform (translate3d + scale) so the video is moved with sub-pixel precision
      ...q('.fireflies').map((e) => [e, -26, -16]),
      ...q('.chtext').map((e) => [e, 9, 6]),
      ...q('.plaque').map((e) => [e, 16, 11]),
    ];
    const SMOOTH = 0.16; // seconds to catch up with the cursor: smaller = snappier, larger = floatier
    const P = { tx: 0, ty: 0, x: 0, y: 0, vx: 0, vy: 0, raf: 0, last: 0 };
    const tick = (now) => {
      const dt = Math.min(0.05, (now - P.last) / 1000 || 0.016); P.last = now;
      // critically damped spring (SmoothDamp): position AND velocity are continuous, so starts and stops are soft, with no overshoot
      const w = 2 / SMOOTH, wd = w * dt, ex = 1 / (1 + wd + 0.48 * wd * wd + 0.235 * wd * wd * wd);
      for (const ax of ['x', 'y']) {
        const t = ax === 'x' ? P.tx : P.ty, v = 'v' + ax;
        const ch = P[ax] - t, tmp = (P[v] + w * ch) * dt;
        P[v] = (P[v] - w * tmp) * ex;
        P[ax] = t + (ch + tmp) * ex;
      }
      const done = Math.abs(P.tx - P.x) < 0.0004 && Math.abs(P.ty - P.y) < 0.0004 && Math.abs(P.vx) + Math.abs(P.vy) < 0.002;
      if (done) { P.x = P.tx; P.y = P.ty; P.vx = P.vy = 0; P.raf = 0; } else P.raf = requestAnimationFrame(tick);
      for (const [e, dx, dy, tf] of L) {
        const x = (P.x * dx).toFixed(3), y = (P.y * dy).toFixed(3);
        if (tf) e.style.transform = `translate3d(${x}px,${y}px,0) scale(1.05)`; else e.style.translate = `${x}px ${y}px`;
      }
    };
    const kick = () => { if (!P.raf) { P.last = performance.now(); P.raf = requestAnimationFrame(tick); } };
    const onMove = (e) => {
      P.tx = (e.clientX / window.innerWidth) * 2 - 1;
      P.ty = (e.clientY / window.innerHeight) * 2 - 1;
      kick();
    };
    const onLeave = () => { P.tx = 0; P.ty = 0; kick(); };
    el.classList.add('has-parallax');
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', onLeave);
    return () => {
      cancelAnimationFrame(P.raf);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('mouseleave', onLeave);
      el.classList.remove('has-parallax');
      L.forEach(([e]) => { e.style.translate = ''; e.style.transform = ''; });
    };
  }, []);

  const jump = (i) => window.scrollTo({ top: secs.current[BLOCK_OF[i]].offsetTop, behavior: motionBehavior() });
  const compact = isCompact();

  return (
    <>
      <section className="film" ref={root} aria-label="AURELIA RESIDENCES — the film">
        <div className={`film__layer${still ? ' is-still' : ''}`}
          style={{ backgroundImage: `url(${CHAPTERS[still ? idx : 0].poster})`, '--focus': compact ? FILM.focus.mobile : FILM.focus.desktop }}>
          <video ref={vid} className="film__video" poster={CHAPTERS[0].poster} muted playsInline preload="auto"
            disablePictureInPicture aria-hidden="true" tabIndex={-1} onError={() => setStill(true)} onLoadedData={() => S.onVideoReady?.()} />
        </div>
        <div className="sky" aria-hidden="true" />
        <Fireflies />
        <div className="film__shade" aria-hidden="true" />

        <div className="chapters">
          {CHAPTERS.map((c, i) => (
            <article key={c.id} ref={(el) => (texts.current[i] = el)} className={`chtext chtext--${c.align}`} aria-hidden={i !== idx}>
              <p className="chtext__eyebrow"><span className="chtext__n">{c.index}</span><i /><span>{c.title}</span></p>
              <h2 className="chtext__title">{c.headline.split("\n").map((l, k) => (k ? [<br key="b" />, l] : l))}</h2>
              <p className="chtext__desc">{c.description}</p>
              {c.final && (
                <p className="chtext__contact">
                  <span className="chtext__contact-lead">{CONTACT.lead}</span>
                  <a href={`tel:${CONTACT.phone.replace(/[^+\d]/g, '')}`}>{CONTACT.phone}</a>
                  <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
                  <span>{CONTACT.address}</span>
                </p>
              )}
            </article>
          ))}
          {CHAPTERS.map((c, i) => c.plaques.map((p, j) => (
            <Plaque key={`${c.id}-${j}`} ref={(el) => { (plaqueEls.current[i] ||= [])[j] = el; }} {...p} />
          )))}
        </div>

        <div className="cue cue--top label is-on" ref={cueTop} aria-hidden="true"><span>{CHAPTERS[0].cue}</span><i /></div>
        <div className="cue cue--end label" ref={cueEnd} aria-hidden="true"><span>{CHAPTERS[FINAL - 1].cue}</span><i /></div>

        <nav className="progress" aria-label="Chapters">
          <div className="progress__line" ref={lineFill}><i /></div>
          {CHAPTERS.map((c, i) => (
            <button key={c.id} className={`progress__item${i === idx ? ' is-current' : ''}`} style={{ '--at': i / FINAL }}
              onClick={() => jump(i)} aria-label={`Chapter ${c.index}: ${c.title}`} aria-current={i === idx ? 'true' : undefined}>
              <span className="progress__n">{c.index}</span>
              <span className="progress__t">{c.title}</span>
            </button>
          ))}
        </nav>
        <div className="film__veil" aria-hidden="true" />
      </section>

      <div className="track">
        {BLOCKS.map((b, k) => (
          <div key={k} id={b.hold ? b.id : chapterAnchor(b.chapter)} ref={(el) => (secs.current[k] = el)} className="track__sec" style={{ '--h': b.vh }} />
        ))}
        <div className="track__sec track__sec--end" />
      </div>
    </>
  );
}
