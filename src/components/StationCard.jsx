
function StationCard({ station, distance, onNavigate }) {
  return (
    <article className="station-card">
      <div className="station-card-top">
        <div>
          <h3>{station.name || "Unnamed Station"}</h3>
          <p>{station.address || "Address unavailable"}</p>
        </div>

        <div className="distance-pill">
          {distance !== null && distance !== undefined
            ? `${distance.toFixed(2)} km`
            : "Distance unavailable"}
        </div>
      </div>

      <div className="station-details">
        {station.vehicle_count != null && (
          <div className="station-detail">
            <span>Vehicles in queue</span>
            <strong>{station.vehicle_count}</strong>
          </div>
        )}

        {station.estimated_wait_minutes != null && (
          <div className="station-detail">
            <span>Estimated waiting time</span>
            <strong>{station.estimated_wait_minutes} min</strong>
          </div>
        )}

        {station.active_pumps != null && (
          <div className="station-detail">
            <span>Active pumps</span>
            <strong>{station.active_pumps}</strong>
          </div>
        )}

        {station.total_pumps != null && (
          <div className="station-detail">
            <span>Total pumps</span>
            <strong>{station.total_pumps}</strong>
          </div>
        )}
      </div>

      <button
        className="station-navigation-button"
        onClick={() => onNavigate(station)}
        type="button"
      >
        Navigate to Station ↗
      </button>
    </article>
  )
}

export default StationCard
