import { useMemo, useState } from 'react'
import { SEAT_META } from '../data/seatLayout.js'
import {
  formatCurrency,
  formatDateLabel,
  formatShowtimeLabel,
} from '../utils/formatters.js'

function getBookingTiers(booking) {
  if (Array.isArray(booking.seatTiers) && booking.seatTiers.length) {
    return booking.seatTiers
  }
  const set = new Set()
  ;(booking.seats || []).forEach((id) => {
    if (SEAT_META[id]?.tierName) set.add(SEAT_META[id].tierName)
  })
  return Array.from(set)
}

function BookingCard({ booking }) {
  const tiers = getBookingTiers(booking)
  return (
    <article className="historyCard">
      {booking.poster && (
        <img
          src={booking.poster}
          alt={`${booking.movieName} poster`}
          className="historyPoster"
        />
      )}
      <div className="historyMain">
        <div className="historyTitleRow">
          <div>
            <h3>{booking.movieName}</h3>
            <p className="historyMeta">
              {booking.language} • {booking.format} • {booking.venue}
            </p>
          </div>
          <div className="historyBadges">
            {tiers.map((tier) => (
              <span key={tier} className="tierTagChip">
                {tier}
              </span>
            ))}
            <span
              className={
                booking.isUpcoming ? 'advanceChip' : 'ticketSuccessTag'
              }
              style={{ marginBottom: 0 }}
            >
              {booking.isUpcoming ? 'Advance Booking' : 'Now Showing'}
            </span>
            <span className="bookingIdBadge">{booking.bookingId}</span>
          </div>
        </div>

        <div className="historyDetailsGrid">
          <div>
            <span className="historyDetailLabel">Showtime</span>
            <strong>
              {formatDateLabel(booking.showtime)} •{' '}
              {formatShowtimeLabel(booking.showtime)}
            </strong>
          </div>
          <div>
            <span className="historyDetailLabel">Seats</span>
            <strong>
              {(booking.seats || [])
                .map((s) => {
                  const m = SEAT_META[s]
                  return m ? `${m.rowLabel}-${s}` : `#${s}`
                })
                .join(', ')}
            </strong>
          </div>
          <div>
            <span className="historyDetailLabel">Paid Via</span>
            <strong>{booking.paymentMethod || 'Online'}</strong>
          </div>
          <div>
            <span className="historyDetailLabel">Total Paid</span>
            <strong className="accentEmerald">
              {formatCurrency(booking.total)}
            </strong>
          </div>
        </div>
      </div>
    </article>
  )
}

export default function BookingHistoryPage({ user, bookings, onBackToMovies }) {
  const [showTypeFilter, setShowTypeFilter] = useState('all')
  const [tierFilter, setTierFilter] = useState('All')
  const [languageFilter, setLanguageFilter] = useState('All')

  const availableLanguages = useMemo(() => {
    const langs = new Set(['All'])
    bookings.forEach((b) => {
      if (b.language) langs.add(b.language)
    })
    return Array.from(langs)
  }, [bookings])

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (showTypeFilter === 'regular' && b.isUpcoming) return false
      if (showTypeFilter === 'advance' && !b.isUpcoming) return false
      if (languageFilter !== 'All' && b.language !== languageFilter) {
        return false
      }
      if (tierFilter !== 'All') {
        const tiers = getBookingTiers(b)
        if (!tiers.includes(tierFilter)) return false
      }
      return true
    })
  }, [bookings, showTypeFilter, tierFilter, languageFilter])

  const regularBookings = useMemo(
    () => filteredBookings.filter((b) => !b.isUpcoming),
    [filteredBookings],
  )
  const advanceBookings = useMemo(
    () => filteredBookings.filter((b) => b.isUpcoming),
    [filteredBookings],
  )

  const totalSpent = filteredBookings.reduce(
    (sum, b) => sum + (b.total || 0),
    0,
  )
  const totalTickets = filteredBookings.reduce(
    (sum, b) => sum + (b.seats?.length || 0),
    0,
  )

  return (
    <main className="pageShell">
      <div className="pageTopNav historyTopBar">
        <button type="button" className="backNavBtn" onClick={onBackToMovies}>
          ← Back to Movies
        </button>
      </div>

      <section className="moviesHeroBanner">
        <div>
          <span className="heroEyebrow">
            {user.name} • {user.email}
          </span>
          <h2>My Booking History</h2>
          <p>
            Organized by booking category (Now Showing vs Advance Booking), seat
            tier (Gold, Platinum, Recliner Sofa), and audio language.
          </p>
        </div>
      </section>

      <section className="statsStrip" aria-label="Booking summary stats">
        <div className="statCard">
          <span className="statLabel">Bookings Shown</span>
          <strong className="statValue">{filteredBookings.length}</strong>
        </div>
        <div className="statCard">
          <span className="statLabel">Now Showing</span>
          <strong className="statValue">{regularBookings.length}</strong>
        </div>
        <div className="statCard">
          <span className="statLabel">Advance Bookings</span>
          <strong className="statValue">{advanceBookings.length}</strong>
        </div>
        <div className="statCard">
          <span className="statLabel">Tickets / Spent</span>
          <strong className="statValue accentEmerald">
            {totalTickets} • {formatCurrency(totalSpent)}
          </strong>
        </div>
      </section>

      <section className="movieGallerySection" aria-label="Category filters">
        <div className="historyFiltersBar">
          <div>
            <span className="fieldLabel">Booking Category</span>
            <div className="datePills">
              <button
                type="button"
                className={`datePillBtn${showTypeFilter === 'all' ? ' active' : ''}`}
                onClick={() => setShowTypeFilter('all')}
              >
                All Categories
              </button>
              <button
                type="button"
                className={`datePillBtn${showTypeFilter === 'regular' ? ' active' : ''}`}
                onClick={() => setShowTypeFilter('regular')}
              >
                Now Showing
              </button>
              <button
                type="button"
                className={`datePillBtn${showTypeFilter === 'advance' ? ' active' : ''}`}
                onClick={() => setShowTypeFilter('advance')}
              >
                Advance Booking
              </button>
            </div>
          </div>

          <div>
            <span className="fieldLabel">Seat Tier</span>
            <div className="datePills">
              {['All', 'Gold', 'Platinum', 'Recliner Sofa'].map((tier) => (
                <button
                  key={tier}
                  type="button"
                  className={`datePillBtn${tierFilter === tier ? ' active' : ''}`}
                  onClick={() => setTierFilter(tier)}
                >
                  {tier}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="fieldLabel">Language</span>
            <div className="datePills">
              {availableLanguages.map((lang) => (
                <button
                  key={lang}
                  type="button"
                  className={`datePillBtn${languageFilter === lang ? ' active' : ''}`}
                  onClick={() => setLanguageFilter(lang)}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {!filteredBookings.length ? (
        <section className="movieGallerySection">
          <div className="emptyMoviesState">
            <p>No bookings found in this category.</p>
            <button
              type="button"
              className="authSubmitBtn"
              style={{ marginTop: 14, padding: '10px 20px' }}
              onClick={onBackToMovies}
            >
              Browse Movies &amp; Book Seats →
            </button>
          </div>
        </section>
      ) : (
        <>
          {regularBookings.length > 0 && (
            <section
              className="movieGallerySection"
              aria-label="Now showing bookings"
            >
              <div className="sectionTopBar">
                <div className="sectionHeading">
                  <h2>Now Showing Bookings</h2>
                  <span>{regularBookings.length} tickets</span>
                </div>
              </div>
              <div className="historyList">
                {regularBookings.map((b) => (
                  <BookingCard key={b.bookingId} booking={b} />
                ))}
              </div>
            </section>
          )}

          {advanceBookings.length > 0 && (
            <section
              className="movieGallerySection upcomingSection"
              aria-label="Advance bookings"
            >
              <div className="sectionTopBar">
                <div className="sectionHeading">
                  <h2>Advance Bookings (Upcoming Releases)</h2>
                  <span className="advanceTag">
                    {advanceBookings.length} reserved
                  </span>
                </div>
              </div>
              <div className="historyList">
                {advanceBookings.map((b) => (
                  <BookingCard key={b.bookingId} booking={b} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </main>
  )
}
