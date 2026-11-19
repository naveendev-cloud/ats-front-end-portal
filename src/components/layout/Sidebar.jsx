"use client";

import { ROLE_DISPLAY, hasModuleAccess } from "@/constants/permissions.constant";
import { ROUTES } from "@/constants/routes.constant";
import { useSignOutMutation } from "@/store/api/authApi";
import { logout, selectCurrentRole, selectCurrentUser } from "@/store/slices/authSlice";
import { selectIsMobileSidebarOpen, setMobileSidebarOpen } from "@/store/slices/uiSlice";
import {
  BarChart3,
  Briefcase,
  CalendarCheck,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useDispatch();
  const isMobileOpen = useSelector(selectIsMobileSidebarOpen);
  const user = useSelector(selectCurrentUser);
  const currentRole = useSelector(selectCurrentRole) || user?.role || "interviewer";
  const [triggerSignOut, { isLoading: isLoggingOut }] = useSignOutMutation();

  // Master navigation list with required module keys
  const allNavigationItems = [
    {
      name: "Dashboard",
      path: ROUTES.DASHBOARD,
      module: "dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Jobs & Pipelines",
      path: ROUTES.JOBS,
      module: "jobs",
      icon: Briefcase,
    },
    {
      name: "Candidates",
      path: ROUTES.CANDIDATES,
      module: "candidates",
      icon: Users,
    },
    {
      name: "Interviews",
      path: ROUTES.INTERVIEWS,
      module: "interviews",
      icon: CalendarCheck,
    },
    {
      name: "Staff & Roles",
      path: ROUTES.USERS,
      module: "users",
      icon: ShieldCheck,
    },
    {
      name: "Reports",
      path: "/reports",
      module: "reports",
      icon: BarChart3,
    },
  ];

  // Dynamically filter navigation items based on current logged in user's role
  const allowedNavItems = allNavigationItems.filter((item) =>
    hasModuleAccess(currentRole, item.module),
  );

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

  const renderNavLinks = () => (
    <nav className="flex-1 space-y-1 px-3 py-3">
      <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-surface-400">
        Workspace Navigation
      </div>
      {allowedNavItems.map((item) => {
        const Icon = item.icon;
        const isActive =
          pathname === item.path ||
          (item.path !== ROUTES.DASHBOARD && pathname.startsWith(item.path));

        return (
          <Link
            key={item.name}
            href={item.path}
            onClick={() => dispatch(setMobileSidebarOpen(false))}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition-colors select-none ${
              isActive
                ? "bg-brand text-white font-medium shadow-xs"
                : "text-surface-600 hover:bg-surface-100 hover:text-surface-900 font-normal"
            }`}
          >
            <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-white" : "text-surface-500"}`} />
            <span>{item.name}</span>
          </Link>
        );
      })}
    </nav>
  );

  const renderUserCard = () => (
    <div className="p-3 border-t border-border bg-surface-50/60">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-8 w-8 rounded-full bg-brand-100 text-brand font-bold text-xs flex items-center justify-center shrink-0 border border-brand-200">
            {user?.name?.[0]?.toUpperCase() || "U"}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-surface-900 truncate leading-tight">
              {user?.name || "Staff Member"}
            </p>
            <div className="mt-0.5">
              <span
                className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold border ${roleInfo.badgeClass}`}
              >
                {roleInfo.label}
              </span>
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          disabled={isLoggingOut}
          title="Sign Out"
          className="p-1.5 rounded-md text-surface-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar matching Suffescom ATS UI Guide */}
      <aside className="hidden md:flex flex-col w-56 border-r border-border bg-white shrink-0 h-[calc(100vh-4px)] sticky top-1">
        {/* Brand header */}
        <div className="h-14 px-5 flex items-center border-b border-border/60">
          <Link href={ROUTES.JOBS} className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg bg-brand text-white font-bold text-sm flex items-center justify-center shadow-xs">
              S
            </div>
            <span className="font-bold text-surface-900 text-sm tracking-tight">Suffescom ATS</span>
          </Link>
        </div>

        {/* Dynamic Navigation Links based on logged-in role */}
        <div className="flex-1 flex flex-col overflow-y-auto">{renderNavLinks()}</div>

        {/* User Profile & Role Card */}
        {renderUserCard()}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden flex">
          <button
            type="button"
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity border-none cursor-default"
            onClick={() => dispatch(setMobileSidebarOpen(false))}
            aria-label="Close mobile sidebar backdrop"
          />
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white border-r border-border z-50">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-lg bg-brand text-white font-bold text-sm flex items-center justify-center shadow-xs">
                  S
                </div>
                <span className="font-bold text-sm text-surface-900">Suffescom ATS</span>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto">{renderNavLinks()}</div>
            {renderUserCard()}
          </div>
        </div>
      )}
    </>
  );
}
