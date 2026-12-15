# AURELIA RESIDENCES — cinematic site + apartment explorer

```
npm install
npm run dev      # http://localhost:5173
npm run build && npm run preview
```
- Originals: `presets/1-4.mp4` (untouched, kept locally and not in the repo). The site plays ONE film, `public/videos/film.mp4` (+ `film-720.mp4` for mobile): the four clips joined end-to-start (the duplicate frame at each join dropped; 3→4 is a 14-frame dissolve because the source clip 4 has a hard cut in its first frames), encoded with `-g 3 -bf 0` so scroll-scrubbing is instant. Frame counts per chapter live in `FILM` in `src/data/chapters.js`; re-encode with the same recipe if a clip changes. Posters: `public/posters`.
- All apartment content: `src/data/apartments.js` (each figure has `status`: verified | illustrative | pending).
- Conceptual 3D geometry: `src/viewer/layouts.js`. To use real models set `model: { kind: 'glb', url }` (see `src/viewer/glb.js`).
- Chapters/videos: `src/data/chapters.js`.
