export default function Header({
  user,
  step,
  cities,
  currentCity,
  onCityChange,
  onNavigateStep,
  onLogout,
}) {
  return (
    <header className="appHeader">
      <div className="appHeaderInner">
        <div className="brandGroup">
          <div className="brandIcon" aria-hidden="true">
            🎬
          </div>
          <div>
            <h1>ShowTime</h1>
            <p>Movie Ticket &amp; Advance Booking</p>
          </div>
        </div>

        {user && (
          <nav className="stepNav" aria-label="Booking progress">
            <button
              type="button"
              className={`stepNavItem${step === 'movies' ? ' active' : ''}`}
              onClick={() => onNavigateStep('movies')}
            >
              1. Movies
            </button>
            <span className="stepNavArrow" aria-hidden="true">
              ›
            </span>
            <button
              type="button"
              className={`stepNavItem${step === 'seats' ? ' active' : ''}`}
              disabled={step === 'movies'}
              onClick={() => onNavigateStep('seats')}
            >
              2. Seats
            </button>
            <span className="stepNavArrow" aria-hidden="true">
              ›
            </span>
            <span
              className={`stepNavItem${step === 'payment' ? ' active' : ''}`}
            >
              3. Payment
            </span>
          </nav>
        )}

        {user && (
          <div className="headerUserActions">
            <label className="citySelectorPill" aria-label="Select city">
              <span aria-hidden="true">📍</span>
              <select
                value={currentCity}
                onChange={(e) => onCityChange(e.target.value)}
                aria-label="Select location"
              >
                {cities.map((c) => (
                  <option key={c.city} value={c.city}>
                    {c.city}
                  </option>
                ))}
              </select>
            </label>

            <div className="headerStatusPill">
              <span className="headerStatusDot" aria-hidden="true" />
              <span>{user.name}</span>
            </div>
            <button type="button" className="logoutBtn" onClick={onLogout}>
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
