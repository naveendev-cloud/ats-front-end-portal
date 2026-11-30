"use client";

import Button from "@/components/ui/Button";
import { ROLE_DISPLAY } from "@/constants/permissions.constant";
import { ROUTES } from "@/constants/routes.constant";
import { useSignOutMutation } from "@/store/api/authApi";
import { logout, selectCurrentRole, selectCurrentUser } from "@/store/slices/authSlice";
import { toggleMobileSidebar } from "@/store/slices/uiSlice";
import { ChevronRight, Eye, EyeOff, LogOut, Menu, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";

export default function AppHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const dispatch = useDispatch();
  const user = useSelector(selectCurrentUser);
  const currentRole = useSelector(selectCurrentRole) || user?.role || "interviewer";
  const [triggerSignOut, { isLoading }] = useSignOutMutation();

  const isHROrAdmin = currentRole === "admin" || currentRole === "HR";

  const roleInfo = ROLE_DISPLAY[currentRole] || {
    label: currentRole || "Staff",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
  };

  const handleLogout = async () => {
    try {
      await triggerSignOut().unwrap();
    } catch {
      // ignore
    } finally {
      dispatch(logout());
      router.push(ROUTES.LOGIN);
    }
  };

  // Determine breadcrumb page title from pathname
  const getPageTitle = () => {
    if (pathname.startsWith("/jobs")) return "Jobs & Pipelines";
    if (pathname.startsWith("/candidates/")) return "Candidate Profile";
    if (pathname.startsWith("/candidates")) return "Candidates Directory";
    if (pathname.startsWith("/interviews")) return "Interviews & Scheduling";
    if (pathname.startsWith("/users")) return "Staff & Roles";
    if (pathname.startsWith("/dashboard")) return "Dashboard Overview";
    return "Staff Workspace";
  };

  return (
    <header className="h-14 border-b border-slate-200 bg-white px-5 md:px-7 flex items-center justify-between shrink-0 z-20 transition-all">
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

      {/* Middle: Command Bar Search Input */}
      <div className="hidden md:flex items-center">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-500 text-xs shadow-2xs hover:border-slate-300 hover:bg-white transition-colors w-64 lg:w-80 cursor-default">
          <span className="truncate text-slate-500 font-medium">Search jobs, candidates, interviews...</span>
          <kbd className="ml-auto px-1.5 py-0.5 rounded bg-white border border-slate-200 text-[10px] font-mono text-slate-500 font-semibold shadow-2xs">
            ⌘K
          </kbd>
        </div>
      </div>

      {/* Right: Security & CTC Context Tag + User Identity */}
      <div className="flex items-center gap-3">
        {user ? (
          <div className="flex items-center gap-3">
            {/* CTC Masking Policy Indicator Tag */}
            <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border bg-slate-50 border-slate-200 text-slate-700 font-mono shadow-2xs">
              {isHROrAdmin ? (
                <>
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  <span>HR &bull; Full CTC Access</span>
                </>
              ) : (
                <>
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  <span>Interviewer &bull; CTC Masked</span>
                </>
              )}
            </div>

            <div className="text-right hidden sm:block">
              <span className="text-xs font-bold text-slate-900 block leading-tight">
                {user.name}
              </span>
              <span
                className={`inline-block px-1.5 py-0.2 rounded text-[10px] font-semibold uppercase tracking-wider font-mono border ${roleInfo.badgeClass}`}
              >
                {roleInfo.label}
              </span>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              isLoading={isLoading}
              className="text-xs text-slate-700 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 shadow-2xs cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5 mr-1" />
              Sign Out
            </Button>
          </div>
        ) : (
          <Link href={ROUTES.LOGIN}>
            <Button variant="primary" size="sm">
              Staff Sign In
            </Button>
          </Link>
        )}
      </div>
    </header>
  );
}
