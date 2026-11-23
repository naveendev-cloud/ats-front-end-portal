"use client";

import { ROLES } from "@/constants/permissions.constant";
import ProtectedRoute from "@/features/auth/components/ProtectedRoute";
import DashboardPage from "@/features/dashboard/DashboardPage";

export default function StaffDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.HR, ROLES.HIRING_MANAGER]}>
      <DashboardPage />
    </ProtectedRoute>
  );
}
