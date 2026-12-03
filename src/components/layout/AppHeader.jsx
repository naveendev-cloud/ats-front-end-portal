"use client";

import { ROUTES } from "@/constants/routes.constant";
import { toggleMobileSidebar } from "@/store/slices/uiSlice";
import { ChevronRight, Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useDispatch } from "react-redux";

export default function AppHeader() {
  const pathname = usePathname();
  const dispatch = useDispatch();

  // Determine breadcrumb page title from pathname
  const getPageTitle = () => {
    if (pathname.startsWith("/jobs")) return "Jobs & Pipelines";
    if (pathname.startsWith("/candidates/")) return "Candidate Profile";
    if (pathname.startsWith("/candidates")) return "Candidates Directory";
    if (pathname.startsWith("/interviews")) return "Interviews & Scheduling";
    if (pathname.startsWith("/users")) return "Staff & Roles";
    if (pathname.startsWith("/settings")) return "Workspace Settings";
    if (pathname.startsWith("/dashboard")) return "Dashboard Overview";
    return "Staff Workspace";
  };

  return (
    <header className="h-14 border-b border-slate-200 bg-white px-5 md:px-7 flex items-center justify-between shrink-0 z-20">
      {/* Left: Mobile hamburger & Clean Contextual Breadcrumb */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => dispatch(toggleMobileSidebar())}
          className="md:hidden p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
          aria-label="Toggle navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Clean Contextual Breadcrumb */}
        <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500 font-medium">
          <span className="text-slate-500 font-semibold">Suffescom ATS</span>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-slate-900 font-bold tracking-tight">{getPageTitle()}</span>
        </div>
      </div>
    </header>
  );
}
