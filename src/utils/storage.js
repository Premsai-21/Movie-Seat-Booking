export function storageKey(movieName, showtime, theaterId = '') {
  const a = encodeURIComponent(String(movieName || ''))
  const b = encodeURIComponent(String(showtime || 'default'))
  const c = theaterId ? `__${encodeURIComponent(String(theaterId))}` : ''
  return `${a}__${b}${c}`
}

export function getSavedSelected(movieName, showtime, theaterId = '') {
  try {
    return JSON.parse(
      localStorage.getItem('selected_' + storageKey(movieName, showtime, theaterId)) ||
        '[]',
    )
  } catch {
    return []
  }
}

export function saveSelected(movieName, showtime, seats, theaterId = '') {
  localStorage.setItem(
    'selected_' + storageKey(movieName, showtime, theaterId),
    JSON.stringify(seats),
  )
}

export function getOccupied(movieName, showtime, theaterId = '') {
  try {
    return JSON.parse(
      localStorage.getItem('occupied_' + storageKey(movieName, showtime, theaterId)) ||
        '[]',
    )
  } catch {
    return []
  }
}

export function saveOccupied(movieName, showtime, seats, theaterId = '') {
  localStorage.setItem(
    'occupied_' + storageKey(movieName, showtime, theaterId),
    JSON.stringify(seats),
  )
}
