import { useMemo, useState } from 'react'
import { evaluateOfferDiscount } from '../data/offers.js'
import {
  calculateSeatsSubtotal,
  getTierSeatPrice,
  SEAT_META,
  SEAT_TIERS,
} from '../data/seatLayout.js'
import {
  formatCurrency,
  formatDateLabel,
  formatShowtimeLabel,
} from '../utils/formatters.js'

const CONVENIENCE_FEE_PER_TICKET = 25

export default function PaymentPage({
  movie,
  offers,
  selectedLanguage,
  currentCity,
  theater,
  showtime,
  selectedSeats,
  user,
  userEmail,
  userPhone,
  onEmailChange,
  onPhoneChange,
  onBackToSeats,
  onPaySuccess,
}) {
  const [paymentMethod, setPaymentMethod] = useState('upi')
  const [upiId, setUpiId] = useState('')
  const [cardNumber, setCardNumber] = useState('')
  const [cardExpiry, setCardExpiry] = useState('')
  const [cardCvv, setCardCvv] = useState('')
  const [walletName, setWalletName] = useState('Paytm Wallet')
  const [promoInput, setPromoInput] = useState('')
  const [appliedCouponCode, setAppliedCouponCode] = useState('')
  const [couponMessage, setCouponMessage] = useState(null)
  const [error, setError] = useState('')

  const basePrice = movie?.price ?? 0
  const sortedSeats = useMemo(
    () => [...selectedSeats].sort((a, b) => a - b),
    [selectedSeats],
  )
  const ticketSubtotal = calculateSeatsSubtotal(
    sortedSeats,
    basePrice,
    SEAT_META,
  )
  const convenienceFee = CONVENIENCE_FEE_PER_TICKET * sortedSeats.length

  const tierBreakdown = useMemo(() => {
    return ['gold', 'platinum', 'recliner']
      .map((tierKey) => {
        const seatsInTier = sortedSeats.filter(
          (id) => (SEAT_META[id]?.tierKey || 'gold') === tierKey,
        )
        if (!seatsInTier.length) return null
        const unitPrice = getTierSeatPrice(basePrice, tierKey)
        return {
          tierKey,
          name: SEAT_TIERS[tierKey].name,
          count: seatsInTier.length,
          unitPrice,
          total: unitPrice * seatsInTier.length,
        }
      })
      .filter(Boolean)
  }, [sortedSeats, basePrice])

  const activeOffers = useMemo(
    () => offers.filter((o) => o.active !== false),
    [offers],
  )

  const activeOffer = useMemo(
    () => activeOffers.find((o) => o.code === appliedCouponCode) || null,
    [activeOffers, appliedCouponCode],
  )

  const discountAmount = useMemo(() => {
    if (!activeOffer) return 0
    return evaluateOfferDiscount(
      activeOffer,
      ticketSubtotal,
      convenienceFee,
      sortedSeats.length,
      movie,
      paymentMethod,
    )
  }, [
    activeOffer,
    ticketSubtotal,
    convenienceFee,
    sortedSeats.length,
    movie,
    paymentMethod,
  ])

  const grandTotal = Math.max(0, ticketSubtotal + convenienceFee - discountAmount)

  const applyCouponByCode = (rawCode) => {
    const code = rawCode.trim().toUpperCase()
    if (!code) {
      setCouponMessage({ kind: 'warning', text: 'Enter a promo code first.' })
      return
    }
    const offer = activeOffers.find((o) => o.code === code)
    if (!offer) {
      setCouponMessage({
        kind: 'warning',
        text: `Coupon "${code}" is invalid or inactive.`,
      })
      return
    }

    const effectiveMethod = offer.requiresMethod || paymentMethod
    if (offer.requiresMethod && paymentMethod !== offer.requiresMethod) {
      setPaymentMethod(offer.requiresMethod)
    }

    const savings = evaluateOfferDiscount(
      offer,
      ticketSubtotal,
      convenienceFee,
      sortedSeats.length,
      movie,
      effectiveMethod,
    )
    if (savings <= 0) {
      setCouponMessage({
        kind: 'warning',
        text: `${offer.code} is not eligible: ${offer.description}`,
      })
      return
    }

    setAppliedCouponCode(offer.code)
    setPromoInput(offer.code)
    setCouponMessage({
      kind: 'success',
      text: `${offer.code} applied! You save ${formatCurrency(savings)}.`,
    })
  }

  const handleRemoveCoupon = () => {
    setAppliedCouponCode('')
    setPromoInput('')
    setCouponMessage(null)
  }

  const handlePaySubmit = (e) => {
    e.preventDefault()

    if (!userEmail.trim() || !userEmail.includes('@')) {
      setError('Please enter a valid email address for your e-ticket.')
      return
    }
    if (!userPhone.trim() || userPhone.trim().length < 7) {
      setError('Please enter a valid mobile number.')
      return
    }

    if (paymentMethod === 'upi') {
      if (!upiId.trim() || !upiId.includes('@')) {
        setError('Please enter a valid UPI ID (e.g. name@okaxis).')
        return
      }
    } else if (paymentMethod === 'card') {
      const digits = cardNumber.replace(/\s+/g, '')
      if (digits.length < 12 || !cardExpiry.trim() || cardCvv.trim().length < 3) {
        setError('Please enter valid card number, expiry, and CVV.')
        return
      }
    }

    setError('')
    onPaySuccess({
      paymentMethod:
        paymentMethod === 'upi'
          ? `UPI (${upiId.trim()})`
          : paymentMethod === 'card'
            ? `Card (•••• ${cardNumber.replace(/\s+/g, '').slice(-4)})`
            : walletName,
      ticketSubtotal,
      convenienceFee,
      seatTiers: tierBreakdown.map((t) => t.name),
      couponCode: discountAmount > 0 ? appliedCouponCode : '',
      discountAmount,
      grandTotal,
    })
  }

  return (
    <main className="pageShell">
      <div className="pageTopNav">
        <button type="button" className="backNavBtn" onClick={onBackToSeats}>
          ← Back to Seat Selection
        </button>
      </div>

      <div className="paymentLayout">
        <div className="paymentLeftCol">
          <section className="paymentSummaryCard" aria-label="Booking details">
            <h2 className="paymentSectionTitle">Booking Summary</h2>

            {movie && (
              <div className="paymentMovieBanner">
                <img
                  src={movie.poster}
                  alt={`${movie.movieName} poster`}
                  className="paymentMoviePoster"
                />
                <div>
                  <h3>{movie.movieName}</h3>
                  <p>
                    {selectedLanguage} • {movie.format}
                  </p>
                  {movie.isUpcoming && (
                    <span className="advanceChip" style={{ margin: '4px 0' }}>
                      Advance Booking • {movie.releaseDate}
                    </span>
                  )}
                  <p>
                    {formatDateLabel(showtime)} • {formatShowtimeLabel(showtime)}
                  </p>
                </div>
              </div>
            )}

            <div className="paymentDetailsList">
              <div className="ticketDetailRow">
                <span className="ticketDetailLabel">Booked By</span>
                <span className="ticketDetailValue">{user.name}</span>
              </div>
              {theater && (
                <div className="ticketDetailRow">
                  <span className="ticketDetailLabel">Theater &amp; City</span>
                  <span className="ticketDetailValue">
                    {theater.name}, {theater.area} ({currentCity})
                  </span>
                </div>
              )}
              <div className="ticketDetailRow">
                <span className="ticketDetailLabel">Selected Seats</span>
                <span className="ticketDetailValue">
                  {sortedSeats
                    .map((s) => {
                      const m = SEAT_META[s]
                      return m ? `${m.rowLabel}-${s} (${m.tierShortName})` : `#${s}`
                    })
                    .join(', ')}
                </span>
              </div>
              {tierBreakdown.map((t) => (
                <div key={t.tierKey} className="ticketDetailRow">
                  <span className="ticketDetailLabel">
                    {t.name} ({t.count} × {formatCurrency(t.unitPrice)})
                  </span>
                  <span className="ticketDetailValue">
                    {formatCurrency(t.total)}
                  </span>
                </div>
              ))}
              <div className="ticketDetailRow">
                <span className="ticketDetailLabel">
                  Convenience Fee ({sortedSeats.length} ×{' '}
                  {formatCurrency(CONVENIENCE_FEE_PER_TICKET)})
                </span>
                <span className="ticketDetailValue">
                  {formatCurrency(convenienceFee)}
                </span>
              </div>
              {discountAmount > 0 && (
                <div className="ticketDetailRow discountRow">
                  <span className="ticketDetailLabel">
                    Offer ({appliedCouponCode})
                  </span>
                  <span className="ticketDetailValue discountValue">
                    -{formatCurrency(discountAmount)}
                  </span>
                </div>
              )}
              <div className="paymentGrandTotalRow">
                <span>Amount Payable</span>
                <strong>{formatCurrency(grandTotal)}</strong>
              </div>
            </div>
          </section>

          <section className="paymentSummaryCard" aria-label="Coupons and offers">
            <div className="offersHeaderRow">
              <h2 className="paymentSectionTitle" style={{ marginBottom: 0 }}>
                Coupons &amp; Offers
              </h2>
              {appliedCouponCode && (
                <button
                  type="button"
                  className="removeCouponBtn"
                  onClick={handleRemoveCoupon}
                >
                  Remove {appliedCouponCode}
                </button>
              )}
            </div>

            <div className="promoInputRow">
              <input
                type="text"
                className="promoCodeInput"
                placeholder="Enter coupon code (e.g. FIRST50)"
                aria-label="Promo code"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
              />
              <button
                type="button"
                className="promoApplyBtn"
                onClick={() => applyCouponByCode(promoInput)}
              >
                Apply
              </button>
            </div>

            {couponMessage && (
              <div
                className={`alert ${couponMessage.kind}`}
                role="status"
                style={{ marginBottom: 12 }}
              >
                <span className="alertText">{couponMessage.text}</span>
              </div>
            )}

            <div className="offersList">
              {activeOffers.map((offer) => {
                const isApplied = appliedCouponCode === offer.code
                const potentialSaving = evaluateOfferDiscount(
                  offer,
                  ticketSubtotal,
                  convenienceFee,
                  sortedSeats.length,
                  movie,
                  offer.requiresMethod || paymentMethod,
                )
                return (
                  <div
                    key={offer.code}
                    className={`offerCard${isApplied ? ' applied' : ''}`}
                  >
                    <div className="offerCardInfo">
                      <div className="offerTitleRow">
                        <span className="offerCodeBadge">{offer.code}</span>
                        <strong>{offer.title}</strong>
                      </div>
                      <p>{offer.description}</p>
                    </div>
                    <button
                      type="button"
                      className={`offerActionBtn${isApplied ? ' applied' : ''}`}
                      disabled={potentialSaving <= 0 && !isApplied}
                      onClick={() =>
                        isApplied
                          ? handleRemoveCoupon()
                          : applyCouponByCode(offer.code)
                      }
                    >
                      {isApplied
                        ? 'Applied ✓'
                        : potentialSaving > 0
                          ? `Save ₹${potentialSaving}`
                          : 'Not Eligible'}
                    </button>
                  </div>
                )
              })}
            </div>
          </section>
        </div>

        <section className="paymentFormCard" aria-label="Payment details">
          <h2 className="paymentSectionTitle">Contact &amp; Payment</h2>

          <form className="paymentForm" onSubmit={handlePaySubmit} noValidate>
            <div className="contactFields paymentContactGrid">
              <div className="contactFieldGroup">
                <label htmlFor="payEmail">Email for E-Ticket</label>
                <input
                  id="payEmail"
                  type="email"
                  placeholder="you@gmail.com"
                  value={userEmail}
                  onChange={(e) => onEmailChange(e.target.value)}
                />
              </div>
              <div className="contactFieldGroup">
                <label htmlFor="payPhone">Mobile Number</label>
                <input
                  id="payPhone"
                  type="tel"
                  placeholder="+91 9XXXXXXXXX"
                  value={userPhone}
                  onChange={(e) => onPhoneChange(e.target.value)}
                />
              </div>
            </div>

            <div>
              <span className="fieldLabel">Choose Payment Method</span>
              <div className="paymentMethodTabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={paymentMethod === 'upi'}
                  className={`paymentTabBtn${paymentMethod === 'upi' ? ' active' : ''}`}
                  onClick={() => setPaymentMethod('upi')}
                >
                  UPI
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={paymentMethod === 'card'}
                  className={`paymentTabBtn${paymentMethod === 'card' ? ' active' : ''}`}
                  onClick={() => setPaymentMethod('card')}
                >
                  Credit / Debit Card
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={paymentMethod === 'wallet'}
                  className={`paymentTabBtn${paymentMethod === 'wallet' ? ' active' : ''}`}
                  onClick={() => setPaymentMethod('wallet')}
                >
                  Wallet
                </button>
              </div>
            </div>

            {paymentMethod === 'upi' && (
              <div className="contactFieldGroup">
                <label htmlFor="upiIdInput">UPI ID</label>
                <input
                  id="upiIdInput"
                  type="text"
                  placeholder="yourname@okaxis"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                />
              </div>
            )}

            {paymentMethod === 'card' && (
              <div className="cardInputsGrid">
                <div className="contactFieldGroup cardNumberCol">
                  <label htmlFor="cardNumberInput">Card Number</label>
                  <input
                    id="cardNumberInput"
                    type="text"
                    inputMode="numeric"
                    placeholder="4532 •••• •••• 8891"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                  />
                </div>
                <div className="contactFieldGroup">
                  <label htmlFor="cardExpiryInput">Expiry</label>
                  <input
                    id="cardExpiryInput"
                    type="text"
                    placeholder="MM/YY"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                  />
                </div>
                <div className="contactFieldGroup">
                  <label htmlFor="cardCvvInput">CVV</label>
                  <input
                    id="cardCvvInput"
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    placeholder="•••"
                    value={cardCvv}
                    onChange={(e) => setCardCvv(e.target.value)}
                  />
                </div>
              </div>
            )}

            {paymentMethod === 'wallet' && (
              <div className="contactFieldGroup">
                <label htmlFor="walletSelect">Select Wallet</label>
                <select
                  id="walletSelect"
                  className="selectControl"
                  value={walletName}
                  onChange={(e) => setWalletName(e.target.value)}
                >
                  <option value="Paytm Wallet">Paytm Wallet</option>
                  <option value="PhonePe Wallet">PhonePe Wallet</option>
                  <option value="Amazon Pay">Amazon Pay</option>
                </select>
              </div>
            )}

            {error && (
              <div className="alert warning" role="alert">
                <span className="alertText">{error}</span>
              </div>
            )}

            <button type="submit" className="payNowBtn">
              Pay {formatCurrency(grandTotal)} &amp; Book Tickets
            </button>
          </form>
        </section>
      </div>
    </main>
  )
}
