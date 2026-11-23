"use client";

import AppHeader from "./AppHeader";
import Sidebar from "./Sidebar";

export default function StaffLayout({ children }) {
  return (
    <div className="h-screen flex bg-slate-50 text-slate-900 font-sans overflow-hidden">
      {/* Full-Height Desktop & Mobile Sidebar */}
      <Sidebar />

      {/* Main Content Workspace Column */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-slate-50/60">
        {/* Header sits above page content only */}
        <AppHeader />

        {/* Page Content Viewport */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}
