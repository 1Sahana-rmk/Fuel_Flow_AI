
import { useState } from "react"

function StationCard({ station, distance, onNavigate, onViewDetails }) {
  const [showDetails, setShowDetails] = useState(false)

  return (
    <article className="station-card">
      <div className="station-card-top">
        <div>
          <h3>{station.name || "Unnamed Station"}</h3>
          <p>{station.address || "Address unavailable"}</p>
        </div>

        <div className="distance-pill">
          {distance != null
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



      {showDetails && (
        <div className="station-expanded-details">
          <h4>Station Information</h4>

          <div className="expanded-detail-row">
            <span>Station name</span>
            <strong>{station.name || "Unavailable"}</strong>
          </div>

          <div className="expanded-detail-row">
            <span>Address</span>
            <strong>{station.address || "Unavailable"}</strong>
          </div>

          <div className="expanded-detail-row">
            <span>Distance</span>
            <strong>
              {distance != null
                ? `${distance.toFixed(2)} km`
                : "Unavailable"}
            </strong>
          </div>

          <div className="expanded-detail-row">
            <span>Queue count</span>
            <strong>{station.vehicle_count ?? "Unavailable"}</strong>
          </div>

          <div className="expanded-detail-row">
            <span>Estimated waiting time</span>
            <strong>
              {station.estimated_wait_minutes != null
                ? `${station.estimated_wait_minutes} minutes`
                : "Unavailable"}
            </strong>
          </div>

          <div className="expanded-detail-row">
            <span>Active pumps</span>
            <strong>{station.active_pumps ?? "Unavailable"}</strong>
          </div>

          <div className="expanded-detail-row">
            <span>Total pumps</span>
            <strong>{station.total_pumps ?? "Unavailable"}</strong>
          </div>
        </div>
      )}

      <div className="station-card-actions">
        <button
          className="station-details-toggle"
          type="button"
          onClick={() => onViewDetails(station, distance)}
        >
          View Details â†’
        </button>

        <button
          className="station-navigation-button"
          onClick={() => onNavigate(station)}
          type="button"
        >
          Navigate to Station â†—
        </button>
      </div>
    </article>
  )
}

export default StationCard
