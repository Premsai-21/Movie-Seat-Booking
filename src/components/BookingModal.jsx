import { SEAT_META } from '../data/seatLayout.js'
import {
  formatCurrency,
  formatDateLabel,
  formatShowtimeLabel,
} from '../utils/formatters.js'

export default function BookingModal({ ticket, onClose, onBackToMovies }) {
  if (!ticket) return null

  return (
    <div
      className="modalBackdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ticketModalTitle"
      onClick={onClose}
    >
      <div className="ticketModal" onClick={(e) => e.stopPropagation()}>
        <div className="ticketModalTop">
          <img
            src={ticket.poster}
            alt={`${ticket.movieName} poster`}
            className="ticketModalPoster"
          />
          <div>
            <span className="ticketSuccessTag">
              {ticket.isUpcoming
                ? 'Advance Booking Confirmed'
                : 'Payment & Booking Confirmed'}
            </span>
            <h2
              id="ticketModalTitle"
              style={{ margin: '0 0 4px', fontSize: '1.2rem' }}
            >
              {ticket.movieName}
            </h2>
            <p style={{ margin: 0, fontSize: '0.82rem', color: '#94a3b8' }}>
              {ticket.format} • {ticket.language}
            </p>
          </div>
        </div>

        <div className="ticketModalBody">
          <div className="ticketDetailRow">
            <span className="ticketDetailLabel">Booking ID</span>
            <span className="ticketDetailValue">{ticket.bookingId}</span>
          </div>
          {ticket.venue && (
            <div className="ticketDetailRow">
              <span className="ticketDetailLabel">Venue</span>
              <span className="ticketDetailValue">{ticket.venue}</span>
            </div>
          )}
          <div className="ticketDetailRow">
            <span className="ticketDetailLabel">Date &amp; Time</span>
            <span className="ticketDetailValue">
              {formatDateLabel(ticket.showtime)} •{' '}
              {formatShowtimeLabel(ticket.showtime)}
            </span>
          </div>
          <div className="ticketDetailRow">
            <span className="ticketDetailLabel">Seats</span>
            <span className="ticketDetailValue">
              {ticket.seats
                .map((s) => {
                  const m = SEAT_META[s]
                  return m ? `${m.rowLabel}-${s} (${m.tierShortName})` : `#${s}`
                })
                .join(', ')}
            </span>
          </div>
          {ticket.paymentMethod && (
            <div className="ticketDetailRow">
              <span className="ticketDetailLabel">Paid Via</span>
              <span className="ticketDetailValue">{ticket.paymentMethod}</span>
            </div>
          )}
          {ticket.couponCode && ticket.discountAmount > 0 && (
            <div className="ticketDetailRow">
              <span className="ticketDetailLabel">
                Coupon ({ticket.couponCode})
              </span>
              <span className="ticketDetailValue" style={{ color: '#34d399' }}>
                Saved {formatCurrency(ticket.discountAmount)}
              </span>
            </div>
          )}
          {ticket.email && (
            <div className="ticketDetailRow">
              <span className="ticketDetailLabel">E-Ticket Email</span>
              <span className="ticketDetailValue">{ticket.email}</span>
            </div>
          )}
          {ticket.phone && (
            <div className="ticketDetailRow">
              <span className="ticketDetailLabel">Mobile</span>
              <span className="ticketDetailValue">{ticket.phone}</span>
            </div>
          )}
          <div className="ticketDetailRow">
            <span className="ticketDetailLabel">Total Paid</span>
            <span
              className="ticketDetailValue"
              style={{ color: '#34d399', fontSize: '1rem' }}
            >
              {formatCurrency(ticket.total)}
            </span>
          </div>

          <button
            type="button"
            className="ticketDoneBtn"
            onClick={onBackToMovies}
          >
            Browse All Movies
          </button>
        </div>
      </div>
    </div>
  )
}
