import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../../config";
import "./CaregiverSetup.css";

function CaregiverSetup() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  const [patientEmail, setPatientEmail] = useState("");
  const [relationship, setRelationship] = useState("");

  const [missedDoseAlerts, setMissedDoseAlerts] = useState(true);
  const [dispenseAlerts, setDispenseAlerts] = useState(true);
  const [refillAlerts, setRefillAlerts] = useState(true);

  const [error, setError] = useState("");

  const nextStep = () => {
    setError("");

    if (step === 1) {
      if (!name || !email || !password) {
        setError(
          "Please enter your name, email, and password."
        );

        return;
      }
    }

    if (step === 2) {
      if (!patientEmail) {
        setError(
          "Please enter the patient's email."
        );

        return;
      }
    }

    setStep((current) => current + 1);
  };

  const previousStep = () => {
    setError("");

    setStep((current) => current - 1);
  };

  const finishSetup = async () => {
    setError("");

    try {
      const registerResponse = await fetch(
        `${API_URL}/auth/register`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            name,
            email,
            phone,
            password,
            role: "CAREGIVER",
          }),
        }
      );

      const registerData =
        await registerResponse.json();

      if (!registerResponse.ok) {
        setError(
          registerData.message ||
            "Could not create caregiver account."
        );

        return;
      }

      const loginResponse = await fetch(
        `${API_URL}/auth/login`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            email,
            password,
          }),
        }
      );

      const loginData =
        await loginResponse.json();

      if (!loginResponse.ok) {
        setError(
          loginData.message ||
            "Account created, but login failed."
        );

        return;
      }

      localStorage.setItem(
        "token",
        loginData.accessToken
      );

      /*
        Later we will POST this caregiver setup data
        to the backend.

        For now, save it locally so the dashboard
        can use it while we build the real caregiver
        relationship endpoints.
      */

      const setupResponse =
        await fetch(
          `${API_URL}/caregiver/setup`,
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",

              Authorization:
                `Bearer ${loginData.accessToken}`,
            },

            body: JSON.stringify({
              patientEmail,

              relationship,

              notifications: {
                missedDoseAlerts,
                dispenseAlerts,
                refillAlerts,
              },
            }),
          },
        );

      const setupData =
        await setupResponse.json();

      if (!setupResponse.ok) {
        setError(
          setupData.message ||
            "Could not connect patient."
        );

        return;
      }

      navigate(
        "/caregiver/dashboard"
      );

      navigate("/caregiver/dashboard");
    } catch {
      setError(
        "Could not connect to the server."
      );
    }
  };

  return (
    <div className="caregiver-setup-page">
      <header className="caregiver-setup-header">
        <div className="caregiver-setup-brand">
          <div className="caregiver-setup-logo">
            💊
          </div>

          <div>
            <h1>MeDispenser</h1>
            <p>Caregiver Setup</p>
          </div>
        </div>
      </header>

      <main className="caregiver-setup-main">
        <section className="caregiver-setup-card">

          <div className="setup-progress">
            <div
              className={
                step >= 1
                  ? "progress-step active"
                  : "progress-step"
              }
            >
              <span>1</span>
              <p>Account</p>
            </div>

            <div
              className={
                step >= 2
                  ? "progress-step active"
                  : "progress-step"
              }
            >
              <span>2</span>
              <p>Patient</p>
            </div>

            <div
              className={
                step >= 3
                  ? "progress-step active"
                  : "progress-step"
              }
            >
              <span>3</span>
              <p>Alerts</p>
            </div>

            <div
              className={
                step >= 4
                  ? "progress-step active"
                  : "progress-step"
              }
            >
              <span>4</span>
              <p>Review</p>
            </div>
          </div>

          {error && (
            <div className="caregiver-setup-error">
              {error}
            </div>
          )}

          {step === 1 && (
            <div className="setup-section">
              <p className="setup-label">
                STEP 1 OF 4
              </p>

              <h2>Create Caregiver Account</h2>

              <p className="setup-description">
                Create your account so you can monitor
                medication activity and receive alerts.
              </p>

              <div className="setup-grid">
                <div className="full-width">
                  <label>Full Name</label>

                  <input
                    type="text"
                    value={name}
                    placeholder="Your full name"
                    onChange={(e) =>
                      setName(e.target.value)
                    }
                  />
                </div>

                <div>
                  <label>Email</label>

                  <input
                    type="email"
                    value={email}
                    placeholder="you@example.com"
                    onChange={(e) =>
                      setEmail(e.target.value)
                    }
                  />
                </div>

                <div>
                  <label>Phone</label>

                  <input
                    type="tel"
                    value={phone}
                    placeholder="555-555-5555"
                    onChange={(e) =>
                      setPhone(e.target.value)
                    }
                  />
                </div>

                <div className="full-width">
                  <label>Password</label>

                  <input
                    type="password"
                    value={password}
                    placeholder="Create a password"
                    onChange={(e) =>
                      setPassword(e.target.value)
                    }
                  />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="setup-section">
              <p className="setup-label">
                STEP 2 OF 4
              </p>

              <h2>Connect a Patient</h2>

              <p className="setup-description">
                Enter the email address associated with
                the patient's MeDispenser account.
              </p>

              <div className="setup-grid">
                <div className="full-width">
                  <label>Patient Email</label>

                  <input
                    type="email"
                    value={patientEmail}
                    placeholder="patient@example.com"
                    onChange={(e) =>
                      setPatientEmail(
                        e.target.value
                      )
                    }
                  />
                </div>

                <div className="full-width">
                  <label>
                    Relationship to Patient
                  </label>

                  <select
                    value={relationship}
                    onChange={(e) =>
                      setRelationship(
                        e.target.value
                      )
                    }
                  >
                    <option value="">
                      Select relationship
                    </option>

                    <option value="Parent">
                      Parent
                    </option>

                    <option value="Child">
                      Child
                    </option>

                    <option value="Spouse">
                      Spouse
                    </option>

                    <option value="Sibling">
                      Sibling
                    </option>

                    <option value="Friend">
                      Friend
                    </option>

                    <option value="Professional Caregiver">
                      Professional Caregiver
                    </option>

                    <option value="Other">
                      Other
                    </option>
                  </select>
                </div>
              </div>

              <div className="connection-note">
                <strong>
                  How connecting works
                </strong>

                <p>
                  The caregiver is linked to this patient's
                  account after the patient's email and
                  password are verified. Medication schedules,
                  dispense activity, and missed doses can then
                  appear on the caregiver dashboard.
                </p>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="setup-section">
              <p className="setup-label">
                STEP 3 OF 4
              </p>

              <h2>Notification Preferences</h2>

              <p className="setup-description">
                Choose which medication events you want
                MeDispenser to alert you about.
              </p>

              <div className="notification-list">

                <label className="notification-option">
                  <div>
                    <strong>
                      Missed Dose Alerts
                    </strong>

                    <p>
                      Notify me when medication is not
                      taken within the allowed time.
                    </p>
                  </div>

                  <input
                    type="checkbox"
                    checked={
                      missedDoseAlerts
                    }
                    onChange={(e) =>
                      setMissedDoseAlerts(
                        e.target.checked
                      )
                    }
                  />
                </label>

                <label className="notification-option">
                  <div>
                    <strong>
                      Dispense Alerts
                    </strong>

                    <p>
                      Notify me when MeDispenser
                      successfully dispenses medication.
                    </p>
                  </div>

                  <input
                    type="checkbox"
                    checked={
                      dispenseAlerts
                    }
                    onChange={(e) =>
                      setDispenseAlerts(
                        e.target.checked
                      )
                    }
                  />
                </label>

                <label className="notification-option">
                  <div>
                    <strong>
                      Refill Alerts
                    </strong>

                    <p>
                      Notify me when medication supply is
                      running low.
                    </p>
                  </div>

                  <input
                    type="checkbox"
                    checked={
                      refillAlerts
                    }
                    onChange={(e) =>
                      setRefillAlerts(
                        e.target.checked
                      )
                    }
                  />
                </label>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="setup-section">
              <p className="setup-label">
                STEP 4 OF 4
              </p>

              <h2>Review Setup</h2>

              <p className="setup-description">
                Review your caregiver account before
                continuing to the dashboard.
              </p>

              <div className="review-card">
                <div>
                  <span>Caregiver</span>
                  <strong>{name}</strong>
                </div>

                <div>
                  <span>Email</span>
                  <strong>{email}</strong>
                </div>

                <div>
                  <span>Patient</span>
                  <strong>
                    {patientEmail}
                  </strong>
                </div>

                <div>
                  <span>Relationship</span>
                  <strong>
                    {relationship || "Not specified"}
                  </strong>
                </div>
              </div>

              <div className="review-card">
                <h3>Notifications</h3>

                <p>
                  Missed Dose Alerts:{" "}
                  <strong>
                    {missedDoseAlerts
                      ? "On"
                      : "Off"}
                  </strong>
                </p>

                <p>
                  Dispense Alerts:{" "}
                  <strong>
                    {dispenseAlerts
                      ? "On"
                      : "Off"}
                  </strong>
                </p>

                <p>
                  Refill Alerts:{" "}
                  <strong>
                    {refillAlerts
                      ? "On"
                      : "Off"}
                  </strong>
                </p>
              </div>
            </div>
          )}

          <div className="setup-actions">
            {step > 1 && (
              <button
                className="setup-back-button"
                onClick={previousStep}
              >
                Back
              </button>
            )}

            {step < 4 ? (
              <button
                className="setup-next-button"
                onClick={nextStep}
              >
                Continue
              </button>
            ) : (
              <button
                className="setup-next-button"
                onClick={finishSetup}
              >
                Finish Setup
              </button>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default CaregiverSetup;