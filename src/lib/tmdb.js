const BASE = 'https://api.themoviedb.org/3';
export const IMG_BASE = 'https://image.tmdb.org/t/p';

export function imageUrl(path, size = 'w500') {
  if (!path) return null;
  return `${IMG_BASE}/${size}${path}`;
}

function apiKey() {
  const key = import.meta.env.VITE_TMDB_API_KEY;
  if (!key) {
    throw new Error(
      'Missing VITE_TMDB_API_KEY. Copy .env.example to .env and add your TMDB API key.',
    );
  }
  return key;
}

async function tmdbFetch(path, params = {}) {
  const url = new URL(`${BASE}${path}`);
  url.searchParams.set('api_key', apiKey());
  for (const [k, v] of Object.entries(params)) {
    if (v != null && v !== '') url.searchParams.set(k, String(v));
  }
  const res = await fetch(url);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`TMDB error ${res.status}: ${text.slice(0, 200)}`);
  }
  return res.json();
}

export function searchMovies(query, page = 1) {
  return tmdbFetch('/search/movie', {
    query,
    page,
    include_adult: false,
  });
}

export function getMovieDetails(movieId) {
  return tmdbFetch(`/movie/${movieId}`, {
    append_to_response: 'credits,videos',
  });
}

/** Prefer official YouTube trailer; fall back to any YouTube trailer/teaser. Returns the video id for /embed/. */
export function pickYoutubeVideoId(videos) {
  const results = videos?.results ?? [];
  const youtube = results.filter((v) => v.site === 'YouTube');
  const trailers = youtube.filter((v) => v.type === 'Trailer');
  const official = trailers.find((v) =>
    v.name?.toLowerCase().includes('official'),
  );
  const firstTrailer = trailers[0];
  const teaser = youtube.find((v) => v.type === 'Teaser');
  const any = youtube[0];
  const chosen = official || firstTrailer || teaser || any;
  return chosen?.key ?? null;
}
