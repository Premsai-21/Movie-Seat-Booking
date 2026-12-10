import { useMemo, useState } from 'react'
import { getMovieLanguages } from '../data/movies.js'
import { formatCurrency } from '../utils/formatters.js'

export default function MoviesPage({
  movies,
  user,
  currentCity,
  theaters,
  onSelectMovie,
}) {
  const [query, setQuery] = useState('')
  const [selectedFilter, setSelectedFilter] = useState('All')

  const nowShowingMovies = useMemo(
    () => movies.filter((m) => !m.isUpcoming),
    [movies],
  )
  const upcomingMovies = useMemo(
    () => movies.filter((m) => m.isUpcoming),
    [movies],
  )

  const filterChips = useMemo(() => {
    const langs = new Set()
    const genres = new Set()
    movies.forEach((m) => {
      getMovieLanguages(m).forEach((l) => langs.add(l))
      m.genre.split('•').forEach((g) => genres.add(g.trim()))
    })
    return ['All', ...Array.from(langs), ...Array.from(genres)]
  }, [movies])

  const matchesSearchAndFilter = (m) => {
    const q = query.trim().toLowerCase()
    const movieLangs = getMovieLanguages(m)
    const matchesFilter =
      selectedFilter === 'All' ||
      movieLangs.some(
        (l) => l.toLowerCase() === selectedFilter.toLowerCase(),
      ) ||
      m.genre.toLowerCase().includes(selectedFilter.toLowerCase())
    const matchesQuery =
      !q ||
      m.movieName.toLowerCase().includes(q) ||
      m.genre.toLowerCase().includes(q) ||
      movieLangs.join(' ').toLowerCase().includes(q)
    return matchesFilter && matchesQuery
  }

  const filteredNowShowing = useMemo(
    () => nowShowingMovies.filter(matchesSearchAndFilter),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [nowShowingMovies, query, selectedFilter],
  )

  const filteredUpcoming = useMemo(
    () => upcomingMovies.filter(matchesSearchAndFilter),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [upcomingMovies, query, selectedFilter],
  )

  const theaterForIndex = (idx) => theaters[idx % theaters.length]

  return (
    <main className="pageShell">
      <section className="moviesHeroBanner">
        <div>
          <span className="heroEyebrow">
            Hello, {user.name} • 📍 {currentCity}
          </span>
          <h2>Now Showing &amp; Advance Bookings in {currentCity}</h2>
          <p>
            Screening across {theaters.map((t) => t.name).join(', ')}. Click any
            movie to pick your language, theater, showtime, and seats.
          </p>
        </div>
      </section>

      <section className="movieGallerySection" aria-label="Now showing movies">
        <div className="sectionTopBar">
          <div className="sectionHeading">
            <h2>Now Showing in {currentCity}</h2>
            <span>{filteredNowShowing.length} films</span>
          </div>

          <input
            type="search"
            className="movieSearchInput"
            placeholder="Search movie, Telugu, genre..."
            aria-label="Search movies"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div
          className="genreFilterPills"
          role="group"
          aria-label="Filter movies"
          style={{ marginBottom: 18 }}
        >
          {filterChips.map((chip) => (
            <button
              key={chip}
              type="button"
              className={`datePillBtn${selectedFilter === chip ? ' active' : ''}`}
              onClick={() => setSelectedFilter(chip)}
            >
              {chip}
            </button>
          ))}
        </div>

        {!filteredNowShowing.length ? (
          <div className="emptyMoviesState">
            <p>
              No current releases matched your filter. Try &ldquo;All&rdquo; or
              check Upcoming Releases below.
            </p>
          </div>
        ) : (
          <div className="movieCatalogGrid">
            {filteredNowShowing.map((movie, idx) => {
              const theater = theaterForIndex(idx)
              const langs = getMovieLanguages(movie)
              return (
                <button
                  key={movie.id}
                  type="button"
                  className="moviePosterCard catalogCard"
                  onClick={() => onSelectMovie(movie.movieName, theater?.id)}
                >
                  <div className="posterMedia">
                    <img
                      src={movie.poster}
                      alt={`${movie.movieName} poster`}
                      loading="lazy"
                    />
                    <div className="posterGradientOverlay" />
                    <span className="posterRatingBadge">★ {movie.rating}</span>
                    <span className="posterPriceBadge">
                      {formatCurrency(movie.price).replace(/\.00$/, '')}
                    </span>
                  </div>

                  <div className="posterCardBody catalogCardBody">
                    <h3 className="posterTitle">{movie.movieName}</h3>
                    <p className="posterMeta">{movie.genre}</p>
                    <div className="posterLangRow">
                      {langs.map((l) => (
                        <span key={l} className="langTagChip">
                          {l}
                        </span>
                      ))}
                    </div>
                    {theater && (
                      <p className="posterTheaterLine">
                        📍 {theater.name} • {theater.area}
                      </p>
                    )}
                    <div className="catalogCardFooter">
                      <span className="formatChip">{movie.format}</span>
                      <span className="bookNowText">Select Seats →</span>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </section>

      <section
        className="movieGallerySection upcomingSection"
        aria-label="Upcoming movies and advance booking"
      >
        <div className="sectionTopBar">
          <div className="sectionHeading">
            <h2>Upcoming Releases in {currentCity}</h2>
            <span className="advanceTag">Advance Booking Open</span>
          </div>
          <span className="upcomingSubtitle">
            Reserve premiere seats before release day
          </span>
        </div>

        {!filteredUpcoming.length ? (
          <div className="emptyMoviesState">
            <p>No upcoming movies matched your search.</p>
          </div>
        ) : (
          <div className="movieCatalogGrid">
            {filteredUpcoming.map((movie, idx) => {
              const theater = theaterForIndex(idx)
              const langs = getMovieLanguages(movie)
              return (
                <button
                  key={movie.id}
                  type="button"
                  className="moviePosterCard catalogCard upcomingCard"
                  onClick={() => onSelectMovie(movie.movieName, theater?.id)}
                >
                  <div className="posterMedia">
                    <img
                      src={movie.poster}
                      alt={`${movie.movieName} poster`}
                      loading="lazy"
                    />
                    <div className="posterGradientOverlay" />
                    <span className="posterReleaseBadge">
                      {movie.releaseDate}
                    </span>
                    <span className="posterPriceBadge">
                      {formatCurrency(movie.price).replace(/\.00$/, '')}
                    </span>
                  </div>

                  <div className="posterCardBody catalogCardBody">
                    <h3 className="posterTitle">{movie.movieName}</h3>
                    <p className="posterMeta">{movie.genre}</p>
                    <div className="posterLangRow">
                      {langs.map((l) => (
                        <span key={l} className="langTagChip">
                          {l}
                        </span>
                      ))}
                    </div>
                    {theater && (
                      <p className="posterTheaterLine">
                        📍 {theater.name} • {theater.area}
                      </p>
                    )}
                    <div className="catalogCardFooter">
                      <span className="advanceChip">Advance Booking</span>
                      <span className="bookNowText">Book Early →</span>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </section>
    </main>
  )
}
