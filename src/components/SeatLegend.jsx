import { getTierSeatPrice, SEAT_TIERS } from '../data/seatLayout.js'
import { formatCurrency } from '../utils/formatters.js'

export default function SeatLegend({ basePrice }) {
  const goldPrice = formatCurrency(getTierSeatPrice(basePrice, 'gold')).replace(
    /\.00$/,
    '',
  )
  const platinumPrice = formatCurrency(
    getTierSeatPrice(basePrice, 'platinum'),
  ).replace(/\.00$/, '')
  const reclinerPrice = formatCurrency(
    getTierSeatPrice(basePrice, 'recliner'),
  ).replace(/\.00$/, '')

  return (
    <div className="legendContainer">
      <ul>
        <li>
          <div className="seat legend tier-gold" />
          <span>
            {SEAT_TIERS.gold.name} ({goldPrice})
          </span>
        </li>
        <li>
          <div className="seat legend tier-platinum" />
          <span>
            {SEAT_TIERS.platinum.name} ({platinumPrice})
          </span>
        </li>
        <li>
          <div className="seat legend tier-recliner" />
          <span>
            {SEAT_TIERS.recliner.name} ({reclinerPrice})
          </span>
        </li>
        <li>
          <div className="seat legend selected" />
          <span>Selected</span>
        </li>
        <li>
          <div className="seat legend occupied" />
          <span>Occupied</span>
        </li>
      </ul>
    </div>
  )
}
