"use client";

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
        {/* Top Red Accent Stripe across full width matching PDF Page 3 & 4 */}
        <div className="h-1 bg-brand w-full" />

        <div className="flex-1 flex min-h-[calc(100vh-4px)]">
          {/* Sidebar */}
          <Sidebar />

          {/* Main Content Area with subtle background matching PDF */}
          <main className="flex-1 bg-surface-muted/40 p-6 md:p-10 overflow-y-auto">
            <div className="max-w-6xl mx-auto">{children}</div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
