
import React, { useEffect, useState } from "react";
import "./AdminDashboard.css";

import {
  getAdminDashboard,
  getAdminUsers,
  getAdminStations,
  getAdminQueue,
  getAdminBookings,
} from "../api/adminApi";

function AdminDashboard({ onLogout }) {
  const [activeTab, setActiveTab] = useState("home");
  const [adminData, setAdminData] = useState(null);
const [usersData, setUsersData] = useState([]);
const [stationsData, setStationsData] = useState([]);
const [queueData, setQueueData] = useState([]);
const [bookingsData, setBookingsData] = useState([]);
const [loading, setLoading] = useState(true);
const [apiError, setApiError] = useState("");
const [backendStatus, setBackendStatus] = useState("Checking...");
const [databaseStatus, setDatabaseStatus] = useState("Checking...");
const systemStatus =
    backendStatus === "Connected" && databaseStatus === "Connected"
        ? "Operational"
        : "Attention required";
useEffect(() => {
    const fetchAdminData = async () => {
        const token = sessionStorage.getItem("token");

        if (!token) {
            setApiError("Login token not available. Please connect authentication.");
            setLoading(false);
            return;
        }

        try {
            const [dashboard, users, stations, queue, bookings] =
                await Promise.all([
                    getAdminDashboard(token),
                    getAdminUsers(token),
                    getAdminStations(token),
                    getAdminQueue(token),
                    getAdminBookings(token)
                ]);

            setAdminData(dashboard);
            setUsersData(users.users || []);
            setStationsData(stations.stations || []);
            setQueueData(queue.queue || []);
            setBookingsData(bookings.bookings || []);
        } catch (error) {
            setApiError(error.message);
        } finally {
            setLoading(false);
        }
    };

    fetchAdminData();
}, []);
useEffect(() => {
    const checkBackend = async () => {
        try {
            const response = await fetch("http://localhost:5000/api/health");
            const data = await response.json();

            setBackendStatus(
                response.ok && data.success ? "Connected" : "Not connected"
            );
        } catch (error) {
            setBackendStatus("Not connected");
        }
    };

    checkBackend();
}, []);
useEffect(() => {
    const checkDatabase = async () => {
        try {
            const response = await fetch("http://localhost:5000/api/db-test");
            const data = await response.json();

            setDatabaseStatus(
                response.ok && data.success ? "Connected" : "Not connected"
            );
        } catch (error) {
            setDatabaseStatus("Not connected");
        }
    };

    checkDatabase();
}, []);
  const mobileTab = (tab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div
      className="admin-dashboard"
      data-mobile-tab={activeTab}
    >
      {/* Desktop Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div className="admin-brand-icon">F</div>
          <div>
            <h2>FuelFlow AI</h2>
            <span>ADMIN PANEL</span>
          </div>
        </div>

        <p className="admin-nav-label">WORKSPACE</p>

        <nav className="admin-sidebar-nav">
          <a
            href="#admin-dashboard"
            onClick={() => mobileTab("home")}
          >
            <span className="admin-nav-icon">⌂</span>
            Dashboard
          </a>

          <a
            href="#stations"
            onClick={() => mobileTab("stations")}
          >
            <span className="admin-nav-icon">▦</span>
            Stations
          </a>

          <a
            href="#system"
            onClick={() => mobileTab("system")}
          >
            <span className="admin-nav-icon">◈</span>
            System Overview
          </a>
        </nav>

        <div className="admin-sidebar-footer">
          <div className="admin-sidebar-footer-icon">✦</div>
          <div>
            <strong>FuelFlow AI</strong>
            <span>Network management</span>
          </div>
        </div>
      </aside>

      {/* Main Dashboard */}
      <main className="admin-main" id="admin-dashboard">

        {/* Header */}
        <header className="admin-header">
          <div className="admin-header-content">
            <div>
              <p className="admin-header-label">
                FUELFLOW AI <span>/</span> ADMIN
              </p>

              <h1>Admin Dashboard</h1>

              <p className="admin-header-description">
                Welcome, Admin! Manage your station network.
              </p>
            </div>

            <svg
              className="admin-header-illustration"
              viewBox="0 0 220 140"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path d="M12 119H208" stroke="#8DB8D5" strokeWidth="3" strokeLinecap="round"/>
              <path d="M35 112V48L79 24L123 48V112" fill="#DCECF7" stroke="#8DB8D5" strokeWidth="2"/>
              <path d="M29 49H129" stroke="#8DB8D5" strokeWidth="5" strokeLinecap="round"/>
              <path d="M48 54H109V112H48V54Z" fill="#FFFFFF"/>
              <path d="M62 69H95V91H62V69Z" fill="#0F766E"/>
              <path d="M67 75H90" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round"/>
              <path d="M67 82H83" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round"/>
              <path d="M123 62H143V101H123" stroke="#DCECF7" strokeWidth="5" strokeLinecap="round"/>
              <path d="M143 101C153 101 153 113 143 113H136" stroke="#8DB8D5" strokeWidth="3" strokeLinecap="round"/>
              <rect x="151" y="83" width="54" height="27" rx="8" fill="#0F766E"/>
              <path d="M160 83L168 72H190L199 83" fill="#DCECF7" stroke="#8DB8D5" strokeWidth="2"/>
              <circle cx="164" cy="111" r="6" fill="#153650"/>
              <circle cx="192" cy="111" r="6" fill="#153650"/>
              <path d="M25 119V112M117 119V112" stroke="#8DB8D5" strokeWidth="3"/>
            </svg>

            <div className="admin-profile">
              <div className="admin-profile-avatar">A</div>
              <div className="admin-profile-info">
                <strong>Administrator</strong>
                <span>Admin account</span>
              </div>
              <button
  type="button"
  onClick={onLogout}
  style={{
    marginLeft: "16px",
    padding: "9px 14px",
    borderRadius: "8px",
    border: "1px solid #d1d5db",
    background: "white",
    cursor: "pointer",
    fontWeight: "600"
  }}
>
  Logout
</button>
            </div>
          </div>
        </header>

        <div className="admin-content">
          {loading && (
  <p className="admin-api-message">Loading dashboard data...</p>
)}

{apiError && (
  <p className="admin-api-message" role="alert">
    {apiError}
  </p>
)}

          {/* Home / Overview */}
          <section className="admin-overview">
            <div className="admin-section-heading">
              <div>
                <span className="admin-section-eyebrow">
                  NETWORK SUMMARY
                </span>
                <h2>Overview</h2>
                <p>
                  Here's what's happening across your network.
                </p>
              </div>

              <div className="admin-live-label">
                <span className="admin-status-dot" />
                Dashboard
              </div>
            </div>

            <section className="admin-cards">

              <div className="admin-card admin-card-stations">
                <div className="admin-card-top">
                  <div className="admin-card-icon">
                    ▦
                  </div>
                  <span className="admin-card-category">
                    NETWORK
                  </span>
                </div>

                <h3>Registered Stations</h3>
                <p>{adminData?.total_stations ?? "--"}</p>
                <span className="admin-card-description">
                  Across the network
                </span>
              </div>

              <div className="admin-card admin-card-queue">
                <div className="admin-card-top">
                  <div className="admin-card-icon">
                    ⇄
                  </div>
                  <span className="admin-card-category">
                    QUEUE
                  </span>
                </div>

                <h3>Vehicles in Queue</h3>
                <p>
  {queueData.length > 0
    ? queueData.reduce((total, item) => total + Number(item.vehicle_count || 0), 0)
    : "--"}
</p>
                <span className="admin-card-description">
                  Current waiting vehicles
                </span>
              </div>

              <div className="admin-card admin-card-pumps">
                <div className="admin-card-top">
                  <div className="admin-card-icon">
                    ⛽
                  </div>
                  <span className="admin-card-category">
                    OPERATIONS
                  </span>
                </div>

                <h3>Active Pumps</h3>
                <p>
  {stationsData.length > 0
    ? stationsData.reduce((total, station) => total + Number(station.active_pumps || 0), 0)
    : "--"}
</p>
                <span className="admin-card-description">
                  Currently operational
                </span>
              </div>

            </section>
          </section>

          {/* Station Management */}
          <section
            className="admin-stations"
            id="stations"
          >
            <div className="admin-section-heading">
              <div>
                <span className="admin-section-eyebrow">
                  STATION NETWORK
                </span>
                <h2>Station Management</h2>
                <p>
                  Manage and monitor registered fuel stations.
                </p>
              </div>

              <div className="admin-section-icon">
                ▦
              </div>
            </div>

            <div className="admin-table-heading">
              <div>
                <h3>Registered Stations</h3>
                <p>Station information and current status</p>
              </div>

              <span className="admin-table-count">
                Station list
              </span>
            </div>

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
  {stationsData.length > 0 ? (
    stationsData.map((station) => (
      <tr key={station.id}>
        <td>
          <span className="admin-station-id">
            {station.id}
          </span>
        </td>

        <td>{station.name}</td>

        <td>{station.address || "Not available"}</td>

        <td>
          <span className="admin-table-status">
            <span />
            {Number(station.active_pumps) > 0
              ? "Active"
              : "Inactive"}
          </span>
        </td>

        <td>
          <span className="admin-table-action">
            {station.active_pumps ?? 0}/{station.total_pumps ?? 0} Pumps
          </span>
        </td>
      </tr>
    ))
  ) : (
    <tr>
      <td colSpan="5">No station data available</td>
    </tr>
  )}
</tbody>
              </table>
            </div>

            <div className="admin-table-footer">
              <span>Station information will appear here.</span>
              <span className="admin-table-footer-icon">↗</span>
            </div>
          </section>

          {/* System Overview */}
          <section
            className="admin-system"
            id="system"
          >
            <div className="admin-section-heading">
              <div>
                <span className="admin-section-eyebrow">
                  PLATFORM HEALTH
                </span>
                <h2>System Overview</h2>
                <p>
                  Monitor the health of your platform.
                </p>
              </div>

              <div className="admin-section-icon">
                ◈
              </div>
            </div>

            <div className="system-details">

              <div className="system-item">
                <div className="system-item-heading">
                  <div className="system-item-icon">⌁</div>
                  <span className="system-item-label">
                    CONNECTION
                  </span>
                </div>

                <h3>Backend Connection</h3>
                <p>
                  <span className="system-status-dot" />
                  {backendStatus}
                </p>
              </div>

              <div className="system-item">
                <div className="system-item-heading">
                  <div className="system-item-icon">▤</div>
                  <span className="system-item-label">
                    STORAGE
                  </span>
                </div>

                <h3>Database Status</h3>
                <p>
                  <span className="system-status-dot" />
                   {databaseStatus}
                </p>
              </div>

              <div className="system-item">
                <div className="system-item-heading">
                  <div className="system-item-icon">◈</div>
                  <span className="system-item-label">
                    PLATFORM
                  </span>
                </div>

                <h3>System Status</h3>
                <p>
                  <span className="system-status-dot" />
                  {systemStatus}
                </p>
              </div>

            </div>
          </section>

        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="admin-mobile-nav">

        <button
          className={activeTab === "home" ? "active" : ""}
          onClick={() => mobileTab("home")}
        >
          <span className="admin-mobile-nav-icon">⌂</span>
          Home
        </button>

        <button
          className={activeTab === "stations" ? "active" : ""}
          onClick={() => mobileTab("stations")}
        >
          <span className="admin-mobile-nav-icon">▦</span>
          Stations
        </button>

        <button
          className={activeTab === "system" ? "active" : ""}
          onClick={() => mobileTab("system")}
        >
          <span className="admin-mobile-nav-icon">◈</span>
          System
        </button>

      </nav>
    </div>
  );
}

export default AdminDashboard;
