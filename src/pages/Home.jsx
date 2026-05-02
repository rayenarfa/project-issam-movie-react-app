import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { imageUrl, searchMovies } from '../lib/tmdb';

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get('q') ?? '';
  const page = Number(searchParams.get('page')) || 1;
  const [draft, setDraft] = useState(q);
  const [prevQ, setPrevQ] = useState(q);
  if (q !== prevQ) {
    setPrevQ(q);
    setDraft(q);
  }
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [totalPages, setTotalPages] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      await Promise.resolve();
      if (cancelled) return;
      const trimmed = q.trim();
      if (!trimmed) {
        setResults([]);
        setTotalPages(0);
        setError(null);
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const data = await searchMovies(trimmed, page);
        if (cancelled) return;
        setResults(data.results ?? []);
        setTotalPages(data.total_pages ?? 0);
      } catch (e) {
        if (!cancelled) {
          setError(e.message ?? 'Search failed');
          setResults([]);
          setTotalPages(0);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [q, page]);

  function submit(e) {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) {
      setSearchParams({});
      return;
    }
    setSearchParams({ q: trimmed, page: '1' });
  }

  function goToPage(next) {
    if (next < 1 || (totalPages && next > totalPages)) return;
    const params = new URLSearchParams();
    if (q) {
      params.set('q', q);
      params.set('page', String(next));
    }
    setSearchParams(params);
  }

  return (
    <div className="home">
      <header className="home__hero">
        <p className="home__eyebrow">The Movie Database</p>
        <h1 className="home__title">Discover films</h1>
        <p className="home__subtitle">
          Search by title, open a film for trailer, synopsis, release date, and
          cast.
        </p>
        <form className="search" onSubmit={submit} role="search">
          <label className="visually-hidden" htmlFor="movie-search">
            Search movies
          </label>
          <input
            id="movie-search"
            className="search__input"
            type="search"
            placeholder="e.g. Dune, Parasite, The Matrix…"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            autoComplete="off"
            enterKeyHint="search"
          />
          <button className="search__btn" type="submit" disabled={loading}>
            {loading ? 'Searching…' : 'Search'}
          </button>
        </form>
      </header>

      {error && (
        <div className="banner banner--error" role="alert">
          {error}
        </div>
      )}

      {!q.trim() && !loading && (
        <p className="home__hint">Enter a movie name to see matching titles.</p>
      )}

      {q.trim() && !loading && results.length === 0 && !error && (
        <p className="home__empty">No movies found for “{q}”.</p>
      )}

      {results.length > 0 && (
        <>
          <ul className="grid">
            {results.map((m) => (
              <li key={m.id}>
                <Link className="card" to={`/movie/${m.id}`}>
                  <div className="card__poster-wrap">
                    {imageUrl(m.poster_path) ? (
                      <img
                        className="card__poster"
                        src={imageUrl(m.poster_path, 'w342')}
                        alt=""
                        loading="lazy"
                        width="342"
                        height="513"
                      />
                    ) : (
                      <div className="card__poster card__poster--placeholder">
                        No poster
                      </div>
                    )}
                  </div>
                  <div className="card__body">
                    <h2 className="card__title">{m.title}</h2>
                    {m.release_date && (
                      <time
                        className="card__meta"
                        dateTime={m.release_date}
                      >
                        {new Date(m.release_date).getFullYear()}
                      </time>
                    )}
                    {m.overview && (
                      <p className="card__overview">{m.overview}</p>
                    )}
                  </div>
                </Link>
              </li>
            ))}
          </ul>

          {totalPages > 1 && (
            <nav className="pager" aria-label="Results pages">
              <button
                type="button"
                className="pager__btn"
                disabled={page <= 1}
                onClick={() => goToPage(page - 1)}
              >
                Previous
              </button>
              <span className="pager__status">
                Page {page}
                {totalPages ? ` of ${totalPages}` : ''}
              </span>
              <button
                type="button"
                className="pager__btn"
                disabled={totalPages ? page >= totalPages : true}
                onClick={() => goToPage(page + 1)}
              >
                Next
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
