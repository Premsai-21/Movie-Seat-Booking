import { useCallback } from 'react'

export default function SeatMap({
  seatParts,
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
        {seatParts.map((part) => (
          <div key={part.key}>
            {part.isVipSection && (
              <div className="vipDivider">
                <div className="vipDividerLine" />
                <span className="vipDividerBadge">VIP LOUNGE</span>
                <div className="vipDividerLine" />
              </div>
            )}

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
                      const cls = ['seat']
                      if (part.isVipSection) cls.push('vip')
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
                          aria-label={`Row ${row.label} Seat ${seatId}`}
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
        ))}
      </div>
    </div>
  )
}
