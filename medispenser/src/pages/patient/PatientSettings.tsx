import { useNavigate } from "react-router-dom";
import "./PatientPages.css";

function PatientSettings() {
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

          <button onClick={() => navigate("/patient/reminders")}>
            Reminders
          </button>

          <button className="active">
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
            <p className="page-label">SETTINGS</p>

            <h2>Patient Settings</h2>

            <p>
              Manage your profile, caregiver, and emergency contact.
            </p>
          </div>
        </section>

        <section className="content-card">
          <h3>Profile</h3>

          <div className="settings-grid">
            <div>
              <label>Full Name</label>
              <input type="text" placeholder="Full name" />
            </div>

            <div>
              <label>Phone</label>
              <input type="tel" placeholder="555-0000" />
            </div>

            <div className="full-width">
              <label>Email</label>
              <input type="email" placeholder="you@example.com" />
            </div>
          </div>
        </section>

        <section className="content-card">
          <h3>Emergency Contact</h3>

          <div className="settings-grid">
            <div>
              <label>Name</label>
              <input type="text" placeholder="Full name" />
            </div>

            <div>
              <label>Phone</label>
              <input type="tel" placeholder="555-0000" />
            </div>
          </div>
        </section>

        <section className="content-card">
          <h3>Caregiver Support</h3>

          <div className="settings-grid">
            <div>
              <label>Caregiver Name</label>
              <input type="text" placeholder="Caregiver name" />
            </div>

            <div>
              <label>Caregiver Phone</label>
              <input type="tel" placeholder="555-0000" />
            </div>

            <div className="full-width">
              <label>Relationship</label>

              <select>
                <option>Parent</option>
                <option>Child</option>
                <option>Spouse</option>
                <option>Sibling</option>
                <option>Friend</option>
                <option>Other</option>
              </select>
            </div>
          </div>

          <button className="primary-button save-page-button">
            Save Settings
          </button>
        </section>
      </main>
    </div>
  );
}

export default PatientSettings;