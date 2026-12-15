const B = import.meta.env.BASE_URL; // '/' locally, '/<repo>/' on GitHub Pages
export const BRAND = { name: 'AURELIA', sub: 'RESIDENCES', tagline: 'THE ART OF LIVING' };

// Editorial copy (headline + description + plaque texts) is proposed text — edit it here.
// REPLACE the placeholder contact details before publishing.
export const CONTACT = {
  lead: 'Private viewings by appointment',
  phone: '+0 000 000 00 00',
  email: 'residences@your-domain.com',
  address: 'Address line, City',
};

/*
 * ONE continuous film (public/videos/film.mp4, 1261 frames @ 24 fps) made of five generated clips joined end-to-start
 * (the duplicate frame at each join is dropped; two joins are hidden behind a warm light flare, one is a short white dissolve).
 *   0–288   clouds → the tower            289–528   the façade, flying round to a terrace
 *   529–768 through the living room       769–1020  dusk, rising above the crown       1021–1260  pull-back into the night
 *
 * The scroll track is a list of BLOCKS, in order. A block with `chapter` owns that chapter's text and plays `frames` frames
 * of the film; the `hold` block freezes the film on its last frame while the veil darkens and the residence selector shows.
 * vh = scroll length of the block. The sum of all `frames` must equal the number of frames in the encoded film.
 */
export const FILM = {
  fps: 24,
  blocks: [
    { chapter: 0, frames: 289, vh: 180 },
    { chapter: 1, frames: 240, vh: 190 },
    { chapter: 2, frames: 240, vh: 250 },
    { chapter: 3, frames: 252, vh: 200 },
    { hold: true, id: 'residences', vh: 170 },
    { chapter: 4, frames: 240, vh: 210 },
  ],
  src: { desktop: B + 'videos/film.mp4', mobile: B + 'videos/film-720.mp4' },
  focus: { desktop: '50% 50%', mobile: '46% 50%' },
};

/*
 * Plaques: semi-transparent ornamental medallions that appear in the corners opposite the headline.
 *   shape: round | arch | oval      pos: tl | tr | bl | br
 *   at: [fadeInStart, fadeInEnd, fadeOutStart, fadeOutEnd] as a share (0–1) of the chapter's scroll length
 * Pictures are cut from the film itself (public/plaques).
 */
const P = (f) => B + 'plaques/' + f + '.jpg';

export const CHAPTERS = [
  {
    id: 'arrival',
    headline: 'A NEW PERSPECTIVE ON LIVING',
    description: 'An architectural landmark rising above the rhythm of the city.',
    align: 'c', // text position: c | bl | br | tl | r
    cue: 'SCROLL TO EXPLORE',
    index: '01',
    title: 'THE ARRIVAL',
    poster: B + 'posters/01.jpg',
    plaques: [],
  },
  {
    id: 'architecture',
    headline: 'DESIGNED TO BE\nDISTINCTIVE',
    description: 'Sculptural forms, flowing terraces and a timeless architectural identity.',
    align: 'br',
    cue: '',
    index: '02',
    title: 'THE ARCHITECTURE',
    poster: B + 'posters/02.jpg',
    plaques: [
      { shape: 'arch', pos: 'tl', img: P('terraces'), label: 'FORM', title: 'Curved terraces', more: 'Every floor wraps its own planted terrace, so the tower reads as one soft, sculpted volume and each residence gets private outdoor space.', text: 'Terraces that flow around the tower', at: [0.08, 0.22, 0.52, 0.66] },
      { shape: 'round', pos: 'tr', img: P('stone'), label: 'MATERIAL', title: 'Pale limestone', more: 'Honed pale limestone on the facade and in the lobby: hand-finished, warm to the touch and quietly changing colour from dawn to dusk.', text: 'Hand-finished, warm to the touch', at: [0.30, 0.44, 0.74, 0.88] },
    ],
  },
  {
    id: 'interior',
    headline: 'SPACE TO LIVE BEAUTIFULLY',
    description: 'Thoughtfully designed interiors, natural materials and panoramic views.',
    align: 'tl',
    cue: '',
    index: '03',
    title: 'THE INTERIOR',
    poster: B + 'posters/03.jpg',
    plaques: [
      { shape: 'oval', pos: 'tr', img: P('walnut'), label: 'MATERIAL', title: 'Walnut & stone', more: 'Book-matched walnut veneer meets honed marble. A calm, tactile palette chosen to age beautifully and to frame the view.', text: 'Warm veneer, honed marble', at: [0.10, 0.22, 0.40, 0.52] },
      { shape: 'round', pos: 'br', img: P('living'), label: 'LIVING', title: 'Light all day', more: 'Floor-to-ceiling panoramic glazing and a concealed cove of warm light give the living room a soft glow from morning to night.', text: 'Panoramic glazing, soft cove light', at: [0.26, 0.38, 0.56, 0.68] },
      { shape: 'round', pos: 'bl', img: P('rail'), label: 'DETAIL', title: 'Frameless glass', more: 'Frameless glass balustrades with slim brass handrails keep the view uninterrupted, and the terrace feels like part of the room.', text: 'Uninterrupted views', at: [0.44, 0.56, 0.70, 0.82] },
      { shape: 'arch', pos: 'tr', img: P('view'), label: 'VIEW', title: 'River & skyline', more: 'West-facing terraces open onto the river and the skyline, so sunsets are part of everyday life in every residence.', text: 'Sunsets from every terrace', at: [0.62, 0.74, 0.90, 0.99] },
    ],
  },
  {
    id: 'skyline',
    headline: 'THE CITY\nAT YOUR FEET',
    description: 'Terraces and sky gardens above the skyline, from the first light to the last.',
    align: 'bl',
    cue: 'SCROLL TO FIND YOUR PLACE',
    index: '04',
    title: 'THE SKYLINE',
    poster: B + 'posters/04.jpg',
    plaques: [
      { shape: 'oval', pos: 'tr', img: P('crown'), label: 'SKY TERRACE', title: 'The crown', more: 'The crown holds a private sky terrace with a pool and lounge for residents, set above the city at golden hour.', text: 'Rooftop terrace and pool', at: [0.08, 0.20, 0.52, 0.64] },
      { shape: 'arch', pos: 'tl', img: P('skyline'), label: 'PANORAMA', title: 'The city below', more: 'From the park to the river, the skyline unfolds in every direction. Higher floors look out over the whole city.', text: 'From park to river', at: [0.28, 0.40, 0.70, 0.82] },
    ],
  },
  {
    id: 'evening',
    headline: 'YOUR PLACE\nIN THE CITY',
    description: 'Arrange a private viewing and discover the residence made for you.',
    align: 'r', // the tower stands in the left third of the last frame: text and contacts go to the right
    cue: '',
    index: '06',
    title: 'CONTACT',
    final: true,
    poster: B + 'posters/05.jpg',
    plaques: [],
  },
];

export const RESIDENCES_NAV = { index: '05', title: 'RESIDENCES' };
