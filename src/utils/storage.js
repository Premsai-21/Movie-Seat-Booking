export function storageKey(movieName, showtime, theaterId = '', language = '') {
  const a = encodeURIComponent(String(movieName || ''))
  const b = encodeURIComponent(String(showtime || 'default'))
  const c = theaterId ? `__${encodeURIComponent(String(theaterId))}` : ''
  const d = language ? `__${encodeURIComponent(String(language))}` : ''
  return `${a}__${b}${c}${d}`
}

export function getSavedSelected(movieName, showtime, theaterId = '', language = '') {
  try {
    return JSON.parse(
      localStorage.getItem(
        'selected_' + storageKey(movieName, showtime, theaterId, language),
      ) || '[]',
    )
  } catch {
    return []
  }
}

export function saveSelected(
  movieName,
  showtime,
  seats,
  theaterId = '',
  language = '',
) {
  localStorage.setItem(
    'selected_' + storageKey(movieName, showtime, theaterId, language),
    JSON.stringify(seats),
  )
}

export function getOccupied(movieName, showtime, theaterId = '', language = '') {
  try {
    return JSON.parse(
      localStorage.getItem(
        'occupied_' + storageKey(movieName, showtime, theaterId, language),
      ) || '[]',
    )
  } catch {
    return []
  }
}

export function saveOccupied(
  movieName,
  showtime,
  seats,
  theaterId = '',
  language = '',
) {
  localStorage.setItem(
    'occupied_' + storageKey(movieName, showtime, theaterId, language),
    JSON.stringify(seats),
  )
}

/* ---- MOVIES CATALOG PERSISTENCE (ADMIN ADD / EDIT / DELETE) ---- */

const MOVIES_STORAGE_KEY = 'showtime_movies_catalog_v1'

export function loadMoviesCatalog(defaultMovies) {
  const posterById = Object.fromEntries(
    defaultMovies.map((m) => [m.id, m.poster]),
  )
  try {
    const raw = localStorage.getItem(MOVIES_STORAGE_KEY)
    if (!raw) return defaultMovies
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed) || !parsed.length) return defaultMovies
    return parsed.map((m) => ({
      ...m,
      poster: posterById[m.id] || m.poster || defaultMovies[0]?.poster,
    }))
  } catch {
    return defaultMovies
  }
}

export function saveMoviesCatalog(movies) {
  localStorage.setItem(MOVIES_STORAGE_KEY, JSON.stringify(movies))
}

export function resetMoviesCatalog(defaultMovies) {
  localStorage.removeItem(MOVIES_STORAGE_KEY)
  return defaultMovies
}

/* ---- OFFERS / COUPONS PERSISTENCE (ADMIN) ---- */

const OFFERS_STORAGE_KEY = 'showtime_offers_v1'

export function loadOffersCatalog(defaultOffers) {
  try {
    const raw = localStorage.getItem(OFFERS_STORAGE_KEY)
    if (!raw) return defaultOffers
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) && parsed.length ? parsed : defaultOffers
  } catch {
    return defaultOffers
  }
}

export function saveOffersCatalog(offers) {
  localStorage.setItem(OFFERS_STORAGE_KEY, JSON.stringify(offers))
}

export function resetOffersCatalog(defaultOffers) {
  localStorage.removeItem(OFFERS_STORAGE_KEY)
  return defaultOffers
}

/* ---- REGISTERED USERS & BOOKING HISTORY ---- */

const USERS_STORAGE_KEY = 'showtime_users_v1'
const BOOKINGS_STORAGE_KEY = 'showtime_bookings_v1'

export function getRegisteredUsers() {
  try {
    const parsed = JSON.parse(localStorage.getItem(USERS_STORAGE_KEY) || '[]')
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function recordUserLogin(user) {
  if (!user?.email) return []
  const users = getRegisteredUsers()
  const now = new Date().toISOString()
  const emailLower = user.email.trim().toLowerCase()
  const existingIdx = users.findIndex(
    (u) => u.email.toLowerCase() === emailLower,
  )

  if (existingIdx >= 0) {
    users[existingIdx] = {
      ...users[existingIdx],
      name: user.name || users[existingIdx].name,
      lastLoginAt: now,
    }
  } else {
    users.unshift({
      name: user.name,
      email: user.email.trim(),
      createdAt: now,
      lastLoginAt: now,
    })
  }
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users))
  return users
}

export function deleteRegisteredUser(email) {
  const target = (email || '').trim().toLowerCase()
  const next = getRegisteredUsers().filter(
    (u) => u.email.trim().toLowerCase() !== target,
  )
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(next))
  return next
}

export function getAllBookings() {
  try {
    const parsed = JSON.parse(
      localStorage.getItem(BOOKINGS_STORAGE_KEY) || '[]',
    )
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function getBookingsForUser(email) {
  if (!email) return []
  const target = email.trim().toLowerCase()
  return getAllBookings().filter(
    (b) => (b.userEmail || b.email || '').trim().toLowerCase() === target,
  )
}

export function addBookingRecord(record) {
  const all = getAllBookings()
  const next = [record, ...all]
  localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(next))
  return next
}

export function cancelAndRemoveBooking(bookingId) {
  const all = getAllBookings()
  const target = all.find((b) => b.bookingId === bookingId)
  if (target && target.movieName && target.showtime) {
    const existingOccupied = getOccupied(
      target.movieName,
      target.showtime,
      target.theaterId || '',
      target.language || '',
    )
    const seatsToFree = new Set(target.seats || [])
    const remaining = existingOccupied.filter((id) => !seatsToFree.has(id))
    saveOccupied(
      target.movieName,
      target.showtime,
      remaining,
      target.theaterId || '',
      target.language || '',
    )
  }
  const next = all.filter((b) => b.bookingId !== bookingId)
  localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(next))
  return next
}
