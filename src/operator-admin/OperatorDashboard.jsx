
import React, { useEffect, useState } from "react";
import "./OperatorDashboard.css";

import {
  getOperatorDashboard,
  getOperatorStations,
  getOperatorQueue,
   updateOperatorQueue,
} from "../api/operatorApi";

function Icon({ name, size = 20 }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };

  const icons = {
    dashboard: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
      </>
    ),
    queue: (
      <>
        <path d="M4 6h16M4 12h16M4 18h10" />
        <circle cx="18" cy="18" r="2" />
      </>
    ),
    station: (
      <>
        <path d="M3 21h18M5 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16" />
        <path d="M8 7h5M8 11h5M16 8h2a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-1" />
      </>
    ),
    fuel: (
      <>
        <path d="M5 21V4a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v17" />
        <path d="M3 21h14M8 7h4v5H8zM15 7h2l3 3v7a2 2 0 0 1-4 0v-4" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    pump: (
      <>
        <rect x="4" y="3" width="11" height="18" rx="2" />
        <path d="M7 7h5v4H7zM15 7h2l3 3v7a2 2 0 0 1-4 0v-4" />
        <path d="M2 21h15" />
      </>
    ),
    pin: (
      <>
        <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
    check: <path d="m5 12 4 4L19 6" />,
    info: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v5M12 8h.01" />
      </>
    ),
  };

  return <svg {...common}>{icons[name]}</svg>;
}

function OperatorDashboard({ onLogout }) {
  const [vehicleCount, setVehicleCount] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [activeTab, setActiveTab] = useState("home");
  const [operatorData, setOperatorData] = useState(null);
const [stationData, setStationData] = useState([]);
const [queueData, setQueueData] = useState([]);
const [loading, setLoading] = useState(true);
const [apiError, setApiError] = useState("");
useEffect(() => {
    const fetchOperatorData = async () => {
        const token = sessionStorage.getItem("token");

        if (!token) {
            setApiError("Login token not available. Please connect authentication.");
            setLoading(false);
            return;
        }

        try {
            const [dashboard, stations, queue] = await Promise.all([
                getOperatorDashboard(token),
                getOperatorStations(token),
                getOperatorQueue(token)
            ]);

            setOperatorData(dashboard.user);
            setStationData(stations.stations);
            setQueueData(queue.queue);
        } catch (error) {
            setApiError(error.message);
        } finally {
            setLoading(false);
        }
    };

    fetchOperatorData();
}, []);

  const handleSubmit = async () => {
  if (vehicleCount.trim() === "") {
    setError("Please enter the vehicle count.");
    setSuccess("");
    return;
  }

  const count = Number(vehicleCount);

  if (!Number.isInteger(count) || count < 0) {
    setError("Enter a valid non-negative whole number.");
    setSuccess("");
    return;
  }

  const token = sessionStorage.getItem("token");
  const stationId = stationData[0]?.id;

  if (!token) {
    setError("Please log in again. Authentication token not found.");
    setSuccess("");
    return;
  }

  if (!stationId) {
    setError("No assigned station found.");
    setSuccess("");
    return;
  }

  try {
    setError("");
    setSuccess("");

    const response = await updateOperatorQueue(
      stationId,
      count,
      token
    );

    const updatedQueue = await getOperatorQueue(token);
    setQueueData(updatedQueue.queue);

    setSuccess(response.message || "Queue updated successfully.");
    setVehicleCount("");
  } catch (error) {
    setError(error.message || "Failed to update vehicle count.");
  }
};

  const handleVehicleChange = (event) => {
    setVehicleCount(event.target.value);
    setError("");
    setSuccess("");
  };

  const mobileTab = (tab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="operator-dashboard" data-mobile-tab={activeTab}>
      <aside className="operator-sidebar">
        <div className="operator-brand">
          <div className="operator-brand-mark">
            <Icon name="fuel" size={25} />
          </div>
          <div>
            <h2>FuelFlow <span>AI</span></h2>
            <p>SMART FUEL NETWORK</p>
          </div>
        </div>

        <div className="operator-nav-label">WORKSPACE</div>

        <nav className="operator-nav">
          <a className="operator-nav-link active" href="#dashboard">
            <Icon name="dashboard" />
            <span>Dashboard</span>
          </a>
          <a className="operator-nav-link" href="#queue">
            <Icon name="queue" />
            <span>Queue Management</span>
          </a>
          <a className="operator-nav-link" href="#station">
            <Icon name="station" />
            <span>My Station</span>
          </a>
        </nav>

        <div className="operator-sidebar-spacer" />

        <div className="operator-sidebar-status">
          <div className="operator-status-icon">
            <Icon name="info" size={18} />
          </div>
          <div>
            <strong>Backend connection</strong>
            <span>Integration pending</span>
          </div>
        </div>

        <div className="operator-sidebar-footer">
          <span className="operator-footer-dot" />
          Operator workspace
        </div>
      </aside>

      <main className="operator-main" id="dashboard">
        <header className="operator-topbar">
          <div className="operator-breadcrumb">
            <span>Workspace</span>
            <span className="operator-breadcrumb-separator">/</span>
            <strong>Operator Dashboard</strong>
          </div>

          <div className="operator-mobile-title">
            {activeTab === "home" && "Operator Home"}
            {activeTab === "queue" && "Queue Management"}
            {activeTab === "station" && "My Station"}
          </div>

          <div className="operator-profile">
            <div className="operator-profile-avatar">OP</div>
            <div className="operator-profile-info">
              <strong>Operator</strong>
              <span>Station staff</span>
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
        </header>

        <div className="operator-content">
          <section className="operator-page-heading">
            <div>
              <div className="operator-eyebrow">OPERATOR WORKSPACE</div>
              <h1>Dashboard Overview</h1>
              <p>Monitor your station and manage the vehicle queue.</p>
            </div>
            <div className="operator-demo-badge">
              <span />
              Preview mode
            </div>
          </section>

          <section className="operator-cards">
            <article className="operator-card operator-card-queue">
              <div className="operator-card-top">
                <div className="operator-card-icon">
                  <Icon name="queue" size={21} />
                </div>
                <span className="operator-card-label">QUEUE</span>
              </div>
              <h3>Vehicles in Queue</h3>
              <div className="operator-card-value">
  {queueData.reduce(
    (total, item) => total + Number(item.vehicle_count || 0),
    0
  )}
</div>
              <p className={apiError ? "operator-api-error" : "operator-card-note"}>
  {loading
    ? "Loading queue data..."
    : apiError || "Total vehicles currently waiting"}
</p>
            </article>

            <article className="operator-card operator-card-wait">
              <div className="operator-card-top">
                <div className="operator-card-icon">
                  <Icon name="clock" size={21} />
                </div>
                <span className="operator-card-label">WAIT TIME</span>
              </div>
              <h3>Estimated Wait</h3>
              <div className="operator-card-value">
  {queueData.length > 0
    ? Math.max(...queueData.map(item => Number(item.estimated_wait_minutes || 0)))
    : "--"} <small>min</small>
</div>
              <p className="operator-card-note">
  {loading ? "Loading wait time..." : apiError || "Based on current queue data"}
</p>
            </article>

            <article className="operator-card operator-card-pumps">
              <div className="operator-card-top">
                <div className="operator-card-icon">
                  <Icon name="pump" size={21} />
                </div>
                <span className="operator-card-label">OPERATIONS</span>
              </div>
              <h3>Active Pumps</h3>
              <div className="operator-card-value">
  {stationData.length > 0
    ? stationData.reduce(
        (total, station) => total + Number(station.active_pumps || 0),
        0
      )
    : "--"}
</div>
              <p className="operator-card-note">
  {loading ? "Loading pump data..." : apiError || "Total active pumps across stations"}
</p>
            </article>

            <article className="operator-card operator-card-station">
              <div className="operator-card-top">
                <div className="operator-card-icon">
                  <Icon name="fuel" size={21} />
                </div>
                <span className="operator-card-label">ASSIGNMENT</span>
              </div>
              <h3>Assigned Station</h3>
              <div className="operator-card-value operator-card-value-text">
                {stationData.length > 0 ? stationData[0].name : "--"}
              </div>
              <p className="operator-card-note">
  {loading ? "Loading station..." : apiError || (stationData.length > 0
    ? stationData[0].address
    : "No station assigned")}
</p>
            </article>
          </section>

          <section className="operator-station" id="station">
            <div className="operator-section-heading">
              <div>
                <div className="operator-section-kicker">STATION INFORMATION</div>
                <h2>My Assigned Station</h2>
                <p>Details of the fuel station assigned to you.</p>
              </div>
              <span className="operator-connection-badge">
                <span />
                Not connected
              </span>
            </div>

            <div className="operator-station-body">
              <div className="operator-station-visual">
                <div className="operator-station-visual-glow" />
                <div className="operator-station-illustration">
                  <Icon name="fuel" size={54} />
                </div>
                <div className="operator-station-visual-caption">
                  <span>FUELFLOW NETWORK</span>
                  <strong>Station overview</strong>
                </div>

<svg
  className="operator-fuel-scene"
  viewBox="0 0 260 180"
  fill="none"
  xmlns="http://www.w3.org/2000/svg"
  aria-hidden="true"
>
  {/* Station canopy */}
  <path d="M15 52L105 20L195 52H15Z" fill="#DCECF7"/>
  <path d="M15 52H195" stroke="#8DB8D5" strokeWidth="4"/>
  <path d="M30 54V142M180 54V142" stroke="#DCECF7" strokeWidth="7"/>

  {/* Fuel dispenser */}
  <rect x="43" y="65" width="65" height="76" rx="7" fill="#FFFFFF"/>
  <rect x="52" y="75" width="47" height="25" rx="3" fill="#0B2239"/>
  <rect x="57" y="80" width="37" height="15" rx="2" fill="#0F766E"/>
  <path d="M58 111H94" stroke="#8DB8D5" strokeWidth="3"/>
  <path d="M108 82H120V112C120 122 132 122 132 112V95"
    stroke="#DCECF7" strokeWidth="4" strokeLinecap="round"/>
  <path d="M132 95L139 90" stroke="#DCECF7" strokeWidth="4"/>

  {/* Car */}
  <path d="M130 126L142 105C145 100 151 97 158 97H197C204 97 210 101 214 108L225 126V145H130V126Z"
    fill="#0F766E" stroke="#DCECF7" strokeWidth="2"/>
  <path d="M151 105H190L201 121H141L151 105Z" fill="#DCECF7"/>
  <circle cx="155" cy="145" r="11" fill="#0B2239" stroke="#FFFFFF" strokeWidth="3"/>
  <circle cx="204" cy="145" r="11" fill="#0B2239" stroke="#FFFFFF" strokeWidth="3"/>

  {/* Ground */}
  <path d="M12 159H245" stroke="#8DB8D5" strokeWidth="3" strokeLinecap="round"/>
  <path d="M20 168H75M95 168H125" stroke="#DCECF7" strokeWidth="2" strokeLinecap="round"/>
</svg>

              </div>

              <div className="operator-station-details">
                <div className="operator-detail-item">
                  <span className="operator-detail-icon">
                    <Icon name="station" size={18} />
                  </span>
                  <div>
                    <span>Station Name</span>
                    <strong>
  {stationData.length > 0 ? stationData[0].name : "--"}
</strong>
                  </div>
                </div>

                <div className="operator-detail-item">
                  <span className="operator-detail-icon">
                    <Icon name="pin" size={18} />
                  </span>
                  <div>
                    <span>Station Location</span>
                    <strong>
  {stationData.length > 0 ? stationData[0].address : "--"}
</strong>
                  </div>
                </div>

                <div className="operator-detail-item">
                  <span className="operator-detail-icon">
                    <Icon name="info" size={18} />
                  </span>
                  <div>
                    <span>Station ID</span>
                    <strong>
  {stationData.length > 0 ? stationData[0].id : "--"}
</strong>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="operator-queue-layout" id="queue">
            <div className="operator-queue">
              <div className="operator-section-heading">
                <div>
                  <div className="operator-section-kicker">QUEUE CONTROL</div>
                  <h2>Update Queue Information</h2>
                  <p>Enter the current number of vehicles waiting.</p>
                </div>
                <div className="operator-queue-heading-icon">
                  <Icon name="queue" size={22} />
                </div>
              </div>

              <div className="operator-queue-form">
                <label htmlFor="vehicleCount">Number of Vehicles</label>
                <div className="operator-input-wrapper">
                  <input
                    type="number"
                    id="vehicleCount"
                    min="0"
                    step="1"
                    placeholder="e.g. 12"
                    value={vehicleCount}
                    onChange={handleVehicleChange}
                    aria-describedby="vehicle-count-help"
                  />
                  <span className="operator-input-suffix">vehicles</span>
                </div>

                <p className="operator-input-help" id="vehicle-count-help">
                  Enter a whole number. Zero is allowed when the queue is empty.
                </p>

                <button
                  type="button"
                  className="operator-submit-button"
                  onClick={handleSubmit}
                >
                  Submit Queue Update
                  <Icon name="arrow" size={18} />
                </button>

                {error && (
                  <div className="operator-message operator-error" role="alert">
                    <Icon name="info" size={18} />
                    <span>{error}</span>
                  </div>
                )}

                {success && (
                  <div className="operator-message operator-success" role="status">
                    <Icon name="check" size={18} />
                    <span>{success}</span>
                  </div>
                )}
              </div>
            </div>

            <aside className="operator-queue-note">
              <div className="operator-queue-note-icon">
                <Icon name="info" size={21} />
              </div>
              <h3>Keep your queue updated</h3>
              <p>
                Accurate queue information helps the system provide better
                waiting-time estimates to customers.
              </p>
              <div className="operator-queue-note-divider" />
              <div className="operator-last-update">
                <span>Last updated</span>
                <strong>
  {queueData.length > 0 ? "Data received" : "--"}
</strong>
              </div>
              <div className="operator-queue-note-footer">
                <span className="operator-footer-dot" />
                Updates will be enabled after backend integration
              </div>
            </aside>
          </section>

          <footer className="operator-page-footer">
            <span>FuelFlow AI</span>
            <span>Operator Management Workspace</span>
          </footer>
        </div>
      </main>

      <nav className="operator-mobile-nav" aria-label="Mobile navigation">
        <button
          type="button"
          className={`operator-mobile-nav-link ${activeTab === "home" ? "active" : ""}`}
          aria-current={activeTab === "home" ? "page" : undefined}
          onClick={() => mobileTab("home")}
        >
          <Icon name="dashboard" size={21} />
          <span>Home</span>
        </button>

        <button
          type="button"
          className={`operator-mobile-nav-link ${activeTab === "queue" ? "active" : ""}`}
          aria-current={activeTab === "queue" ? "page" : undefined}
          onClick={() => mobileTab("queue")}
        >
          <Icon name="queue" size={21} />
          <span>Queue</span>
        </button>

        <button
          type="button"
          className={`operator-mobile-nav-link ${activeTab === "station" ? "active" : ""}`}
          aria-current={activeTab === "station" ? "page" : undefined}
          onClick={() => mobileTab("station")}
        >
          <Icon name="station" size={21} />
          <span>Station</span>
        </button>
      </nav>
    </div>
  );
}

export default OperatorDashboard;
