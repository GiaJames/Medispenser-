import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./CaregiverDashboard.css";
import { API_URL } from "../../config";

type Notification = {
  id: number;
  type: "DOSE_TAKEN" | "DOSE_MISSED" | "REFILL";
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
};

function CaregiverAlerts() {
  const navigate = useNavigate();
  const [notifications, setNotifications] =
    useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadNotifications = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        navigate("/");
        return;
      }

      try {
        const response = await fetch(
          `${API_URL}/caregiver/notifications`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );
        const data = await response.json();

        if (!response.ok) {
          setError(data.message || "Could not load alerts.");
          return;
        }

        setNotifications(data);
      } catch {
        setError("Could not connect to the server.");
      } finally {
        setLoading(false);
      }
    };

    loadNotifications();
  }, [navigate]);

  const formatTime = (value: string) =>
    new Date(value).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });

  return (
    <div className="caregiver-dashboard">
      <header className="caregiver-header">
        <button
          type="button"
          className="caregiver-brand"
          aria-label="Go to caregiver dashboard"
          onClick={() => navigate("/caregiver/dashboard")}
        >
          <div className="caregiver-logo">💊</div>

          <div>
            <h1>MeDispenser</h1>
            <p>Caregiver Portal</p>
          </div>
        </button>

        <nav className="caregiver-nav">
          <button
            onClick={() =>
              navigate("/caregiver/dashboard")
            }
          >
            Dashboard
          </button>

          <button
            onClick={() =>
              navigate("/caregiver/medications")
            }
          >
            Medications
          </button>

          <button className="active">
            Alerts
          </button>

          <button
            onClick={() =>
              navigate("/caregiver/settings")
            }
          >
            Settings
          </button>
        </nav>
      </header>

      <main className="caregiver-main">
        <section className="caregiver-panel">
          <div className="panel-heading">
          <div>
               <p className="caregiver-label">
               RECENT ACTIVITY
               </p>

               <h3>Medication Alerts</h3>
          </div>
          </div>


          {error && (
            <div className="caregiver-error">
              {error}
            </div>
          )}

          {loading ? (
            <p>Loading alerts...</p>
          ) : notifications.length === 0 ? (
            <div className="alert-empty-state">
              <h3>No medication alerts</h3>
              <p>New dose notifications will appear here.</p>
            </div>
          ) : (
            <div className="caregiver-alert-list">
              {notifications.map((notification) => {
                const className =
                  notification.type === "DOSE_MISSED"
                    ? "missed"
                    : notification.type === "REFILL"
                      ? "refill"
                      : "dispensed";
                const symbol =
                  notification.type === "DOSE_MISSED"
                    ? "!"
                    : notification.type === "REFILL"
                      ? "↓"
                      : "✓";

                return (
                  <div
                    className={`caregiver-alert-card ${className}`}
                    key={notification.id}
                  >
                    <div className="caregiver-alert-symbol">
                      {symbol}
                    </div>
                    <div className="caregiver-alert-content">
                      <h4>{notification.title}</h4>
                      <p>{notification.message}</p>
                      <span>{formatTime(notification.createdAt)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          </section>
      </main>
    </div>
  );
}

export default CaregiverAlerts;