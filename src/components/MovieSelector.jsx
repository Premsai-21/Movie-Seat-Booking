import { getMovieLanguages } from '../data/movies.js'
import { TOTAL_SEATS } from '../data/seatLayout.js'
import {
  formatCurrency,
  formatDateLabel,
  formatShowtimeLabel,
} from '../utils/formatters.js'
import { getOccupied } from '../utils/storage.js'

export default function MovieSelector({
  currentMovie,
  currentMovieName,
  moviePrice,
  selectedLanguage,
  currentCity,
  theaters,
  currentTheater,
  currentTheaterId,
  currentSelectedDate,
  currentShowtime,
  dateKeys,
  showtimeGroups,
  occupiedCount,
  occupiedTick,
  onLanguageChange,
  onTheaterChange,
  onDateChange,
  onShowtimeClick,
}) {
  const availableSeats = Math.max(0, TOTAL_SEATS - occupiedCount)
  const movieLanguages = getMovieLanguages(currentMovie)

  return (
    <div className="rightTopCont">
      <div className="movieInfo" role="region" aria-label="Movie information">
        {currentMovie && (
          <div className="selectedMovieHero">
            <img
              src={currentMovie.poster}
              alt=""
              aria-hidden="true"
              className="selectedMovieAmbient"
            />
            <img
              src={currentMovie.poster}
              alt={`${currentMovie.movieName} poster`}
              className="selectedMovieThumb"
            />
            <div className="selectedMovieDetails">
              <div className="heroTitleRow">
                <h2 id="movieName" aria-live="polite">
                  {currentMovie.movieName}
                </h2>
                <span className="availabilityPill">
                  {availableSeats}/{TOTAL_SEATS} free
                </span>
              </div>
              <div className="selectedMovieMetaRow">
                <span className="formatChip">{currentMovie.format}</span>
                {currentMovie.isUpcoming && (
                  <span className="advanceChip">
                    Advance • {currentMovie.releaseDate}
                  </span>
                )}
                <span>{currentMovie.duration}</span>
              </div>
              {currentTheater && (
                <div className="heroVenueLine">
                  📍 {currentTheater.name}, {currentTheater.area} •{' '}
                  {currentCity}
                </div>
              )}
              <div className="priceRow">
                <span className="selectedMovieMetaRow">
                  Audio: <strong>{selectedLanguage}</strong>
                </span>
                <span id="moviePrice" className="priceBadge" aria-live="polite">
                  {formatCurrency(moviePrice)} / seat
                </span>
              </div>
            </div>
          </div>
        )}

        <div>
          <span className="fieldLabel">Select Language</span>
          <div
            className="datePills"
            role="group"
            aria-label="Select movie language"
          >
            {movieLanguages.map((lang) => (
              <button
                key={lang}
                type="button"
                className={`datePillBtn${selectedLanguage === lang ? ' active' : ''}`}
                onClick={() => onLanguageChange(lang)}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="fieldLabel">Theater in {currentCity}</span>
          <div
            className="theaterSelectorGrid"
            role="group"
            aria-label="Select theater"
          >
            {theaters.map((theater) => {
              const selected = theater.id === currentTheaterId
              return (
                <button
                  key={theater.id}
                  type="button"
                  className={`theaterOptionBtn${selected ? ' active' : ''}`}
                  onClick={() => onTheaterChange(theater.id)}
                >
                  <span className="theaterOptionName">{theater.name}</span>
                  <span className="theaterOptionMeta">
                    {theater.area} • {theater.screen}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <div>
          <span className="fieldLabel">
            {currentMovie?.isUpcoming ? 'Advance Booking Dates' : 'Select Date'}
          </span>
          <div className="datePills" role="group" aria-label="Show dates">
            <button
              type="button"
              className={`datePillBtn${currentSelectedDate === '' ? ' active' : ''}`}
              onClick={() => onDateChange('')}
            >
              All Dates
            </button>
            {dateKeys.map((dk) => (
              <button
                key={dk}
                type="button"
                className={`datePillBtn${currentSelectedDate === dk ? ' active' : ''}`}
                onClick={() => onDateChange(dk)}
              >
                {formatDateLabel(showtimeGroups[dk][0])}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="fieldLabel">Showtimes</span>
          <div
            id="showtimeBtns"
            className="showtimeBtns"
            role="tablist"
            aria-label="Showtimes"
          >
            {dateKeys.map((dateKey) => {
              if (
                currentSelectedDate !== '' &&
                currentSelectedDate !== dateKey
              ) {
                return null
              }
              const times = showtimeGroups[dateKey]
              return (
                <div key={dateKey} className="showtimeDateGroup">
                  <div className="showtimeDateLabel">
                    {formatDateLabel(times[0])}
                  </div>
                  <div className="showtimeBtnsForDate">
                    {times.map((iso) => {
                      const selected = currentShowtime === iso
                      void occupiedTick
                      const takenCount = getOccupied(
                        currentMovieName,
                        iso,
                        currentTheaterId,
                        selectedLanguage,
                      ).length
                      const leftCount = Math.max(0, TOTAL_SEATS - takenCount)
                      return (
                        <button
                          key={iso}
                          type="button"
                          className={
                            'showtimeBtn' + (selected ? ' selected' : '')
                          }
                          data-showtime={iso}
                          role="tab"
                          aria-selected={selected ? 'true' : 'false'}
                          tabIndex={selected ? 0 : -1}
                          onClick={() => onShowtimeClick(iso)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              onShowtimeClick(iso)
                            }
                          }}
                        >
                          <span className="showtimeClock">
                            {formatShowtimeLabel(iso)}
                          </span>
                          <span className="showtimeAvail">
                            {leftCount} left
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
