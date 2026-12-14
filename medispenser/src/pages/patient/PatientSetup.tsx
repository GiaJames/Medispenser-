import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./PatientSetup.css";
import { API_URL } from "../../config";

type Medication = {
  id: number;
  name: string;
  dosageAmount: string;
  dosageUnit: string;
  scheduledTime: string;
  cartridgeSlot?: string;
  countRemaining: string;
};

function PatientSetup() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [error, setError] = useState("");
  const [accountCreated, setAccountCreated] = useState(false);

  // Account
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  // Care
  const [hasCaregiver, setHasCaregiver] =
    useState<boolean | null>(null);

  const [caregiverName, setCaregiverName] = useState("");
  const [caregiverPhone, setCaregiverPhone] = useState("");
  const [relationship, setRelationship] = useState("Parent");

  const [emergencyName, setEmergencyName] = useState("");
  const [emergencyPhone, setEmergencyPhone] = useState("");

  // Medications
  const [medications, setMedications] = useState<Medication[]>([
    {
      id: 1,
      name: "",
      dosageAmount: "",
      dosageUnit: "tablet",
      scheduledTime: "",
      cartridgeSlot: "",
      countRemaining: "",
    }
  ]);

  // Reminders
  const [alertSound, setAlertSound] = useState("Chime");
  const [volume, setVolume] = useState("Medium");
  const [voiceReminders, setVoiceReminders] = useState(true);

  const steps = [
    "Account",
    "Care",
    "Medications",
    "Reminders",
    "Review",
  ];

  const createAccountAndLogin = async () => {
    setError("");

    if (!name || !email || !password) {
      setError("Please enter your name, email, and password.");
      return false;
    }

    try {
      // Create account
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
            role: "PATIENT",
          }),
        }
      );

      const registerData = await registerResponse.json();

      if (!registerResponse.ok) {
        setError(
          registerData.message || "Could not create account."
        );
        return false;
      }

      // Automatically log them in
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

      const loginData = await loginResponse.json();

      if (!loginResponse.ok) {
        setError(
          loginData.message || "Account created, but login failed."
        );
        return false;
      }

      localStorage.setItem(
        "token",
        loginData.accessToken
      );

      setAccountCreated(true);

      return true;
    } catch {
      setError("Could not connect to the server.");
      return false;
    }
  };

  const handleNext = async () => {
    setError("");

    if (step === 1 && !accountCreated) {
      const success = await createAccountAndLogin();

      if (!success) {
        return;
      }
    }

    if (step === 2 && hasCaregiver === null) {
      setError(
        "Please choose whether you have a caregiver."
      );
      return;
    }

    if (step === 3) {
      const validMedications = medications.filter(
        (medication) =>
          medication.name.trim() !== "" &&
          medication.scheduledTime !== ""
      );

      if (validMedications.length === 0) {
        setError(
          "Please enter at least one medication and time."
        );
        return;
      }
    }

    if (step < 5) {
      setStep(step + 1);
      window.scrollTo(0, 0);
    }
  };

  const handleBack = () => {
    setError("");

    if (step > 1) {
      setStep(step - 1);
      window.scrollTo(0, 0);
    } else {
      navigate("/signup/role");
    }
  };

const updateMedication = (
  id: number,
  field: keyof Medication,
  value: string
) => {
  setMedications((current) =>
    current.map((medication) =>
      medication.id === id
        ? {
            ...medication,
            [field]: value,
          }
        : medication
    )
  );
};

  const addMedication = () => {
    setMedications((current) => [
      ...current,
      {
        id: Date.now(),
        name: "",
        dosageAmount: "",
        dosageUnit: "tablet",
        scheduledTime: "",
        cartridgeSlot: "",
        countRemaining: "",
      },
    ]);
  };

  const removeMedication = (id: number) => {
    if (medications.length === 1) {
      return;
    }

    setMedications((current) =>
      current.filter(
        (medication) => medication.id !== id
      )
    );
  };

  const finishSetup = async () => {
  setError("");

  const token = localStorage.getItem("token");

  if (!token) {
    setError("Your login session could not be found.");
    return;
  }

  try {
    const response = await fetch(
      `${API_URL}/patient/setup`,
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },

        body: JSON.stringify({
          caregiver: hasCaregiver
            ? {
                name: caregiverName,
                phone: caregiverPhone,
                relationship,
              }
            : null,

          emergencyContact: {
            name: emergencyName,
            phone: emergencyPhone,
          },

          medications,

          reminders: {
            alertSound,
            volume,
            voiceReminders,
          },
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      setError(
        data.message || "Could not save your setup."
      );
      return;
    }

    // Remove any old temporary setup data
    localStorage.removeItem(
      "medispenserPatientSetup"
    );

    navigate("/patient/home");
  } catch {
    setError("Could not connect to the server.");
  }
};

  return (
    <div className="onboarding-page">
      <header className="onboarding-brand">
        <div className="onboarding-logo">💊</div>

        <div>
          <h1>MediSpenser</h1>
          <p>Patient Setup</p>
        </div>
      </header>

      <main className="onboarding-container">
        <section className="onboarding-heading">
          <p className="onboarding-label">
            GETTING STARTED
          </p>

          <h2>
            {step === 1 && "Create your account"}
            {step === 2 && "Set up your care support"}
            {step === 3 && "Add your medications"}
            {step === 4 && "Choose your reminders"}
            {step === 5 && "Review your setup"}
          </h2>

          <p>
            {step === 1 &&
              "First, tell us how you'll sign in to MediSpenser."}

            {step === 2 &&
              "Let us know who can help support your medication routine."}

            {step === 3 &&
              "Enter the medications you want MediSpenser to track."}

            {step === 4 &&
              "Choose how you want medication reminders delivered."}

            {step === 5 &&
              "Make sure everything looks right before finishing."}
          </p>
        </section>

        {/* PROGRESS */}
        <div className="setup-progress">
          {steps.map((item, index) => {
            const number = index + 1;

            return (
              <div
                className={`progress-step ${
                  step === number ? "active" : ""
                } ${
                  step > number ? "complete" : ""
                }`}
                key={item}
              >
                <div className="progress-number">
                  {step > number ? "✓" : number}
                </div>

                <span>{item}</span>
              </div>
            );
          })}
        </div>

        <section className="onboarding-card">
          {/* =======================
              STEP 1
              ======================= */}

          {step === 1 && (
            <div className="setup-step">
              <h3>Account Information</h3>

              <div className="form-grid">
                <div className="full-field">
                  <label>Full Name</label>

                  <input
                    type="text"
                    placeholder="Full name"
                    value={name}
                    disabled={accountCreated}
                    onChange={(e) =>
                      setName(e.target.value)
                    }
                  />
                </div>

                <div>
                  <label>Email</label>

                  <input
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    disabled={accountCreated}
                    onChange={(e) =>
                      setEmail(e.target.value)
                    }
                  />
                </div>

                <div>
                  <label>Phone</label>

                  <input
                    type="tel"
                    placeholder="555-0000"
                    value={phone}
                    disabled={accountCreated}
                    onChange={(e) =>
                      setPhone(e.target.value)
                    }
                  />
                </div>

                <div className="full-field">
                  <label>Password</label>

                  <input
                    type="password"
                    placeholder="Create a password"
                    value={password}
                    disabled={accountCreated}
                    onChange={(e) =>
                      setPassword(e.target.value)
                    }
                  />
                </div>
              </div>
            </div>
          )}

          {/* =======================
              STEP 2
              ======================= */}

          {step === 2 && (
            <div className="setup-step">
              <h3>Caregiver Support</h3>

              <p className="setup-question">
                Do you have a caregiver helping manage
                your medications?
              </p>

              <div className="care-choice-grid">
                <button
                  type="button"
                  className={`care-choice ${
                    hasCaregiver === true
                      ? "selected"
                      : ""
                  }`}
                  onClick={() =>
                    setHasCaregiver(true)
                  }
                >
                  <span>🤝</span>

                  <strong>
                    Yes, connect a caregiver
                  </strong>

                  <p>
                    Add someone who helps manage your
                    medication routine.
                  </p>
                </button>

                <button
                  type="button"
                  className={`care-choice ${
                    hasCaregiver === false
                      ? "selected"
                      : ""
                  }`}
                  onClick={() =>
                    setHasCaregiver(false)
                  }
                >
                  <span>👤</span>

                  <strong>
                    I manage them myself
                  </strong>

                  <p>
                    You can always connect a caregiver
                    later.
                  </p>
                </button>
              </div>

              {hasCaregiver === true && (
                <div className="subsection">
                  <h4>Caregiver Information</h4>

                  <div className="form-grid">
                    <div>
                      <label>Caregiver Name</label>

                      <input
                        type="text"
                        placeholder="Full name"
                        value={caregiverName}
                        onChange={(e) =>
                          setCaregiverName(
                            e.target.value
                          )
                        }
                      />
                    </div>

                    <div>
                      <label>Caregiver Phone</label>

                      <input
                        type="tel"
                        placeholder="555-0000"
                        value={caregiverPhone}
                        onChange={(e) =>
                          setCaregiverPhone(
                            e.target.value
                          )
                        }
                      />
                    </div>

                    <div className="full-field">
                      <label>Relationship</label>

                      <select
                        value={relationship}
                        onChange={(e) =>
                          setRelationship(
                            e.target.value
                          )
                        }
                      >
                        <option>Parent</option>
                        <option>Child</option>
                        <option>Spouse</option>
                        <option>Sibling</option>
                        <option>Friend</option>
                        <option>Other</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              <div className="subsection">
                <h4>Emergency Contact</h4>

                <div className="form-grid">
                  <div>
                    <label>Name</label>

                    <input
                      type="text"
                      placeholder="Full name"
                      value={emergencyName}
                      onChange={(e) =>
                        setEmergencyName(
                          e.target.value
                        )
                      }
                    />
                  </div>

                  <div>
                    <label>Phone</label>

                    <input
                      type="tel"
                      placeholder="555-0000"
                      value={emergencyPhone}
                      onChange={(e) =>
                        setEmergencyPhone(
                          e.target.value
                        )
                      }
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =======================
              STEP 3
              ======================= */}

          {step === 3 && (
            <div className="setup-step">
              <div className="step-title-row">
                <div>
                  <h3>Your Medications</h3>

                  <p>
                    Add the medications you want
                    MediSpenser to track.
                  </p>
                </div>

                <button
                  type="button"
                  className="add-medication-button"
                  onClick={addMedication}
                >
                  + Add Medication
                </button>
              </div>

              <div className="medication-list">
                {medications.map(
                  (medication, index) => (
                    <div
                      className="medication-entry"
                      key={medication.id}
                    >
                      <div className="medication-entry-header">
                        <h4>
                          Medication {index + 1}
                        </h4>

                        {medications.length > 1 && (
                          <button
                            type="button"
                            className="remove-medication-button"
                            onClick={() =>
                              removeMedication(
                                medication.id
                              )
                            }
                          >
                            Remove
                          </button>
                        )}
                      </div>

                      <div className="form-grid">
                        <div className="full-field">
                          <label>
                            Medication Name
                          </label>

                          <input
                            type="text"
                            placeholder="Example: Metformin"
                            value={medication.name}
                            onChange={(e) =>
                              updateMedication(
                                medication.id,
                                "name",
                                e.target.value
                              )
                            }
                          />
                        </div>

                        <div>
                          <label>Dosage Amount</label>

                          <input
                            type="number"
                            min="0"
                            placeholder="1"
                            value={
                              medication.dosageAmount
                            }
                            onChange={(e) =>
                              updateMedication(
                                medication.id,
                                "dosageAmount",
                                e.target.value
                              )
                            }
                          />
                        </div>

                        <div>
                          <label>Unit</label>

                          <select
                            value={
                              medication.dosageUnit
                            }
                            onChange={(e) =>
                              updateMedication(
                                medication.id,
                                "dosageUnit",
                                e.target.value
                              )
                            }
                          >
                            <option value="tablet">
                              Tablet
                            </option>

                            <option value="capsule">
                              Capsule
                            </option>

                            <option value="mL">
                              mL
                            </option>

                            <option value="mg">
                              mg
                            </option>

                            <option value="other">
                              Other
                            </option>
                          </select>
                        </div>

                        <div>
                          <label>Time</label>

                          <input
                            type="time"
                            value={
                              medication.scheduledTime
                            }
                            onChange={(e) =>
                              updateMedication(
                                medication.id,
                                "scheduledTime",
                                e.target.value
                              )
                            }
                          />
                        </div>
                        <div>
                          <label>Cartridge Slot</label>

                          <select
                            value={medication.cartridgeSlot ?? ""}
                            onChange={(e) =>
                              updateMedication(
                                medication.id,
                                "cartridgeSlot",
                                e.target.value
                              )
                            }
                          >
                            <option value="">
                              Select cartridge
                            </option>

                            <option value="1">
                              Cartridge 1
                            </option>

                            <option value="2">
                              Cartridge 2
                            </option>

                            <option value="3">
                              Cartridge 3
                            </option>

                            <option value="4">
                              Cartridge 4
                            </option>
                          </select>
                        </div>

                        <div>
                          <label>
                            Quantity Remaining
                          </label>

                          <input
                            type="number"
                            min="0"
                            placeholder="30"
                            value={
                              medication.countRemaining
                            }
                            onChange={(e) =>
                              updateMedication(
                                medication.id,
                                "countRemaining",
                                e.target.value
                              )
                            }
                          />
                        </div>
                      </div>
                    </div>
                  )
                )}
              </div>
            </div>
          )}

          {/* =======================
              STEP 4
              ======================= */}

          {step === 4 && (
            <div className="setup-step">
              <h3>Reminder Preferences</h3>

              <div className="form-grid">
                <div>
                  <label>Fallback Alert Sound</label>

                  <select
                    value={alertSound}
                    onChange={(e) =>
                      setAlertSound(e.target.value)
                    }
                  >
                    <option>Chime</option>
                    <option>Bell</option>
                    <option>Gentle Tone</option>
                  </select>
                </div>

                <div>
                  <label>Volume</label>

                  <select
                    value={volume}
                    onChange={(e) =>
                      setVolume(e.target.value)
                    }
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                    <option>Loud</option>
                  </select>
                </div>
              </div>

              <div className="voice-setting">
                <div>
                  <h4>Familiar Voice Reminders</h4>

                  <p>
                    Use recorded voice prompts for
                    medication reminders.
                  </p>
                </div>

                <button
                  type="button"
                  className={`toggle-button ${
                    voiceReminders
                      ? "enabled"
                      : ""
                  }`}
                  onClick={() =>
                    setVoiceReminders(
                      !voiceReminders
                    )
                  }
                >
                  {voiceReminders
                    ? "Enabled"
                    : "Disabled"}
                </button>
              </div>

              {voiceReminders && (
                <div className="voice-preview-list">
                  <div className="voice-preview">
                    <strong>
                      Medication Reminder
                    </strong>

                    <p>
                      “Hi {name || "there"}, it's
                      time to take your medication.”
                    </p>
                  </div>

                  <div className="voice-preview">
                    <strong>
                      10 Minute Reminder
                    </strong>

                    <p>
                      “Hi {name || "there"}, your
                      medication was supposed to be
                      taken 10 minutes ago.”
                    </p>
                  </div>

                  <div className="voice-preview">
                    <strong>
                      Missed Medication
                    </strong>

                    <p>
                      “Hi {name || "there"}, you
                      still have medication waiting
                      to be taken.”
                    </p>
                  </div>

                  <p className="record-later-note">
                    Voice recording will be added
                    after the basic setup flow is
                    complete.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* =======================
              STEP 5
              ======================= */}

          {step === 5 && (
            <div className="setup-step">
              <h3>You're almost ready</h3>

              <div className="review-grid">
                <div className="review-card">
                  <span className="review-label">
                    PROFILE
                  </span>

                  <h4>{name}</h4>

                  <p>{email}</p>
                  <p>{phone || "No phone added"}</p>
                </div>

                <div className="review-card">
                  <span className="review-label">
                    CARE SUPPORT
                  </span>

                  {hasCaregiver ? (
                    <>
                      <h4>
                        {caregiverName ||
                          "Caregiver"}
                      </h4>

                      <p>{relationship}</p>
                      <p>{caregiverPhone}</p>
                    </>
                  ) : (
                    <>
                      <h4>Independent</h4>

                      <p>
                        No caregiver connected.
                      </p>
                    </>
                  )}
                </div>

                <div className="review-card medication-review">
                  <span className="review-label">
                    MEDICATIONS
                  </span>

                  {medications.map(
                    (medication) => (
                      <div
                        className="review-medication"
                        key={medication.id}
                      >
                        <strong>
                          {medication.name}
                        </strong>

                        <p>
                          {medication.dosageAmount}{" "}
                          {medication.dosageUnit}
                          {" • "}
                          {medication.scheduledTime}
                        </p>

                        <span>
                          {
                            medication.countRemaining
                          }{" "}
                          remaining
                        </span>
                      </div>
                    )
                  )}
                </div>

                <div className="review-card">
                  <span className="review-label">
                    REMINDERS
                  </span>

                  <h4>
                    {voiceReminders
                      ? "Voice reminders enabled"
                      : "Standard alerts"}
                  </h4>

                  <p>Sound: {alertSound}</p>
                  <p>Volume: {volume}</p>
                </div>
              </div>
            </div>
          )}

          {error && (
            <p className="setup-error">{error}</p>
          )}

          <div className="setup-navigation">
            <button
              type="button"
              className="back-setup-button"
              onClick={handleBack}
            >
              ← Back
            </button>

            {step < 5 ? (
              <button
                type="button"
                className="continue-button"
                onClick={handleNext}
              >
                Continue →
              </button>
            ) : (
              <button
                type="button"
                className="continue-button"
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

export default PatientSetup;