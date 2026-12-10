export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(amount)
}

export function formatShowtimeLabel(iso) {
  const d = new Date(iso)
  return d.toLocaleString('en-IN', { hour: 'numeric', minute: '2-digit' })
}

export function formatDateLabel(iso) {
  const d = new Date(iso)
  return d.toLocaleDateString('en-IN', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

export function groupShowtimesByDate(showtimes) {
  const groups = {}
  showtimes.forEach((iso) => {
    const dateKey = new Date(iso).toDateString()
    if (!groups[dateKey]) groups[dateKey] = []
    groups[dateKey].push(iso)
  })
  return groups
}

export function firstDateKeyForMovie(movie) {
  if (!movie?.showtimes?.length) return null
  const keys = Object.keys(groupShowtimesByDate(movie.showtimes))
  return keys[0] ?? null
}
