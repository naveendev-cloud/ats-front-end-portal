"use client";

import AppHeader from "./AppHeader";
import Sidebar from "./Sidebar";

export default function StaffLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-surface-50 text-surface-900 font-sans">
      <AppHeader />
      <div className="flex-1 flex overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}
