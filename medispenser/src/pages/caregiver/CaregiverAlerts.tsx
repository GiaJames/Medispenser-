import { useNavigate } from "react-router-dom";
import "./CaregiverDashboard.css";

function CaregiverAlerts() {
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


          <div className="caregiver-alert-list">

          <div className="caregiver-alert-card dispensed">
               <div className="caregiver-alert-symbol">
               ✓
               </div>

               <div className="caregiver-alert-content">
               <h4>Medication Dispensed</h4>

               <p>
                    Metformin was successfully dispensed
                    from Cartridge 1.
               </p>

               <span>Today at 8:02 AM</span>
               </div>
          </div>


          <div className="caregiver-alert-card missed">
               <div className="caregiver-alert-symbol">
               !
               </div>

               <div className="caregiver-alert-content">
               <h4>Missed Dose</h4>

               <p>
                    Vitamin D was not taken within the
                    scheduled medication window.
               </p>

               <span>Today at 12:30 PM</span>
               </div>
          </div>


          <div className="caregiver-alert-card refill">
               <div className="caregiver-alert-symbol">
               ↓
               </div>

               <div className="caregiver-alert-content">
               <h4>Low Medication Supply</h4>

               <p>
                    Metformin has 5 doses remaining.
               </p>

               <span>Yesterday</span>
               </div>
          </div>

          </div>

          </section>
      </main>
    </div>
  );
}

export default CaregiverAlerts;