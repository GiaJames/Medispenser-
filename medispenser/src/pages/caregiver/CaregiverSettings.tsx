import { useNavigate } from "react-router-dom";
import "./CaregiverDashboard.css";

function CaregiverSettings() {
  const navigate = useNavigate();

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

          <button
            onClick={() =>
              navigate("/caregiver/alerts")
            }
          >
            Alerts
          </button>

          <button className="active">
            Settings
          </button>
        </nav>
      </header>

      <main className="caregiver-main">
        <section className="caregiver-welcome">
          <div>
            <p className="caregiver-label">
              SETTINGS
            </p>

            <h2>Caregiver Settings</h2>

            <p>
              Manage notification preferences and
              connected patient settings.
            </p>
          </div>
        </section>

        <section className="caregiver-settings-section">

  <h3>Notification Preferences</h3>

  <p>
    Choose which MeDispenser events you want
    to be notified about.
  </p>


  <label className="caregiver-setting-toggle">

    <div>
      <strong>Missed Dose Alerts</strong>

      <p>
        Receive an alert when the patient
        misses a scheduled dose.
      </p>
    </div>

    <input
      type="checkbox"
      defaultChecked
    />

  </label>


  <label className="caregiver-setting-toggle">

    <div>
      <strong>Dispense Alerts</strong>

      <p>
        Receive confirmation when medication
        is dispensed.
      </p>
    </div>

    <input
      type="checkbox"
      defaultChecked
    />

  </label>


  <label className="caregiver-setting-toggle">

    <div>
      <strong>Refill Alerts</strong>

      <p>
        Receive an alert when medication
        supply is running low.
      </p>
    </div>

    <input
      type="checkbox"
      defaultChecked
    />

  </label>

</section>


<section className="caregiver-settings-section">

  <h3>Connected Patient</h3>

  <p>
    Manage the patient currently connected
    to this caregiver account.
  </p>

  <div className="caregiver-settings-grid">

    <div>
      <label>Patient Name</label>

      <input
        value="Jane Smith"
        readOnly
      />
    </div>

    <div>
      <label>Relationship</label>

      <input
        value="Daughter"
        readOnly
      />
    </div>

    <div className="full-width">
      <label>Patient Email</label>

      <input
        value="patient@example.com"
        readOnly
      />
    </div>

  </div>

</section>

<div style={{ marginTop: "20px" }}>
<button className="caregiver-save-button">
  Save Settings
</button>
</div>
      </main>
    </div>
  );
}

export default CaregiverSettings;