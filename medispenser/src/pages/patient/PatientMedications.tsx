import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./PatientMedicaitons.css";
import { API_URL } from "../../config";
import PatientNav from "./PatientNav";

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
  cartridgeSlot:"",
  countRemaining: "",
};

function PatientMedications() {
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
      const response = await fetch(`${API_URL}/patient/medications`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 401) {
        localStorage.removeItem("token");
        navigate("/");
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error();
      }

      setMedications(data);
    } catch {
      setError(
        "Could not load medications."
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
    value: string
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
    medication: Medication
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
        "Please enter a medication name, dosage, and time."
      );

      return;
    }

    const url = editingId
      ? `${API_URL}/patient/medications/${editingId}`
      : `${API_URL}/patient/medications`;

    const countRemaining = Math.max(
      0,
      Number(form.countRemaining || 0)
    );

    const selectedSlot =
      countRemaining > 0 &&
      form.cartridgeSlot
        ? Number(form.cartridgeSlot)
        : null;

    const cartridgeSlot =
      selectedSlot !== null &&
      selectedSlot >= 1 &&
      selectedSlot <= 8
        ? selectedSlot
        : null;

    try {
      const response = await fetch(url, {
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

          dosageAmount:
            Number(form.dosageAmount),

          dosageUnit:
            form.dosageUnit,

          scheduledTime:
            form.scheduledTime,

          cartridgeSlot,
          countRemaining,
        }),
      });

      const data =
        await response.json();

      if (!response.ok) {
        setError(
          data.message ||
            "Could not save medication."
        );

        return;
      }

      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);

      await loadMedications();
    } catch {
      setError(
        "Could not connect to the server."
      );
    }
  };

  const deleteMedication = async (
    id: number
  ) => {
    const confirmed =
      window.confirm(
        "Are you sure you want to delete this medication?"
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
        `${API_URL}/patient/medications/${id}`,
        {
          method: "DELETE",

          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        setError(
          "Could not delete medication."
        );

        return;
      }

      await loadMedications();
    } catch {
      setError(
        "Could not connect to the server."
      );
    }
  };

  const dispenseMedication = async (id: number) => {
  setError("");

  const token = getToken();
  if (!token) {
    navigate("/");
    return;
  }

  try {
    const response = await fetch(
      `${API_URL}/patient/medications/${id}/dispense`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (response.status === 401) {
      localStorage.removeItem("token");
      navigate("/");
      return;
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      setError(
        data.message || "Could not send dispense command."
      );
      return;
    }

    // Optional feedback — remove if you add a toast later
    console.log("Dispense queued:", data);
  } catch {
    setError("Could not connect to the server.");
  }
};

  const formatTime = (time: string) => {
  if (!time) {
    return "No time set";
  }

  const parts = time.split(":");

  const hour = Number(parts[0]);

  const minute =
    parts[1] ?? "00";

  const period =
    hour >= 12 ? "PM" : "AM";

  return `${hour % 12 || 12}:${minute} ${period}`;
};

  return (
    <div className="medications-page">

      <PatientNav activePage="medications" />


      <main className="medications-main">

        <section className="medications-heading">
          <div>
            <p className="page-label">
              MEDICATIONS
            </p>

            <h2>
              Your Medications
            </h2>

            <p>
              Manage the medications
              MeDispenser is tracking.
            </p>
          </div>

          <button
            className="add-button"
            onClick={addMedication}
          >
            + Add Medication
          </button>
        </section>


        {error && (
          <div className="medications-error">
            {error}
          </div>
        )}


        {showForm && (
          <section className="medication-form">

            <h3>
              {editingId
                ? "Edit Medication"
                : "Add Medication"}
            </h3>

            <div className="form-grid">

              <div className="full-width">
                <label>
                  Medication Name
                </label>

                <input
                  value={form.name}
                  placeholder="Example: Metformin"
                  onChange={(e) =>
                    handleChange(
                      "name",
                      e.target.value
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
                      e.target.value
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
                      e.target.value
                    )
                  }
                />
              </div>


              <div>
                <label>
                  Cartridge Slot
                </label>

                <select
                  value={form.cartridgeSlot}
                  disabled={
                    Number(form.countRemaining || 0) <= 0
                  }
                  onChange={(e) =>
                    handleChange(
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
                      e.target.value
                    )
                  }
                />
              </div>

            </div>


            <div className="form-actions">

              <button
                className="cancel-button"
                onClick={() =>
                  setShowForm(false)
                }
              >
                Cancel
              </button>

              <button
                className="save-button"
                onClick={
                  saveMedication
                }
              >
                {editingId
                  ? "Save Changes"
                  : "Add Medication"}
              </button>

            </div>

          </section>
        )}


        {loading ? (
          <p>
            Loading medications...
          </p>
        ) : (
          <section className="medication-grid">

            {medications.map(
              (medication) => (

                <div
                  className="medication-card"
                  key={medication.id}
                >

                  <div className="medication-card-top">

                    <div>
                      <span className="medication-time">
                        {formatTime(
                          medication.scheduledTime
                        )}
                      </span>

                      <h3>
                        {medication.name}
                      </h3>

                      <p>
                        {
                          medication.dosageAmount
                        }{" "}
                        {
                          medication.dosageUnit
                        }
                      </p>

                      <p>
                        Cartridge:{" "}
                        {medication.cartridgeSlot
                          ? `Slot ${medication.cartridgeSlot}`
                          : "Not assigned"}
                      </p>
                    </div>


                    <div className="quantity">
                      <strong>
                        {
                          medication.countRemaining
                        }
                      </strong>

                      <span>
                        remaining
                      </span>
                    </div>

                  </div>


                  {medication.countRemaining === 0 ? (
                    <div className="out-stock">
                      Out
                    </div>
                  ) : medication.countRemaining <= 5 && (
                    <div className="low-stock">
                      Running low
                    </div>
                  )}


                  <div className="card-actions">

                    <button
                      className="edit-button"
                      onClick={() =>
                        editMedication(
                          medication
                        )
                      }
                    >
                      Edit
                    </button>

                    <button
                      className="delete-button"
                      onClick={() =>
                        deleteMedication(
                          medication.id
                        )
                      }
                    >
                      Delete
                    </button>
                  </div>
                  <button
                    className={`dispense-button ${
                    medication.cartridgeSlot == null ? "dispense-button-disabled" : ""
                    }`}
                    disabled={medication.cartridgeSlot == null}
                    onClick={() => dispenseMedication(medication.id)}
                    >
                    {medication.cartridgeSlot == null ? "Refill Medication" : "Dispense"}
                  </button>
                </div>
              )
            )
            }
          </section>
        )}

      </main>
    </div>
  );
}

export default PatientMedications;