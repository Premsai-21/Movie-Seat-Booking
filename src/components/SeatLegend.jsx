export default function SeatLegend() {
  return (
    <div className="legendContainer">
      <ul>
        <li>
          <div className="seat legend available" />
          <span>Available</span>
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
