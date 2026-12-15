# AURELIA RESIDENCES — cinematic site + apartment explorer

```
npm install
npm run dev      # http://localhost:5173
npm run build && npm run preview
```
- Originals (`presets/`, `Master Reference Pack/`) stay local and are not in the repo. The site plays ONE film, `public/videos/film.mp4` (1920 px, 52.5 s / 1261 frames, 76 MB) + `film-720.mp4` (960 px, 23 MB, mobile): five generated clips joined with warm light-flare covers and one white dissolve, encoded with `-g 3 -bf 0 -crf 26 -movflags +faststart` (960 px: crf 27) so scroll-scrubbing is instant. The scroll track is a list of blocks in `FILM.blocks` (`src/data/chapters.js`): chapter blocks own a frame range and text, the `hold` block freezes the film on the crown while the veil darkens and the apartment selector shows; scrolling on continues into the night chapter (contacts, `CONTACT`). Each chapter can carry ornamental translucent `plaques` (round / arch / oval medallions with a picture from `public/plaques`) shown in the corners opposite the headline, driven by scroll. A preloader (`Preloader.jsx`, `filmLoader.js`) downloads the whole film into memory with a 0–100 % counter before the site starts. Replace the placeholder `CONTACT` details before publishing. Posters: `public/posters`.
- All apartment content: `src/data/apartments.js` (each figure has `status`: verified | illustrative | pending).
- Conceptual 3D geometry: `src/viewer/layouts.js`. To use real models set `model: { kind: 'glb', url }` (see `src/viewer/glb.js`).
- Chapters/videos: `src/data/chapters.js`.
