import { useCallback, useEffect, useMemo, useState } from 'react'

const moviesList = [
  {
    movieName: 'Kalki 2898 AD',
    price: 150,
    showtimes: ['2026-01-11T14:00', '2026-01-11T18:00', '2026-01-12T20:30'],
  },
  {
    movieName: 'Salaar Part 1',
    price: 200,
    showtimes: ['2026-01-11T12:30', '2026-01-11T16:00', '2026-01-11T21:00'],
  },
  {
    movieName: 'Animal',
    price: 150,
    showtimes: ['2026-01-11T11:00', '2026-01-11T15:00', '2026-01-12T19:30'],
  },
  {
    movieName: 'Rajasaab',
    price: 250,
    showtimes: ['2026-01-11T10:00', '2026-01-11T13:30', '2026-01-11T20:00'],
  },
  {
    movieName: 'Leo',
    price: 70,
    showtimes: ['2026-01-11T17:00', '2026-01-11T19:30'],
  },
  {
    movieName: 'Master',
    price: 100,
    showtimes: ['2026-01-11T09:30', '2026-01-11T14:15'],
  },
  {
    movieName: 'Justice League',
    price: 500,
    showtimes: ['2026-01-11T18:45', '2026-01-12T21:15'],
  },
]

/** Row lengths per group — matches original HTML order (110 seats). */
const SEAT_LAYOUT = [[8, 6], [16, 16, 15, 14], [16, 19]]

function storageKey(movieName, showtime) {
  const a = encodeURIComponent(String(movieName || ''))
  const b = encodeURIComponent(String(showtime || 'default'))
  return `${a}__${b}`
}

function getSavedSelected(movieName, showtime) {
  try {
    return JSON.parse(
      localStorage.getItem('selected_' + storageKey(movieName, showtime)) || '[]',
    )
  } catch {
    return []
  }
}

function saveSelected(movieName, showtime, seats) {
  localStorage.setItem(
    'selected_' + storageKey(movieName, showtime),
    JSON.stringify(seats),
  )
}

function getOccupied(movieName, showtime) {
  try {
    return JSON.parse(
      localStorage.getItem('occupied_' + storageKey(movieName, showtime)) || '[]',
    )
  } catch {
    return []
  }
}

function saveOccupied(movieName, showtime, seats) {
  localStorage.setItem(
    'occupied_' + storageKey(movieName, showtime),
    JSON.stringify(seats),
  )
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(amount)
}

function formatShowtimeLabel(iso) {
  const d = new Date(iso)
  return d.toLocaleString('en-IN', { hour: 'numeric', minute: '2-digit' })
}

function formatDateLabel(iso) {
  const d = new Date(iso)
  return d.toLocaleDateString('en-IN', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

function groupShowtimesByDate(showtimes) {
  const groups = {}
  showtimes.forEach((iso) => {
    const dateKey = new Date(iso).toDateString()
    if (!groups[dateKey]) groups[dateKey] = []
    groups[dateKey].push(iso)
  })
  return groups
}

function buildSeatRows() {
  let id = 0
  const parts = []
  SEAT_LAYOUT.forEach((group, gi) => {
    const rows = group.map((count) => {
      const seats = []
      for (let i = 0; i < count; i++) {
        id += 1
        seats.push(id)
      }
      return seats
    })
    parts.push({ key: `g${gi}`, rows })
  })
  return parts
}

const SEAT_PARTS = buildSeatRows()

function firstDateKeyForMovie(movie) {
  if (!movie?.showtimes?.length) return null
  const keys = Object.keys(groupShowtimesByDate(movie.showtimes))
  return keys[0] ?? null
}

export default function MovieBooking() {
  const [currentMovieName, setCurrentMovieName] = useState(moviesList[0].movieName)
  const moviePrice = useMemo(
    () => moviesList.find((m) => m.movieName === currentMovieName)?.price ?? 0,
    [currentMovieName],
  )

  const currentMovie = useMemo(
    () => moviesList.find((m) => m.movieName === currentMovieName),
    [currentMovieName],
  )

  /** `''` = All dates; else date key string. */
  const [currentSelectedDate, setCurrentSelectedDate] = useState(() =>
    firstDateKeyForMovie(moviesList[0]),
  )
  const [currentShowtime, setCurrentShowtime] = useState(null)
  const [takenSeats, setTakenSeats] = useState([])
  const [userEmail, setUserEmail] = useState('')
  const [userPhone, setUserPhone] = useState('')
  const [bookingMsgDismissed, setBookingMsgDismissed] = useState(false)
  const [toasts, setToasts] = useState([])
  /** Bumps when localStorage occupied_* changes so UI re-reads. */
  const [occupiedTick, setOccupiedTick] = useState(0)

  const showtimeGroups = useMemo(() => {
    if (!currentMovie?.showtimes?.length) return {}
    return groupShowtimesByDate(currentMovie.showtimes)
  }, [currentMovie])

  const dateKeys = useMemo(() => Object.keys(showtimeGroups), [showtimeGroups])

  const firstVisibleIso = useMemo(() => {
    for (const dateKey of dateKeys) {
      if (currentSelectedDate && currentSelectedDate !== dateKey) continue
      const times = showtimeGroups[dateKey]
      if (times?.length) return times[0]
    }
    return null
  }, [dateKeys, showtimeGroups, currentSelectedDate])

  useEffect(() => {
    if (!dateKeys.length) {
      return
    }
    if (currentSelectedDate !== '' && !dateKeys.includes(currentSelectedDate)) {
      setCurrentSelectedDate(dateKeys[0])
    }
  }, [dateKeys, currentSelectedDate])

  useEffect(() => {
    if (!currentMovie) return
    const st = currentShowtime
    const valid =
      st &&
      currentMovie.showtimes.includes(st) &&
      (currentSelectedDate === '' ||
        new Date(st).toDateString() === currentSelectedDate)
    if (valid) return
    setCurrentShowtime(firstVisibleIso)
  }, [
    currentMovie,
    firstVisibleIso,
    currentSelectedDate,
    currentShowtime,
  ])

  const loadSeatsForShow = useCallback((movieName, showtime) => {
    const occupied = new Set(getOccupied(movieName, showtime || 'default'))
    const saved = getSavedSelected(movieName, showtime || 'default')
    const next = []
    saved.forEach((id) => {
      if (!occupied.has(Number(id))) next.push(Number(id))
    })
    setTakenSeats(Array.from(new Set(next)).sort((a, b) => a - b))
  }, [])

  useEffect(() => {
    loadSeatsForShow(currentMovieName, currentShowtime)
  }, [currentMovieName, currentShowtime, loadSeatsForShow])

  const occupiedIds = useMemo(
    () => new Set(getOccupied(currentMovieName, currentShowtime || 'default')),
    [currentMovieName, currentShowtime, occupiedTick],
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

  const onSeatKeyDown = useCallback(
    (e, seatId) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        toggleSeat(seatId)
      }
    },
    [toggleSeat],
  )

  const bookingMessage = useMemo(() => {
    if (!currentShowtime) {
      return { kind: 'info', text: 'Please select a showtime to proceed.' }
    }
    if (!takenSeats.length) {
      return { kind: 'info', text: 'Select at least one seat to continue.' }
    }
    return { kind: 'success', text: `Ready to book — ${takenSeats.length} seat(s).` }
  }, [currentShowtime, takenSeats.length])

  const proceedEnabled = !!(currentShowtime && takenSeats.length)

  const showToast = useCallback((message, type = 'info', ttl = 4000) => {
    const id = `${Date.now()}-${Math.random()}`
    setToasts((t) => [...t, { id, message, type }])
    window.setTimeout(() => {
      setToasts((t) => t.filter((x) => x.id !== id))
    }, ttl)
  }, [])

  const handleMovieChange = (e) => {
    const name = e.target.value
    if (currentShowtime)
      saveSelected(currentMovieName, currentShowtime, takenSeats)
    const movieObj = moviesList.find((m) => m.movieName === name)
    setCurrentMovieName(name)
    setCurrentSelectedDate(firstDateKeyForMovie(movieObj))
    setBookingMsgDismissed(false)
  }

  const handleDateSelectChange = (e) => {
    const v = e.target.value
    setCurrentSelectedDate(v === '' ? '' : v)
    setBookingMsgDismissed(false)
  }

  const handleShowtimeClick = (iso) => {
    if (currentShowtime === iso) return
    if (currentShowtime)
      saveSelected(currentMovieName, currentShowtime, takenSeats)
    setCurrentShowtime(iso)
    setBookingMsgDismissed(false)
  }

  const handleCancel = () => {
    setTakenSeats([])
    if (currentShowtime) saveSelected(currentMovieName, currentShowtime, [])
    setBookingMsgDismissed(false)
  }

  const handleProceed = () => {
    if (!currentShowtime) {
      showToast('Please select a showtime before booking.', 'warning')
      setBookingMsgDismissed(false)
      return
    }
    if (!takenSeats.length) {
      showToast('Please select at least one seat to continue.', 'warning')
      setBookingMsgDismissed(false)
      return
    }

    const occupied = new Set(getOccupied(currentMovieName, currentShowtime))
    const bookedSeats = [...takenSeats]
    bookedSeats.forEach((id) => occupied.add(id))
    saveOccupied(currentMovieName, currentShowtime, Array.from(occupied))
    setOccupiedTick((n) => n + 1)

    const contactParts = []
    if (userEmail) contactParts.push(`Email: ${userEmail}`)
    if (userPhone) contactParts.push(`Phone: ${userPhone}`)
    const contactStr = contactParts.length ? ' | ' + contactParts.join(' | ') : ''
    const msg = `${currentMovieName} — ${formatCurrency(moviePrice * bookedSeats.length)} — Seats: ${bookedSeats.map((s) => '#' + s).join(', ')}${contactStr}`

    showToast(msg, 'success')
    try {
      window.alert(msg)
    } catch {
      /* ignore */
    }

    saveSelected(currentMovieName, currentShowtime, [])
    setTakenSeats([])
    setBookingMsgDismissed(false)
  }

  const dateOnText = currentShowtime
    ? new Date(currentShowtime).toLocaleDateString('en-IN', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      })
    : ''

  const timeOnText = currentShowtime
    ? formatShowtimeLabel(currentShowtime)
    : 'Select a showtime'

  const dateSelectValue = currentSelectedDate

  return (
    <>
      <header className="appHeader">
        <h1>🎬 Movie Seat Booking</h1>
        <p>Select your movie and seats</p>
      </header>

      <section id="section">
        <div className="container">
          <div className="leftCont">
            <div className="leftMainCont">
              <div className="legendContainer">
                <ul>
                  <li>
                    <div className="seat legend" />
                    <small>Available</small>
                  </li>
                  <li>
                    <div className="seat legend selected" />
                    <small>Selected</small>
                  </li>
                  <li>
                    <div className="seat legend occupied" />
                    <small>Occupied</small>
                  </li>
                </ul>
              </div>

              <div className="mainSeatCont">
                <div className="screen">
                  <small>SCREEN</small>
                </div>

                <div className="seatCont" id="seatCont">
                  {SEAT_PARTS.map((part, pi) => (
                    <div key={part.key}>
                      <div className="seatRowCont">
                        {part.rows.map((rowSeats, ri) => (
                          <div key={`${part.key}-r${ri}`} className="row">
                            {rowSeats.map((seatId) => {
                              const occ = occupiedIds.has(seatId)
                              const sel = takenSeats.includes(seatId)
                              const cls = ['seat']
                              if (occ) cls.push('occupied')
                              else if (sel) cls.push('selected')
                              return (
                                <div
                                  key={seatId}
                                  className={cls.join(' ')}
                                  data-seatid={seatId}
                                  tabIndex={occ ? -1 : 0}
                                  role="button"
                                  aria-pressed={sel ? 'true' : 'false'}
                                  aria-label={`Seat ${seatId}`}
                                  aria-disabled={occ ? 'true' : undefined}
                                  onClick={() => toggleSeat(seatId)}
                                  onKeyDown={(e) => onSeatKeyDown(e, seatId)}
                                >
                                  <span className="seatLabel">{seatId}</span>
                                </div>
                              )
                            })}
                          </div>
                        ))}
                      </div>
                      {pi === 1 && (
                        <div>
                          <center>
                            <h3>VIP SECTION</h3>
                          </center>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="rightCont">
            <div className="confirmCont">
              <div className="rightTopCont">
                <div
                  className="movieInfo"
                  role="region"
                  aria-label="Movie information"
                >
                  <div className="selectMovie">
                    <label htmlFor="selectMovie">Select Movie</label>
                    <select
                      id="selectMovie"
                      aria-label="Select movie"
                      value={currentMovieName}
                      onChange={handleMovieChange}
                    >
                      {moviesList.map((m) => (
                        <option key={m.movieName} value={m.movieName}>
                          {m.movieName} - {m.price}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="movieName">
                    <p>Movie</p>
                    <h2 id="movieName" aria-live="polite">
                      {currentMovieName}
                    </h2>
                  </div>

                  <div className="moviePrice">
                    <p>Price</p>
                    <div id="moviePrice" className="priceBadge" aria-live="polite">
                      {formatCurrency(moviePrice)}
                    </div>
                  </div>

                  <div className="dateCont">
                    <p>Show</p>
                    <p className="dateOn" id="dateOn">
                      {dateOnText}
                    </p>
                    <p className="timeOn" id="timeOn">
                      {timeOnText}
                    </p>
                    <div className="dateSelect">
                      <label htmlFor="showDateSelect">Date</label>
                      <select
                        id="showDateSelect"
                        aria-label="Select date"
                        value={dateSelectValue}
                        onChange={handleDateSelectChange}
                      >
                        <option value="">All dates</option>
                        {dateKeys.map((dk) => (
                          <option key={dk} value={dk}>
                            {formatDateLabel(showtimeGroups[dk][0])}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="showtimes">
                    <p>Showtimes</p>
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
                                return (
                                  <button
                                    key={iso}
                                    type="button"
                                    className={
                                      'showtimeBtn' +
                                      (selected ? ' selected' : '')
                                    }
                                    data-showtime={iso}
                                    role="tab"
                                    aria-selected={selected ? 'true' : 'false'}
                                    tabIndex={selected ? 0 : -1}
                                    onClick={() => handleShowtimeClick(iso)}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter' || e.key === ' ')
                                        handleShowtimeClick(iso)
                                    }}
                                  >
                                    {formatShowtimeLabel(iso)}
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

              <div className="rightBottomCont">
                <div className="selectedSeatCont">
                  <p>Selected Seats</p>
                  <div
                    className="selectedSeatsHolder"
                    id="selectedSeatsHolder"
                  >
                    {!takenSeats.length ? (
                      <span className="noSelected">No Seat Selected</span>
                    ) : (
                      [...takenSeats]
                        .sort((a, b) => a - b)
                        .map((seatId) => (
                          <div key={seatId} className="selectedSeat">
                            #{seatId}
                          </div>
                        ))
                    )}
                  </div>
                </div>

                <div className="numberOfSeatsCont">
                  <p>
                    <span id="numberOfSeat">{takenSeats.length}</span> Seat(s)
                  </p>
                  <p className="priceCont" id="totalPrice">
                    {formatCurrency(moviePrice * takenSeats.length)}
                  </p>
                </div>

                <div className="contactFields">
                  <label htmlFor="userEmail">Email (Gmail)</label>
                  <input
                    id="userEmail"
                    type="email"
                    placeholder="you@gmail.com"
                    value={userEmail}
                    onChange={(e) => setUserEmail(e.target.value)}
                  />
                  <label htmlFor="userPhone">Phone</label>
                  <input
                    id="userPhone"
                    type="tel"
                    placeholder="+91 9XXXXXXXXX"
                    value={userPhone}
                    onChange={(e) => setUserPhone(e.target.value)}
                  />
                </div>

                <div className="buttonCont">
                  <button id="cancelBtn" type="button" onClick={handleCancel}>
                    Cancel
                  </button>
                  <button
                    id="proceedBtn"
                    type="button"
                    aria-disabled={!proceedEnabled}
                    disabled={!proceedEnabled}
                    onClick={handleProceed}
                  >
                    Continue
                  </button>
                </div>

                <div
                  id="bookingMsg"
                  className={
                    'bookingMsg alert ' +
                    bookingMessage.kind +
                    (bookingMsgDismissed ? ' hidden' : '')
                  }
                  role="status"
                  aria-live="polite"
                  style={{ marginTop: 8 }}
                >
                  <span className="alertIcon" aria-hidden="true">
                    ℹ️
                  </span>
                  <span className="alertText">{bookingMessage.text}</span>
                  <button
                    type="button"
                    className="alertClose"
                    aria-label="Close notification"
                    onClick={() => setBookingMsgDismissed(true)}
                  >
                    ×
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="toast-container" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.type}`}>
            <span className="toastText">{t.message}</span>
            <button
              type="button"
              className="toastClose"
              aria-label="Dismiss"
              onClick={() =>
                setToasts((list) => list.filter((x) => x.id !== t.id))
              }
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </>
  )
}
