/** Row lengths per group — matches original 110-seat layout. */
export const SEAT_LAYOUT = [[8, 6], [16, 16, 15, 14], [16, 19]]

export const SEAT_TIERS = {
  gold: {
    key: 'gold',
    name: 'Gold',
    shortName: 'Gold',
    surcharge: 0,
    description: 'Classic front view',
  },
  platinum: {
    key: 'platinum',
    name: 'Platinum',
    shortName: 'Platinum',
    surcharge: 60,
    description: 'Center prime acoustics',
  },
  recliner: {
    key: 'recliner',
    name: 'Recliner Sofa',
    shortName: 'Recliner',
    surcharge: 160,
    description: 'Plush luxury lounge',
  },
}

const GROUP_TIER_ORDER = ['gold', 'platinum', 'recliner']
const ROW_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

export function getTierSeatPrice(baseMoviePrice, tierKey) {
  const base = Number(baseMoviePrice) || 0
  const surcharge = SEAT_TIERS[tierKey]?.surcharge ?? 0
  return base + surcharge
}

export function calculateSeatsSubtotal(seatIds, baseMoviePrice, seatMetaMap) {
  return seatIds.reduce((sum, id) => {
    const tierKey = seatMetaMap[id]?.tierKey || 'gold'
    return sum + getTierSeatPrice(baseMoviePrice, tierKey)
  }, 0)
}

function buildSeatData() {
  let id = 0
  let rowIndex = 0
  const seatMeta = {}

  const parts = SEAT_LAYOUT.map((group, gi) => {
    const tierKey = GROUP_TIER_ORDER[gi] || 'gold'
    const tier = SEAT_TIERS[tierKey]
    const rows = group.map((count) => {
      const label = ROW_LETTERS[rowIndex] || `R${rowIndex + 1}`
      rowIndex += 1
      const seats = []
      for (let i = 0; i < count; i++) {
        id += 1
        seats.push(id)
        seatMeta[id] = {
          rowLabel: label,
          tierKey,
          tierName: tier.name,
          tierShortName: tier.shortName,
        }
      }
      return { label, seats }
    })
    return {
      key: `g${gi}`,
      tierKey,
      tierName: tier.name,
      tierDescription: tier.description,
      isRecliner: tierKey === 'recliner',
      rows,
    }
  })

  return { parts, seatMeta, totalSeats: id }
}

const seatData = buildSeatData()

export const SEAT_PARTS = seatData.parts
export const SEAT_META = seatData.seatMeta
export const TOTAL_SEATS = seatData.totalSeats
