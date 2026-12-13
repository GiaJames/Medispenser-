import { useNavigate } from "react-router-dom";
import "./CaregiverDashboard.css";

function CaregiverMedications() {
  const navigate = useNavigate();

  return (
    <div className="caregiver-dashboard">
      <header className="caregiver-header">
        <div className="caregiver-brand">
          <div className="caregiver-logo">💊</div>

          <div>
            <h1>MediSpenser</h1>
            <p>Caregiver Portal</p>
          </div>
        </div>

        <nav className="caregiver-nav">
          <button
            onClick={() =>
              navigate("/caregiver/dashboard")
            }
          >
            Dashboard
          </button>

          <button className="active">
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
      </header>

      <main className="caregiver-main">
        <section className="caregiver-medication-grid">
          <div className="caregiver-medication-card">
          <div className="caregiver-medication-card-top">
               <div>
               <span className="caregiver-medication-time">
                    8:00 AM
               </span>

               <h3>Metformin</h3>

               <p>1 tablet</p>
               </div>

               <span className="cartridge-badge">
               Cartridge 1
               </span>
          </div>

          <div className="medication-count">
               <span>Quantity Remaining</span>
               <strong>28</strong>
          </div>

          <div className="caregiver-card-actions">
               <button className="caregiver-edit-button">
               Edit
               </button>

               <button className="caregiver-delete-button">
               Delete
               </button>
          </div>
          </div>


          <div className="caregiver-medication-card">
          <div className="caregiver-medication-card-top">
               <div>
               <span className="caregiver-medication-time">
                    12:00 PM
               </span>

               <h3>Vitamin D</h3>

               <p>1 tablet</p>
               </div>

               <span className="cartridge-badge">
               Cartridge 2
               </span>
          </div>

          <div className="medication-count">
               <span>Quantity Remaining</span>
               <strong>20</strong>
          </div>

          <div className="caregiver-card-actions">
               <button className="caregiver-edit-button">
               Edit
               </button>

               <button className="caregiver-delete-button">
               Delete
               </button>
          </div>
          </div>

          </section>
      </main>
    </div>
  );
}

export default CaregiverMedications;