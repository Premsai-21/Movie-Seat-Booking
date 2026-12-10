/** Row lengths per group — matches original 110-seat layout. */
export const SEAT_LAYOUT = [[8, 6], [16, 16, 15, 14], [16, 19]]

const ROW_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

function buildSeatData() {
  let id = 0
  let rowIndex = 0
  const seatMeta = {}

  const parts = SEAT_LAYOUT.map((group, gi) => {
    const isVipSection = gi === 2
    const rows = group.map((count) => {
      const label = ROW_LETTERS[rowIndex] || `R${rowIndex + 1}`
      rowIndex += 1
      const seats = []
      for (let i = 0; i < count; i++) {
        id += 1
        seats.push(id)
        seatMeta[id] = { rowLabel: label, isVip: isVipSection }
      }
      return { label, seats }
    })
    return {
      key: `g${gi}`,
      isVipSection,
      rows,
    }
  })

  return { parts, seatMeta, totalSeats: id }
}

const seatData = buildSeatData()

export const SEAT_PARTS = seatData.parts
export const SEAT_META = seatData.seatMeta
export const TOTAL_SEATS = seatData.totalSeats
