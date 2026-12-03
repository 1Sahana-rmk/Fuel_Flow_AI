
import { useState } from "react"

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000"

function StationDetails({ station, onBack, authToken }) {
  const [bookingLoading, setBookingLoading] = useState(false)
  const [bookingMessage, setBookingMessage] = useState("")
  const [bookingError, setBookingError] = useState("")

  if (!station) {
    return <p>Station details not available.</p>
  }

  const handleBooking = async () => {
    setBookingMessage("")
    setBookingError("")

    let bookingPayload

    if (station.source === "osm") {
      if (!station.osm_id) {
        setBookingError("OSM station ID is missing.")
        return
      }

      bookingPayload = {
        source: "osm",
        osm_id: String(station.osm_id),
        name: station.name,
        address: station.address || null,
        latitude: station.latitude,
        longitude: station.longitude,
      }
    } else {
      if (!station.id) {
        setBookingError("This station does not have a valid database ID.")
        return
      }

      bookingPayload = {
        station_id: station.id,
      }
    }

    setBookingLoading(true)

    try {
      const response = await fetch(`${API_BASE_URL}/api/bookings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(bookingPayload),
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Booking failed.")
      }

      setBookingMessage(data.message || "Booking created successfully!")
    } catch (error) {
      setBookingError(error.message || "Unable to create booking.")
    } finally {
      setBookingLoading(false)
    }
  }

  const isUnavailableAddress =
    !station.address ||
    station.address === "Address unavailable" ||
    station.address === "Address not listed on OpenStreetMap"

  return (
    <div className="station-details-page">
      <h2>{station.name}</h2>

      <p>
        {isUnavailableAddress
          ? "Address not available"
          : station.address}
      </p>

      <div className="details-info">
        <p>
          <strong>Distance:</strong>{" "}
          {station.distance != null
            ? `${station.distance.toFixed(2)} km`
            : "Unavailable"}
        </p>

        <p>
          <strong>Vehicles in Queue:</strong>{" "}
          {station.vehicle_count != null
            ? station.vehicle_count
            : "Not updated by operator"}
        </p>

        <p>
          <strong>Estimated Wait:</strong>{" "}
          {station.estimated_wait_minutes != null
            ? `${station.estimated_wait_minutes} minutes`
            : "Not updated by operator"}
        </p>

        <p>
          <strong>FuelFlow Bookings:</strong>{" "}
          {station.booking_count ?? "Unavailable"}
        </p>

        <p>
          <strong>Active Pumps:</strong>{" "}
          {station.active_pumps != null
            ? station.active_pumps
            : "Not provided"}
        </p>

        <p>
          <strong>Total Pumps:</strong>{" "}
          {station.total_pumps != null
            ? station.total_pumps
            : "Not provided"}
        </p>

        <p>
          <strong>Last Queue Update:</strong>{" "}
          {station.queue_updated_at
            ? new Date(station.queue_updated_at).toLocaleString()
            : "Not available"}
        </p>
      </div>

      {bookingMessage && (
        <p className="success-message" role="status">
          {bookingMessage}
        </p>
      )}

      {bookingError && (
        <p className="error-message" role="alert">
          {bookingError}
        </p>
      )}

      <div className="booking-section">
        <button onClick={onBack}>← Back to Stations</button>

        <button onClick={handleBooking} disabled={bookingLoading}>
          {bookingLoading ? "Booking..." : "Book Now"}
        </button>
      </div>
    </div>
  )
}

export default StationDetails
