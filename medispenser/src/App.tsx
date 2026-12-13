import { Routes, Route } from "react-router-dom";

import Welcome from "./pages/Welcome";
import RoleSelection from "./pages/RoleSelection";
import PatientSetup from "./pages/patient/PatientSetup";
import PatientHome from "./pages/patient/PatientDashboard";
import CaregiverDashboard from "./pages/caregiver/CaregiverDashboard";
import CaregiverSetup from "./pages/caregiver/CaregiverSetup";
import PatientMedications from "./pages/patient/PatientMedications";
import PatientReminders from "./pages/patient/PatientReminders";
import PatientSettings from "./pages/patient/PatientSettings";
function App() {
  return (
    <Routes>
      <Route path="/" element={<Welcome />} />

      <Route
        path="/signup/role"
        element={<RoleSelection />}
      />

      <Route
        path="/setup/patient"
        element={<PatientSetup />}
      />
      <Route
        path="/caregiver/dashboard"
        element={<CaregiverDashboard />}
      />

      <Route
        path="/setup/caregiver"
        element={<CaregiverSetup />}
      />

      <Route
        path="/patient/home"
        element={<PatientHome />}
      />

      <Route
        path="/patient/medications"
        element={<PatientMedications />}
      />
      <Route
        path="/patient/reminders"
        element={<PatientReminders />}
      />

      <Route
        path="/patient/settings"
        element={<PatientSettings />}
      />
      
    </Routes>
  );
}

export default App;