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
      <div className="h-screen flex bg-slate-100 text-slate-900 font-sans overflow-hidden">
        {/* Dynamic RBAC Sidebar */}
        <Sidebar />

        {/* Main Content Workspace Column */}
        <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden bg-slate-100">
          {/* Global Staff Workspace Header */}
          <AppHeader />

          {/* Main Content Area */}
          <main className="flex-1 bg-slate-100 p-6 md:p-8 overflow-y-auto">
            <div className="w-full max-w-[1600px] mx-auto">{children}</div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
