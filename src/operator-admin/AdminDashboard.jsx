import React from "react";
import "./AdminDashboard.css";

function AdminDashboard() {
  return (
    <div className="admin-dashboard">
      <aside className="admin-sidebar">
        <h2>FuelFlow AI</h2>
        <p>ADMIN PANEL</p>

        <nav>
          <a href="#admin-dashboard">Dashboard</a>
          <a href="#stations">Stations</a>
          <a href="#system">System Overview</a>
        </nav>
      </aside>

      <main className="admin-main" id="admin-dashboard">
        <header className="admin-header">
          <h1>Admin Dashboard</h1>
          <p>Welcome, Admin!</p>
        </header>

        <section className="admin-cards">
          <div className="admin-card">
            <h3>Registered Stations</h3>
            <p>--</p>
          </div>

          <div className="admin-card">
            <h3>Vehicles in Queue</h3>
            <p>--</p>
          </div>

          <div className="admin-card">
            <h3>Active Pumps</h3>
            <p>--</p>
          </div>
        </section>

        <section className="admin-stations" id="stations">
  <h2>Station Management</h2>
  <p>Manage and monitor registered fuel stations.</p>

  <div className="admin-station-table">
    <table>
      <thead>
        <tr>
          <th>Station ID</th>
          <th>Station Name</th>
          <th>Location</th>
          <th>Status</th>
          <th>Action</th>
        </tr>
      </thead>

      <tbody>
        <tr>
          <td>--</td>
          <td>Not available</td>
          <td>Not available</td>
          <td>Not connected</td>
          <td>--</td>
        </tr>
      </tbody>
    </table>
  </div>
</section>
<section className="admin-system" id="system">
  <h2>System Overview</h2>

  <div className="system-details">
    <div className="system-item">
      <h3>Backend Connection</h3>
      <p>Not connected</p>
    </div>

    <div className="system-item">
      <h3>Database Status</h3>
      <p>Not connected</p>
    </div>

    <div className="system-item">
      <h3>System Status</h3>
      <p>Not available</p>
    </div>
  </div>
</section>
      </main>
    </div>
  );
}

export default AdminDashboard;