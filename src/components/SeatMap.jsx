import { useCallback } from 'react'
import { getTierSeatPrice } from '../data/seatLayout.js'
import { formatCurrency } from '../utils/formatters.js'

export default function SeatMap({
  seatParts,
  basePrice,
  occupiedIds,
  selectedSeats,
  onToggleSeat,
}) {
  const handleSeatKeyDown = useCallback(
    (e, seatId) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        onToggleSeat(seatId)
      }
    },
    [onToggleSeat],
  )

  return (
    <div className="mainSeatCont">
      <div className="screenWrap">
        <div className="screen" />
        <span className="screenLabel">SCREEN THIS WAY</span>
      </div>

      <div className="seatCont" id="seatCont">
        {seatParts.map((part) => {
          const tierPrice = formatCurrency(
            getTierSeatPrice(basePrice, part.tierKey),
          ).replace(/\.00$/, '')

          return (
            <div key={part.key} className="seatTierSection">
              <div className={`tierDivider tier-${part.tierKey}`}>
                <div className="tierDividerLine" />
                <span className={`tierDividerBadge tier-${part.tierKey}`}>
                  {part.tierName.toUpperCase()} • {tierPrice}
                </span>
                <div className="tierDividerLine" />
              </div>

              <div className="seatRowCont">
                {part.rows.map((row) => (
                  <div key={row.label} className="rowWrapper">
                    <span className="rowLabel" aria-hidden="true">
                      {row.label}
                    </span>

                    <div className="row">
                      {row.seats.map((seatId) => {
                        const occ = occupiedIds.has(seatId)
                        const sel = selectedSeats.includes(seatId)
                        const cls = ['seat', `tier-${part.tierKey}`]
                        if (occ) cls.push('occupied')
                        else if (sel) cls.push('selected')

                        return (
                          <div
                            key={seatId}
                            className={cls.join(' ')}
                            data-seatid={seatId}
                            title={`Row ${row.label} Seat ${seatId} • ${part.tierName} (${tierPrice})`}
                            tabIndex={occ ? -1 : 0}
                            role="button"
                            aria-pressed={sel ? 'true' : 'false'}
                            aria-label={`Row ${row.label} Seat ${seatId}, ${part.tierName}, ${tierPrice}`}
                            aria-disabled={occ ? 'true' : undefined}
                            onClick={() => onToggleSeat(seatId)}
                            onKeyDown={(e) => handleSeatKeyDown(e, seatId)}
                          >
                            <span className="seatLabel">{seatId}</span>
                          </div>
                        )
                      })}
                    </div>

                    <span className="rowLabel" aria-hidden="true">
                      {row.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
