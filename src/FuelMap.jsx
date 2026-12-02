import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap
} from "react-leaflet"

import { useEffect } from "react"
import "leaflet/dist/leaflet.css"

// Automatically adjust map to show all stations
function MapBounds({ userLocation, stations }) {
  const map = useMap()

  useEffect(() => {
    const validLocations = [
      [userLocation.latitude, userLocation.longitude],
      ...stations
        .filter(station => {
          const lat = Number(station.latitude)
          const lon = Number(station.longitude)

          return (
            Number.isFinite(lat) &&
            Number.isFinite(lon) &&
            lat >= -90 &&
            lat <= 90 &&
            lon >= -180 &&
            lon <= 180
          )
        })
        .map(station => [
          Number(station.latitude),
          Number(station.longitude)
        ])
    ]

    if (validLocations.length > 1) {
      map.fitBounds(validLocations, {
        padding: [40, 40],
        maxZoom: 15
      })
    } else {
      map.setView(
        [userLocation.latitude, userLocation.longitude],
        13
      )
    }
  }, [map, userLocation, stations])

  return null
}

function FuelMap({ userLocation, stations = [] }) {
  if (!userLocation) {
    return (
      <div className="map-message">
        Waiting for your location to load...
      </div>
    )
  }

  const mapPosition = [
    userLocation.latitude,
    userLocation.longitude
  ]

  // Remove stations with invalid coordinates
  const validStations = stations.filter(station => {
    const latitude = Number(station.latitude)
    const longitude = Number(station.longitude)

    return (
      Number.isFinite(latitude) &&
      Number.isFinite(longitude) &&
      latitude >= -90 &&
      latitude <= 90 &&
      longitude >= -180 &&
      longitude <= 180
    )
  })

  return (
    <div className="fuel-map-container">

      <MapContainer
        center={mapPosition}
        zoom={13}
        style={{
          height: "450px",
          width: "100%"
        }}
      >

        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapBounds
          userLocation={userLocation}
          stations={validStations}
        />

        {/* User's current location */}
        <Marker position={mapPosition}>
          <Popup>
            <strong>Your Current Location</strong>
          </Popup>
        </Marker>

        {/* All recommended fuel stations */}
        {validStations.map((station, index) => (
          <Marker
            key={station.id ?? station.osm_id ?? index}
            position={[
              Number(station.latitude),
              Number(station.longitude)
            ]}
          >
            <Popup>
              <strong>
                {station.name || "Fuel Station"}
              </strong>

              <br />

              {station.address || "Address unavailable"}

              <br />

              <strong>
                Distance: {station.distance_km ?? "N/A"} km
              </strong>

              <br />

              Recommendation Score: {
                station.recommendation_score ?? "N/A"
              }
            </Popup>
          </Marker>
        ))}

      </MapContainer>

      <p className="map-station-count">
        📍 Showing {validStations.length} fuel station markers
        + your current location.
      </p>

    </div>
  )
}

export default FuelMap
