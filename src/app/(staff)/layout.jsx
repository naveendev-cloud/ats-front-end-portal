"use client";

import AppHeader from "@/components/layout/AppHeader";
import Sidebar from "@/components/layout/Sidebar";
import { ROUTES } from "@/constants/routes.constant";
import ProtectedRoute from "@/features/auth/components/ProtectedRoute";
import { usePathname } from "next/navigation";

export default function StaffWorkspaceLayout({ children }) {
  const pathname = usePathname();

  // Do not wrap staff login screen with the workspace layout
  if (pathname === ROUTES.LOGIN) {
    return <>{children}</>;
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen flex flex-col bg-white text-surface-900 font-sans">
        {/* Top Brand Accent Stripe */}
        <div className="h-1 bg-brand w-full" />

        {/* Global Staff Workspace Header */}
        <AppHeader />

        {/* Workspace Shell */}
        <div className="flex-1 flex min-h-[calc(100vh-60px)]">
          {/* Dynamic RBAC Sidebar */}
          <Sidebar />

          {/* Main Content Area */}
          <main className="flex-1 bg-surface-muted/40 p-6 md:p-8 overflow-y-auto">
            <div className="max-w-6xl mx-auto">{children}</div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
