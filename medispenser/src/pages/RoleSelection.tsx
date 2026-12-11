import { useNavigate } from "react-router-dom";
import "./RoleSelection.css";

function RoleSelection() {
  const navigate = useNavigate();

  return (
    <div className="role-page">
      <div className="role-card">
        <button
          className="back-button"
          onClick={() => navigate("/")}
        >
          ← Back
        </button>

        <div className="role-header">
          <div className="role-logo">💊</div>

          <p className="role-label">MEDISPENSER SETUP</p>

          <h1>How will you use MediSpenser?</h1>

          <p className="role-description">
            Choose the option that best describes you.
          </p>
        </div>

        <div className="role-options">
          <button
            className="role-option"
            onClick={() => navigate("/setup/patient")}
          >
            <div className="role-icon">👤</div>

            <div className="role-option-text">
              <h2>I'm a Patient</h2>
              <p>
                Manage your medications, reminders, and daily schedule.
              </p>
            </div>

            <span className="role-arrow">›</span>
          </button>

          <button
            className="role-option"
            onClick={() => navigate("/setup/caregiver")}
          >
            <div className="role-icon">🤝</div>

            <div className="role-option-text">
              <h2>I'm a Caregiver</h2>
              <p>
                Help manage medication reminders and support a patient.
              </p>
            </div>

            <span className="role-arrow">›</span>
          </button>
        </div>

        <p className="role-note">
          Patients can use MediSpenser with or without a caregiver.
        </p>
      </div>
    </div>
  );
}

export default RoleSelection;