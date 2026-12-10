import {
  calculateSeatsSubtotal,
  getTierSeatPrice,
  SEAT_META,
  SEAT_TIERS,
} from '../data/seatLayout.js'
import { formatCurrency } from '../utils/formatters.js'

export default function BookingSummary({
  takenSeats,
  moviePrice,
  onRemoveSeat,
  onQuickPickSeats,
  onCancel,
  onProceed,
  proceedEnabled,
  bookingMessage,
  bookingMsgDismissed,
  onDismissMsg,
}) {
  const sortedSeats = [...takenSeats].sort((a, b) => a - b)
  const totalAmount = calculateSeatsSubtotal(sortedSeats, moviePrice, SEAT_META)

  const tierBreakdown = ['gold', 'platinum', 'recliner']
    .map((tierKey) => {
      const count = sortedSeats.filter(
        (id) => (SEAT_META[id]?.tierKey || 'gold') === tierKey,
      ).length
      if (!count) return null
      const unitPrice = getTierSeatPrice(moviePrice, tierKey)
      return {
        tierKey,
        name: SEAT_TIERS[tierKey].name,
        count,
        unitPrice,
      }
    })
    .filter(Boolean)

  return (
    <div className="rightBottomCont">
      <div>
        <div className="selectedSeatsHeader">
          <span className="fieldLabel" style={{ marginBottom: 0 }}>
            Selected Seats
          </span>
          <div className="quickPickGroup" aria-label="Quick pick seats">
            <span className="quickPickLabel">Quick pick:</span>
            {[1, 2, 4].map((count) => (
              <button
                key={count}
                type="button"
                className="quickPickBtn"
                onClick={() => onQuickPickSeats(count)}
                title={`Auto-select ${count} available seat${count > 1 ? 's' : ''}`}
              >
                {count}
              </button>
            ))}
          </div>
        </div>

        <div className="selectedSeatsHolder" id="selectedSeatsHolder">
          {!sortedSeats.length ? (
            <span className="noSelected">
              Tap seats on the map or use Quick Pick above
            </span>
          ) : (
            sortedSeats.map((seatId) => {
              const meta = SEAT_META[seatId]
              const tierKey = meta?.tierKey || 'gold'
              const price = getTierSeatPrice(moviePrice, tierKey)
              const shortPrice = formatCurrency(price).replace(/\.00$/, '')
              const label = meta
                ? `${meta.rowLabel}-${seatId} • ${meta.tierShortName} (${shortPrice})`
                : `#${seatId}`
              return (
                <button
                  key={seatId}
                  type="button"
                  className="selectedSeat selectedSeatBtn"
                  title={`Remove seat ${label}`}
                  onClick={() => onRemoveSeat(seatId)}
                >
                  <span>{label}</span>
                  <span className="seatChipRemove" aria-hidden="true">
                    ×
                  </span>
                </button>
              )
            })
          )}
        </div>
      </div>

      <div className={`summaryTotals${takenSeats.length ? ' hasSeats' : ''}`}>
        <div>
          <span className="summarySeatCount">
            <strong id="numberOfSeat">{takenSeats.length}</strong>{' '}
            {takenSeats.length === 1 ? 'Ticket' : 'Tickets'}
          </span>
          {tierBreakdown.length > 0 && (
            <div className="summaryUnitHint">
              {tierBreakdown
                .map(
                  (t) =>
                    `${t.count}× ${t.name} (${formatCurrency(t.unitPrice).replace(/\.00$/, '')})`,
                )
                .join(' + ')}
            </div>
          )}
        </div>
        <p className="priceCont" id="totalPrice">
          {formatCurrency(totalAmount)}
        </p>
      </div>

      <div className="buttonCont">
        <button
          id="cancelBtn"
          type="button"
          disabled={!takenSeats.length}
          onClick={onCancel}
        >
          Clear
        </button>
        <button
          id="proceedBtn"
          type="button"
          aria-disabled={!proceedEnabled}
          disabled={!proceedEnabled}
          onClick={onProceed}
        >
          {proceedEnabled
            ? `Proceed to Payment • ${formatCurrency(totalAmount).replace(/\.00$/, '')} →`
            : 'Select Seats to Continue'}
        </button>
      </div>

      {!bookingMsgDismissed && (
        <div
          id="bookingMsg"
          className={`bookingMsg alert ${bookingMessage.kind}`}
          role="status"
          aria-live="polite"
        >
          <span className="alertIcon" aria-hidden="true">
            {bookingMessage.kind === 'success' ? '✓' : '✦'}
          </span>
          <span className="alertText">{bookingMessage.text}</span>
          <button
            type="button"
            className="alertClose"
            aria-label="Close notification"
            onClick={onDismissMsg}
          >
            ×
          </button>
        </div>
      )}
    </div>
  )
}
