import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { CHAPTERS, FILM } from '../data/chapters.js';
import { isCompact, prefersReducedMotion } from '../util.js';
import { cloudTexture } from './clouds.js';

/*
 * SCROLL MODEL — the page scroll position is the playhead of ONE continuous video (no cuts, layers or dissolves).
 *
 *  chapter i owns a scroll section of height H_i starting at T_i and the matching frame range of the film;
 *  playhead = piecewise-linear map  scroll → frame, so every chapter starts exactly on its first frame.
 *  text i   : each line fades/slides in then out as a function of the scroll position
 *  veil     : the last room darkens over [T_3 + 0.6·H_3, end of page]; at ~1 the residence selector fades in on top.
 * The Film is never unmounted, so scrolling back up reverses everything exactly.
 */
const LAST_FILM = 0.8;      // last chapter: film ends at this share of its section, then the room keeps darkening
const VEIL_FROM = 0.6;      // × H after T_last
const VEIL_MAX = 0.94;
export const chapterAnchor = (i) => `chapter-${i}`;

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
const LAST = CHAPTERS.length - 1;
const AUTO_RATE = 1;        // playback speed of the film during the opening drift (1 = every one of the 24 frames/s, the smoothest the video can be)
const AUTO_LIMIT = 0.5;     // x H of the first chapter: it carries the visitor into the clouds, never through the whole site
const FRAME_AT = FILM.frames.reduce((a, n) => (a.push(a[a.length - 1] + n), a), [0]); // chapter start frames + total

const snap = () => window.dispatchEvent(new Event('film:snap'));
const unlock = () => document.documentElement.classList.remove('is-locked');
const sec = (i) => document.getElementById(chapterAnchor(i));
const motionBehavior = () => (prefersReducedMotion() ? 'auto' : 'smooth');

/** helpers used by the menu / selector */
export function jumpToChapter(i) { unlock(); window.scrollTo(0, sec(i).offsetTop); snap(); }
export function backToInterior() {
  unlock();
  const el = sec(LAST);
  window.scrollTo({ top: el.offsetTop + el.offsetHeight * (VEIL_FROM - 0.05), behavior: motionBehavior() });
}
export function flyToResidences() {
  unlock();
  const el = sec(LAST);
  window.scrollTo(0, el.offsetTop + el.offsetHeight * (VEIL_FROM - 0.1)); snap();
  requestAnimationFrame(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: motionBehavior() }));
}

export default function Film({ onEnd }) {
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
  const endRef = useRef(onEnd); endRef.current = onEnd;

  const S = useRef({
    ys: 0, auto: 0, quiet: 0, t: 0, intro: 0, ended: false, idx: 0, lastT: -1, ready: false, T: [], Hs: [],
  }).current;

  useEffect(() => {
    const measure = () => {
      S.T = secs.current.slice(0, CHAPTERS.length).map((e) => e.offsetTop);
      S.Hs = secs.current.slice(0, CHAPTERS.length).map((e) => e.offsetHeight);
      S.quiet = 0;
    };
    /** scroll → time in the film (seconds) */
    const timeAt = (y) => {
      let i = 0;
      for (let k = 0; k <= LAST; k++) if (y >= S.T[k]) i = k;
      const span = S.Hs[i] * (i === LAST ? LAST_FILM : 1);
      const p = clamp01((y - S.T[i]) / span);
      const frame = FRAME_AT[i] + p * (FRAME_AT[i + 1] - FRAME_AT[i] - 1);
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
    v0.src = FILM.src[isCompact() ? 'mobile' : 'desktop']; v0.load();

    // drifting cloud layers (hero): textures are generated once, the motion is pure CSS
    const sky = root.current.querySelector('.sky');
    [
      { seed: 11, scale: 3, cover: 0.7, tint: [255, 238, 228], shade: [205, 172, 176] },
      { seed: 29, scale: 4, cover: 0.72, tint: [255, 244, 236], shade: [214, 182, 184] },
      { seed: 53, scale: 2, cover: 0.74, tint: [255, 236, 224], shade: [188, 158, 166] },
    ].forEach((o, i) => sky.style.setProperty('--cloud-' + i, 'url(' + cloudTexture(o) + ')'));

    measure();
    // text lines: fade/slide in, hold, fade/slide out — all as a function of scroll
    const textFrame = (i) => {
      const art = texts.current[i];
      if (!art) return;
      const T = S.T[i], H = S.Hs[i], y = S.ys;
      for (let k = 0; k < art.children.length; k++) {
        const el = art.children[k];
        const d = k * 0.035 * H;
        const e = i === 0 ? 1 : smooth((y - (T + 0.02 * H + d)) / (0.2 * H));
        const xStart = (i === 0 ? 0.2 : i === LAST ? 0.46 : 0.66) * H + d * 0.5;
        const x = smooth((y - (T + xStart)) / ((i === 0 ? 0.2 : 0.2) * H));
        const a = e * (1 - x) * (i === 0 ? S.intro : 1);
        const ty = (1 - e) * 36 - x * (i === 0 ? 44 : 28) + (i === 0 ? (1 - S.intro) * 24 : 0);
        el.style.opacity = a.toFixed(3);
        el.style.transform = `translate3d(0,${ty.toFixed(1)}px,0)`;
        if (k === 0) el.style.setProperty('--e', a.toFixed(3));
      }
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
      for (let i = 0; i <= LAST; i++) textFrame(i);

      // chapter indicator
      let ci = 0;
      for (let i = 0; i <= LAST; i++) if (ys >= T[i] - 0.2 * Hs[i]) ci = i;
      if (ci !== S.idx) { S.idx = ci; setIdx(ci); }
      lineFill.current?.style.setProperty('--p', clamp01(ys / T[LAST]).toFixed(4));

      // closing veil
      const H = Hs[LAST];
      const veil = smooth((ys - (T[LAST] + VEIL_FROM * H)) / ((1 - VEIL_FROM) * H));
      root.current.style.setProperty('--veil', (veil * VEIL_MAX).toFixed(3));
      root.current.style.setProperty('--ui', clamp01(1 - veil * 2).toFixed(3));
      cueTop.current.classList.toggle('is-on', ys < 40);
      cueEnd.current.classList.toggle('is-on', ys > T[LAST] + 0.1 * H && veil < 0.05);
      if (veil > 0.985 && !S.ended) { S.ended = true; endRef.current?.(); }
      else if (veil < 0.9) S.ended = false;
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
    const fps = FILM.fps, n0 = FILM.frames[0] - 1;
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

  const jump = (i) => window.scrollTo({ top: secs.current[i].offsetTop, behavior: motionBehavior() });
  const compact = isCompact();

  return (
    <>
      <section className="film" ref={root} aria-label="AURELIA RESIDENCES — the film">
        <div className={`film__layer${still ? ' is-still' : ''}`}
          style={{ backgroundImage: `url(${CHAPTERS[still ? idx : 0].poster})`, '--focus': compact ? FILM.focus.mobile : FILM.focus.desktop }}>
          <video ref={vid} className="film__video" poster={CHAPTERS[0].poster} muted playsInline preload="auto"
            disablePictureInPicture aria-hidden="true" tabIndex={-1} onError={() => setStill(true)} onLoadedData={() => S.onVideoReady?.()} />
        </div>
        <div className="sky" aria-hidden="true">
          {[0, 1, 2].map((i) => (<div key={i} className={'sky__layer sky__layer--' + i}><div className="sky__drift" /></div>))}
        </div>
        <div className="film__shade" aria-hidden="true" />

        <div className="chapters">
          {CHAPTERS.map((c, i) => (
            <article key={c.id} ref={(el) => (texts.current[i] = el)} className={`chtext chtext--${c.align}`} aria-hidden={i !== idx}>
              <p className="chtext__eyebrow"><span className="chtext__n">{c.index}</span><i /><span>{c.title}</span></p>
              <h2 className="chtext__title">{c.headline.split("\n").map((l, k) => (k ? [<br key="b" />, l] : l))}</h2>
              <p className="chtext__desc">{c.description}</p>
            </article>
          ))}
        </div>

        <div className="cue cue--top label is-on" ref={cueTop} aria-hidden="true"><span>{CHAPTERS[0].cue}</span><i /></div>
        <div className="cue cue--end label" ref={cueEnd} aria-hidden="true"><span>{CHAPTERS[LAST].cue}</span><i /></div>

        <nav className="progress" aria-label="Chapters">
          <div className="progress__line" ref={lineFill}><i /></div>
          {CHAPTERS.map((c, i) => (
            <button key={c.id} className={`progress__item${i === idx ? ' is-current' : ''}`} style={{ '--at': i / LAST }}
              onClick={() => jump(i)} aria-label={`Chapter ${c.index}: ${c.title}`} aria-current={i === idx ? 'true' : undefined}>
              <span className="progress__n">{c.index}</span>
              <span className="progress__t">{c.title}</span>
            </button>
          ))}
        </nav>
        <div className="film__veil" aria-hidden="true" />
      </section>

      <div className="track">
        {CHAPTERS.map((c, i) => (
          <div key={c.id} id={chapterAnchor(i)} ref={(el) => (secs.current[i] = el)} className="track__sec" style={{ '--h': FILM.sections[i] }} />
        ))}
        <div className="track__sec track__sec--end" />
      </div>
    </>
  );
}
