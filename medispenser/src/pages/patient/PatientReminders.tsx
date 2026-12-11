import { useNavigate } from "react-router-dom";
import "./PatientPages.css";

function PatientReminders() {
  const navigate = useNavigate();

  return (
    <div className="patient-page">
      <header className="patient-page-nav">
        <div className="patient-brand">
          <div className="patient-logo">💊</div>

          <div>
            <h1>MediSpenser</h1>
            <p>Patient Portal</p>
          </div>
        </div>

        <nav className="patient-nav-links">
          <button onClick={() => navigate("/patient/home")}>
            Dashboard
          </button>

          <button onClick={() => navigate("/patient/medications")}>
            Medications
          </button>

          <button className="active">
            Reminders
          </button>

          <button onClick={() => navigate("/patient/settings")}>
            Settings
          </button>
        </nav>

        <button
          className="logout-button"
          onClick={() => {
            localStorage.removeItem("token");
            navigate("/");
          }}
        >
          Log Out
        </button>
      </header>

      <main className="patient-page-main">
        <section className="page-heading">
          <div>
            <p className="page-label">REMINDERS</p>

            <h2>Reminder Settings</h2>

            <p>
              Choose how MediSpenser reminds you when medication is due.
            </p>
          </div>
        </section>

        <section className="content-card">
          <h3>Reminder Preferences</h3>

          <div className="settings-grid">
            <div>
              <label>Alert Sound</label>

              <select defaultValue="Chime">
                <option>Chime</option>
                <option>Bell</option>
                <option>Gentle Tone</option>
              </select>
            </div>

            <div>
              <label>Volume</label>

              <select defaultValue="Medium">
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
                <option>Loud</option>
              </select>
            </div>
          </div>
        </section>

        <section className="content-card">
          <h3>Voice Reminders</h3>

          <p className="section-text">
            Record familiar voice prompts to play when medication is due.
          </p>

          <div className="voice-card-grid">
            <div className="voice-card">
              <h4>Medication Due</h4>

              <p>
                “Hi, it's time to take your medication.”
              </p>

              <button className="secondary-button">
                🎙 Record Message
              </button>
            </div>

            <div className="voice-card">
              <h4>10 Minutes Late</h4>

              <p>
                “Hi, your medication was supposed to be taken 10 minutes ago.”
              </p>

              <button className="secondary-button">
                🎙 Record Message
              </button>
            </div>

            <div className="voice-card">
              <h4>Missed Medication</h4>

              <p>
                “Hi, you still have medication waiting to be taken.”
              </p>

              <button className="secondary-button">
                🎙 Record Message
              </button>
            </div>
          </div>

          <button className="primary-button save-page-button">
            Save Reminder Settings
          </button>
        </section>
      </main>
    </div>
  );
}

export default PatientReminders;