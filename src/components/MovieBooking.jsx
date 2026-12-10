import { useCallback, useMemo, useState } from 'react'
import { moviesList } from '../data/movies.js'
import { SEAT_PARTS } from '../data/seatLayout.js'
import { citiesList, getTheatersForCity } from '../data/theaters.js'
import {
  firstDateKeyForMovie,
  formatCurrency,
  groupShowtimesByDate,
} from '../utils/formatters.js'
import {
  getOccupied,
  getSavedSelected,
  saveOccupied,
  saveSelected,
} from '../utils/storage.js'
import BookingModal from './BookingModal.jsx'
import BookingSummary from './BookingSummary.jsx'
import Header from './Header.jsx'
import LoginPage from './LoginPage.jsx'
import MovieSelector from './MovieSelector.jsx'
import MoviesPage from './MoviesPage.jsx'
import PaymentPage from './PaymentPage.jsx'
import SeatLegend from './SeatLegend.jsx'
import SeatMap from './SeatMap.jsx'
import ToastContainer from './ToastContainer.jsx'

function loadAvailableSavedSeats(movieName, showtime, theaterId) {
  const keyTime = showtime || 'default'
  const occupied = new Set(getOccupied(movieName, keyTime, theaterId))
  const saved = getSavedSelected(movieName, keyTime, theaterId)
  const next = saved.map(Number).filter((id) => !occupied.has(id))
  return Array.from(new Set(next)).sort((a, b) => a - b)
}

function getFirstShowtimeForDate(movie, dateKey) {
  if (!movie?.showtimes?.length) return null
  const groups = groupShowtimesByDate(movie.showtimes)
  if (dateKey && groups[dateKey]?.length) {
    return groups[dateKey][0]
  }
  const firstKey = Object.keys(groups)[0]
  return firstKey ? groups[firstKey][0] : null
}

const initialMovie = moviesList[0]
const initialDateKey = firstDateKeyForMovie(initialMovie)
const initialShowtime = getFirstShowtimeForDate(initialMovie, initialDateKey)
const initialCity = citiesList[0].city
const initialTheaterId = citiesList[0].theaters[0].id

export default function MovieBooking() {
  const [user, setUser] = useState(null)
  /** 'login' | 'movies' | 'seats' | 'payment' */
  const [step, setStep] = useState('login')

  const [currentCity, setCurrentCity] = useState(initialCity)
  const [currentTheaterId, setCurrentTheaterId] = useState(initialTheaterId)

  const [currentMovieName, setCurrentMovieName] = useState(
    initialMovie.movieName,
  )
  const [currentSelectedDate, setCurrentSelectedDate] = useState(initialDateKey)
  const [currentShowtime, setCurrentShowtime] = useState(initialShowtime)
  const [takenSeats, setTakenSeats] = useState(() =>
    loadAvailableSavedSeats(
      initialMovie.movieName,
      initialShowtime,
      initialTheaterId,
    ),
  )
  const [userEmail, setUserEmail] = useState('')
  const [userPhone, setUserPhone] = useState('')
  const [bookingMsgDismissed, setBookingMsgDismissed] = useState(false)
  const [toasts, setToasts] = useState([])
  const [confirmedTicket, setConfirmedTicket] = useState(null)
  /** Bumps when localStorage occupied_* changes so UI re-reads. */
  const [occupiedTick, setOccupiedTick] = useState(0)

  const theaters = useMemo(
    () => getTheatersForCity(currentCity),
    [currentCity],
  )

  const currentTheater = useMemo(
    () => theaters.find((t) => t.id === currentTheaterId) || theaters[0],
    [theaters, currentTheaterId],
  )

  const currentMovie = useMemo(
    () => moviesList.find((m) => m.movieName === currentMovieName),
    [currentMovieName],
  )

  const moviePrice = currentMovie?.price ?? 0

  const showtimeGroups = useMemo(() => {
    if (!currentMovie?.showtimes?.length) return {}
    return groupShowtimesByDate(currentMovie.showtimes)
  }, [currentMovie])

  const dateKeys = useMemo(() => Object.keys(showtimeGroups), [showtimeGroups])

  const occupiedIds = useMemo(
    () =>
      new Set(
        getOccupied(
          currentMovieName,
          currentShowtime || 'default',
          currentTheaterId,
        ),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentMovieName, currentShowtime, currentTheaterId, occupiedTick],
  )

  const toggleSeat = useCallback(
    (seatId) => {
      if (occupiedIds.has(seatId)) return
      setTakenSeats((prev) => {
        if (prev.includes(seatId)) {
          return prev.filter((s) => s !== seatId)
        }
        return [...prev, seatId].sort((a, b) => a - b)
      })
    },
    [occupiedIds],
  )

  const showToast = useCallback((message, type = 'info', ttl = 5000) => {
    const id = `${Date.now()}-${Math.random()}`
    setToasts((t) => [...t, { id, message, type }])
    window.setTimeout(() => {
      setToasts((t) => t.filter((x) => x.id !== id))
    }, ttl)
  }, [])

  const handleQuickPickSeats = useCallback(
    (count) => {
      if (!currentShowtime) {
        showToast('Please select a showtime first.', 'warning', 3000)
        return
      }
      const preferredOrder = [
        ...SEAT_PARTS[1].rows,
        ...SEAT_PARTS[2].rows,
        ...SEAT_PARTS[0].rows,
      ]
      for (const row of preferredOrder) {
        for (let i = 0; i <= row.seats.length - count; i++) {
          const slice = row.seats.slice(i, i + count)
          if (slice.every((id) => !occupiedIds.has(id))) {
            setTakenSeats(slice)
            setBookingMsgDismissed(false)
            return
          }
        }
      }
      const allAvailable = SEAT_PARTS.flatMap((p) =>
        p.rows.flatMap((r) => r.seats),
      ).filter((id) => !occupiedIds.has(id))
      if (!allAvailable.length) {
        showToast('No available seats left for this showtime.', 'warning', 3000)
        return
      }
      setTakenSeats(allAvailable.slice(0, count))
      setBookingMsgDismissed(false)
    },
    [currentShowtime, occupiedIds, showToast],
  )

  const bookingMessage = useMemo(() => {
    if (!currentShowtime) {
      return { kind: 'info', text: 'Please select a showtime to proceed.' }
    }
    if (!takenSeats.length) {
      return {
        kind: 'info',
        text: 'Tap seats on the map or use Quick Pick to begin.',
      }
    }
    return {
      kind: 'success',
      text: `${takenSeats.length} seat(s) selected — ready for payment.`,
    }
  }, [currentShowtime, takenSeats.length])

  const proceedEnabled = !!(currentShowtime && takenSeats.length)

  const handleDismissToast = useCallback((id) => {
    setToasts((list) => list.filter((x) => x.id !== id))
  }, [])

  const handleLogin = useCallback(
    (loggedInUser) => {
      setUser(loggedInUser)
      setUserEmail(loggedInUser.email)
      setStep('movies')
      showToast(`Welcome, ${loggedInUser.name}!`, 'info', 3000)
    },
    [showToast],
  )

  const handleLogout = useCallback(() => {
    setUser(null)
    setConfirmedTicket(null)
    setStep('login')
  }, [])

  const handleCityChange = useCallback(
    (nextCity) => {
      if (nextCity === currentCity) return
      if (currentShowtime) {
        saveSelected(
          currentMovieName,
          currentShowtime,
          takenSeats,
          currentTheaterId,
        )
      }
      const nextTheaters = getTheatersForCity(nextCity)
      const nextTheaterId = nextTheaters[0].id
      setCurrentCity(nextCity)
      setCurrentTheaterId(nextTheaterId)
      setTakenSeats(
        loadAvailableSavedSeats(
          currentMovieName,
          currentShowtime,
          nextTheaterId,
        ),
      )
      setBookingMsgDismissed(false)
      showToast(`Switched location to ${nextCity}`, 'info', 2500)
    },
    [
      currentCity,
      currentMovieName,
      currentShowtime,
      currentTheaterId,
      takenSeats,
      showToast,
    ],
  )

  const handleTheaterChange = useCallback(
    (nextTheaterId) => {
      if (nextTheaterId === currentTheaterId) return
      if (currentShowtime) {
        saveSelected(
          currentMovieName,
          currentShowtime,
          takenSeats,
          currentTheaterId,
        )
      }
      setCurrentTheaterId(nextTheaterId)
      setTakenSeats(
        loadAvailableSavedSeats(
          currentMovieName,
          currentShowtime,
          nextTheaterId,
        ),
      )
      setBookingMsgDismissed(false)
    },
    [currentMovieName, currentShowtime, currentTheaterId, takenSeats],
  )

  const handleMovieChange = useCallback(
    (name, openSeatsStep = false, preferredTheaterId = '') => {
      if (currentShowtime) {
        saveSelected(
          currentMovieName,
          currentShowtime,
          takenSeats,
          currentTheaterId,
        )
      }
      const movieObj = moviesList.find((m) => m.movieName === name)
      const nextDateKey = firstDateKeyForMovie(movieObj)
      const nextShowtime = getFirstShowtimeForDate(movieObj, nextDateKey)
      const nextTheaterId = preferredTheaterId || currentTheaterId

      if (preferredTheaterId) {
        setCurrentTheaterId(preferredTheaterId)
      }
      setCurrentMovieName(name)
      setCurrentSelectedDate(nextDateKey)
      setCurrentShowtime(nextShowtime)
      setTakenSeats(
        loadAvailableSavedSeats(name, nextShowtime, nextTheaterId),
      )
      setBookingMsgDismissed(false)

      if (openSeatsStep) {
        setStep('seats')
      }
    },
    [currentMovieName, currentShowtime, currentTheaterId, takenSeats],
  )

  const handleDateChange = useCallback(
    (nextDate) => {
      const stillValid =
        currentShowtime &&
        (nextDate === '' ||
          new Date(currentShowtime).toDateString() === nextDate)
      const nextShowtime = stillValid
        ? currentShowtime
        : getFirstShowtimeForDate(currentMovie, nextDate)

      if (nextShowtime !== currentShowtime) {
        if (currentShowtime) {
          saveSelected(
            currentMovieName,
            currentShowtime,
            takenSeats,
            currentTheaterId,
          )
        }
        setCurrentShowtime(nextShowtime)
        setTakenSeats(
          loadAvailableSavedSeats(
            currentMovieName,
            nextShowtime,
            currentTheaterId,
          ),
        )
      }

      setCurrentSelectedDate(nextDate)
      setBookingMsgDismissed(false)
    },
    [
      currentMovie,
      currentMovieName,
      currentShowtime,
      currentTheaterId,
      takenSeats,
    ],
  )

  const handleShowtimeClick = useCallback(
    (iso) => {
      if (currentShowtime === iso) return
      if (currentShowtime) {
        saveSelected(
          currentMovieName,
          currentShowtime,
          takenSeats,
          currentTheaterId,
        )
      }
      setCurrentShowtime(iso)
      setTakenSeats(
        loadAvailableSavedSeats(currentMovieName, iso, currentTheaterId),
      )
      setBookingMsgDismissed(false)
    },
    [currentMovieName, currentShowtime, currentTheaterId, takenSeats],
  )

  const handleCancelSeats = () => {
    setTakenSeats([])
    if (currentShowtime) {
      saveSelected(currentMovieName, currentShowtime, [], currentTheaterId)
    }
    setBookingMsgDismissed(false)
  }

  const handleProceedToPayment = () => {
    if (!currentShowtime) {
      showToast('Please select a showtime before continuing.', 'warning')
      setBookingMsgDismissed(false)
      return
    }
    if (!takenSeats.length) {
      showToast('Please select at least one seat to continue.', 'warning')
      setBookingMsgDismissed(false)
      return
    }
    saveSelected(
      currentMovieName,
      currentShowtime,
      takenSeats,
      currentTheaterId,
    )
    setStep('payment')
  }

  const handlePaymentSuccess = ({
    paymentMethod,
    couponCode,
    discountAmount,
    grandTotal,
  }) => {
    const occupied = new Set(
      getOccupied(currentMovieName, currentShowtime, currentTheaterId),
    )
    const bookedSeats = [...takenSeats].sort((a, b) => a - b)
    bookedSeats.forEach((id) => occupied.add(id))
    saveOccupied(
      currentMovieName,
      currentShowtime,
      Array.from(occupied),
      currentTheaterId,
    )
    setOccupiedTick((n) => n + 1)

    const venueLabel = currentTheater
      ? `${currentTheater.name}, ${currentTheater.area} (${currentCity})`
      : currentCity

    const bookingId = `ST-${Date.now().toString(36).toUpperCase().slice(-6)}`
    const msg = `${currentMovie?.isUpcoming ? 'Advance booking' : 'Payment'} successful! ${currentMovieName} at ${currentTheater?.name || currentCity} (${bookedSeats.map((s) => '#' + s).join(', ')}) — ${formatCurrency(grandTotal)}`
    showToast(msg, 'success', 6000)

    setConfirmedTicket({
      bookingId,
      movieName: currentMovieName,
      poster: currentMovie?.poster,
      format: currentMovie?.format || '2D',
      language: currentMovie?.language || 'Original',
      isUpcoming: !!currentMovie?.isUpcoming,
      venue: venueLabel,
      showtime: currentShowtime,
      seats: bookedSeats,
      total: grandTotal,
      paymentMethod,
      couponCode,
      discountAmount,
      email: userEmail.trim(),
      phone: userPhone.trim(),
    })

    saveSelected(currentMovieName, currentShowtime, [], currentTheaterId)
    setTakenSeats([])
    setBookingMsgDismissed(false)
    setStep('seats')
  }

  return (
    <>
      <Header
        user={user}
        step={step}
        cities={citiesList}
        currentCity={currentCity}
        onCityChange={handleCityChange}
        onNavigateStep={(target) => setStep(target)}
        onLogout={handleLogout}
      />

      {step === 'login' && <LoginPage onLogin={handleLogin} />}

      {step === 'movies' && user && (
        <MoviesPage
          movies={moviesList}
          user={user}
          currentCity={currentCity}
          theaters={theaters}
          onSelectMovie={(name, theaterId) =>
            handleMovieChange(name, true, theaterId)
          }
        />
      )}

      {step === 'seats' && user && (
        <main className="pageShell">
          <div className="pageTopNav">
            <button
              type="button"
              className="backNavBtn"
              onClick={() => setStep('movies')}
            >
              ← Back to All Movies
            </button>
          </div>

          <section id="section" aria-label="Seat selection and booking">
            <div className="container">
              <div className="leftCont">
                <div className="leftMainCont">
                  <SeatLegend />
                  <SeatMap
                    seatParts={SEAT_PARTS}
                    occupiedIds={occupiedIds}
                    selectedSeats={takenSeats}
                    onToggleSeat={toggleSeat}
                  />
                </div>
              </div>

              <div className="rightCont">
                <div className="confirmCont">
                  <MovieSelector
                    currentMovie={currentMovie}
                    currentMovieName={currentMovieName}
                    moviePrice={moviePrice}
                    currentCity={currentCity}
                    theaters={theaters}
                    currentTheater={currentTheater}
                    currentTheaterId={currentTheaterId}
                    currentSelectedDate={currentSelectedDate}
                    currentShowtime={currentShowtime}
                    dateKeys={dateKeys}
                    showtimeGroups={showtimeGroups}
                    occupiedCount={occupiedIds.size}
                    occupiedTick={occupiedTick}
                    onTheaterChange={handleTheaterChange}
                    onDateChange={handleDateChange}
                    onShowtimeClick={handleShowtimeClick}
                  />

                  <BookingSummary
                    takenSeats={takenSeats}
                    moviePrice={moviePrice}
                    onRemoveSeat={toggleSeat}
                    onQuickPickSeats={handleQuickPickSeats}
                    onCancel={handleCancelSeats}
                    onProceed={handleProceedToPayment}
                    proceedEnabled={proceedEnabled}
                    bookingMessage={bookingMessage}
                    bookingMsgDismissed={bookingMsgDismissed}
                    onDismissMsg={() => setBookingMsgDismissed(true)}
                  />
                </div>
              </div>
            </div>
          </section>
        </main>
      )}

      {step === 'payment' && user && (
        <PaymentPage
          movie={currentMovie}
          currentCity={currentCity}
          theater={currentTheater}
          showtime={currentShowtime}
          selectedSeats={takenSeats}
          user={user}
          userEmail={userEmail}
          userPhone={userPhone}
          onEmailChange={setUserEmail}
          onPhoneChange={setUserPhone}
          onBackToSeats={() => setStep('seats')}
          onPaySuccess={handlePaymentSuccess}
        />
      )}

      <BookingModal
        ticket={confirmedTicket}
        onClose={() => setConfirmedTicket(null)}
        onBackToMovies={() => {
          setConfirmedTicket(null)
          setStep('movies')
        }}
      />

      <ToastContainer toasts={toasts} onDismiss={handleDismissToast} />
    </>
  )
}
