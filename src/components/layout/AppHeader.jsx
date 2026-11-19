"use client";

import Button from "@/components/ui/Button";
import { ROLE_DISPLAY } from "@/constants/permissions.constant";
import { ROUTES } from "@/constants/routes.constant";
import { useSignOutMutation } from "@/store/api/authApi";
import { logout, selectCurrentRole, selectCurrentUser } from "@/store/slices/authSlice";
import { toggleMobileSidebar } from "@/store/slices/uiSlice";
import { ChevronRight, LogOut, Menu } from "lucide-react";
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

  const roleInfo = ROLE_DISPLAY[currentRole] || {
    label: currentRole || "Staff",
    badgeClass: "bg-surface-100 text-surface-700 border-surface-200",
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
    <header className="h-14 border-b border-border bg-white px-5 md:px-7 flex items-center justify-between shrink-0">
      {/* Left: Mobile hamburger & Clean Contextual Breadcrumb */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => dispatch(toggleMobileSidebar())}
          className="md:hidden p-1.5 rounded-lg text-surface-600 hover:bg-surface-100 cursor-pointer"
          aria-label="Toggle navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Clean Contextual Breadcrumb */}
        <div className="hidden sm:flex items-center gap-1.5 text-xs text-surface-500 font-medium">
          <span className="text-surface-400">Workspace</span>
          <ChevronRight className="w-3 h-3 text-surface-300" />
          <span className="text-surface-900 font-semibold">{getPageTitle()}</span>
        </div>
      </div>

      {/* Right: User Identity & Single Dedicated Sign Out Button */}
      <div className="flex items-center gap-3">
        {user ? (
          <div className="flex items-center gap-3">
            <div className="text-right">
              <span className="text-xs font-semibold text-surface-900 block leading-tight">
                {user.name}
              </span>
              <span
                className={`inline-block px-1.5 py-0.2 rounded text-[10px] font-semibold border ${roleInfo.badgeClass}`}
              >
                {roleInfo.label}
              </span>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              isLoading={isLoading}
              className="text-xs text-surface-600 hover:text-red-600 hover:border-red-200 cursor-pointer"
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
