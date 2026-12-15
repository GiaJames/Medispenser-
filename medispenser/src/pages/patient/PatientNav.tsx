import { useNavigate } from "react-router-dom";

type PatientNavProps = {
  activePage:
    | "home"
    | "medications"
    | "reminders"
    | "settings";
};

function PatientNav({
  activePage,
}: PatientNavProps) {
  const navigate = useNavigate();

  return (
    <header className="patient-page-nav">
      <button
        type="button"
        className="patient-brand"
        aria-label="Go to patient dashboard"
        onClick={() => navigate("/patient/home")}
      >
        <div className="patient-logo">
          💊
        </div>

        <div>
          <h1>MeDispenser</h1>
          <p>Patient Portal</p>
        </div>
      </button>

      <nav className="patient-nav-links">
        <button
          className={
            activePage === "home"
              ? "active"
              : ""
          }
          onClick={() =>
            navigate("/patient/home")
          }
        >
          Home
        </button>

        <button
          className={
            activePage === "medications"
              ? "active"
              : ""
          }
          onClick={() =>
            navigate(
              "/patient/medications"
            )
          }
        >
          Medications
        </button>

        <button
          className={
            activePage === "reminders"
              ? "active"
              : ""
          }
          onClick={() =>
            navigate(
              "/patient/reminders"
            )
          }
        >
          Reminders
        </button>

        <button
          className={
            activePage === "settings"
              ? "active"
              : ""
          }
          onClick={() =>
            navigate(
              "/patient/settings"
            )
          }
        >
          Settings
        </button>
      </nav>

      <button
        className="logout-button"
        onClick={() => {
          localStorage.removeItem(
            "token"
          );

          navigate("/");
        }}
      >
        Log Out
      </button>
    </header>
  );
}

export default PatientNav;