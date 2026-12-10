import { useCallback, useMemo, useState } from 'react'
import { getMovieLanguages, moviesList } from '../data/movies.js'
import { defaultPaymentOffers } from '../data/offers.js'
import { SEAT_META, SEAT_PARTS } from '../data/seatLayout.js'
import { citiesList, getTheatersForCity } from '../data/theaters.js'
import {
  firstDateKeyForMovie,
  formatCurrency,
  groupShowtimesByDate,
} from '../utils/formatters.js'
import {
  addBookingRecord,
  cancelAndRemoveBooking,
  deleteRegisteredUser,
  getAllBookings,
  getBookingsForUser,
  getOccupied,
  getRegisteredUsers,
  getSavedSelected,
  loadMoviesCatalog,
  loadOffersCatalog,
  recordUserLogin,
  resetMoviesCatalog,
  resetOffersCatalog,
  saveMoviesCatalog,
  saveOccupied,
  saveOffersCatalog,
  saveSelected,
} from '../utils/storage.js'
import AdminDashboard from './AdminDashboard.jsx'
import BookingHistoryPage from './BookingHistoryPage.jsx'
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

function loadAvailableSavedSeats(movieName, showtime, theaterId, language) {
  const keyTime = showtime || 'default'
  const occupied = new Set(getOccupied(movieName, keyTime, theaterId, language))
  const saved = getSavedSelected(movieName, keyTime, theaterId, language)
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

const defaultCatalog = loadMoviesCatalog(moviesList)
const initialMovie = defaultCatalog[0]
const initialDateKey = firstDateKeyForMovie(initialMovie)
const initialShowtime = getFirstShowtimeForDate(initialMovie, initialDateKey)
const initialLanguage = getMovieLanguages(initialMovie)[0]
const initialCity = citiesList[0].city
const initialTheaterId = citiesList[0].theaters[0].id

export default function MovieBooking() {
  const [user, setUser] = useState(null)
  /** 'login' | 'movies' | 'seats' | 'payment' | 'history' | 'admin' */
  const [step, setStep] = useState('login')

  const [movies, setMovies] = useState(() => loadMoviesCatalog(moviesList))
  const [offers, setOffers] = useState(() =>
    loadOffersCatalog(defaultPaymentOffers),
  )
  const [registeredUsers, setRegisteredUsers] = useState(() =>
    getRegisteredUsers(),
  )
  const [allBookings, setAllBookings] = useState(() => getAllBookings())

  const [currentCity, setCurrentCity] = useState(initialCity)
  const [currentTheaterId, setCurrentTheaterId] = useState(initialTheaterId)

  const [currentMovieName, setCurrentMovieName] = useState(
    initialMovie.movieName,
  )
  const [selectedLanguage, setSelectedLanguage] = useState(initialLanguage)
  const [currentSelectedDate, setCurrentSelectedDate] = useState(initialDateKey)
  const [currentShowtime, setCurrentShowtime] = useState(initialShowtime)
  const [takenSeats, setTakenSeats] = useState(() =>
    loadAvailableSavedSeats(
      initialMovie.movieName,
      initialShowtime,
      initialTheaterId,
      initialLanguage,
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
    () => movies.find((m) => m.movieName === currentMovieName) || movies[0],
    [movies, currentMovieName],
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
          selectedLanguage,
        ),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      currentMovieName,
      currentShowtime,
      currentTheaterId,
      selectedLanguage,
      occupiedTick,
    ],
  )

  const userBookings = useMemo(() => {
    if (!user?.email) return []
    void allBookings
    return getBookingsForUser(user.email)
  }, [user, allBookings])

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
        text: 'Pick Gold, Platinum, or Recliner Sofa seats to begin.',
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
      if (loggedInUser.role === 'admin') {
        setRegisteredUsers(getRegisteredUsers())
        setAllBookings(getAllBookings())
        setStep('admin')
        showToast('Signed in to Admin Control Center.', 'info', 3000)
        return
      }
      const updatedUsers = recordUserLogin(loggedInUser)
      setRegisteredUsers(updatedUsers)
      setAllBookings(getAllBookings())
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
          selectedLanguage,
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
          selectedLanguage,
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
      selectedLanguage,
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
          selectedLanguage,
        )
      }
      setCurrentTheaterId(nextTheaterId)
      setTakenSeats(
        loadAvailableSavedSeats(
          currentMovieName,
          currentShowtime,
          nextTheaterId,
          selectedLanguage,
        ),
      )
      setBookingMsgDismissed(false)
    },
    [
      currentMovieName,
      currentShowtime,
      currentTheaterId,
      selectedLanguage,
      takenSeats,
    ],
  )

  const handleLanguageChange = useCallback(
    (nextLang) => {
      if (nextLang === selectedLanguage) return
      if (currentShowtime) {
        saveSelected(
          currentMovieName,
          currentShowtime,
          takenSeats,
          currentTheaterId,
          selectedLanguage,
        )
      }
      setSelectedLanguage(nextLang)
      setTakenSeats(
        loadAvailableSavedSeats(
          currentMovieName,
          currentShowtime,
          currentTheaterId,
          nextLang,
        ),
      )
      setBookingMsgDismissed(false)
    },
    [
      currentMovieName,
      currentShowtime,
      currentTheaterId,
      selectedLanguage,
      takenSeats,
    ],
  )

  const handleMovieChange = useCallback(
    (name, openSeatsStep = false, preferredTheaterId = '') => {
      if (currentShowtime) {
        saveSelected(
          currentMovieName,
          currentShowtime,
          takenSeats,
          currentTheaterId,
          selectedLanguage,
        )
      }
      const movieObj = movies.find((m) => m.movieName === name)
      const nextDateKey = firstDateKeyForMovie(movieObj)
      const nextShowtime = getFirstShowtimeForDate(movieObj, nextDateKey)
      const nextTheaterId = preferredTheaterId || currentTheaterId
      const nextLanguage = getMovieLanguages(movieObj)[0]

      if (preferredTheaterId) {
        setCurrentTheaterId(preferredTheaterId)
      }
      setCurrentMovieName(name)
      setSelectedLanguage(nextLanguage)
      setCurrentSelectedDate(nextDateKey)
      setCurrentShowtime(nextShowtime)
      setTakenSeats(
        loadAvailableSavedSeats(
          name,
          nextShowtime,
          nextTheaterId,
          nextLanguage,
        ),
      )
      setBookingMsgDismissed(false)

      if (openSeatsStep) {
        setStep('seats')
      }
    },
    [
      movies,
      currentMovieName,
      currentShowtime,
      currentTheaterId,
      selectedLanguage,
      takenSeats,
    ],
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
            selectedLanguage,
          )
        }
        setCurrentShowtime(nextShowtime)
        setTakenSeats(
          loadAvailableSavedSeats(
            currentMovieName,
            nextShowtime,
            currentTheaterId,
            selectedLanguage,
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
      selectedLanguage,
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
          selectedLanguage,
        )
      }
      setCurrentShowtime(iso)
      setTakenSeats(
        loadAvailableSavedSeats(
          currentMovieName,
          iso,
          currentTheaterId,
          selectedLanguage,
        ),
      )
      setBookingMsgDismissed(false)
    },
    [
      currentMovieName,
      currentShowtime,
      currentTheaterId,
      selectedLanguage,
      takenSeats,
    ],
  )

  const handleCancelSeats = () => {
    setTakenSeats([])
    if (currentShowtime) {
      saveSelected(
        currentMovieName,
        currentShowtime,
        [],
        currentTheaterId,
        selectedLanguage,
      )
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
      selectedLanguage,
    )
    setStep('payment')
  }

  const handlePaymentSuccess = ({
    paymentMethod,
    seatTiers,
    couponCode,
    discountAmount,
    grandTotal,
  }) => {
    const occupied = new Set(
      getOccupied(
        currentMovieName,
        currentShowtime,
        currentTheaterId,
        selectedLanguage,
      ),
    )
    const bookedSeats = [...takenSeats].sort((a, b) => a - b)
    bookedSeats.forEach((id) => occupied.add(id))
    saveOccupied(
      currentMovieName,
      currentShowtime,
      Array.from(occupied),
      currentTheaterId,
      selectedLanguage,
    )
    setOccupiedTick((n) => n + 1)

    const venueLabel = currentTheater
      ? `${currentTheater.name}, ${currentTheater.area} (${currentCity})`
      : currentCity

    const derivedTiers =
      seatTiers?.length > 0
        ? seatTiers
        : Array.from(
            new Set(
              bookedSeats.map((id) => SEAT_META[id]?.tierName || 'Gold'),
            ),
          )

    const bookingId = `ST-${Date.now().toString(36).toUpperCase().slice(-6)}`
    const ticketRecord = {
      bookingId,
      userName: user?.name || 'Guest',
      userEmail: user?.email || userEmail.trim(),
      movieName: currentMovieName,
      genre: currentMovie?.genre || '',
      poster: currentMovie?.poster,
      format: currentMovie?.format || '2D',
      language: selectedLanguage,
      isUpcoming: !!currentMovie?.isUpcoming,
      theaterId: currentTheaterId,
      venue: venueLabel,
      showtime: currentShowtime,
      seats: bookedSeats,
      seatTiers: derivedTiers,
      total: grandTotal,
      paymentMethod,
      couponCode,
      discountAmount,
      email: userEmail.trim(),
      phone: userPhone.trim(),
      createdAt: new Date().toISOString(),
    }

    const updatedBookings = addBookingRecord(ticketRecord)
    setAllBookings(updatedBookings)

    const msg = `${currentMovie?.isUpcoming ? 'Advance booking' : 'Payment'} successful! ${currentMovieName} (${selectedLanguage}) booked — ${formatCurrency(grandTotal)}`
    showToast(msg, 'success', 6000)

    setConfirmedTicket(ticketRecord)

    saveSelected(
      currentMovieName,
      currentShowtime,
      [],
      currentTheaterId,
      selectedLanguage,
    )
    setTakenSeats([])
    setBookingMsgDismissed(false)
    setStep('seats')
  }

  /* ---- ADMIN SHOW, USER, BOOKING & OFFER HANDLERS ---- */
  const handleAddMovie = useCallback(
    (newMovie) => {
      const next = [newMovie, ...movies]
      setMovies(next)
      saveMoviesCatalog(next)
      showToast(`Added "${newMovie.movieName}" to catalog.`, 'success', 3500)
    },
    [movies, showToast],
  )

  const handleUpdateMovie = useCallback(
    (updatedMovie) => {
      const next = movies.map((m) =>
        m.id === updatedMovie.id ? updatedMovie : m,
      )
      setMovies(next)
      saveMoviesCatalog(next)
      showToast(`Updated "${updatedMovie.movieName}".`, 'success', 3500)
    },
    [movies, showToast],
  )

  const handleDeleteMovie = useCallback(
    (movieId) => {
      if (movies.length <= 1) {
        showToast('Cannot delete the last remaining movie.', 'warning', 3000)
        return
      }
      const target = movies.find((m) => m.id === movieId)
      const next = movies.filter((m) => m.id !== movieId)
      setMovies(next)
      saveMoviesCatalog(next)
      if (target && target.movieName === currentMovieName) {
        const fallback = next[0]
        setCurrentMovieName(fallback.movieName)
        setSelectedLanguage(getMovieLanguages(fallback)[0])
      }
      showToast(`Deleted "${target?.movieName || 'Show'}".`, 'info', 3500)
    },
    [movies, currentMovieName, showToast],
  )

  const handleResetCatalog = useCallback(() => {
    const next = resetMoviesCatalog(moviesList)
    setMovies(next)
    showToast('Reset movie catalog to defaults.', 'info', 3000)
  }, [showToast])

  const handleDeleteUser = useCallback(
    (email) => {
      const next = deleteRegisteredUser(email)
      setRegisteredUsers(next)
      showToast(`Removed user ${email}.`, 'info', 3000)
    },
    [showToast],
  )

  const handleCancelBooking = useCallback(
    (bookingId) => {
      const next = cancelAndRemoveBooking(bookingId)
      setAllBookings(next)
      setOccupiedTick((n) => n + 1)
      showToast(
        `Cancelled ${bookingId} and freed occupied seats.`,
        'info',
        3500,
      )
    },
    [showToast],
  )

  const handleAddOffer = useCallback(
    (offer) => {
      const next = [offer, ...offers]
      setOffers(next)
      saveOffersCatalog(next)
      showToast(`Added coupon ${offer.code}.`, 'success', 3000)
    },
    [offers, showToast],
  )

  const handleToggleOffer = useCallback(
    (code) => {
      const next = offers.map((o) =>
        o.code === code ? { ...o, active: o.active === false } : o,
      )
      setOffers(next)
      saveOffersCatalog(next)
    },
    [offers],
  )

  const handleDeleteOffer = useCallback(
    (code) => {
      const next = offers.filter((o) => o.code !== code)
      setOffers(next)
      saveOffersCatalog(next)
      showToast(`Deleted coupon ${code}.`, 'info', 3000)
    },
    [offers, showToast],
  )

  const handleResetOffers = useCallback(() => {
    const next = resetOffersCatalog(defaultPaymentOffers)
    setOffers(next)
    showToast('Reset offers to defaults.', 'info', 3000)
  }, [showToast])

  return (
    <>
      <Header
        user={user}
        step={step}
        cities={citiesList}
        currentCity={currentCity}
        userBookingsCount={userBookings.length}
        onCityChange={handleCityChange}
        onNavigateStep={(target) => setStep(target)}
        onLogout={handleLogout}
      />

      {step === 'login' && <LoginPage onLogin={handleLogin} />}

      {step === 'admin' && user?.role === 'admin' && (
        <AdminDashboard
          movies={movies}
          offers={offers}
          users={registeredUsers}
          bookings={allBookings}
          onAddMovie={handleAddMovie}
          onUpdateMovie={handleUpdateMovie}
          onDeleteMovie={handleDeleteMovie}
          onResetCatalog={handleResetCatalog}
          onDeleteUser={handleDeleteUser}
          onCancelBooking={handleCancelBooking}
          onAddOffer={handleAddOffer}
          onToggleOffer={handleToggleOffer}
          onDeleteOffer={handleDeleteOffer}
          onResetOffers={handleResetOffers}
          onOpenStorefront={() => setStep('movies')}
        />
      )}

      {step === 'history' && user && (
        <BookingHistoryPage
          user={user}
          bookings={userBookings}
          onBackToMovies={() => setStep('movies')}
        />
      )}

      {step === 'movies' && user && (
        <MoviesPage
          movies={movies}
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
                  <SeatLegend basePrice={moviePrice} />
                  <SeatMap
                    seatParts={SEAT_PARTS}
                    basePrice={moviePrice}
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
                    currentMovieName={currentMovie?.movieName}
                    moviePrice={moviePrice}
                    selectedLanguage={selectedLanguage}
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
                    onLanguageChange={handleLanguageChange}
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
          offers={offers}
          selectedLanguage={selectedLanguage}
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
