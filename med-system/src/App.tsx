import "./App.css";

import { Route, Routes } from "react-router-dom";

import { Consultations } from "./pages/consultationsListPage/consultationPage";
import { CreateInspection } from "./pages/createInspectionPage/createInspectionPage";
import { InspectionDetailsPage } from "./pages/inspectionDetailsPage/inspectionDetailsPage";
import { Login } from "./pages/loginPage/loginPage";
import { PatientPage } from "./pages/patientPage/patientPage";
import { PatientsList } from "./pages/patientsListPage/patientsListPage";
import { Profile } from "./pages/profilePage/profilePage";
import { Registration } from "./pages/registrationPage/registrationPage";
import { Reports } from "./pages/reportsPage/reportsPage";
import { LoginRedirect } from "./routes/loginRedirect";
import { ProtectedRoute } from "./routes/protectedRoute";
import { PublicOnlyRoute } from "./routes/publicOnlyRoute";

function App() {
  return (
    <Routes>
      <Route path="/" element={<LoginRedirect />} />
      <Route path="*" element={<h1>404 Not Found</h1>} />

      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/registration" element={<Registration />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route path="/patients" element={<PatientsList />} />
        <Route path="/patient/:id" element={<PatientPage />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/consultations" element={<Consultations />} />
        <Route path="/inspection/create" element={<CreateInspection />} />
        <Route path="/inspection/:id" element={<InspectionDetailsPage />} />
      </Route>
    </Routes>
  );
}

export default App;
