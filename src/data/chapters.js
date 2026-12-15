const B = import.meta.env.BASE_URL; // '/' locally, '/<repo>/' on GitHub Pages
export const BRAND = { name: 'AURELIA', sub: 'RESIDENCES', tagline: 'THE ART OF LIVING' };

// Editorial copy (headline + description) is proposed text — edit it here.
// Cinematic chapters. Video-to-chapter mapping was established by inspecting the footage
// (presets/1.mp4 … presets/4.mp4 are the approved originals and are never modified).
// Files in /public/videos are web encodes of those originals.
// ONE continuous film: presets/1–4.mp4 joined end-to-start (the last frame of each clip is the first frame of the
// next, so the duplicate frame is dropped at every join and there is no cut, dissolve or layer swap anywhere).
// Chapter lengths in frames at 24 fps — keep in step with the encode (see README).
export const FILM = {
  fps: 24,
  frames: [241, 288, 281, 110],
  src: { desktop: B + 'videos/film.mp4', mobile: B + 'videos/film-720.mp4' },
  focus: { desktop: '50% 50%', mobile: '44% 50%' },
  // scroll length of each chapter (vh); the last chapter's film ends at 80 % of it, the rest is the closing veil
  sections: [170, 190, 190, 170],
};

export const CHAPTERS = [
  {
    id: 'arrival',
    headline: 'A NEW PERSPECTIVE ON LIVING',
    description: 'An architectural landmark rising above the rhythm of the city.',
    align: 'bl', // text position: bl | br | tl — chosen to keep architecture clear
    cue: 'SCROLL TO EXPLORE',
    index: '01',
    title: 'THE ARRIVAL',
    original: 'presets/1.mp4', // clouds → tower reveal over the city
    poster: B + 'posters/01.jpg',
  },
  {
    id: 'architecture',
    headline: 'DESIGNED TO BE\nDISTINCTIVE',
    description: 'Sculptural forms, flowing terraces and a timeless architectural identity.',
    align: 'br', // text position: bl | br | tl — chosen to keep architecture clear
    cue: '',
    index: '02',
    title: 'THE ARCHITECTURE',
    original: 'presets/2.mp4', // lateral move along the curved façade
    poster: B + 'posters/02.jpg',
  },
  {
    id: 'garden',
    headline: 'A PRIVATE WORLD WITHIN',
    description: 'An intimate sanctuary where architecture and nature exist in harmony.',
    align: 'bl', // text position: bl | br | tl — chosen to keep architecture clear
    cue: '',
    index: '03',
    title: 'THE GARDEN',
    original: 'presets/3.mp4', // through the arch into the inner courtyard
    poster: B + 'posters/03.jpg',
  },
  {
    id: 'interior',
    headline: 'SPACE TO LIVE BEAUTIFULLY',
    description: 'Thoughtfully designed interiors, natural materials and panoramic views.',
    align: 'tl', // text position: bl | br | tl — chosen to keep architecture clear
    cue: 'SCROLL TO FIND YOUR PLACE',
    index: '04',
    title: 'THE INTERIOR',
    original: 'presets/4.mp4', // dolly into the living space
    poster: B + 'posters/04.jpg',
  },
];

export const RESIDENCES_NAV = { index: '05', title: 'RESIDENCES' };
