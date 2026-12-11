import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./PatientHome.css";
import { API_URL } from "../../config";
type Medication = {
  id: number;
  name: string;
  dosageAmount: number;
  dosageUnit: string;
  scheduledTime: string;
  countRemaining: number;
};

type PatientSetupData = {
  patient: {
    id?: number;
    name: string;
    email: string;
    phone: string;
    setupComplete: boolean;
  };

  caregiver: {
    name: string;
    phone: string;
    relationship: string;
  } | null;

  emergencyContact: {
    name: string;
    phone: string;
  };

  medications: Medication[];

  reminders: {
    alertSound: string;
    volume: string;
    voiceReminders: boolean;
  };
};

function PatientHome() {
  const navigate = useNavigate();

  const [setupData, setSetupData] =
    useState<PatientSetupData | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/");
        return;
      }

      try {
        const response = await fetch(`${API_URL}/patient/dashboard`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.status === 401) {
          localStorage.removeItem("token");

          navigate("/");

          return;
        }

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Could not load dashboard."
          );
        }

        if (!data.patient?.setupComplete) {
          navigate("/setup/patient");
          return;
        }

        setSetupData(data);
      } catch {
        setError("Could not load your dashboard.");
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [navigate]);

  if (loading) {
    return (
      <div className="patient-home-page">
        <div className="loading-dashboard">
          Loading your dashboard...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="patient-home-page">
        <div className="loading-dashboard">
          {error}
        </div>
      </div>
    );
  }

  if (!setupData) {
    return null;
  }

  const medications =
    setupData.medications || [];

  const patientName =
    setupData.patient.name || "Patient";

  const firstName =
    patientName.split(" ")[0];

  const sortedMedications = [
    ...medications,
  ].sort((a, b) =>
    a.scheduledTime.localeCompare(
      b.scheduledTime
    )
  );

  const nextMedication =
    sortedMedications[0];

  const formatTime = (
    time: string
  ) => {
    if (!time) {
      return "";
    }

    const [hourString, minute] =
      time.split(":");

    const hour =
      Number(hourString);

    const period =
      hour >= 12 ? "PM" : "AM";

    const displayHour =
      hour % 12 || 12;

    return `${displayHour}:${minute} ${period}`;
  };

  const handleLogout = () => {
    localStorage.removeItem("token");

    // Clean up any leftover data
    // from the older localStorage version
    localStorage.removeItem(
      "medispenserPatientSetup"
    );

    navigate("/");
  };

  return (
    <div className="patient-home-page">

      {/* =========================
          TOP NAVIGATION
          ========================= */}

      <header className="patient-home-nav">
        <div className="patient-home-brand">
          <div className="patient-home-logo">
            💊
          </div>

          <div>
            <h1>MediSpenser</h1>
            <p>Patient Portal</p>
          </div>
        </div>

        <nav className="patient-home-links">
          <button className="home-nav-link active">
            Dashboard
          </button>

          <button
            className="home-nav-link"
            onClick={() =>
              navigate("/patient/medications")
            }
          >
            Medications
          </button>

          <button
            className="home-nav-link"
            onClick={() =>
              navigate("/patient/reminders")
            }
          >
            Reminders
          </button>

          <button className="home-nav-link"
          onClick={() =>
              navigate("/patient/settings")
            }>
            
            Settings
          </button>
        </nav>

        <button
          className="logout-button"
          onClick={handleLogout}
        >
          Log Out
        </button>
      </header>


      {/* =========================
          MAIN CONTENT
          ========================= */}

      <main className="patient-home-main">

        {/* HEADING */}

        <section className="patient-dashboard-heading">
          <div>
            <p className="patient-dashboard-label">
              PATIENT DASHBOARD
            </p>

            <h2>
              Welcome, {firstName}
            </h2>

            <p>
              Here's your medication schedule.
            </p>
          </div>
        </section>


        {/* =========================
            SUMMARY
            ========================= */}

        <section className="patient-summary-grid">

          {/* NEXT MEDICATION */}

          <div className="patient-summary-card">
            <p className="summary-kicker">
              NEXT MEDICATION
            </p>

            {nextMedication ? (
              <>
                <h3>
                  {formatTime(
                    nextMedication.scheduledTime
                  )}
                </h3>

                <strong>
                  {nextMedication.name}
                </strong>

                <p>
                  {nextMedication.dosageAmount}{" "}
                  {nextMedication.dosageUnit}
                </p>
              </>
            ) : (
              <>
                <h3>No medications</h3>

                <p>
                  Add a medication to begin tracking.
                </p>
              </>
            )}
          </div>


          {/* ACTIVE MEDICATION COUNT */}

          <div className="patient-summary-card">
            <p className="summary-kicker">
              ACTIVE MEDICATIONS
            </p>

            <h3>
              {medications.length}
            </h3>

            <p>
              {medications.length === 1
                ? "Medication being tracked"
                : "Medications being tracked"}
            </p>
          </div>


          {/* CARE SUPPORT */}

          <div className="patient-summary-card">
            <p className="summary-kicker">
              CARE SUPPORT
            </p>

            {setupData.caregiver ? (
              <>
                <h3>
                  Connected
                </h3>

                <strong>
                  {setupData.caregiver.name}
                </strong>

                <p>
                  {
                    setupData.caregiver
                      .relationship
                  }
                </p>
              </>
            ) : (
              <>
                <h3>
                  Independent
                </h3>

                <p>
                  No caregiver connected.
                </p>
              </>
            )}
          </div>

        </section>


        {/* =========================
            MAIN DASHBOARD GRID
            ========================= */}

        <section className="patient-dashboard-grid">

          {/* MEDICATION SCHEDULE */}

          <div className="patient-panel medication-panel">

            <div className="patient-panel-header">
              <div>
                <h3>
                  Medication Schedule
                </h3>

                <p>
                  Your current medication routine
                </p>
              </div>

              <button
              className="patient-text-button"
              onClick={() =>
                navigate("/patient/medications")
              }
            >
              View All
            </button>
            </div>


            {sortedMedications.length > 0 ? (
              <div className="medication-schedule-list">

                {sortedMedications.map(
                  (medication, index) => (
                    <div
                      className={`medication-row ${
                        index === 0
                          ? "next-medication"
                          : ""
                      }`}
                      key={medication.id}
                    >

                      <div className="medication-time">
                        {formatTime(
                          medication.scheduledTime
                        )}
                      </div>


                      <div className="medication-info">
                        <strong>
                          {medication.name}
                        </strong>

                        <p>
                          {
                            medication.dosageAmount
                          }{" "}
                          {
                            medication.dosageUnit
                          }
                        </p>
                      </div>


                      <div className="medication-remaining">
                        <strong>
                          {
                            medication.countRemaining
                          }
                        </strong>

                        <span>
                          remaining
                        </span>
                      </div>


                      {index === 0 && (
                        <span className="next-badge">
                          Next
                        </span>
                      )}

                    </div>
                  )
                )}

              </div>
            ) : (
              <div className="empty-dashboard-state">

                <p>
                  You don't have any medications
                  added yet.
                </p>

                <button
                  onClick={() =>
                    navigate("/patient/medications")
                  }
                >
                  Add Medication
                </button>

              </div>
            )}

          </div>


          {/* =========================
              RIGHT SIDE
              ========================= */}

          <div className="patient-side-column">

            {/* REMINDERS */}

            <div className="patient-panel">

              <div className="patient-panel-header">
                <div>
                  <h3>
                    Reminder Settings
                  </h3>

                  <p>
                    Your medication alerts
                  </p>
                </div>
              </div>


              <div className="reminder-details">

                <div className="setting-row">
                  <span>
                    Voice reminders
                  </span>

                  <strong>
                    {
                      setupData.reminders
                        .voiceReminders
                        ? "Enabled"
                        : "Disabled"
                    }
                  </strong>
                </div>


                <div className="setting-row">
                  <span>
                    Alert sound
                  </span>

                  <strong>
                    {
                      setupData.reminders
                        .alertSound
                    }
                  </strong>
                </div>


                <div className="setting-row">
                  <span>
                    Volume
                  </span>

                  <strong>
                    {
                      setupData.reminders
                        .volume
                    }
                  </strong>
                </div>

              </div>


              {setupData.reminders
                .voiceReminders && (

                <div className="voice-reminder-preview">

                  <div className="voice-reminder-icon">
                    🔊
                  </div>

                  <div>
                    <strong>
                      Medication Reminder
                    </strong>

                    <p>
                      “Hi {firstName}, it's time to
                      take your medication.”
                    </p>
                  </div>

                </div>
              )}

            </div>


            {/* CAREGIVER */}

            <div className="patient-panel">

              <div className="patient-panel-header">
                <div>
                  <h3>
                    Caregiver
                  </h3>

                  <p>
                    Your care support
                  </p>
                </div>
              </div>


              {setupData.caregiver ? (

                <div className="caregiver-dashboard-info">

                  <div className="caregiver-avatar">
                    {
                      setupData.caregiver.name
                        .charAt(0)
                        .toUpperCase()
                    }
                  </div>

                  <div>
                    <strong>
                      {
                        setupData.caregiver
                          .name
                      }
                    </strong>

                    <p>
                      {
                        setupData.caregiver
                          .relationship
                      }
                    </p>

                    <span>
                      {
                        setupData.caregiver
                          .phone
                      }
                    </span>
                  </div>

                </div>

              ) : (

                <div className="no-caregiver">
                  <p>
                    You're currently using
                    MediSpenser independently.
                  </p>
                </div>

              )}

            </div>


            {/* EMERGENCY CONTACT */}

            <div className="patient-panel">

              <div className="patient-panel-header">
                <div>
                  <h3>
                    Emergency Contact
                  </h3>

                  <p>
                    Contact information
                  </p>
                </div>
              </div>


              <div className="emergency-contact-info">

                <strong>
                  {
                    setupData.emergencyContact
                      .name ||
                    "No emergency contact"
                  }
                </strong>

                {
                  setupData.emergencyContact
                    .phone && (

                  <p>
                    {
                      setupData
                        .emergencyContact
                        .phone
                    }
                  </p>

                )}

              </div>

            </div>

          </div>

        </section>

      </main>

    </div>
  );
}

export default PatientHome;