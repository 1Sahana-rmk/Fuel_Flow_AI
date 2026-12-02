
import { useEffect, useState } from "react"
import FuelMap from "./FuelMap"

const API_URL = "http://localhost:5000"
const NEARBY_DISTANCE = 2
const LOCATION_UPDATE_DISTANCE = 0.1 // 100 metres

// Calculate distance between two GPS locations in kilometres
function calculateDistance(lat1, lon1, lat2, lon2) {
  const earthRadius = 6371
  const toRadians = value => value * Math.PI / 180

  const dLat = toRadians(lat2 - lat1)
  const dLon = toRadians(lon2 - lon1)

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
    Math.cos(toRadians(lat2)) *
    Math.sin(dLon / 2) ** 2

  return earthRadius * 2 * Math.atan2(
    Math.sqrt(a),
    Math.sqrt(1 - a)
  )
}

// Sort by recommendation score, then distance
function sortStations(stations) {
  return [...stations].sort((a, b) => {
    const scoreDifference =
      Number(b.recommendation_score ?? 0) -
      Number(a.recommendation_score ?? 0)

    if (scoreDifference !== 0) {
      return scoreDifference
    }

    return (
      Number(a.distance_km ?? Infinity) -
      Number(b.distance_km ?? Infinity)
    )
  })
}

// Reusable station card
function StationCard({ station, displayRank }) {
  const hasCoordinates =
    station.latitude != null &&
    station.longitude != null

  const directionsUrl = hasCoordinates
    ? `https://www.google.com/maps/dir/?api=1&destination=${station.latitude},${station.longitude}`
    : null

  return (
    <div className="station-card">
      <h3>⭐ #{displayRank} — {station.name}</h3>

      <p>
        <strong>{station.recommendation_label}</strong>
      </p>

      <p>
        🏆 Recommendation Score: {station.recommendation_score}/100
      </p>

      <p>
        📍 {station.address || "Address unavailable"}
      </p>

      <p>
        📏 Distance: {station.distance_km} km
      </p>

      <p>
        🚗 Queue: {station.vehicle_count ?? "Data unavailable"}
      </p>

      <p>
        ⏱️ Estimated wait: {
          station.estimated_wait_minutes != null
            ? `${station.estimated_wait_minutes} min`
            : "Data unavailable"
        }
      </p>

      <p>
        ⛽ Active pumps: {station.active_pumps ?? "Data unavailable"}
      </p>

      <p>
        ⛽ Total pumps: {station.total_pumps ?? "Data unavailable"}
      </p>

      <p>
        Fuel availability: {
          station.fuel_available == null
            ? "Unknown"
            : station.fuel_available
              ? "Reported available"
              : "Reported unavailable"
        }
      </p>

      {directionsUrl ? (
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          📍 Get Directions
        </a>
      ) : (
        <p>Directions unavailable: station coordinates missing.</p>
      )}
    </div>
  )
}

function App() {
  const [showStations, setShowStations] = useState(false)
  const [userLocation, setUserLocation] = useState(null)
  const [realStations, setRealStations] = useState([])
  const [recommendations, setRecommendations] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  // Automatically monitor the user's GPS location
  useEffect(() => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.")
      return
    }

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const newLocation = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        }

        setUserLocation(previousLocation => {
          if (!previousLocation) {
            return newLocation
          }

          const distance = calculateDistance(
            previousLocation.latitude,
            previousLocation.longitude,
            newLocation.latitude,
            newLocation.longitude
          )

          // Update only after moving approximately 100 metres
          if (distance >= LOCATION_UPDATE_DISTANCE) {
            return newLocation
          }

          return previousLocation
        })

        setError("")
      },
      (err) => {
        console.error("Location error:", err)

        if (err.code === 1) {
          setError("Please allow location access to find nearby stations.")
        } else if (err.code === 2) {
          setError("Your location is currently unavailable.")
        } else {
          setError("Unable to detect your location. Please try again.")
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 5000
      }
    )

    // Stop GPS monitoring when the component is removed
    return () => {
      navigator.geolocation.clearWatch(watchId)
    }
  }, [])

  // Fetch station locations whenever the user's location updates
  useEffect(() => {
    if (!userLocation) return

    const fetchStations = async () => {
      try {
        const response = await fetch(
          `${API_URL}/api/real-stations?lat=${userLocation.latitude}&lon=${userLocation.longitude}`
        )

        if (!response.ok) {
          throw new Error("Unable to fetch nearby stations")
        }

        const data = await response.json()

        setRealStations(
          Array.isArray(data)
            ? data
            : Array.isArray(data.stations)
              ? data.stations
              : []
        )
      } catch (err) {
        console.error("Station fetching error:", err)
      }
    }

    fetchStations()
  }, [userLocation])

  // Fetch updated smart recommendations
  useEffect(() => {
    if (!userLocation) return

    const fetchRecommendations = async () => {
      try {
        setLoading(true)
        setError("")

        const response = await fetch(
          `${API_URL}/api/recommendations?lat=${userLocation.latitude}&lon=${userLocation.longitude}`
        )

        if (!response.ok) {
          throw new Error("Unable to fetch recommendations")
        }

        const data = await response.json()

        setRecommendations(
          Array.isArray(data.stations) ? data.stations : []
        )
      } catch (err) {
        console.error("Recommendation error:", err)
        setError(err.message)
        setRecommendations([])
      } finally {
        setLoading(false)
      }
    }

    fetchRecommendations()
  }, [userLocation])

  // Separate nearby and alternative stations
  const nearbyStations = sortStations(
    recommendations.filter(
      station => Number(station.distance_km) <= NEARBY_DISTANCE
    )
  )

  const alternativeStations = sortStations(
    recommendations.filter(
      station => Number(station.distance_km) > NEARBY_DISTANCE
    )
  )

  const findStations = () => {
    setError("")

    if (!userLocation) {
      setError("Waiting for your GPS location. Please allow location access.")
      return
    }

    setShowStations(true)
  }

  return (
    <div className="app">

      <header className="header">
        <h1>⛽ FuelFlow AI</h1>
        <span>📍 Live GPS Tracking</span>
      </header>

      <main>

        <section className="hero">

          <h2>Find Fuel. Save Time.</h2>

          <p>
            Smart fuel station recommendations based on
            distance, waiting time, fuel availability and active pumps.
          </p>

          <div className="location-box">
            <label>Your Location</label>

            <div className="location">
              {userLocation
                ? `📍 ${userLocation.latitude.toFixed(5)}, ${userLocation.longitude.toFixed(5)}`
                : "📍 Detecting your location..."}
            </div>
          </div>

          {error && (
            <p className="error-message">{error}</p>
          )}

          <button
            className="search-button"
            onClick={findStations}
            disabled={!userLocation}
          >
            Find Nearby Stations
          </button>

        </section>

        {showStations && (

          <section className="stations">

            <h2>⭐ Smart Fuel Recommendations</h2>

            <p>
              Stations are sorted by recommendation score.
              When scores are equal, the nearer station appears first.
            </p>

            <p className="demo-notice">
              Demo mode: Queue, waiting time, pump counts and
              fuel availability are simulated values, not live data.
            </p>

            {userLocation && (
              <FuelMap
                userLocation={userLocation}
                stations={recommendations}
              />
            )}

            {loading && (
              <p>Updating fuel station recommendations...</p>
            )}

            {!loading && recommendations.length === 0 && (
              <p>No recommendation data available. Please try again.</p>
            )}

            {!loading && recommendations.length > 0 && (
              <>

                {/* Nearby stations */}

                <div className="station-group">

                  <h2>📍 Nearby Fuel Stations</h2>

                  <p>
                    Stations within {NEARBY_DISTANCE} km
                    of your current location.
                  </p>

                  {nearbyStations.length > 0 ? (
                    nearbyStations.map((station, index) => (
                      <StationCard
                        key={station.id}
                        station={station}
                        displayRank={index + 1}
                      />
                    ))
                  ) : (
                    <p>No nearby stations found.</p>
                  )}

                </div>

                {/* Alternative stations */}

                <div className="station-group">

                  <h2>🔄 Alternative Fuel Stations</h2>

                  <p>
                    Other stations beyond {NEARBY_DISTANCE} km
                    from your location.
                  </p>

                  {alternativeStations.length > 0 ? (
                    alternativeStations.map((station, index) => (
                      <StationCard
                        key={station.id}
                        station={station}
                        displayRank={index + 1}
                      />
                    ))
                  ) : (
                    <p>
                      No alternative stations found
                      within the current search results.
                    </p>
                  )}

                </div>

              </>
            )}

          </section>

        )}

      </main>

    </div>
  )
}

export default App
