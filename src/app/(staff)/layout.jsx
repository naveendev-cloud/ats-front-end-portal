"use client";

import AppHeader from "@/components/layout/AppHeader";
import Sidebar from "@/components/layout/Sidebar";
import { ROUTES } from "@/constants/routes.constant";
import ProtectedRoute from "@/features/auth/components/ProtectedRoute";
import { usePathname } from "next/navigation";

export default function StaffWorkspaceLayout({ children }) {
  const pathname = usePathname();

  // Do not wrap staff login screen with the workspace sidebar & header
  if (pathname === ROUTES.LOGIN) {
    return <>{children}</>;
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen flex flex-col bg-surface-muted text-surface-900">
        <AppHeader />
        <div className="flex-1 flex overflow-hidden">
          <Sidebar />
          <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">{children}</div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
