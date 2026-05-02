import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getMovieDetails, imageUrl, pickYoutubeVideoId } from '../lib/tmdb';

export default function MovieDetail() {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [trailerVideoId, setTrailerVideoId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getMovieDetails(id);
        if (cancelled) return;
        setMovie(data);
        setTrailerVideoId(pickYoutubeVideoId(data.videos));
      } catch (e) {
        if (!cancelled) setError(e.message ?? 'Could not load movie');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="detail detail--center">
        <p className="detail__loading">Loading…</p>
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="detail detail--center">
        <p className="banner banner--error" role="alert">
          {error ?? 'Movie not found.'}
        </p>
        <Link className="link-back" to="/">
          ← Back to search
        </Link>
      </div>
    );
  }

  const backdrop = imageUrl(movie.backdrop_path, 'w1280');
  const cast = (movie.credits?.cast ?? []).slice(0, 16);
  const directors = (movie.credits?.crew ?? []).filter(
    (c) => c.job === 'Director',
  );
  const year = movie.release_date
    ? new Date(movie.release_date).getFullYear()
    : null;

  return (
    <article className="detail">
      <div
        className="detail__backdrop"
        style={
          backdrop
            ? { backgroundImage: `url(${backdrop})` }
            : undefined
        }
      />
      <div className="detail__inner">
        <Link className="link-back" to="/">
          ← Back to search
        </Link>

        <div className="detail__head">
          {imageUrl(movie.poster_path) ? (
            <img
              className="detail__poster"
              src={imageUrl(movie.poster_path, 'w500')}
              alt=""
              width="500"
              height="750"
            />
          ) : (
            <div className="detail__poster detail__poster--placeholder">
              No poster
            </div>
          )}
          <div className="detail__intro">
            <h1 className="detail__title">{movie.title}</h1>
            {movie.tagline && (
              <p className="detail__tagline">{movie.tagline}</p>
            )}
            <ul className="detail__facts">
              {year && (
                <li>
                  <span className="detail__label">Release</span>{' '}
                  <time dateTime={movie.release_date}>
                    {movie.release_date}
                  </time>
                  {` (${year})`}
                </li>
              )}
              {movie.runtime > 0 && (
                <li>
                  <span className="detail__label">Runtime</span>{' '}
                  {movie.runtime} min
                </li>
              )}
              {movie.vote_average > 0 && (
                <li>
                  <span className="detail__label">Rating</span>{' '}
                  {movie.vote_average.toFixed(1)} / 10
                </li>
              )}
              {directors.length > 0 && (
                <li>
                  <span className="detail__label">Director</span>{' '}
                  {directors.map((d) => d.name).join(', ')}
                </li>
              )}
            </ul>
            {movie.genres?.length > 0 && (
              <ul className="chips" aria-label="Genres">
                {movie.genres.map((g) => (
                  <li key={g.id} className="chips__item">
                    {g.name}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <section className="detail__section">
          <h2 className="detail__h2">Overview</h2>
          <p className="detail__overview">
            {movie.overview || 'No description available.'}
          </p>
        </section>

        <section className="detail__section">
          <h2 className="detail__h2">Trailer</h2>
          {trailerVideoId ? (
            <div className="player-wrap">
              <iframe
                className="youtube-embed"
                src={`https://www.youtube.com/embed/${trailerVideoId}?modestbranding=1&rel=0`}
                title={`${movie.title} — trailer`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          ) : (
            <p className="detail__muted">No YouTube trailer listed for this title.</p>
          )}
        </section>

        {cast.length > 0 && (
          <section className="detail__section">
            <h2 className="detail__h2">Cast</h2>
            <ul className="cast">
              {cast.map((person) => (
                <li key={`${person.id}-${person.character}`} className="cast__item">
                  {imageUrl(person.profile_path, 'w185') ? (
                    <img
                      className="cast__img"
                      src={imageUrl(person.profile_path, 'w185')}
                      alt=""
                      loading="lazy"
                      width="185"
                      height="278"
                    />
                  ) : (
                    <div className="cast__img cast__img--placeholder" />
                  )}
                  <div className="cast__text">
                    <p className="cast__name">{person.name}</p>
                    {person.character && (
                      <p className="cast__role">{person.character}</p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </article>
  );
}
