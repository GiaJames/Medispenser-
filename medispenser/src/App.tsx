import { Routes, Route } from "react-router-dom";

import Welcome from "./pages/Welcome";
import RoleSelection from "./pages/RoleSelection";

import PatientSetup from "./pages/patient/PatientSetup";
import PatientHome from "./pages/patient/PatientHome";

import CaregiverSetup from "./pages/caregiver/CaregiverSetup";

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
        path="/setup/caregiver"
        element={<CaregiverSetup />}
      />

      <Route
        path="/patient/home"
        element={<PatientHome />}
      />
    </Routes>
  );
}

export default App;