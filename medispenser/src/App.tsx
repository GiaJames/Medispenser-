import { Routes, Route } from "react-router-dom";

import Welcome from "./pages/Welcome";
import RoleSelection from "./pages/RoleSelection";
import PatientSetup from "./pages/patient/PatientSetup";
import PatientHome from "./pages/patient/PatientDashboard";
import CaregiverSetup from "./pages/caregiver/CaregiverSetup";
import PatientMedications from "./pages/patient/PatientMedications";
import PatientReminders from "./pages/patient/PatientReminders";
import PatientSettings from "./pages/patient/PatientSettings";
import CaregiverDashboard from "./pages/caregiver/CaregiverDashboard";
import CaregiverMedications from "./pages/caregiver/CaregiverMedications";
import CaregiverAlerts from "./pages/caregiver/CaregiverAlerts";
import CaregiverSettings from "./pages/caregiver/CaregiverSettings";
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
      <Route
        path="/caregiver/medications"
        element={<CaregiverMedications />}
      />
      <Route
        path="/caregiver/alerts"
        element={< CaregiverAlerts />}
      />

      <Route
        path="/caregiver/settings"
        element={<CaregiverSettings />}
      />
      
    </Routes>
  );
}

export default App;