import { useEffect, useState } from "react"

function App() {
  const [searching, setSearching] = useState(false)
  const [showStations, setShowStations] = useState(false)
  const [stations, setStations] = useState([])
  const [userLocation, setUserLocation] = useState(null)
  const [realStations, setRealStations] = useState([])

  useEffect(() => {
  if (!userLocation) return

  fetch(
    `http://localhost:5000/api/real-stations?lat=${userLocation.latitude}&lon=${userLocation.longitude}`
  )
    .then((response) => response.json())
    .then((data) => {
      console.log("Real stations:", data)
      setRealStations(data)
    })
    .catch((error) => {
      console.error("Error fetching real stations:", error)
    })
}, [userLocation])

  // Get user's GPS location
  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        })

        console.log("User location:", position.coords)
      },
      (error) => {
        console.error("Location error:", error)
      }
    )
  }, [])

  // Get station data from backend
  useEffect(() => {
    fetch("http://localhost:5000/api/stations")
      .then((response) => response.json())
      .then((data) => {
        setStations(data)
      })
      .catch((error) => {
        console.error("Error fetching stations:", error)
      })
  }, [])

  // Calculate distance between two GPS coordinates
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371

    const dLat = (lat2 - lat1) * Math.PI / 180
    const dLon = (lon2 - lon1) * Math.PI / 180

    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(lat1 * Math.PI / 180) *
      Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) ** 2

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

    return R * c
  }

  const findStations = () => {
    setSearching(true)

    setTimeout(() => {
      setSearching(false)
      setShowStations(true)
    }, 1000)
  }

  return (
    <div className="app">

      <header className="header">
        <h1>⛽ FuelFlow AI</h1>
        <span>📍 Chennai</span>
      </header>

      <main>

        <section className="hero">

          <h2>Find Fuel. Save Time.</h2>

          <p>
            Smart fuel station recommendations based on
            waiting time, distance and availability.
          </p>

          <div className="location-box">
            <label>Your Location</label>

            <div className="location">
              {userLocation
                ? `📍 ${userLocation.latitude.toFixed(4)}, ${userLocation.longitude.toFixed(4)}`
                : "📍 Detecting your location..."}
            </div>
          </div>

          {searching && (
            <p>Searching for nearby stations...</p>
          )}

          <button
            className="search-button"
            onClick={findStations}
          >
            {searching ? "Searching..." : "Find Nearby Stations"}
          </button>

        </section>

        {showStations && (
          <section className="stations">

            <h2>Nearby Fuel Stations</h2>

            {realStations.map((station) => {

              const distance = userLocation
                ? calculateDistance(
                    userLocation.latitude,
                    userLocation.longitude,
                    parseFloat(station.latitude),
                    parseFloat(station.longitude)
                  )
                : null

              return (
                <div
                  className="station-card"
                  key={station.id}
                >

                  <h3>⛽ {station.name}</h3>

                  <p>📍 {station.address}</p>

                  <p>
                    📏{" "}
                    {distance !== null
                      ? `${distance.toFixed(2)} km away`
                      : "Calculating distance..."}
                  </p>

                  <p>
                    🚗 Queue: {station.vehicle_count} vehicles
                  </p>

                  <p>
                    ⏱️ Estimated wait: {station.estimated_wait_minutes} min
                  </p>

                  <p>
                    ⛽ Active pumps: {station.active_pumps}
                  </p>

                  <p>
                    ⛽ Total pumps: {station.total_pumps}
                  </p>

                  <button>
                    View Station
                  </button>

                </div>
              )
            })}

          </section>
        )}

      </main>

    </div>
  )
}

export default App