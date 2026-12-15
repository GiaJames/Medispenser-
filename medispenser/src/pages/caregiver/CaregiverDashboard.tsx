import {
  useEffect,
  useState,
} from "react";

import {
  useNavigate,
} from "react-router-dom";

import { API_URL } from "../../config";

import "./CaregiverDashboard.css";

type Medication = {
  id: number;
  name: string;
  dosageAmount: number;
  dosageUnit: string;
  scheduledTime: string;
  countRemaining: number;
};

type DashboardData = {
  caregiver: {
    id: number;
    name: string;
    email: string;
  };

  patient: {
    id: number;
    name: string;
    email: string;
    relationship?: string;
  } | null;

  medications: Medication[];

  notifications: {
    missedDoseAlerts: boolean;
    dispenseAlerts: boolean;
    refillAlerts: boolean;
  } | null;
};

function CaregiverDashboard() {
  const navigate = useNavigate();

  const [
    dashboard,
    setDashboard,
  ] = useState<DashboardData | null>(
    null
  );

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    error,
    setError,
  ] = useState("");

  const [showConnectForm, setShowConnectForm] =
    useState(false);
  const [patientEmail, setPatientEmail] =
    useState("");
  const [patientPassword, setPatientPassword] =
    useState("");
  const [relationship, setRelationship] =
    useState("");
  const [connecting, setConnecting] =
    useState(false);

  const loadDashboard = async () => {
    const token =
      localStorage.getItem("token");

    if (!token) {
      navigate("/");
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/caregiver/dashboard`,
        {
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

      const data =
        await response.json();

      if (!response.ok) {
        setError(
          data.message ||
            "Could not load caregiver dashboard."
        );
        return;
      }

      setDashboard(data);
    } catch {
      setError(
        "Could not connect to the server."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, [navigate]);

  const connectPatient = async () => {
    setError("");
    setConnecting(true);

    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/");
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/caregiver/patients/connect`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            patientEmail,
            patientPassword,
            relationship,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(
          data.message ||
            "Could not connect the patient."
        );
        return;
      }

      setShowConnectForm(false);
      setPatientEmail("");
      setPatientPassword("");
      setRelationship("");
      await loadDashboard();
    } catch {
      setError("Could not connect to the server.");
    } finally {
      setConnecting(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");

    navigate("/");
  };

  const formatTime = (
    time: string
  ) => {
    if (!time) {
      return "No time set";
    }

    const parts = time.split(":");

    const hour =
      Number(parts[0]);

    const minute =
      parts[1] ?? "00";

    const period =
      hour >= 12 ? "PM" : "AM";

    return `${
      hour % 12 || 12
    }:${minute} ${period}`;
  };

  if (loading) {
    return (
      <div className="caregiver-dashboard">
        <main className="caregiver-main">
          <p>
            Loading caregiver dashboard...
          </p>
        </main>
      </div>
    );
  }

  return (
    <div className="caregiver-dashboard">

      <header className="caregiver-header">

        <button
          type="button"
          className="caregiver-brand"
          aria-label="Go to caregiver dashboard"
          onClick={() => navigate("/caregiver/dashboard")}
        >
          <div className="caregiver-logo">
            💊
          </div>

          <div>
            <h1>MeDispenser</h1>
            <p>Caregiver Portal</p>
          </div>
        </button>

        <nav className="caregiver-nav">
          <button className="active">
          Dashboard
          </button>

          <button
          onClick={() =>
               navigate("/caregiver/medications")
          }
          >
          Medications
          </button>

          <button
          onClick={() =>
               navigate("/caregiver/alerts")
          }
          >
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

        <button
          className="caregiver-logout"
          onClick={logout}
        >
          Log Out
        </button>

      </header>


      <main className="caregiver-main">

        {error && (
          <div className="caregiver-error">
            {error}
          </div>
        )}


        <section className="caregiver-welcome">

          <div>

            <p className="caregiver-label">
              CAREGIVER DASHBOARD
            </p>

            <h2>
              Welcome
              {dashboard?.caregiver?.name
                ? `, ${dashboard.caregiver.name.split(" ")[0]}`
                : ""}
            </h2>

            <p>
              Monitor your patient's medications
              and recent activity.
            </p>

          </div>

          <button
            className="primary-caregiver-button"
            onClick={() =>
              setShowConnectForm(true)
            }
          >
            + Connect Patient
          </button>

        </section>

        {showConnectForm && (
          <section className="caregiver-settings-section connect-patient-section">
            <h3>Connect a Patient</h3>
            <p>
              Enter the patient's account email and password
              to verify and connect their account.
            </p>

            <div className="caregiver-settings-grid">
              <div>
                <label>Patient Email</label>
                <input
                  type="email"
                  value={patientEmail}
                  placeholder="patient@example.com"
                  onChange={(event) =>
                    setPatientEmail(event.target.value)
                  }
                />
              </div>

              <div>
                <label>Patient Password</label>
                <input
                  type="password"
                  value={patientPassword}
                  placeholder="Enter patient password"
                  onChange={(event) =>
                    setPatientPassword(event.target.value)
                  }
                />
              </div>

              <div className="full-width">
                <label>Relationship</label>
                <select
                  value={relationship}
                  onChange={(event) =>
                    setRelationship(event.target.value)
                  }
                >
                  <option value="">Select relationship</option>
                  <option value="Parent">Parent</option>
                  <option value="Child">Child</option>
                  <option value="Spouse">Spouse</option>
                  <option value="Sibling">Sibling</option>
                  <option value="Friend">Friend</option>
                  <option value="Professional Caregiver">
                    Professional Caregiver
                  </option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="caregiver-card-actions">
              <button
                type="button"
                className="caregiver-delete-button"
                onClick={() =>
                  setShowConnectForm(false)
                }
              >
                Cancel
              </button>
              <button
                type="button"
                className="caregiver-edit-button"
                disabled={connecting}
                onClick={connectPatient}
              >
                {connecting
                  ? "Connecting..."
                  : "Connect Patient"}
              </button>
            </div>
          </section>
        )}


        <section className="patient-overview-card">

          <div>

            <p className="caregiver-label">
              CONNECTED PATIENT
            </p>

            <h3>
              {dashboard?.patient?.name ??
                "No Patient Connected"}
            </h3>

            {dashboard?.patient ? (
              <p className="patient-status">
                <span className="status-dot" />
                Connected
              </p>
            ) : (
              <p className="patient-status">
                No patient connected
              </p>
            )}

          </div>


          <div className="patient-overview-stats">

            <div>
              <strong>
                {dashboard?.medications.length ??
                  0}
              </strong>

              <span>
                Medications
              </span>
            </div>


            <div>
              <strong>0</strong>

              <span>
                Missed Today
              </span>
            </div>


            <div>
              <strong>0</strong>

              <span>
                Dispensed Today
              </span>
            </div>

          </div>

        </section>


        <div className="caregiver-dashboard-grid">

          <section className="caregiver-panel">

            <div className="panel-heading">

              <div>

                <p className="caregiver-label">
                  TODAY
                </p>

                <h3>
                  Medication Status
                </h3>

              </div>

              <button className="text-button">
                Manage Medications
              </button>

            </div>


            {dashboard?.medications.length ? (

              <div className="medication-status-list">

                {dashboard.medications.map(
                  (medication) => (

                    <div
                      key={medication.id}
                      className="caregiver-medication-row"
                    >

                      <div className="medication-info">

                        <div className="medication-status-icon scheduled">
                          •
                        </div>

                        <div>

                          <h4>
                            {medication.name}
                          </h4>

                          <p>
                            {
                              medication.dosageAmount
                            }{" "}
                            {
                              medication.dosageUnit
                            }{" "}
                            •{" "}
                            {formatTime(
                              medication.scheduledTime
                            )}
                          </p>

                        </div>

                      </div>


                      {medication.countRemaining <= 0 ? (
                        <span className="status-badge out-stock">
                          Out
                        </span>
                      ) : medication.countRemaining <= 5 ? (
                        <span className="status-badge running-low">
                          Running low
                        </span>
                      ) : (
                        <span className="status-badge scheduled">
                          Scheduled
                        </span>
                      )}

                    </div>

                  )
                )}

              </div>

            ) : (

              <p>
                No medications found for
                this patient.
              </p>

            )}

          </section>


          <section className="caregiver-panel">

            <div className="panel-heading">

              <div>

                <p className="caregiver-label">
                  ACTIVITY
                </p>

                <h3>
                  Recent Alerts
                </h3>

              </div>

            </div>


            <div className="alerts-list">

              <div className="alert-row success">

                <div className="alert-icon">
                  ✓
                </div>

                <div>

                  <p>
                    No medication alerts yet.
                  </p>

                  <span>
                    Activity will appear here
                    when doses are dispensed
                    or missed.
                  </span>

                </div>

              </div>

            </div>

          </section>

        </div>


        <section className="caregiver-panel demo-panel">

          <div>

            <p className="caregiver-label">
              DISPENSER DEMO
            </p>

            <h3>
              Simulate Medication Activity
            </h3>

            <p>
              These buttons will eventually
              be triggered by the physical
               device.
            </p>

          </div>


          <div className="demo-buttons">

            <button className="dispense-button">
              💊 Simulate Dispense
            </button>

            <button className="missed-button">
              ⚠ Simulate Missed Dose
            </button>

          </div>

        </section>

      </main>

    </div>
  );
}

export default CaregiverDashboard;