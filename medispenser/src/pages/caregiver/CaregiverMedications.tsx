import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./CaregiverDashboard.css";
import { API_URL } from "../../config";

type Medication = {
  id: number;
  name: string;
  dosageAmount: number;
  dosageUnit: string;
  scheduledTime: string;
  cartridgeSlot?: number | null;
  countRemaining: number;
};

type MedicationForm = {
  name: string;
  dosageAmount: string;
  dosageUnit: string;
  scheduledTime: string;
  cartridgeSlot: string;
  countRemaining: string;
};

const emptyForm: MedicationForm = {
  name: "",
  dosageAmount: "",
  dosageUnit: "tablet",
  scheduledTime: "",
  cartridgeSlot: "",
  countRemaining: "",
};

function CaregiverMedications() {
  const navigate = useNavigate();

  const [medications, setMedications] =
    useState<Medication[]>([]);

  const [form, setForm] =
    useState<MedicationForm>(emptyForm);

  const [editingId, setEditingId] =
    useState<number | null>(null);

  const [showForm, setShowForm] =
    useState(false);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const getToken = () =>
    localStorage.getItem("token");

  const loadMedications = async () => {
    const token = getToken();

    if (!token) {
      navigate("/");
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/caregiver/medications`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (response.status === 401) {
        localStorage.removeItem("token");
        navigate("/");
        return;
      }

      const data =
        await response.json();

      if (!response.ok) {
        setError(
          data.message ||
            "Could not load medications.",
        );
        return;
      }

      setMedications(data);
    } catch {
      setError(
        "Could not connect to the server.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMedications();
  }, []);

  const handleChange = (
    field: keyof MedicationForm,
    value: string,
  ) => {
    setForm((current) => {
      const next = {
        ...current,
        [field]: value,
      };

      if (
        field === "countRemaining" &&
        Number(value) <= 0
      ) {
        next.cartridgeSlot = "";
      }

      return next;
    });
  };

  const addMedication = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
    setError("");
  };

  const editMedication = (
    medication: Medication,
  ) => {
    setEditingId(medication.id);

    setForm({
      name: medication.name,

      dosageAmount:
        medication.dosageAmount.toString(),

      dosageUnit:
        medication.dosageUnit,

      scheduledTime:
        medication.scheduledTime,

      cartridgeSlot:
        medication.countRemaining > 0
          ? medication.cartridgeSlot?.toString() ?? ""
          : "",

      countRemaining:
        medication.countRemaining.toString(),
    });

    setShowForm(true);
    setError("");
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
    setError("");
  };

  const saveMedication = async () => {
    setError("");

    const token = getToken();

    if (!token) {
      navigate("/");
      return;
    }

    if (
      !form.name ||
      !form.dosageAmount ||
      !form.scheduledTime
    ) {
      setError(
        "Please enter the medication name, dosage, and scheduled time.",
      );
      return;
    }

    const url = editingId
      ? `${API_URL}/caregiver/medications/${editingId}`
      : `${API_URL}/caregiver/medications`;

    const countRemaining = Math.max(
      0,
      Number(form.countRemaining || 0),
    );

    const selectedSlot =
      countRemaining > 0 &&
      form.cartridgeSlot !== ""
        ? Number(form.cartridgeSlot)
        : null;

    const cartridgeSlot =
      selectedSlot !== null &&
      selectedSlot >= 1 &&
      selectedSlot <= 8
        ? selectedSlot
        : null;

    try {
      const response = await fetch(
        url,
        {
          method: editingId
            ? "PATCH"
            : "POST",

          headers: {
            "Content-Type":
              "application/json",

            Authorization:
              `Bearer ${token}`,
          },

          body: JSON.stringify({
            name: form.name,
            dosageAmount: Number(form.dosageAmount),
            dosageUnit: form.dosageUnit,
            scheduledTime: form.scheduledTime,
            cartridgeSlot,
            countRemaining,
          }),
        },
      );

      const data =
        await response
          .json()
          .catch(() => ({}));

      if (!response.ok) {
        setError(
          data.message ||
            "Could not save medication.",
        );
        return;
      }

      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);

      await loadMedications();
    } catch {
      setError(
        "Could not connect to the server.",
      );
    }
  };

  const deleteMedication = async (
    id: number,
  ) => {
    const confirmed =
      window.confirm(
        "Are you sure you want to delete this medication?",
      );

    if (!confirmed) {
      return;
    }

    const token = getToken();

    if (!token) {
      navigate("/");
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/caregiver/medications/${id}`,
        {
          method: "DELETE",

          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        },
      );

      const data =
        await response
          .json()
          .catch(() => ({}));

      if (!response.ok) {
        setError(
          data.message ||
            "Could not delete medication.",
        );
        return;
      }

      await loadMedications();
    } catch {
      setError(
        "Could not connect to the server.",
      );
    }
  };

  const formatTime = (
    time: string,
  ) => {
    if (!time) {
      return "No time set";
    }

    const parts =
      time.split(":");

    const hour =
      Number(parts[0]);

    const minute =
      parts[1] ?? "00";

    const period =
      hour >= 12
        ? "PM"
        : "AM";

    return `${hour % 12 || 12}:${minute} ${period}`;
  };

  return (
    <div className="caregiver-dashboard">
      <header className="caregiver-header">
        <button
          type="button"
          className="caregiver-brand"
          aria-label="Go to caregiver dashboard"
          onClick={() => navigate("/caregiver/dashboard")}
        >
          <div className="caregiver-logo">
            💊
          </div>

          <div>
            <h1>MeDispenser</h1>
            <p>Caregiver Portal</p>
          </div>
        </button>

        <nav className="caregiver-nav">
          <button
            onClick={() =>
              navigate(
                "/caregiver/dashboard",
              )
            }
          >
            Dashboard
          </button>

          <button className="active">
            Medications
          </button>

          <button
            onClick={() =>
              navigate(
                "/caregiver/alerts",
              )
            }
          >
            Alerts
          </button>

          <button
            onClick={() =>
              navigate(
                "/caregiver/settings",
              )
            }
          >
            Settings
          </button>
        </nav>
      </header>

      <main className="caregiver-main">
        <section className="caregiver-welcome">
          <div>
            <p className="caregiver-label">
              MEDICATIONS
            </p>

            <h2>
              Patient Medications
            </h2>

            <p>
              View and manage medication
              and cartridge assignments
              for the connected patient.
            </p>
          </div>

          <button
            className="primary-caregiver-button"
            onClick={addMedication}
          >
            + Add Medication
          </button>
        </section>

        {error && (
          <div className="caregiver-error">
            {error}
          </div>
        )}

        {showForm && (
          <section className="caregiver-settings-section">
            <h3>
              {editingId
                ? "Edit Medication"
                : "Add Medication"}
            </h3>

            <div className="caregiver-settings-grid">
              <div className="full-width">
                <label>
                  Medication Name
                </label>

                <input
                  type="text"
                  value={form.name}
                  placeholder="Example: Metformin"
                  onChange={(e) =>
                    handleChange(
                      "name",
                      e.target.value,
                    )
                  }
                />
              </div>

              <div>
                <label>
                  Dosage Amount
                </label>

                <input
                  type="number"
                  min="0"
                  value={
                    form.dosageAmount
                  }
                  onChange={(e) =>
                    handleChange(
                      "dosageAmount",
                      e.target.value,
                    )
                  }
                />
              </div>

              <div>
                <label>
                  Dosage Unit
                </label>

                <select
                  value={
                    form.dosageUnit
                  }
                  onChange={(e) =>
                    handleChange(
                      "dosageUnit",
                      e.target.value,
                    )
                  }
                >
                  <option value="tablet">
                    Tablet
                  </option>

                  <option value="capsule">
                    Capsule
                  </option>

                  <option value="mg">
                    mg
                  </option>

                  <option value="mL">
                    mL
                  </option>

                  <option value="other">
                    Other
                  </option>
                </select>
              </div>

              <div>
                <label>
                  Scheduled Time
                </label>

                <input
                  type="time"
                  value={
                    form.scheduledTime
                  }
                  onChange={(e) =>
                    handleChange(
                      "scheduledTime",
                      e.target.value,
                    )
                  }
                />
              </div>

              <div>
                <label>
                  Cartridge Slot
                </label>

                <select
                  value={
                    form.cartridgeSlot
                  }
                  disabled={
                    Number(form.countRemaining || 0) <= 0
                  }
                  onChange={(e) =>
                    handleChange(
                      "cartridgeSlot",
                      e.target.value,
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
                  <option value="5">
                    Cartridge 5
                  </option>
                  <option value="6">
                    Cartridge 6
                  </option>
                  <option value="7">
                    Cartridge 7
                  </option>
                  <option value="8">
                    Cartridge 8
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
                  value={
                    form.countRemaining
                  }
                  onChange={(e) =>
                    handleChange(
                      "countRemaining",
                      e.target.value,
                    )
                  }
                />
              </div>
            </div>

            <div className="caregiver-card-actions">
              <button
                className="caregiver-delete-button"
                onClick={closeForm}
              >
                Cancel
              </button>

              <button
                className="caregiver-edit-button"
                type="button"
                onClick={
                  saveMedication
                }
              >
                {editingId
                  ? "Save Changes"
                  : "Save Medication"}
              </button>
            </div>
          </section>
        )}

        {loading ? (
          <p>
            Loading medications...
          </p>
        ) : medications.length === 0 ? (
          <div className="alert-empty-state">
            <h3>
              No medications yet
            </h3>

            <p>
              Add a medication and assign
              it to a cartridge slot.
            </p>
          </div>
        ) : (
          <section className="caregiver-medication-grid">
            {medications.map(
              (medication) => (
                <div
                  className="caregiver-medication-card"
                  key={
                    medication.id
                  }
                >
                  <div className="caregiver-medication-card-top">
                    <div>
                      <span className="caregiver-medication-time">
                        {formatTime(
                          medication.scheduledTime,
                        )}
                      </span>

                      <h3>
                        {
                          medication.name
                        }
                      </h3>

                      <p>
                        {
                          medication.dosageAmount
                        }{" "}
                        {
                          medication.dosageUnit
                        }
                      </p>
                    </div>

                    <span className="cartridge-badge">
                      {medication.cartridgeSlot
                        ? `Cartridge ${medication.cartridgeSlot}`
                        : "Not Assigned"}
                    </span>
                  </div>

                  <div className="medication-count">
                    <span>
                      Quantity Remaining
                    </span>

                    {medication.countRemaining <= 0 ? (
                      <strong className="out-stock">
                        Out
                      </strong>
                    ) : (
                      <strong>
                        {medication.countRemaining}
                      </strong>
                    )}
                  </div>

                  {medication.countRemaining > 0 &&
                    medication.countRemaining <= 5 && (
                      <div className="caregiver-low-stock">
                        Running low
                      </div>
                    )}

                  <div className="caregiver-card-actions">
                    <button
                      className="caregiver-edit-button"
                      onClick={() =>
                        editMedication(
                          medication,
                        )
                      }
                    >
                      Edit
                    </button>

                    <button
                      className="caregiver-delete-button"
                      onClick={() =>
                        deleteMedication(
                          medication.id,
                        )
                      }
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ),
            )}
          </section>
        )}
      </main>
    </div>
  );
}

export default CaregiverMedications;
