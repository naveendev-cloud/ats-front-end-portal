import { Navigate, Route, Routes } from "react-router-dom";
import StaffLayout from "./components/layout/StaffLayout";
import { ROUTES } from "./constants/routes.constant";
import LoginPage from "./features/auth/LoginPage";
import ProtectedRoute from "./features/auth/components/ProtectedRoute";
import CandidatesPage from "./features/candidates/CandidatesPage";
import DashboardPage from "./features/dashboard/DashboardPage";
import JobsPage from "./features/jobs/JobsPage";
import UsersPage from "./features/users/UsersPage";

export default function App() {
  return (
    <Routes>
      {/* Public Staff Login Route */}
      <Route path={ROUTES.LOGIN} element={<LoginPage />} />

      {/* Authenticated Staff Backoffice Layout */}
      <Route
        element={
          <ProtectedRoute>
            <StaffLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route
          path={ROUTES.JOBS}
          element={
            <ProtectedRoute allowedRoles={["admin", "HR"]}>
              <JobsPage />
            </ProtectedRoute>
          }
        />
        <Route path={ROUTES.CANDIDATES} element={<CandidatesPage />} />
        <Route
          path={ROUTES.USERS}
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <UsersPage />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to={ROUTES.DASHBOARD} replace />} />
    </Routes>
  );
}
