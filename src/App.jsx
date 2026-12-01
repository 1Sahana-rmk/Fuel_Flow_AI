
import { useState } from "react"
import StationCard from "./components/StationCard"

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000"

function App() {
  const [userLocation, setUserLocation] = useState(null)
  const [locationLoading, setLocationLoading] = useState(false)
  const [locationError, setLocationError] = useState("")

  const [stations, setStations] = useState([])
  const [sortOrder, setSortOrder] = useState("nearest")
  const [searchLoading, setSearchLoading] = useState(false)
  const [searchError, setSearchError] = useState("")
  const [hasSearched, setHasSearched] = useState(false)

  // Detect location and convert coordinates into a readable place name
  const requestLocation = () => {
    setLocationError("")
    setSearchError("")
    setUserLocation(null)
    setStations([])
    setHasSearched(false)
    setLocationLoading(true)

    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by this browser.")
      setLocationLoading(false)
      return
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const latitude = position.coords.latitude
        const longitude = position.coords.longitude

        let locationName = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`

        try {
          const geoUrl = new URL(
            "https://api.bigdatacloud.net/data/reverse-geocode-client"
          )

          geoUrl.searchParams.set("latitude", latitude)
          geoUrl.searchParams.set("longitude", longitude)
          geoUrl.searchParams.set("localityLanguage", "en")

          const response = await fetch(geoUrl.toString())

          if (response.ok) {
            const data = await response.json()

            locationName =
              data.city ||
              data.locality ||
              data.principalSubdivision ||
              locationName

            if (
              data.principalSubdivision &&
              locationName !== data.principalSubdivision
            ) {
              locationName += `, ${data.principalSubdivision}`
            }
          }
        } catch (error) {
          console.error("Reverse geocoding failed:", error)
        }

        setUserLocation({
          latitude,
          longitude,
          name: locationName,
        })

        setLocationLoading(false)
      },
      (error) => {
        let message = "Unable to retrieve your location."

        if (error.code === error.PERMISSION_DENIED) {
          message = "Location permission denied. Please allow location access."
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          message = "Your location is currently unavailable."
        } else if (error.code === error.TIMEOUT) {
          message = "Location request timed out. Please try again."
        }

        setLocationError(message)
        setLocationLoading(false)
      },
      {
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 0,
      }
    )
  }

  // Calculate distance in kilometres
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const coordinates = [lat1, lon1, lat2, lon2]

    if (!coordinates.every((value) => Number.isFinite(value))) {
      return null
    }

    const R = 6371
    const dLat = ((lat2 - lat1) * Math.PI) / 180
    const dLon = ((lon2 - lon1) * Math.PI) / 180

    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) ** 2

    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  }

  // Fetch nearby stations
  const findStations = async () => {
    if (!userLocation) {
      setSearchError("Please detect your location before searching.")
      return
    }

    setSearchLoading(true)
    setSearchError("")
    setStations([])
    setHasSearched(false)

    try {
      const url = new URL(`${API_BASE_URL}/api/real-stations`)

      url.searchParams.set("lat", userLocation.latitude)
      url.searchParams.set("lon", userLocation.longitude)

      const response = await fetch(url.toString())

      if (!response.ok) {
        throw new Error(`Server returned HTTP ${response.status}`)
      }

      const data = await response.json()

      if (!Array.isArray(data)) {
        throw new Error("Unexpected station data.")
      }

      setStations(data)
      setHasSearched(true)
    } catch (error) {
      console.error("Station search failed:", error)

      setSearchError(
        "Unable to load nearby stations. Please try again later."
      )
    } finally {
      setSearchLoading(false)
    }
  }

  // Navigate to a selected station
  const navigateToStation = (station) => {
    const latitude = Number(station.latitude)
    const longitude = Number(station.longitude)

    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      alert("Valid location coordinates are unavailable.")
      return
    }

    const destination = `${latitude},${longitude}`

    const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`

    window.open(mapsUrl, "_blank", "noopener,noreferrer")
  }

  // Calculate distances and sort stations
  const sortedStations = stations
    .map((station) => ({
      ...station,
      calculatedDistance: calculateDistance(
        userLocation?.latitude,
        userLocation?.longitude,
        Number(station.latitude),
        Number(station.longitude)
      ),
    }))
    .sort((a, b) => {
      if (sortOrder === "nearest") {
        return (
          (a.calculatedDistance ?? Infinity) -
          (b.calculatedDistance ?? Infinity)
        )
      }

      return 0
    })

  return (
    <div className="app">
      <header className="header">
        <a href="#home" className="brand">
          <span className="brand-icon">F</span>
          <span>
            FuelFlow<span className="brand-ai"> AI</span>
          </span>
        </a>

        <nav className="nav-links">
          <a href="#home">Home</a>
          <a href="#stations">Stations</a>
          <a href="#about">About</a>
        </nav>
      </header>

      <main id="home">
        {/* HOME SECTION */}
        <section className="hero">
          <div className="hero-content">
            <div className="hero-tag">
              <span className="tag-dot"></span>
              SMART FUEL DISCOVERY
            </div>

            <h2>
              Your journey.
              <br />
              <span>Our direction.</span>
            </h2>

            <p className="hero-description">
              Discover fuel stations around you. Make smarter stops,
              spend less time searching and get back on the road.
            </p>

            <div className="hero-actions">
              <button
                className="search-button"
                onClick={findStations}
                disabled={!userLocation || locationLoading || searchLoading}
              >
                {searchLoading
                  ? "Finding stations..."
                  : "Explore Nearby Stations"}
                <span className="button-arrow">↗</span>
              </button>

              <button
                className="secondary-button"
                onClick={requestLocation}
                disabled={locationLoading}
              >
                {locationLoading
                  ? "Detecting location..."
                  : "⌖ Detect my location"}
              </button>
            </div>

            <div className="location-status">
              <div className="status-icon">⌖</div>

              <div className="status-content">
                <span className="status-label">
                  YOUR CURRENT LOCATION
                </span>

                <span className="status-value">
                  {locationLoading
                    ? "Detecting your location..."
                    : userLocation
                      ? userLocation.name
                      : "Location access not yet enabled"}
                </span>
              </div>

              {userLocation && (
                <span className="location-badge">Detected</span>
              )}
            </div>

            {locationError && (
              <p className="error-message" role="alert">
                {locationError}
              </p>
            )}

            {searchError && (
              <p className="error-message" role="alert">
                {searchError}
              </p>
            )}
          </div>

          <div className="hero-visual" aria-hidden="true">
            <div className="visual-orbit orbit-one"></div>
            <div className="visual-orbit orbit-two"></div>

            <div className="visual-circle">
              <div className="visual-inner">
                <div className="fuel-symbol">F</div>
                <span className="visual-caption">FUELFLOW</span>
              </div>
            </div>

            <div className="floating-card floating-card-top">
              <span className="floating-icon">⌖</span>
              <div>
                <strong>Location based</strong>
                <small>Discovery</small>
              </div>
            </div>

            <div className="floating-card floating-card-bottom">
              <span className="floating-icon lime-icon">↗</span>
              <div>
                <strong>Find your route</strong>
                <small>Navigate smarter</small>
              </div>
            </div>

            <div className="visual-decoration decoration-one"></div>
            <div className="visual-decoration decoration-two"></div>
          </div>
        </section>

        {/* ABOUT SECTION */}
        <section className="feature-section" id="about">
          <div className="section-heading">
            <span className="eyebrow">BUILT FOR YOUR JOURNEY</span>
            <h2>A better way to refuel.</h2>
            <p>
              Everything you need to make your next fuel stop easier.
            </p>
          </div>

          <div className="feature-grid">
            <article className="feature-card">
              <div className="feature-icon icon-green">⌖</div>
              <h3>Nearby Discovery</h3>
              <p>
                Discover fuel stations around your current location
                with location-based search.
              </p>
            </article>

            <article className="feature-card">
              <div className="feature-icon icon-lime">↗</div>
              <h3>Distance Insights</h3>
              <p>
                Understand how far stations are from you and
                choose your destination.
              </p>
            </article>

            <article className="feature-card">
              <div className="feature-icon icon-dark">➤</div>
              <h3>Easy Navigation</h3>
              <p>
                Open directions to your selected station
                directly through Google Maps.
              </p>
            </article>
          </div>
        </section>

        {/* STATIONS SECTION - ALWAYS RENDERED */}
        <section className="stations" id="stations">
          <div className="section-heading results-heading">
            <span className="eyebrow">LOCATION SEARCH</span>
            <h2>Nearby Fuel Stations</h2>
            <p>
              {searchLoading
                ? "Searching for stations..."
                : hasSearched
                  ? `${stations.length} station${stations.length !== 1 ? "s" : ""} found`
                  : "Discover fuel stations around your location."}
            </p>
          </div>

          {searchError && (
            <p className="error-message" role="alert">
              {searchError}
            </p>
          )}

          {searchLoading ? (
            <div className="station-empty-state">
              <h3>Finding nearby stations...</h3>
              <p>Please wait while we load station information.</p>
            </div>
          ) : !hasSearched ? (
            <div className="station-empty-state">
              <h3>Ready to find fuel?</h3>
              <p>
                Detect your location from the Home section and click
                Explore Nearby Stations to discover stations near you.
              </p>
            </div>
          ) : stations.length === 0 ? (
            <div className="station-empty-state">
              <h3>No stations found</h3>
              <p>No stations were returned for your location.</p>
            </div>
          ) : (
            <>
              <div className="station-list-controls">
                <label htmlFor="station-sort">Sort by</label>

                <select
                  id="station-sort"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                >
                  <option value="nearest">Nearest first</option>
                  <option value="original">Original order</option>
                </select>
              </div>

              <div className="station-list">
                {sortedStations.map((station, index) => (
                  <StationCard
                    key={station.id ?? index}
                    station={station}
                    distance={station.calculatedDistance}
                    onNavigate={navigateToStation}
                  />
                ))}
              </div>
            </>
          )}
        </section>
      </main>

      <footer className="footer">
        <a href="#home" className="footer-brand">
          FuelFlow AI
        </a>
        <p>Making every fuel stop a smarter stop.</p>
        <span>© 2026 FuelFlow AI</span>
      </footer>
    </div>
  )
}

export default App
