import { FILM } from '../data/chapters.js';
import { isCompact } from '../util.js';

/*
 * The film is scrubbed by scroll, so every frame must be available instantly: the whole file is downloaded up front
 * (with real byte progress for the preloader) and handed to the <video> as a blob URL. If anything goes wrong the plain
 * URL is returned and the browser streams the video itself.
 */
let task = null;

export const filmUrl = () => FILM.src[isCompact() ? 'mobile' : 'desktop'];

/** onProgress(share 0..1 | null when the size is unknown). Resolves with the URL to put into <video src>. */
export function loadFilm(onProgress) {
  if (!task) task = run(onProgress);
  return task;
}

async function run(onProgress) {
  const url = filmUrl();
  try {
    const res = await fetch(url);
    if (!res.ok || !res.body) throw new Error('film: bad response');
    const total = Number(res.headers.get('content-length')) || 0;
    const reader = res.body.getReader();
    const chunks = [];
    let got = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      got += value.length;
      onProgress(total ? got / total : null);
    }
    return URL.createObjectURL(new Blob(chunks, { type: 'video/mp4' }));
  } catch (e) {
    return url;
  }
}
