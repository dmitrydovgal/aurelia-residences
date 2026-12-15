import React, { forwardRef, useId } from 'react';

/*
 * An ornamental plaque: a picture inside a fine champagne-line frame (a medallion, an arch or an oval) with small
 * diamonds and "wings", over a translucent dark glass. The rings draw themselves via --e (0 → 1) which the Film sets
 * from the scroll position; the plaque's opacity / position are driven the same way.
 */
const D = (x, y, r = 4) => `M${x} ${y - r}L${x + r} ${y}L${x} ${y + r}L${x - r} ${y}Z`;

const SHAPES = {
  round: {
    box: [200, 200],
    clip: <circle cx="100" cy="100" r="74" />,
    glass: <circle cx="100" cy="100" r="90" />,
    img: [26, 26, 148, 148],
    lines: (
      <>
        <circle className="plq-ring" pathLength="1" cx="100" cy="100" r="74" />
        <circle className="plq-ring plq-ring--thin" pathLength="1" cx="100" cy="100" r="82" />
        <circle className="plq-dots" cx="100" cy="100" r="89" />
        <path className="plq-wing" d="M58 9H90M110 9H142M58 191H90M110 191H142" />
        <path className="plq-fill" d={D(100, 9) + D(100, 191) + D(10, 100) + D(190, 100)} />
        <path className="plq-fill" d="M37 37h.01M163 37h.01M37 163h.01M163 163h.01" strokeWidth="3" strokeLinecap="round" />
      </>
    ),
  },
  arch: {
    box: [200, 240],
    clip: <path d="M34 224V104a66 66 0 0 1 132 0V224Z" />,
    glass: <path d="M20 236V104a80 80 0 0 1 160 0V236Z" />,
    img: [34, 38, 132, 186],
    lines: (
      <>
        <path className="plq-ring" pathLength="1" d="M34 224V104a66 66 0 0 1 132 0V224Z" />
        <path className="plq-ring plq-ring--thin" pathLength="1" d="M26 232V104a74 74 0 0 1 148 0V232Z" />
        <path className="plq-wing" d="M10 236H190M62 14H90M110 14H138" />
        <path className="plq-fill" d={D(100, 14) + D(10, 236, 3.5) + D(190, 236, 3.5) + D(100, 236, 3.5)} />
      </>
    ),
  },
  oval: {
    box: [200, 240],
    clip: <ellipse cx="100" cy="120" rx="64" ry="86" />,
    glass: <ellipse cx="100" cy="120" rx="80" ry="104" />,
    img: [36, 34, 128, 172],
    lines: (
      <>
        <ellipse className="plq-ring" pathLength="1" cx="100" cy="120" rx="64" ry="86" />
        <ellipse className="plq-ring plq-ring--thin" pathLength="1" cx="100" cy="120" rx="72" ry="95" />
        <ellipse className="plq-dots" cx="100" cy="120" rx="79" ry="103" />
        <path className="plq-wing" d="M64 12H90M110 12H136M64 228H90M110 228H136" />
        <path className="plq-fill" d={D(100, 12) + D(100, 228) + D(18, 120) + D(182, 120)} />
      </>
    ),
  },
};

const Plaque = forwardRef(function Plaque({ shape = 'round', pos = 'tr', img, label, title, text, more }, ref) {
  const id = useId().replace(/:/g, '');
  const s = SHAPES[shape] || SHAPES.round;
  const [w, h] = s.box;
  const [ix, iy, iw, ih] = s.img;
  return (
    <figure ref={ref} className={`plaque plaque--${shape} plaque--${pos}`} tabIndex={0} aria-label={`${label}: ${title}`}>
      <svg className="plaque__svg" viewBox={`0 0 ${w} ${h}`} aria-hidden="true" focusable="false">
        <defs><clipPath id={`c${id}`}>{s.clip}</clipPath></defs>
        <g className="plq-glass">{s.glass}</g>
        <image href={img} x={ix} y={iy} width={iw} height={ih} preserveAspectRatio="xMidYMid slice" clipPath={`url(#c${id})`} />
        <g className="plq-lines">{s.lines}</g>
      </svg>
      <figcaption className="plaque__cap">
        <span className="plaque__label">{label}</span>
        <b className="plaque__title">{title}</b>
        {text && <span className="plaque__text">{text}</span>}
        {more && <span className="plaque__more"><span>{more}</span></span>}
      </figcaption>
    </figure>
  );
});

export default Plaque;
