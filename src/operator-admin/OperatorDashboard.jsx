
import React, { useState } from "react";
import "./OperatorDashboard.css";

function OperatorDashboard() {
    const [vehicleCount, setVehicleCount] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const handleSubmit = () => {
    if (vehicleCount.trim() === "") {
    setError("Please enter the vehicle count.");
    return;
    }

    const count = Number(vehicleCount);

    if (!Number.isInteger(count) || count < 0) {
    setError("Please enter a valid non-negative whole number.");
    return;
    }

  setError("");
  setSuccess("Vehicle count is valid. Ready for submission.");
};
  return (
    <div className="operator-dashboard">

      {/* Sidebar */}
      <aside className="operator-sidebar">
        <h2>FuelFlow AI</h2>
        <p>OPERATOR PANEL</p>

        <nav>
          <a href="#dashboard">Dashboard</a>
          <a href="#queue">Queue Management</a>
          <a href="#station">My Station</a>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="operator-main" id="dashboard">

        <header className="operator-header">
          <h1>Dashboard Overview</h1>
          <p>Welcome, Operator!</p>
        </header>

        {/* Dashboard Cards */}
        <section className="operator-cards">

          <div className="operator-card">
            <h3>Vehicles in Queue</h3>
            <p>--</p>
          </div>

          <div className="operator-card">
            <h3>Estimated Wait</h3>
            <p>--</p>
          </div>

          <div className="operator-card">
            <h3>Active Pumps</h3>
            <p>--</p>
          </div>

          <div className="operator-card">
            <h3>Assigned Station</h3>
            <p>Not connected</p>
          </div>

        </section>
        <section className="operator-station" id="station">
  <h2>My Assigned Station</h2>

  <div className="station-details">
    <div>
      <h3>Station Name</h3>
      <p>Not connected</p>
    </div>

    <div>
      <h3>Station Location</h3>
      <p>Not connected</p>
    </div>

    <div>
      <h3>Station ID</h3>
      <p>Not connected</p>
    </div>
  </div>
</section>
        {/* Queue Update Section */}
        <section className="operator-queue" id="queue">
          <h2>Update Queue Information</h2>
          <p className="last-queue-update">
  Last Updated: Not available
</p>

          <label htmlFor="vehicleCount">
            Number of Vehicles
          </label>

          <input type="number" id="vehicleCount" placeholder="Enter vehicle count"
          value={vehicleCount} onChange={(event) => {
          setVehicleCount(event.target.value);
        setError("");
        setSuccess("");
  }}
/>

          <button type="button" onClick={handleSubmit}>
  Submit Queue Update
</button>
        {error && (
  <p className="operator-error">
    {error}
  </p>
)}

{success && (
  <p className="operator-success">
    {success}
  </p>
)}
        </section>

      </main>
    </div>
  );
}

export default OperatorDashboard;
